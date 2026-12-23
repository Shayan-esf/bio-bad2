/* Comprehensive tests for B01 (two-store receipt durability & crash recovery),
   B02 (idempotency, 409 conflicts, clock-independent invoice IDs),
   B03 (server-authoritative subscription quote & coupon pricing),
   and P03 (bounded pagination on admin subscription receipts). */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { calculateSubscriptionQuote } from '../modules/billing/lib/quote.js';
import { invoiceIdForReceipt } from '../modules/billing/lib/receipt-decision.js';
import { createBillingService } from '../modules/billing/service.js';
import { billingRoutes } from '../modules/billing/routes.js';
import { adminSubscriptionsRoutes } from '../modules/admin/subscriptions.js';

const UNREADABLE = Symbol('unreadable');

function makeHarness({
  receipts = [],
  states = new Map(),
  subscriptions = null,
  coupons = [],
  failOnSaveCall = null,
  failOnAtomicWrite = false,
  fixedNow = Date.parse('2026-12-23T12:00:00.000Z'),
} = {}) {
  const db = { subscriptionReceipts: receipts, subscriptions, coupons, users: [] };
  let saveCalls = 0;
  let invalidated = [];

  const service = createBillingService({
    UNREADABLE,
    crypto,
    db,
    now: () => fixedNow,
    stateFile: uid => `state-${uid}.json`,
    readState: uid => states.get(uid) ?? null,
    readStateStrict: uid => (states.has(uid) ? states.get(uid) : null),
    invalidateStateCache: uid => invalidated.push(uid),
    atomicWrite: (file, content) => {
      if (failOnAtomicWrite) throw new Error('ENOSPC: disk full');
      const uid = file.replace(/^state-/, '').replace(/\.json$/, '');
      states.set(uid, JSON.parse(content));
    },
    saveDb: () => {
      saveCalls++;
      if (failOnSaveCall && saveCalls === failOnSaveCall) {
        throw new Error('EIO: db write failed');
      }
    },
  });

  return { db, states, service, getSaveCalls: () => saveCalls, invalidated };
}

test('B01.1: atomicWrite failure aborts approval and keeps receipt pending (never silently approved)', () => {
  const receipt = { id: 'srec_fail1', userId: 'u1', tier: 'plus', cycle: 'monthly', amount: 99000, refNumber: 'REF-1', status: 'pending' };
  const states = new Map([['u1', { subscription: { tier: 'basic', daysLeft: 0, invoices: [] } }]]);
  const { service, states: st } = makeHarness({ receipts: [receipt], states, failOnAtomicWrite: true });

  const res = service.reviewReceipt({ receiptId: 'srec_fail1', action: 'approve', admin: { id: 'a1', name: 'Admin' } });
  assert.equal(res.ok, false);
  assert.equal(res.status, 500);
  assert.equal(receipt.status, 'pending');
  assert.equal(receipt.decisionOp.phase, 'failed_state_write');
  assert.equal(st.get('u1').subscription.daysLeft, 0);
});

test('B01.1: UNREADABLE user state aborts approval and reject cleanly', () => {
  const receipt = { id: 'srec_corrupt', userId: 'u_bad', tier: 'plus', cycle: 'monthly', amount: 99000, refNumber: 'REF-2', status: 'pending' };
  const states = new Map([['u_bad', UNREADABLE]]);
  const { service } = makeHarness({ receipts: [receipt], states });

  const approveRes = service.reviewReceipt({ receiptId: 'srec_corrupt', action: 'approve', admin: { id: 'a1', name: 'Admin' } });
  assert.equal(approveRes.ok, false);
  assert.equal(approveRes.status, 500);
  assert.equal(receipt.status, 'pending');

  const rejectRes = service.reviewReceipt({ receiptId: 'srec_corrupt', action: 'reject', admin: { id: 'a1', name: 'Admin' } });
  assert.equal(rejectRes.ok, false);
  assert.equal(rejectRes.status, 500);
  assert.equal(receipt.status, 'pending');
});

