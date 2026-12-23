/* Pure receipt decision state machine & read-only reconciliation (B01 & B02).
   Zero req/res/fs dependencies — deterministic and directly unit-testable. */

import { CYCLE_SPECS, normalizeCycleId, normalizeTierId } from './quote.js';

export const FINAL_RECEIPT_STATUSES = Object.freeze(new Set(['approved', 'rejected']));

export const REJECT_REASON_CODES = Object.freeze({
  AMOUNT_MISMATCH: 'amount_mismatch',
  UNVERIFIED_TRANSFER: 'unverified_transfer',
  DUPLICATE_RECEIPT: 'duplicate_receipt',
  INVALID_IMAGE: 'invalid_image',
  OTHER: 'other',
});

/** Deterministic, clock-independent invoice ID bound to the receipt ID (B02.2). */
export function invoiceIdForReceipt(receiptId) {
  const safe = String(receiptId || '').replace(/[^A-Za-z0-9_-]/g, '');
  return `inv_${safe}`;
}

export function normalizeRejectReasonCode(code) {
  const val = String(code || '').trim().toLowerCase();
  return Object.values(REJECT_REASON_CODES).includes(val) ? val : REJECT_REASON_CODES.OTHER;
}

/**
 * Evaluate a review transition against a receipt's current state (B02).
 * Returns one of:
 *  - { kind: 'invalid', status: 400, error }
 *  - { kind: 'conflict', status: 409, error, currentStatus }
 *  - { kind: 'idempotent', status: 200, targetStatus }
 *  - { kind: 'transition', targetStatus, tier, cycle, durationDays, invoiceId }
 */
export function evaluateReceiptDecision(receipt, action) {
  if (!receipt || typeof receipt !== 'object') {
    return { kind: 'invalid', status: 404, error: 'رسید یافت نشد' };
  }
  if (action !== 'approve' && action !== 'reject') {
    return { kind: 'invalid', status: 400, error: 'عملیات نامعتبر است' };
  }

  const targetStatus = action === 'approve' ? 'approved' : 'rejected';
  const currentStatus = receipt.status || 'pending';

  if (FINAL_RECEIPT_STATUSES.has(currentStatus)) {
    if (currentStatus === targetStatus) {
      return { kind: 'idempotent', status: 200, targetStatus };
    }
    return {
      kind: 'conflict',
      status: 409,
      currentStatus,
      error: 'این رسید قبلاً نهایی شده است و تغییر به تصمیم متناقض مجاز نیست',
    };
  }

  const tier = normalizeTierId(receipt.tier || 'plus');
  const cycle = normalizeCycleId(receipt.cycle || 'monthly');
  const baseDays = Number(receipt.durationDays) > 0
    ? Math.round(Number(receipt.durationDays))
    : (CYCLE_SPECS[cycle]?.durationDays || 30);
  const bonusDays = Math.max(0, Math.round(Number(receipt.bonusDays) || 0));
  const durationDays = baseDays + bonusDays;

  return {
    kind: 'transition',
    targetStatus,
    tier,
    cycle,
    durationDays,
    invoiceId: invoiceIdForReceipt(receipt.id),
  };
}

/** Check whether a user's state already reflects an approved receipt (idempotency & crash recovery). */
export function hasReceiptBeenAppliedToState(uState, receipt) {
  const invoices = uState?.subscription?.invoices;
  if (!Array.isArray(invoices)) return false;
  const expectedInvoiceId = invoiceIdForReceipt(receipt.id);
  return invoices.some(inv =>
    inv && inv.status === 'paid' && (
      inv.id === expectedInvoiceId ||
      inv.receiptId === receipt.id ||
      (receipt.invoiceId && inv.id === receipt.invoiceId)
    )
  );
}

