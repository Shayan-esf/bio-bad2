import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateUserBadges } from '../modules/badges/lib.js';
import { badgesRoutes } from '../modules/badges/routes.js';

function makeRes() {
  return { status: 0, body: null };
}

function json(res, status, obj) {
  res.status = status;
  res.body = obj;
}

test('evaluateUserBadges computes authoritative earned IDs and stats from state', () => {
  const result = evaluateUserBadges({
    targetW: 75,
    bodyweight: [
      { d: '2026-01-01', w: 80 },
      { d: '2026-01-02', w: 79 },
      { d: '2026-01-03', w: 78 },
      { d: '2026-01-04', w: 77 },
      { d: '2026-01-05', w: 76 },
      { d: '2026-01-06', w: 75.5 },
      { d: '2026-01-07', w: 75 },
    ],
    workouts: [
      { date: '2026-01-01', exercises: [{ sets: [{}, {}, {}] }] },
    ],
  });

  assert.ok(result.earnedIds.includes('weight_first_log'));
  assert.ok(result.earnedIds.includes('weight_log_7'));
  assert.ok(result.earnedIds.includes('weight_target_reached'));
  assert.ok(result.earnedIds.includes('workout_first'));
  assert.equal(result.earnedIds.includes('workout_10'), false);
  assert.equal(result.stats.workouts, 1);
  assert.equal(result.stats.weighIns, 7);
});

test('GET /api/badges rejects unauthenticated callers with 401', async () => {
  const routes = badgesRoutes({ json, readSession: () => null, readState: () => null });
  const res = makeRes();
  await routes['GET /api/badges']({}, res);
  assert.equal(res.status, 401);
});

test('GET /api/badges derives badges from authenticated user state', async () => {
  const routes = badgesRoutes({
    json,
    readSession: () => ({ id: 'u_1' }),
    readState: uid => {
      assert.equal(uid, 'u_1');
      return { bodyweight: [{ d: '2026-01-01', w: 78 }], workouts: [] };
    },
  });
  const res = makeRes();
  await routes['GET /api/badges']({}, res);
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.userId, 'u_1');
  assert.ok(res.body.earnedIds.includes('weight_first_log'));
  assert.equal(res.body.earnedIds.includes('workout_first'), false);
});
