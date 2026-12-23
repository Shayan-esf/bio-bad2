import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateTdeeAndMacros, deriveAgeFromBirthDate, clampCalorieCeiling } from '../modules/diet/tools-lib.js';
import { evaluateSolarSummary, solarRecommendedMinutes } from '../modules/solar/lib.js';
import { evaluateWorkoutRecovery, halfLifeDecay } from '../modules/workouts/recovery-lib.js';
import { estimate1RM, evaluateWorkoutProgression } from '../modules/workouts/progression-lib.js';
import { dietRoutes } from '../modules/diet/routes.js';
import { solarRoutes } from '../modules/solar/routes.js';
import { workoutRoutes } from '../modules/workouts/routes.js';

function mockRes() {
  return { status: null, body: null };
}

function makeJson() {
  return (res, status, body) => {
    res.status = status;
    res.body = body;
  };
}

test('diet/tools-lib calculates Mifflin-St Jeor TDEE and macros accurately', () => {
  const cut = calculateTdeeAndMacros({
    weightKg: 80,
    heightCm: 180,
    age: 30,
    gender: 'male',
    activity: 'moderate',
    goal: 'cut',
  });
  assert.equal(cut.bmr, 1780);
  assert.equal(cut.tdee, 2759);
  assert.equal(cut.targetKcal, clampCalorieCeiling(Math.round(2759 * 0.82)));
  assert.equal(cut.proteinGrams, 160);
  assert.ok(cut.carbsGrams >= 40);
  assert.ok(cut.fatGrams >= 35);
  assert.equal(deriveAgeFromBirthDate('1375/01/01', 2026), 30);
});

test('solar/lib computes recommended minutes and weekly/monthly summary', () => {
  assert.equal(solarRecommendedMinutes(8, 30), 11);
  assert.equal(solarRecommendedMinutes(9, 0), 4);
  const summary = evaluateSolarSummary({
    solar: {
      packageId: 'steady',
      visits: [
        { d: '2026-12-23', minutes: 10, uv: 5, spf: 30 },
        { d: '2026-12-20', minutes: 8, uv: 7, spf: 15 },
        { d: '2026-12-10', minutes: 6, uv: 6, spf: 0 },
      ],
    },
  }, '2026-12-23');
  assert.equal(summary.weekVisits, 2);
  assert.equal(summary.weekMinutes, 18);
  assert.equal(summary.monthVisits, 3);
  assert.equal(summary.protectedPct, 67);
  assert.equal(summary.remaining, 7);
});

test('workouts/recovery-lib decays muscle fatigue over time', () => {
  const now = Date.parse('2026-12-23T12:00:00Z');
  const recentWorkout = {
    end: now - 2 * 3600 * 1000,
    entries: [
      { muscles: ['chest'], secondaryMuscles: ['triceps'], sets: [{}, {}, {}, {}, {}, {}, {}, {}] },
    ],
  };
  const r = evaluateWorkoutRecovery({ workouts: [recentWorkout] }, now);
  assert.ok(r.muscles.chest.fatigue > 0.8);
  assert.equal(r.muscles.chest.state, 'fatigued');
  assert.ok(r.muscles.triceps.fatigue > 0.3);
  assert.equal(r.muscles.quadriceps.state, 'ready');
  assert.equal(r.muscles.quadriceps.recoveryPct, 100);
  assert.equal(halfLifeDecay(16 * 3600 * 1000, 16 * 3600 * 1000), 0.5);
});

test('Phase 3 routes enforce 401 when unauthenticated and return 200 when signed in', async () => {
  const json = makeJson();
  const diet = dietRoutes({
    db: {},
    json,
    readBody: async () => ({ weightKg: 75, heightCm: 175, age: 28, gender: 'male', activity: 'moderate', goal: 'maintain' }),
    readSession: () => null,
    localAdmin: () => null,
    requireAdmin: () => null,
    audit: () => {},
  });
  let res = mockRes();
  await diet['POST /api/diet/tools/tdee']({}, res);
  assert.equal(res.status, 401);

  const dietAuthed = dietRoutes({
    db: {},
    json,
    readBody: async () => ({ weightKg: 75, heightCm: 175, age: 28, gender: 'male', activity: 'moderate', goal: 'maintain' }),
    readSession: () => ({ id: 'u1' }),
    localAdmin: () => null,
    requireAdmin: () => null,
    audit: () => {},
  });
  res = mockRes();
  await dietAuthed['POST /api/diet/tools/tdee']({}, res);
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.ok(res.body.tdee > 2000);

  const solar = solarRoutes({ json, readSession: () => ({ id: 'u1' }), readState: () => ({ solar: { visits: [] } }) });
  res = mockRes();
  await solar['GET /api/solar/summary']({ url: '/api/solar/summary?date=2026-12-23&uv=6&spf=30' }, res);
  assert.equal(res.status, 200);
  assert.equal(res.body.recommendedMinutes, 13);

  const workouts = workoutRoutes({ db: {}, json, readBody: async () => ({}), readSession: () => ({ id: 'u1' }), readState: () => ({ workouts: [] }) });
  res = mockRes();
  await workouts['GET /api/workouts/recovery']({}, res);
  assert.equal(res.status, 200);
  assert.equal(res.body.overallRecoveryPct, 100);

  res = mockRes();
  await workouts['GET /api/workouts/progression']({ url: '/api/workouts/progression?limit=10' }, res);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.exercises, []);
});

test('workouts/progression-lib computes Epley 1RM and progressive overload hints', () => {
  assert.equal(estimate1RM(100, 1), 100);
  assert.equal(estimate1RM(100, 10), 133.3);
  const res = evaluateWorkoutProgression({
    workouts: [
      {
        d: '2026-12-20',
        entries: [{ id: 'bench', sets: [{ kg: 80, r: 10 }, { kg: 80, r: 8 }] }],
      },
      {
        d: '2026-12-22',
        entries: [{ id: 'squat', sets: [{ kg: 100, r: 6 }] }],
      },
    ],
  });
  assert.equal(res.exercises.length, 2);
  assert.equal(res.exercises[0].id, 'squat');
  assert.equal(res.exercises[0].suggestedReps, 7);
  assert.equal(res.exercises[1].id, 'bench');
  assert.equal(res.exercises[1].suggestedWeightKg, 82.5);
});
