import test from 'node:test';
import assert from 'node:assert/strict';

const { coachManagementRoutes } = await import('../modules/coach/management.js');

test('GET /api/coach/my-trainees enriches trainee with temptations from user state', async () => {
  const db = {
    coaches: [{ id: 'c1', name: 'مربی', userId: 'u_coach' }],
    trainees: [
      { id: 'tr_1', userId: 'u_1', coachId: 'c1', name: 'شاگرد اول' },
      { id: 'tr_2', userId: 'u_2', coachId: 'c1', name: 'شاگرد دوم' },
    ],
  };

  const states = {
    u_1: {
      temptations: {
        logs: [
          { id: 'tm_1', date: '2026-12-01', itemId: 'fast_food', points: 15 },
        ],
      },
    },
  };

  const routes = coachManagementRoutes({
    db,
    json: (res, status, body) => { res.status = status; res.body = body; return res; },
    readSession: () => ({ id: 'u_coach', coachId: 'c1' }),
    readBody: async () => ({}),
    readState: uid => states[uid] || null,
    loadCheckinStore: () => ({ checkins: [] }),
    atomicWrite: () => {},
    stateFile: uid => uid,
    saveDb: () => {},
    text: s => String(s || '').trim(),
    crypto: { randomBytes: () => Buffer.from('abcd1234', 'hex') },
  });

  const res = {};
  await routes['GET /api/coach/my-trainees']({ url: '/api/coach/my-trainees?coachId=c1' }, res);

  assert.equal(res.status, 200);
  assert.equal(res.body.trainees.length, 2);
  assert.deepEqual(res.body.trainees[0].temptations, states.u_1.temptations);
  assert.equal(res.body.trainees[1].temptations, null);
});
