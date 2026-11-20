/* The solar desk reads each trainee's synced solar log and the coach's programme, but only for
   the coach who owns the panel (or an admin) and only once the admin enabled the solar service. */

import test from 'node:test';
import assert from 'node:assert/strict';

const { coachManagementRoutes } = await import('../modules/coach/management.js');

function setup({ session, solarEnabled = true, stateByUid = {}, programByUid = {} } = {}) {
  const db = {
    coaches: [{ id: 'c1', name: 'استاد امینی', userId: 'u_coach', phone: '0912', solarEnabled }],
    trainees: [
      { id: 't1', coachId: 'c1', name: 'سهراب', initials: 'سم', membershipTier: 'private' },
      { id: 't2', coachId: 'c1', name: 'نگار', initials: 'ن', membershipTier: 'semi_private' },
      { id: 't3', coachId: 'c2', name: 'دیگری', initials: 'د', membershipTier: 'private' }
    ]
  };
  const routes = coachManagementRoutes({
    db,
    json: (res, status, body) => { res.status = status; res.body = body; return res; },
    readSession: () => session,
    readState: uid => stateByUid[uid] || null,
    loadCheckinStore: uid => ({ solarProgram: programByUid[uid] || null })
  });
  return routes;
}

const call = (routes, coachId = 'c1') => {
  const res = {};
  return routes['GET /api/coach/solar-overview'](
    { url: `http://localhost/api/coach/solar-overview?coachId=${coachId}` },
    res
  ).then(() => res);
};

test('rejects an anonymous caller', async () => {
  const res = await call(setup({ session: null }));
  assert.equal(res.status, 401);
});

test('refuses a coach whose solar service is not enabled', async () => {
  const routes = setup({ session: { id: 'u_coach', coachId: 'c1' }, solarEnabled: false });
  const res = await call(routes);
  assert.equal(res.status, 403);
  assert.match(res.body.error, /not enabled/);
});

test('refuses a signed-in user who does not own the panel', async () => {
  const routes = setup({ session: { id: 'someone_else' } });
  const res = await call(routes);
  assert.equal(res.status, 403);
});

test('the owning coach reads only their own trainees with solar and programme', async () => {
  const routes = setup({
    session: { id: 'u_coach', coachId: 'c1' },
    stateByUid: { t1: { solar: { packageId: 'steady', visits: [{ id: 'v', d: '2026-11-01', minutes: 12 }] } } },
    programByUid: { t1: { packageId: 'pro', prices: { steady: 700000 } } }
  });
  const res = await call(routes);
  assert.equal(res.status, 200);
  assert.equal(res.body.solarEnabled, true);
  assert.deepEqual(res.body.trainees.map(t => t.id), ['t1', 't2']);
  assert.equal(res.body.trainees[0].solar.packageId, 'steady');
  assert.equal(res.body.trainees[0].program.packageId, 'pro');
  assert.equal(res.body.trainees[1].solar, null);
});

test('an admin bypasses the service gate and reads any coach desk', async () => {
  const routes = setup({ session: { id: 'admin', admin: true }, solarEnabled: false });
  const res = await call(routes);
  assert.equal(res.status, 200);
  assert.equal(res.body.trainees.length, 2);
});

test('an unknown coach answers 404', async () => {
  const routes = setup({ session: { id: 'admin', admin: true } });
  const res = await call(routes, 'nope');
  assert.equal(res.status, 404);
});