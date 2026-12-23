import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { billingRoutes } from '../modules/billing/routes.js';
import { coachBillingRoutes } from '../modules/coach/management-billing.js';

function makeRes() {
  return { status: 0, body: null };
}

function json(res, status, obj) {
  res.status = status;
  res.body = obj;
}

function makeReq(url, { body = {}, session = null } = {}) {
  return { url, _body: body, _session: session };
}

test('GET /api/subscription/receipt-request/my rejects unauthenticated callers and never leaks receipts', async () => {
  const db = { subscriptionReceipts: [{ id: 'srec_1', userId: 'u_secret', userPhone: '09120000000' }] };
  const routes = billingRoutes({
    UNREADABLE: Symbol('unreadable'),
    atomicWrite: () => {},
    audit: () => {},
    crypto,
    db,
    json,
    readBody: async req => req._body,
    readSession: req => req._session,
    readStateStrict: () => null,
    saveDb: () => {},
    stateFile: () => '',
    text: v => String(v ?? ''),
  });

  const res = makeRes();
  await routes['GET /api/subscription/receipt-request/my'](makeReq('/api/subscription/receipt-request/my'), res);
  assert.equal(res.status, 401);
  assert.equal(res.body?.requests, undefined);
});

test('POST /api/coupons/redeem requires auth, enforces expiry/maxUses, and recomputes discount server-side', async () => {
  const db = {
    coupons: [
      { code: 'SAVE20', active: true, discountType: 'percent', discountValue: 20, maxUses: 1, usedCount: 0, redeemedBy: [] },
      { code: 'OLD', active: true, discountType: 'percent', discountValue: 50, expiresAt: '2020-01-01T00:00:00.000Z', redeemedBy: [] },
    ],
  };
  const routes = billingRoutes({
    UNREADABLE: Symbol('unreadable'),
    atomicWrite: () => {},
    audit: () => {},
    crypto,
    db,
    json,
    readBody: async req => req._body,
    readSession: req => req._session,
    readStateStrict: () => null,
    saveDb: () => {},
    stateFile: () => '',
    text: v => String(v ?? ''),
  });

  // Unauthenticated blocked
  let res = makeRes();
  await routes['POST /api/coupons/redeem'](makeReq('/api/coupons/redeem', { body: { code: 'SAVE20' } }), res);
  assert.equal(res.status, 401);

  // Expired blocked
  res = makeRes();
  await routes['POST /api/coupons/redeem'](makeReq('/api/coupons/redeem', { body: { code: 'OLD' }, session: { id: 'u1', name: 'Ali' } }), res);
  assert.equal(res.status, 400);

  // Discount recomputed server-side (ignores client's fake 999999)
  res = makeRes();
  await routes['POST /api/coupons/redeem'](makeReq('/api/coupons/redeem', {
    body: { code: 'SAVE20', orderAmount: 100000, discountAmount: 999999 },
    session: { id: 'u1', name: 'Ali' },
  }), res);
  assert.equal(res.status, 200);
  assert.equal(res.body.discountAmount, 20000);

  // Max uses enforced
  res = makeRes();
  await routes['POST /api/coupons/redeem'](makeReq('/api/coupons/redeem', {
    body: { code: 'SAVE20', orderAmount: 100000 },
    session: { id: 'u2', name: 'Sara' },
  }), res);
  assert.equal(res.status, 400);
});

test('POST /api/subscription/receipt-request ignores client-spoofed userId and requires auth', async () => {
  const db = { subscriptionReceipts: [] };
  const routes = billingRoutes({
    UNREADABLE: Symbol('unreadable'),
    atomicWrite: () => {},
    audit: () => {},
    crypto,
    db,
    json,
    readBody: async req => req._body,
    readSession: req => req._session,
    readStateStrict: () => null,
    saveDb: () => {},
    stateFile: () => '',
    text: v => String(v ?? ''),
  });

  let res = makeRes();
  await routes['POST /api/subscription/receipt-request'](makeReq('/api/subscription/receipt-request', {
    body: { refNumber: '12345', amount: 100000 },
  }), res);
  assert.equal(res.status, 401);

  res = makeRes();
  await routes['POST /api/subscription/receipt-request'](makeReq('/api/subscription/receipt-request', {
    body: { refNumber: '12345', amount: 100000, userId: 'victim' },
    session: { id: 'real_user', name: 'Reza', phone: '09121111111' },
  }), res);
  assert.equal(res.status, 200);
  assert.equal(res.body.request.userId, 'real_user');
});

test('coach billing routes enforce auth, block IDOR, block self-upgrade to PRO, and ignore client amount', async () => {
  const db = {
    coaches: [
      { id: 'c1', userId: 'u_c1', name: 'Coach 1', phone: '09120000001' },
      { id: 'c2', userId: 'u_c2', name: 'Coach 2', phone: '09120000002' },
    ],
    coachPackageConfig: {
      festival: { active: true },
      pricing: { proMonthly: { base: 290000, festival: 232000 } },
    },
    coachSubscriptionRequests: [],
  };
  const routes = coachBillingRoutes({
    crypto, db, json,
    readBody: async req => req._body,
    readSession: req => req._session,
    saveDb: () => {},
    text: v => String(v ?? ''),
  });

  // 1. Unauthenticated blocked
  let res = makeRes();
  await routes['POST /api/coach/subscription/upgrade'](makeReq('/api/coach/subscription/upgrade', { body: { coachId: 'c1', tier: 'pro' } }), res);
  assert.equal(res.status, 401);

  // 2. Cross-coach IDOR blocked
  res = makeRes();
  await routes['GET /api/coach/my-subscription'](makeReq('/api/coach/my-subscription?coachId=c1', { session: { id: 'u_c2', coachId: 'c2' } }), res);
  assert.equal(res.status, 403);

  // 3. Coach self-upgrade to PRO without admin blocked
  res = makeRes();
  await routes['POST /api/coach/subscription/upgrade'](makeReq('/api/coach/subscription/upgrade', {
    body: { coachId: 'c1', tier: 'pro', cycle: 'halfYear' },
    session: { id: 'u_c1', coachId: 'c1' },
  }), res);
  assert.equal(res.status, 403);

  // 4. Request-PRO ignores spoofed body.amount and uses server pricing
  res = makeRes();
  await routes['POST /api/coach/subscription/request-pro'](makeReq('/api/coach/subscription/request-pro', {
    body: { coachId: 'c1', cycle: 'monthly', amount: 1 },
    session: { id: 'u_c1', coachId: 'c1' },
  }), res);
  assert.equal(res.status, 200);
  assert.equal(res.body.request.amount, 232000);
});
