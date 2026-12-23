import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeHydrationTarget, computeWeightMilestones, evaluateGoalsSummary } from '../modules/goals/lib.js';
import { goalsRoutes } from '../modules/goals/routes.js';

test('computeHydrationTarget calculates smart target with workout, creatine, and weather bonuses', () => {
  const res = computeHydrationTarget({
    bodyweight: [{ d: '2026-12-20', w: 80 }],
    hydrationRatio: 35,
    hydrationHotWeather: true,
    nutrition: { targets: { creatineTarget: 5 } },
    workouts: [{ id: 'w1', d: '2026-12-23' }],
  }, '2026-12-23');

  assert.equal(res.mode, 'smart');
  assert.equal(res.baseMl, 2800);
  assert.equal(res.workoutBonusMl, 500);
  assert.equal(res.creatineBonusMl, 400);
  assert.equal(res.hotWeatherBonusMl, 350);
  assert.equal(res.targetMl, 4050);
});

test('computeHydrationTarget respects manual override and minimum floor', () => {
  const manual = computeHydrationTarget({
    hydrationGoalMode: 'manual',
    hydrationGoal: 3200,
  }, '2026-12-23');
  assert.equal(manual.mode, 'manual');
  assert.equal(manual.targetMl, 3200);
  assert.equal(manual.workoutBonusMl, 0);

  const floor = computeHydrationTarget({
    bodyweight: [{ d: '2026-12-20', w: 35 }],
    hydrationRatio: 25,
  }, '2026-12-23');
  assert.equal(floor.targetMl, 1500);
});

test('computeWeightMilestones and evaluateGoalsSummary compute fat-loss progress deterministically', () => {
  const milestones = computeWeightMilestones(90, 80, 84);
  assert.equal(milestones.length, 4);
  assert.equal(milestones[0].reached, true); // 87.5
  assert.equal(milestones[1].reached, true); // 85.0
  assert.equal(milestones[2].reached, false); // 82.5
  assert.equal(milestones[3].reached, false); // 80.0

  const summary = evaluateGoalsSummary({
    goals: { type: 'fat_loss', startWeightKg: 90, targetWeightKg: 80, weeklyPaceKg: 0.5 },
    bodyweight: [{ d: '2026-12-23', w: 85 }],
  }, '2026-12-23');

  assert.equal(summary.progressPct, 50);
  assert.equal(summary.remainingKg, 5);
  assert.equal(summary.etaWeeks, 10);
  assert.equal(summary.hydration.targetMl > 0, true);
});

test('goals routes enforce authentication with 401', async () => {
  const routes = goalsRoutes({
    json: (res, status, body) => { res.status = status; res.body = body; },
    readSession: () => null,
    readState: () => ({}),
  });

  for (const key of ['GET /api/goals/summary', 'GET /api/goals/hydration-target']) {
    const res = {};
    await routes[key]({ url: 'http://localhost' + key.split(' ')[1] }, res);
    assert.equal(res.status, 401);
  }
});

test('goals routes return computed payloads for authenticated user', async () => {
  const routes = goalsRoutes({
    json: (res, status, body) => { res.status = status; res.body = body; },
    readSession: () => ({ id: 'u_goal_1' }),
    readState: () => ({
      goals: { type: 'fat_loss', startWeightKg: 100, targetWeightKg: 80, weeklyPaceKg: 1 },
      bodyweight: [{ d: '2026-12-23', w: 90 }],
    }),
  });

  const res = {};
  await routes['GET /api/goals/summary']({ url: 'http://localhost/api/goals/summary?date=2026-12-23' }, res);
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.userId, 'u_goal_1');
  assert.equal(res.body.progressPct, 50);
});
