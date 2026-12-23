/* Billing orchestration service: durable two-store receipt review, crash recovery,
   and server-authoritative pricing quotes (B01, B02, B03). */

import {
  applyApprovedReceiptToState,
  applyRejectedReceiptToState,
  evaluateReceiptDecision,
  hasReceiptBeenAppliedToState,
  normalizeRejectReasonCode,
  reconcileReceiptsReport,
} from './lib/receipt-decision.js';
import { log } from '../../kernel/log.js';
import { calculateSubscriptionQuote } from './lib/quote.js';

function rejectionRecorded(state, receipt) {
  const sub = state.subscription;
  const matches = row => row?.status === 'rejected' && row.reviewOpId === receipt.decisionOp.opId;
  return (sub?.pendingReceipt?.id === receipt.id && matches(sub.pendingReceipt)) ||
    (Array.isArray(sub?.invoices) && sub.invoices.some(row => row?.receiptId === receipt.id && matches(row)));
}

export function createBillingService({
  UNREADABLE,
  atomicWrite,
  crypto,
  db,
  invalidateStateCache,
  now = () => Date.now(),
  readState,
  readStateStrict,
  recoverOnInit = false,
  saveDb,
  stateFile,
}) {
  function nowIso() {
    return new Date(now()).toISOString();
  }

  function makeOpId() {
    return 'op_' + crypto.randomBytes(6).toString('hex');
  }

  function readUserStateStrict(userId) {
    if (typeof readStateStrict === 'function') {
      return readStateStrict(userId);
    }
    return readState(userId);
  }

  function quoteSubscription({ tier, cycle, couponCode, userId = null }) {
    return calculateSubscriptionQuote({
      subscriptionsConfig: db.subscriptions || null,
      coupons: db.coupons || [],
      tier,
      cycle,
      couponCode,
      nowMs: now(),
      userId,
    });
  }

  /**
   * Durably review a subscription receipt across both user state and db.json (B01 + B02).
   * Guarantees:
   *  - Finalized receipts are idempotent for the same action and 409-conflict for opposite action.
   *  - User state write failure aborts approval (never silently marks receipt approved).
   *  - Journaled op prevents double-granting days if a crash happens between user-state write and db save.
   */
  function reviewReceipt({ receiptId, action, rejectReason, rejectReasonCode, confirmAmountMismatch = false, admin }) {
    db.subscriptionReceipts = db.subscriptionReceipts || [];
    const receipt = db.subscriptionReceipts.find(r => r.id === receiptId);
    const decision = evaluateReceiptDecision(receipt, action);

    if (decision.kind === 'invalid') {
      return { ok: false, status: decision.status, error: decision.error };
    }
    if (decision.kind === 'conflict') {
      return {
        ok: false,
        status: decision.status,
        error: decision.error,
        currentStatus: decision.currentStatus,
        receipt,
      };
    }
    if (decision.kind === 'idempotent') {
      return {
        ok: true,
        status: 200,
        decisionStatus: decision.targetStatus,
        idempotent: true,
        receipt,
      };
    }

    const op = receipt.decisionOp;
    if (op && ['prepared', 'state_written_db_pending'].includes(op.phase) && op.action !== action) {
      return { ok: false, status: 409, error: 'تصمیم قبلی هنوز در حال تطبیق است' };
    }
    if (action === 'approve' && receipt.amountMismatch && confirmAmountMismatch !== true) {
      return { ok: false, status: 409, error: 'اختلاف مبلغ و تعرفه باید توسط مدیر بررسی و تأیید شود' };
    }

    const ts = nowIso();
    const actorName = admin?.name || 'admin';
    const actorId = admin?.id || 'admin';
    const opId = makeOpId();

    if (decision.targetStatus === 'approved') {
      // Phase 1: Durable journal prepare in db before touching user state.
      receipt.decisionOp = {
        opId,
        action: 'approve',
        confirmedMismatch: Boolean(receipt.amountMismatch),
        targetStatus: 'approved',
        actorId,
        actorName,
        startedAt: ts,
        phase: 'prepared',
        durationDays: decision.durationDays,
        invoiceId: decision.invoiceId,
      };
      try {
        saveDb();
      } catch (err) {
        delete receipt.decisionOp;
        return { ok: false, status: 500, error: 'خطا در ثبت اولیه تصمیم در پایگاه داده', cause: err.message };
      }

      // Phase 2: Read & atomically update user state (strict — never swallow failures!).
      const currentState = readUserStateStrict(receipt.userId);
      if (currentState === UNREADABLE) {
        receipt.decisionOp.phase = 'failed_state_unreadable';
        receipt.decisionOp.failedAt = nowIso();
        try { saveDb(); } catch { /* best-effort journal update */ }
        return { ok: false, status: 500, error: 'فایل وضعیت کاربر قابل خواندن نیست؛ رسید در حالت انتظار باقی ماند' };
      }

      const { state: nextState } = applyApprovedReceiptToState(currentState, {
        receipt,
        tier: decision.tier,
        cycle: decision.cycle,
        durationDays: decision.durationDays,
        invoiceId: decision.invoiceId,
        adminName: actorName,
        nowIso: ts,
      });

      try {
        atomicWrite(stateFile(receipt.userId), JSON.stringify(nextState));
        invalidateStateCache?.(receipt.userId);
      } catch (err) {
        receipt.decisionOp.phase = 'failed_state_write';
        receipt.decisionOp.failedAt = nowIso();
        try { saveDb(); } catch { /* best-effort journal update */ }
        return { ok: false, status: 500, error: 'خطا در ثبت اشتراک کاربر؛ رسید تایید نشد', cause: err.message };
      }

      // Phase 3: Commit final approved status in db.
      receipt.status = 'approved';
      receipt.reviewedAt = ts;
      receipt.reviewedBy = actorName;
      receipt.reviewedById = actorId;
      receipt.invoiceId = decision.invoiceId;
      receipt.decisionOp.phase = 'committed';
      receipt.decisionOp.committedAt = ts;
      try {
        saveDb();
      } catch (err) {
        // Revert in-memory status to pending so recovery/retry can finish commit without double-granting.
        receipt.status = 'pending';
        receipt.decisionOp.phase = 'state_written_db_pending';
        return { ok: false, status: 500, error: 'اشتراک کاربر ثبت شد اما ذخیره نهایی رسید با خطا مواجه شد؛ مجدداً تلاش کنید', cause: err.message };
      }

      return {
        ok: true,
        status: 200,
        decisionStatus: 'approved',
        idempotent: false,
        tier: decision.tier,
        durationDays: decision.durationDays,
        invoiceId: decision.invoiceId,
        receipt,
      };
    }

    // Reject path: update user state first if present, then commit rejected status in db.
    const cleanReason = String(rejectReason || 'عدم تطابق فیش با مبلغ یا عدم احراز واریز').trim().slice(0, 300);
    const reasonCode = normalizeRejectReasonCode(rejectReasonCode);

    receipt.decisionOp = {
      opId,
      action: 'reject',
      targetStatus: 'rejected',
      actorId,
      actorName,
      startedAt: ts,
      phase: 'prepared',
      reasonCode,
      rejectReason: cleanReason,
    };
    try {
      saveDb();
    } catch (err) {
      delete receipt.decisionOp;
      return { ok: false, status: 500, error: 'خطا در ثبت اولیه رد رسید', cause: err.message };
    }

    const currentState = readUserStateStrict(receipt.userId);
    if (currentState === UNREADABLE) {
      receipt.decisionOp.phase = 'failed_state_unreadable';
      receipt.decisionOp.failedAt = nowIso();
      try { saveDb(); } catch { /* best-effort */ }
      return { ok: false, status: 500, error: 'فایل وضعیت کاربر قابل خواندن نیست؛ رد رسید متوقف شد' };
    }

    if (currentState) {
      const { state: nextState, changed } = applyRejectedReceiptToState(currentState, {
        receipt,
        rejectReason: cleanReason,
        nowIso: ts,
      });
      if (changed) {
        try {
          atomicWrite(stateFile(receipt.userId), JSON.stringify(nextState));
          invalidateStateCache?.(receipt.userId);
        } catch (err) {
          receipt.decisionOp.phase = 'failed_state_write';
          receipt.decisionOp.failedAt = nowIso();
          try { saveDb(); } catch { /* best-effort */ }
          return { ok: false, status: 500, error: 'خطا در بروزرسانی وضعیت کاربر هنگام رد رسید', cause: err.message };
        }
      }
    }

    receipt.status = 'rejected';
    receipt.rejectReason = cleanReason;
    receipt.rejectReasonCode = reasonCode;
    receipt.reviewedAt = ts;
    receipt.reviewedBy = actorName;
    receipt.reviewedById = actorId;
    receipt.decisionOp.phase = 'committed';
    receipt.decisionOp.committedAt = ts;
    try {
      saveDb();
    } catch (err) {
      receipt.status = 'pending';
      receipt.decisionOp.phase = 'state_written_db_pending';
      return { ok: false, status: 500, error: 'خطا در ذخیره نهایی رد رسید', cause: err.message };
    }

    return {
      ok: true,
      status: 200,
      decisionStatus: 'rejected',
      idempotent: false,
      reasonCode,
      receipt,
    };
  }

  /** Commit only decisions evidenced in the matching user's persisted state. */
  function recoverPendingDecisions() {
    const changes = [];
    for (const receipt of db.subscriptionReceipts || []) {
      const op = receipt?.decisionOp;
      if (receipt?.status !== 'pending' || !['prepared', 'state_written_db_pending'].includes(op?.phase)) continue;
      const state = readUserStateStrict(receipt.userId);
      if (!state || state === UNREADABLE) continue;
      const paid = hasReceiptBeenAppliedToState(state, receipt);
      const rejected = op.action === 'reject' && op.opId && !paid && rejectionRecorded(state, receipt);
      if (!rejected && !(op.action === 'approve' && paid)) continue;
      const fields = rejected
        ? { status: 'rejected', rejectReason: op.rejectReason, rejectReasonCode: op.reasonCode }
        : { status: 'approved', invoiceId: op.invoiceId };
      changes.push({ receipt, before: { ...receipt }, fields: {
        ...fields, reviewedAt: op.startedAt || nowIso(), reviewedBy: op.actorName || 'recovery',
        reviewedById: op.actorId || 'recovery', decisionOp: { ...op, phase: 'committed', recoveredAt: nowIso() },
      } });
    }
    if (changes.length) {
      for (const item of changes) Object.assign(item.receipt, item.fields);
      try { saveDb(); } catch (error) {
        for (const { receipt, fields, before } of changes) {
          for (const key of Object.keys(fields)) delete receipt[key];
          Object.assign(receipt, before);
        }
        throw error;
      }
    }
    return { recovered: changes.length };
  }

  /** Read-only reconciliation report across all receipts (B01.5). */
  function reconcileReceipts() {
    return reconcileReceiptsReport({
      receipts: db.subscriptionReceipts || [],
      readUserState: userId => {
        const s = readUserStateStrict(userId);
        return s === UNREADABLE ? null : s;
      },
    });
  }

  if (recoverOnInit) {
    try { recoverPendingDecisions(); } catch { log.error('Billing decision recovery failed'); }
  }

  return {
    quoteSubscription,
    reviewReceipt,
    recoverPendingDecisions,
    reconcileReceipts,
  };
}
