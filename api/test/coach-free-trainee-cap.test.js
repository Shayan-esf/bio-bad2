/* The free-tier trainee cap: a pay-per-send coach is bounded on how many athletes the roster
 * may hold, while PRO is uncapped. Approving a student request is the moment an athlete joins
 * the roster, so the cap is pinned there. */

import test from 'node:test';
import assert from 'node:assert/strict';

const { coachManagementRoutes } = await import('../modules/coach/management.js');

function setup({ tier = 'pay_per_send', trainees = [], cap } = {}) {
  const db = {
    coaches: [{ id: 'c1', name: 'مربی', userId: 'u_coach', subscription: { tier, expiresAt: null } }],
    trainees,
    coachRequests: [{ id: 'r1', coachId: 'c1', userId: 'u_new', userName: 'شاگرد تازه', status: 'pending' }],
  };
  if (cap !== undefined) db.coachPackageConfig = { freeQuota: { trainees: cap } };

  const routes = coachManagementRoutes({
    db,
    json: (res, status, body) => { res.status = status; res.body = body; return res; },
    readSession: () => ({ id: 'u_coach', coachId: 'c1' }),
    readBody: req => Promise.resolve(req.body || {}),
    readState: () => null,
    atomicWrite: () => {},
    stateFile: uid => uid,
    saveDb: () => {},
    text: s => String(s || '').trim(),
    crypto: { randomBytes: () => Buffer.from('abcd1234', 'hex') },
  });

  return { routes, db };
}

const post = (routes, path, body) => {
  const res = {};
  return routes[path]({ body }, res).then(() => res);
};

const roster = n => Array.from({ length: n }, (_, i) => ({ id: `t${i}`, coachId: 'c1', name: `شاگرد ${i}` }));

test('a free coach at the cap cannot approve another athlete', async () => {
  const { routes } = setup({ trainees: roster(10) });
  const res = await post(routes, 'POST /api/coach/requests/action', { requestId: 'r1', action: 'approve' });
  assert.equal(res.status, 403);
  assert.equal(res.body.code, 'trainee_cap_reached');
});

test('a free coach under the cap approves, and the athlete lands on the roster', async () => {
  const { routes, db } = setup({ trainees: roster(9) });
  const res = await post(routes, 'POST /api/coach/requests/action', { requestId: 'r1', action: 'approve' });
  assert.equal(res.status, 200);
  assert.equal(db.trainees.length, 10);
});

test('the cap honours the admin-configured value', async () => {
  const { routes } = setup({ trainees: roster(2), cap: 2 });
  const res = await post(routes, 'POST /api/coach/requests/action', { requestId: 'r1', action: 'approve' });
  assert.equal(res.status, 403);
  assert.equal(res.body.code, 'trainee_cap_reached');
});

test('PRO coaches are never capped', async () => {
  const { routes, db } = setup({ tier: 'pro', trainees: roster(50) });
  const res = await post(routes, 'POST /api/coach/requests/action', { requestId: 'r1', action: 'approve' });
  assert.equal(res.status, 200);
  assert.equal(db.trainees.length, 51);
});

test('re-approving someone already on the roster does not trip the cap', async () => {
  const trainees = roster(10);
  trainees.push({ id: 'u_new', coachId: 'c1', name: 'شاگرد تازه' });
  const { routes, db } = setup({ trainees });
  const res = await post(routes, 'POST /api/coach/requests/action', { requestId: 'r1', action: 'approve' });
  assert.equal(res.status, 200);
  assert.equal(db.trainees.length, 11, 'the existing athlete is updated, not duplicated');
});
