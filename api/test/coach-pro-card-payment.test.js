/* Coach PRO subscription via card-to-card payment slip flow.
 * Tests coach request submission, pending state retrieval, cancellation,
 * and admin approval/rejection and bank info configuration.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

const { coachManagementRoutes } = await import('../modules/coach/management.js');
const { adminCoachesRoutes } = await import('../modules/admin/coaches.js');

function setup(initialState = {}) {
  const db = {
    coaches: [
      { id: 'c1', name: 'سارا احمدی', phone: '09123456789', subscription: { tier: 'pay_per_send', status: 'free' } }
    ],
    coachSubscriptionRequests: initialState.coachSubscriptionRequests || [],
    coachPackageConfig: initialState.coachPackageConfig || {
      pricing: { proMonthly: { base: 290000 }, proHalfYear: { totalBase: 1450000 } },
      bankInfo: { bankName: 'بانک سامان', cardNumber: '6219861012345678', cardHolder: 'شرکت بیوپاد', shabaNumber: 'IR120560000000000000000000' }
    }
  };

  const coachRoutes = coachManagementRoutes({
    db,
    json: (res, status, body) => { res.status = status; res.body = body; return res; },
    readSession: () => ({ id: 'u_coach', coachId: 'c1' }),
    readBody: req => Promise.resolve(req.body || {}),
    readState: () => null,
    atomicWrite: () => {},
    stateFile: id => id,
    saveDb: () => {},
    text: s => String(s || '').trim(),
    crypto: { randomBytes: () => Buffer.from('abcd1234', 'hex') },
  });

  const adminRoutes = adminCoachesRoutes({
    db,
    json: (res, status, body) => { res.status = status; res.body = body; return res; },
    readBody: req => Promise.resolve(req.body || {}),
    requireAdmin: () => ({ name: 'مدیر کل' }),
    saveDb: () => {},
    audit: () => {},
    crypto: { randomBytes: () => Buffer.from('abcd1234', 'hex') },
    normalizeCoachCertificates: v => v,
    normalizeCoachGallery: v => v,
    sessions: {},
    text: s => String(s || '').trim(),
  });

  return { db, coachRoutes, adminRoutes, coach: db.coaches[0] };
}

const call = (routes, path, req = {}) => {
  const res = {};
  if (!routes[path]) {
    throw new Error(`Route ${path} not found`);
  }
  return routes[path]({ body: req.body || {}, url: req.url || path }, res).then(() => res);
};

test('coach can submit card-to-card PRO subscription request', async () => {
  const { db, coachRoutes } = setup();

  const res = await call(coachRoutes, 'POST /api/coach/subscription/request-pro', {
    body: {
      cycle: 'monthly',
      amount: 290000,
      receiptImage: 'data:image/png;base64,fakeimage',
      refNumber: 'TX-987654',
      note: 'واریز از کارت سامان'
    }
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(db.coachSubscriptionRequests.length, 1);
  const req = db.coachSubscriptionRequests[0];
  assert.equal(req.coachId, 'c1');
  assert.equal(req.cycle, 'monthly');
  assert.equal(req.amount, 290000);
  assert.equal(req.status, 'pending');
  assert.equal(req.refNumber, 'TX-987654');
});

test('coach cannot submit multiple pending requests', async () => {
  const { coachRoutes } = setup({
    coachSubscriptionRequests: [
      { id: 'req_1', coachId: 'c1', status: 'pending', createdAt: new Date().toISOString() }
    ]
  });

  const res = await call(coachRoutes, 'POST /api/coach/subscription/request-pro', {
    body: { cycle: 'monthly', refNumber: '123' }
  });

  assert.equal(res.status, 409);
  assert.equal(res.body.ok, false);
});

test('coach can fetch active pending request', async () => {
  const { coachRoutes } = setup({
    coachSubscriptionRequests: [
      { id: 'req_1', coachId: 'c1', status: 'pending', refNumber: 'TX-111', createdAt: new Date().toISOString() }
    ]
  });

  const res = await call(coachRoutes, 'GET /api/coach/subscription/my-request');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.request.id, 'req_1');
});

test('coach can cancel a pending request', async () => {
  const { db, coachRoutes } = setup({
    coachSubscriptionRequests: [
      { id: 'req_1', coachId: 'c1', status: 'pending', createdAt: new Date().toISOString() }
    ]
  });

  const res = await call(coachRoutes, 'POST /api/coach/subscription/cancel-request', {
    body: { requestId: 'req_1' }
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(db.coachSubscriptionRequests[0].status, 'cancelled');
});

test('admin can list and review coach subscription requests', async () => {
  const { db, adminRoutes, coach } = setup({
    coachSubscriptionRequests: [
      {
        id: 'req_1',
        coachId: 'c1',
        coachName: 'سارا احمدی',
        cycle: 'monthly',
        amount: 290000,
        refNumber: 'TX-12345',
        status: 'pending',
        createdAt: new Date().toISOString()
      }
    ]
  });

  // 1. List requests
  const listRes = await call(adminRoutes, 'GET /api/admin/coach-subscriptions/requests');
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.requests.length, 1);

  // 2. Approve request
  const reviewRes = await call(adminRoutes, 'POST /api/admin/coach-subscriptions/review', {
    body: { requestId: 'req_1', action: 'approve' }
  });

  assert.equal(reviewRes.status, 200);
  assert.equal(reviewRes.body.ok, true);
  assert.equal(db.coachSubscriptionRequests[0].status, 'approved');
  assert.equal(coach.subscription.tier, 'pro');
  assert.equal(coach.subscription.status, 'active');
  assert.equal(coach.subscription.cycle, 'monthly');
  assert.ok(coach.subscription.expiresAt);
  assert.equal(coach.subscription.events[0].type, 'purchase');
  assert.equal(coach.subscription.events[0].source, 'card_to_card');
});

test('admin can reject a coach subscription request with reason', async () => {
  const { db, adminRoutes, coach } = setup({
    coachSubscriptionRequests: [
      {
        id: 'req_1',
        coachId: 'c1',
        coachName: 'سارا احمدی',
        cycle: 'monthly',
        amount: 290000,
        refNumber: 'TX-12345',
        status: 'pending',
        createdAt: new Date().toISOString()
      }
    ]
  });

  const reviewRes = await call(adminRoutes, 'POST /api/admin/coach-subscriptions/review', {
    body: { requestId: 'req_1', action: 'reject', rejectReason: 'تصویر ناخوانا است' }
  });

  assert.equal(reviewRes.status, 200);
  assert.equal(reviewRes.body.ok, true);
  assert.equal(db.coachSubscriptionRequests[0].status, 'rejected');
  assert.equal(db.coachSubscriptionRequests[0].rejectReason, 'تصویر ناخوانا است');
  assert.equal(coach.subscription.tier, 'pay_per_send'); // Not upgraded
});

test('admin can update bank info in coach package config', async () => {
  const { db, adminRoutes } = setup();

  const res = await call(adminRoutes, 'POST /api/admin/coach-packages/bank-info', {
    body: {
      bankName: 'بانک پاسارگاد',
      cardNumber: '5022291012345678',
      cardHolder: 'شایان اصفهانی زاده',
      shabaNumber: 'IR980570000000000000000000'
    }
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(db.coachPackageConfig.bankInfo.bankName, 'بانک پاسارگاد');
  assert.equal(db.coachPackageConfig.bankInfo.cardNumber, '5022291012345678');
});
