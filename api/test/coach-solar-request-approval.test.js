/* A solar package request is approved through the same queue as a coaching request, but it must
   not take over the workout coach card. These tests pin the two destinations. */

import test from 'node:test';
import assert from 'node:assert/strict';

const { coachManagementRoutes } = await import('../modules/coach/management.js');

function setup(request) {
  const db = {
    coaches: [{ id: 'c1', name: 'مرکز آفتاب', userId: 'u_coach', subscription: { tier: 'pro', expiresAt: null } }],
    trainees: [],
    users: [{ id: 'u_new', name: 'سارا' }],
    coachRequests: [request],
  };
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

const approve = request => {
  const { routes, db } = setup(request);
  const res = {};
  return routes['POST /api/coach/requests/action']({ body: { requestId: request.id, action: 'approve' } }, res)
    .then(() => ({ res, db }));
};

test('approving a solar package sets the solar relationship, not the workout coach', async () => {
  const { res, db } = await approve({
    id: 'r1',
    coachId: 'c1',
    coachName: 'مرکز آفتاب',
    userId: 'u_new',
    userName: 'سارا',
    serviceType: 'solar',
    packageId: 'steady',
    packageTitle: 'پکیج ۸ جلسه',
    status: 'pending',
  });

  assert.equal(res.status, 200);
  const user = db.users[0];
  assert.equal(user.solarCoachId, 'c1');
  assert.equal(user.solarPackageId, 'steady');
  assert.equal(user.dedicatedCoachId, undefined);
  assert.match(res.body.request.reviewNote, /سولار/);
  assert.equal(db.trainees.length, 1);
  assert.match(db.trainees[0].currentPlanName, /سولار/);
});

test('approving a coaching request still assigns the dedicated coach', async () => {
  const { res, db } = await approve({
    id: 'r2',
    coachId: 'c1',
    coachName: 'مرکز آفتاب',
    userId: 'u_new',
    userName: 'سارا',
    packageId: 'monthly_plan',
    packageTitle: 'پکیج ماهانه',
    status: 'pending',
  });

  assert.equal(res.status, 200);
  const user = db.users[0];
  assert.equal(user.dedicatedCoachId, 'c1');
  assert.equal(user.solarCoachId, undefined);
});