test('B01.1 + B01.4: crash between user-state write and final db save recovers without double-granting days', () => {
  const receipt = { id: 'srec_crash', userId: 'u2', tier: 'plus', cycle: 'monthly', amount: 99000, refNumber: 'REF-3', status: 'pending' };
  const states = new Map([['u2', { subscription: { tier: 'basic', daysLeft: 5, invoices: [] } }]]);
  // Call #1 is journal prepare, Call #2 is final commit -> fail Call #2 to simulate crash after user state write.
  const { service, states: st } = makeHarness({ receipts: [receipt], states, failOnSaveCall: 2 });

  const firstAttempt = service.reviewReceipt({ receiptId: 'srec_crash', action: 'approve', admin: { id: 'a1', name: 'Admin' } });
  assert.equal(firstAttempt.ok, false);
  assert.equal(firstAttempt.status, 500);
  assert.equal(receipt.status, 'pending');
  assert.equal(st.get('u2').subscription.daysLeft, 35); // 5 + 30 written to user state

  // Simulate server boot recovery: must commit receipt=approved without adding another 30 days.
  const rec = service.recoverPendingDecisions();
  assert.equal(rec.recovered, 1);
  assert.equal(receipt.status, 'approved');
  assert.equal(st.get('u2').subscription.daysLeft, 35);
});

test('B02: idempotent repeat approve/reject adds days at most once, and contradictory transitions return 409', () => {
  const r1 = { id: 'srec_idem1', userId: 'u3', tier: 'premium', cycle: 'halfYear', amount: 907200, expectedAmount: 907200, refNumber: 'REF-4', status: 'pending' };
  const r2 = { id: 'srec_idem2', userId: 'u3', tier: 'plus', cycle: 'monthly', amount: 99000, expectedAmount: 99000, refNumber: 'REF-5', status: 'pending' };
  const states = new Map([['u3', { subscription: { tier: 'basic', daysLeft: 0, invoices: [] } }]]);
  const { service, states: st, invalidated } = makeHarness({ receipts: [r1, r2], states });

  // First approve: grants 180 days
  const first = service.reviewReceipt({ receiptId: 'srec_idem1', action: 'approve', admin: { id: 'a1', name: 'Admin' } });
  assert.equal(first.ok, true);
  assert.equal(first.idempotent, false);
  assert.equal(st.get('u3').subscription.daysLeft, 180);
  assert.equal(invalidated.includes('u3'), true);

  // Repeat approve: idempotent, still 180 days!
  const second = service.reviewReceipt({ receiptId: 'srec_idem1', action: 'approve', admin: { id: 'a1', name: 'Admin' } });
  assert.equal(second.ok, true);
  assert.equal(second.idempotent, true);
  assert.equal(st.get('u3').subscription.daysLeft, 180);

  // Contradictory reject on approved receipt -> 409 Conflict
  const conflict1 = service.reviewReceipt({ receiptId: 'srec_idem1', action: 'reject', admin: { id: 'a1', name: 'Admin' } });
  assert.equal(conflict1.ok, false);
  assert.equal(conflict1.status, 409);

  // Reject r2 -> 200, repeat reject -> idempotent 200, then approve -> 409 Conflict
  const rej1 = service.reviewReceipt({ receiptId: 'srec_idem2', action: 'reject', rejectReason: 'مبلغ ناقص', rejectReasonCode: 'amount_mismatch', admin: { id: 'a1', name: 'Admin' } });
  assert.equal(rej1.ok, true);
  assert.equal(r2.rejectReasonCode, 'amount_mismatch');
  const rej2 = service.reviewReceipt({ receiptId: 'srec_idem2', action: 'reject', admin: { id: 'a1', name: 'Admin' } });
  assert.equal(rej2.ok, true);
  assert.equal(rej2.idempotent, true);
  const conflict2 = service.reviewReceipt({ receiptId: 'srec_idem2', action: 'approve', admin: { id: 'a1', name: 'Admin' } });
  assert.equal(conflict2.ok, false);
  assert.equal(conflict2.status, 409);

  // B02.2: Invoice IDs are deterministic & clock-independent
  assert.equal(invoiceIdForReceipt('srec_idem1'), 'inv_srec_idem1');
  assert.notEqual(invoiceIdForReceipt('srec_idem1'), invoiceIdForReceipt('srec_idem2'));
});