/** Apply an approved receipt to a cloned user state object (pure). */
export function applyApprovedReceiptToState(uState, { receipt, tier, cycle, durationDays, invoiceId, adminName, nowIso }) {
  const next = uState && typeof uState === 'object' ? { ...uState } : { unit: 'kg' };
  const prevSub = next.subscription && typeof next.subscription === 'object' ? next.subscription : {};

  // Crash-recovery guard: never add days twice if the invoice was already committed to user state.
  if (hasReceiptBeenAppliedToState(next, receipt)) {
    return { state: next, alreadyApplied: true };
  }

  const billedAmount = Number.isFinite(Number(receipt.expectedAmount))
    ? Number(receipt.expectedAmount)
    : (Number(receipt.amount) || 0);

  const invoice = {
    id: invoiceId,
    receiptId: receipt.id,
    title: `اشتراک ${tier === 'premium' ? 'پریمیوم' : 'پلاس'} (${cycle === 'halfYear' ? '۶ ماهه' : 'ماهانه'}) - تایید فیش`,
    date: nowIso.slice(0, 10),
    amount: billedAmount,
    declaredAmount: Number(receipt.declaredAmount ?? receipt.amount) || 0,
    status: 'paid',
    refId: receipt.refNumber,
  };

  const prevInvoices = Array.isArray(prevSub.invoices) ? prevSub.invoices : [];
  const filteredInvoices = prevInvoices.filter(
    i => i && i.id !== invoiceId && i.id !== receipt.id && i.receiptId !== receipt.id && i.refId !== receipt.refNumber
  );

  const nextSub = {
    ...prevSub,
    tier,
    cycle,
    daysLeft: Math.max(0, Number(prevSub.daysLeft) || 0) + durationDays,
    periodDays: durationDays,
    status: 'active',
    autoRenew: false,
    updatedByAdmin: adminName,
    updatedAt: nowIso,
    invoices: [invoice, ...filteredInvoices],
  };
  if (nextSub.pendingReceipt?.id === receipt.id) delete nextSub.pendingReceipt;

  next.subscription = nextSub;
  next._rev = (Number(next._rev) || 0) + 1;
  return { state: next, alreadyApplied: false };
}

/** Apply a rejected receipt to a cloned user state object (pure). */
export function applyRejectedReceiptToState(uState, { receipt, rejectReason, nowIso }) {
  if (!uState || typeof uState !== 'object' || !uState.subscription) {
    return { state: uState, changed: false };
  }
  const next = { ...uState, subscription: { ...uState.subscription } };
  let changed = false;

  if (Array.isArray(next.subscription.invoices)) {
    next.subscription.invoices = next.subscription.invoices.map(inv => {
      if (inv && inv.status !== 'paid' && (inv.id === receipt.id || inv.receiptId === receipt.id || (receipt.refNumber && !inv.receiptId && inv.refId === receipt.refNumber))) {
        if (inv.status !== 'rejected') changed = true;
        return { ...inv, status: 'rejected', receiptId: receipt.id, reviewOpId: receipt.decisionOp?.opId };
      }
      return inv;
    });
  }

  if (next.subscription.pendingReceipt?.id === receipt.id) {
    if (next.subscription.pendingReceipt.status !== 'rejected') changed = true;
    next.subscription.pendingReceipt = {
      ...next.subscription.pendingReceipt,
      status: 'rejected',
      rejectReason,
      reviewOpId: receipt.decisionOp?.opId,
      reviewedAt: nowIso,
    };
  }

  if (changed) {
    next._rev = (Number(next._rev) || 0) + 1;
  }
  return { state: next, changed };
}

/** Read-only reconciliation report across receipts and user states (B01.5). Never mutates data. */
export function reconcileReceiptsReport({ receipts = [], readUserState }) {
  const discrepancies = [];
  for (const r of receipts) {
    if (!r || !r.id) continue;
    const uState = readUserState(r.userId);
    if (r.decisionOp && r.decisionOp.phase === 'prepared') {
      discrepancies.push({ receiptId: r.id, userId: r.userId, issue: 'pending_journal_op', status: r.status });
    }
    if (Number.isFinite(Number(r.expectedAmount)) && Number.isFinite(Number(r.declaredAmount)) && r.expectedAmount !== r.declaredAmount) {
      discrepancies.push({ receiptId: r.id, userId: r.userId, issue: 'amount_mismatch', expectedAmount: r.expectedAmount, declaredAmount: r.declaredAmount });
    }
    if (r.status === 'approved') {
      if (!uState || typeof uState !== 'object') {
        discrepancies.push({ receiptId: r.id, userId: r.userId, issue: 'missing_user_state' });
      } else if (!hasReceiptBeenAppliedToState(uState, r)) {
        discrepancies.push({ receiptId: r.id, userId: r.userId, issue: 'approved_without_invoice' });
      }
    }
  }
  return { totalChecked: receipts.length, discrepancyCount: discrepancies.length, discrepancies };
}
