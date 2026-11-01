import test from 'node:test';
import assert from 'node:assert/strict';
import { tempData } from './helpers.mjs';

tempData();
const { membershipRoutes } = await import('../modules/membership/routes.js');

function harness(user = { id: 'u_member_1' }) {
  const routes = membershipRoutes({
    json: (res, status, body) => { res.status = status; res.body = body; },
    readBody: async req => req.body || {},
    readSession: () => user
  });
  const call = async (key, body, url = 'http://localhost' + key.split(' ')[1]) => {
    const res = {};
    const routeFn = routes[key.split('?')[0]];
    if (!routeFn) throw new Error(`No route for ${key}`);
    await routeFn({ body, url }, res);
    return res;
  };
  return { call, routes };
}

test('membership routes require authentication', async () => {
  const { call } = harness(null);
  const r = await call('GET /api/membership');
  assert.equal(r.status, 401);
  assert.equal(r.body.ok, false);
});

test('GET /api/membership returns null for fresh user without membership', async () => {
  const { call } = harness({ id: 'u_fresh_2' });
  const r = await call('GET /api/membership');
  assert.equal(r.status, 200);
  assert.equal(r.body.ok, true);
  assert.equal(r.body.membership, null);
});

test('POST /api/membership saves self-declared membership', async () => {
  const { call } = harness({ id: 'u_user_99' });
  const memData = {
    gymName: 'باشگاه انقلاب',
    planName: 'پکیج بدنسازی ۱۶ جلسه‌ای',
    totalSessions: 16,
    startDate: '2026-10-01',
    endDate: '2026-11-01',
    issuedBy: 'self'
  };

  const postRes = await call('POST /api/membership', { membership: memData });
  assert.equal(postRes.status, 200);
  assert.equal(postRes.body.ok, true);
  assert.equal(postRes.body.membership.gymName, 'باشگاه انقلاب');
  assert.equal(postRes.body.membership.issuedBy, 'self');

  const getRes = await call('GET /api/membership');
  assert.equal(getRes.status, 200);
  assert.equal(getRes.body.membership.totalSessions, 16);
});

test('DELETE /api/membership clears membership', async () => {
  const { call } = harness({ id: 'u_user_99' });
  const delRes = await call('DELETE /api/membership');
  assert.equal(delRes.status, 200);
  assert.equal(delRes.body.membership, null);

  const getRes = await call('GET /api/membership');
  assert.equal(getRes.body.membership, null);
});

test('POST /api/membership/notify-expiry triggers notification successfully', async () => {
  let pushPayload = null;
  const routes = membershipRoutes({
    json: (res, status, body) => { res.status = status; res.body = body; },
    readBody: async req => req.body || {},
    readSession: () => ({ id: 'u_user_99' }),
    sendPush: async (uid, payload) => { pushPayload = { uid, payload }; }
  });
  const res = {};
  await routes['POST /api/membership/notify-expiry']({
    body: { daysRemaining: 2, remainingSessions: 1, gymName: 'اکسیژن' }
  }, res);

  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.sent, true);
  assert.equal(pushPayload.uid, 'u_user_99');
  assert.match(pushPayload.payload.body, /۲ روز/);
});