test('B01.5: reconcileReceipts reports discrepancies read-only without mutating data', () => {
  const receipts = [
    { id: 'srec_ok', userId: 'u_ok', status: 'approved', expectedAmount: 99000, declaredAmount: 99000 },
    { id: 'srec_orphan', userId: 'u_missing', status: 'approved', expectedAmount: 99000, declaredAmount: 50000 },
  ];
  const states = new Map([
    ['u_ok', { subscription: { invoices: [{ id: 'inv_srec_ok', receiptId: 'srec_ok', status: 'paid' }] } }],
  ]);
  const { service } = makeHarness({ receipts, states });

  const report = service.reconcileReceipts();
  assert.equal(report.totalChecked, 2);
  assert.ok(report.discrepancies.some(d => d.receiptId === 'srec_orphan' && d.issue === 'missing_user_state'));
  assert.ok(report.discrepancies.some(d => d.receiptId === 'srec_orphan' && d.issue === 'amount_mismatch'));
  assert.equal(report.discrepancies.some(d => d.receiptId === 'srec_ok'), false);
});

test('B03: calculateSubscriptionQuote handles tiers, cycles, coupons, minOrder, expiry, and custom tariffs', () => {
  const nowMs = Date.parse('2026-12-23T12:00:00.000Z');
  const coupons = [
    { code: 'PCT25', active: true, discountType: 'percent', discountValue: 25, bonusDays: 7 },
    { code: 'FIX50K', active: true, discountType: 'fixed', discountValue: 50000, minOrderAmount: 100000 },
    { code: 'EXPIRED', active: true, discountType: 'percent', discountValue: 10, expiresAt: '2026-01-01T00:00:00.000Z' },
  ];

  // Default monthly plus
  const q1 = calculateSubscriptionQuote({ tier: 'plus', cycle: 'monthly', coupons, nowMs });
  assert.equal(q1.ok, true);
  assert.equal(q1.expectedAmount, 99000);
  assert.equal(q1.durationDays, 30);

  // Half-year premium + percent coupon + bonusDays
  const q2 = calculateSubscriptionQuote({ tier: 'premium', cycle: 'halfYear', couponCode: 'PCT25', coupons, nowMs });
  assert.equal(q2.ok, true);
  assert.equal(q2.baseAmount, 907200);
  assert.equal(q2.discountAmount, 226800);
  assert.equal(q2.expectedAmount, 680400);
  assert.equal(q2.bonusDays, 7);

  // Basic free tier -> 0
  const qFree = calculateSubscriptionQuote({ tier: 'basic', cycle: 'monthly', coupons, nowMs });
  assert.equal(qFree.ok, true);
  assert.equal(qFree.expectedAmount, 0);

  // Min order enforced
  const qMin = calculateSubscriptionQuote({ tier: 'plus', cycle: 'monthly', couponCode: 'FIX50K', coupons, nowMs });
  assert.equal(qMin.ok, false);
  assert.equal(qMin.code, 'COUPON_MIN_ORDER');

  // Expired rejected
  const qExp = calculateSubscriptionQuote({ tier: 'plus', cycle: 'monthly', couponCode: 'EXPIRED', coupons, nowMs });
  assert.equal(qExp.ok, false);
  assert.equal(qExp.code, 'COUPON_EXPIRED');

  // Custom admin tariff overrides default
  const customCfg = { version: '2026-winter', tiers: { plus: { monthlyPrice: 120000, halfYearPrice: 600000 } } };
  const qCustom = calculateSubscriptionQuote({ subscriptionsConfig: customCfg, tier: 'plus', cycle: 'monthly', coupons, nowMs });
  assert.equal(qCustom.ok, true);
  assert.equal(qCustom.expectedAmount, 120000);
  assert.equal(qCustom.tariffVersion, '2026-winter');
});

test('B03 + P03 + S02: routes use server tariff, flag amountMismatch, paginate admin receipts, and redact audit reason', async () => {
  const db = {
    subscriptions: { version: 'v2', tiers: { plus: { monthlyPrice: 100000, halfYearPrice: 500000 } } },
    coupons: [{ code: 'OFF10', active: true, discountType: 'percent', discountValue: 10 }],
    subscriptionReceipts: [],
  };
  const states = new Map([['u1', { subscription: { tier: 'basic', daysLeft: 0, invoices: [] } }]]);
  const auditLogs = [];

  const billingService = createBillingService({
    UNREADABLE,
    crypto,
    db,
    stateFile: uid => `state-${uid}.json`,
    readState: uid => states.get(uid) ?? null,
    readStateStrict: uid => states.get(uid) ?? null,
    atomicWrite: (f, c) => states.set(f.replace(/^state-/, '').replace(/\.json$/, ''), JSON.parse(c)),
    saveDb: () => {},
  });

  const makeRes = () => ({ status: 0, body: null });
  const json = (res, s, b) => { res.status = s; res.body = b; };

  const bRoutes = billingRoutes({
    UNREADABLE,
    atomicWrite: () => {},
    audit: (req, ev, f) => auditLogs.push({ ev, ...f }),
    crypto,
    db,
    json,
    readBody: async req => req._body,
    readSession: req => req._session,
    readStateStrict: uid => states.get(uid) ?? null,
    saveDb: () => {},
    stateFile: uid => `state-${uid}.json`,
    text: v => String(v ?? ''),
  });

  // 1. Coupon validate ignores client spoofed originalAmount=1 when tier is provided
  let res = makeRes();
  await bRoutes['POST /api/coupons/validate']({
    _body: { code: 'OFF10', tier: 'plus', cycle: 'monthly', originalAmount: 1 },
  }, res);
  assert.equal(res.status, 200);
  assert.equal(res.body.serverPriced, true);
  assert.equal(res.body.baseAmount, 100000);
  assert.equal(res.body.finalAmount, 90000);

  // 2. Receipt request flags amountMismatch when user declares 50000 instead of expected 90000
  res = makeRes();
  await bRoutes['POST /api/subscription/receipt-request']({
    _body: { tier: 'plus', cycle: 'monthly', amount: 50000, refNumber: 'TRK-MISMATCH', couponCode: 'OFF10' },
    _session: { id: 'u1', name: 'Ali', phone: '09120000000' },
  }, res);
  assert.equal(res.status, 200);
  assert.equal(res.body.request.expectedAmount, 90000);
  assert.equal(res.body.request.declaredAmount, 50000);
  assert.equal(res.body.request.amountMismatch, true);
  assert.equal(res.body.request.tariffVersion, 'v2');

  // 3. Admin receipts pagination (P03) & structured audit reasonCode (S02)
  db.subscriptionReceipts.push(
    { id: 'srec_old1', userId: 'u1', status: 'pending', createdAt: '2026-12-20T10:00:00.000Z' },
    { id: 'srec_old2', userId: 'u1', status: 'approved', createdAt: '2026-12-21T10:00:00.000Z' }
  );
  const aRoutes = adminSubscriptionsRoutes({
    atomicWrite: () => {},
    audit: (req, ev, f) => auditLogs.push({ ev, ...f }),
    billingService,
    db,
    json,
    readBody: async req => req._body,
    readState: uid => states.get(uid) ?? null,
    requireAdmin: () => ({ id: 'adm1', name: 'Admin' }),
    saveDb: () => {},
    stateFile: uid => `state-${uid}.json`,
  });

  res = makeRes();
  await aRoutes['GET /api/admin/subscription-receipts']({ url: '/api/admin/subscription-receipts?limit=2&offset=0' }, res);
  assert.equal(res.status, 200);
  assert.equal(res.body.receipts.length, 2);
  assert.equal(res.body.total, 3);
  assert.equal(res.body.hasMore, true);

  // Reject with free-text containing sensitive words -> audit log only records structured reasonCode!
  const targetId = db.subscriptionReceipts[0].id;
  res = makeRes();
  await aRoutes['POST /api/admin/subscription-receipts/review']({
    _body: { receiptId: targetId, action: 'reject', rejectReason: 'کارت 6037991122334455 مطابقت نداشت', rejectReasonCode: 'amount_mismatch' },
  }, res);
  assert.equal(res.status, 200);
  const rejectAudit = auditLogs.find(a => a.ev === 'admin.subscription_receipt.rejected');
  assert.ok(rejectAudit);
  assert.ok(rejectAudit.msg.includes('reasonCode=amount_mismatch'));
  assert.equal(rejectAudit.msg.includes('6037991122334455'), false);
});
