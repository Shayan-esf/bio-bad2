import test from 'node:test';
import assert from 'node:assert/strict';
import { workoutRoutes } from '../modules/workouts/routes.js';
import {
  loadMetsCompendium,
  searchMetsActivities,
  calculateActivityBurn,
  estimateWorkoutBurn
} from '../modules/workouts/mets-engine.js';
import { resolveRoute } from '../kernel/router.js';

function makeHarness() {
  return workoutRoutes({
    db: { systemRoutines: [] },
    json: (res, status, body) => {
      res.status = status;
      res.body = body;
    },
    readBody: async req => req.body || {}
  });
}

function makeRes() {
  const headers = {};
  return {
    headers,
    setHeader(k, v) { headers[k] = v; }
  };
}

test('router resolves METs literal and parameterized routes cleanly', () => {
  assert.deepEqual(resolveRoute('GET', '/api/workouts/mets/categories'), {
    key: 'GET /api/workouts/mets/categories',
    params: null
  });
  assert.deepEqual(resolveRoute('GET', '/api/workouts/mets/met_running_10kmh'), {
    key: 'GET /api/workouts/mets/{id}',
    params: { activityId: 'met_running_10kmh' }
  });
  assert.deepEqual(resolveRoute('POST', '/api/workouts/burn/estimate'), {
    key: 'POST /api/workouts/burn/estimate',
    params: null
  });
});

test('GET /api/workouts/mets supports Persian/English search, category, intensity & ETag', async () => {
  const routes = makeHarness();
  const { list } = loadMetsCompendium();
  assert.ok(list.length >= 45, `Expected >= 45 MET activities, got ${list.length}`);

  const resAll = makeRes();
  await routes['GET /api/workouts/mets']({ url: '/api/workouts/mets' }, resAll);
  assert.equal(resAll.status, 200);
  assert.equal(resAll.body.ok, true);
  assert.ok(resAll.headers.ETag);

  const resFa = makeRes();
  await routes['GET /api/workouts/mets']({ url: '/api/workouts/mets?q=دویدن' }, resFa);
  assert.equal(resFa.status, 200);
  assert.ok(resFa.body.activities.length >= 4);

  const resCat = makeRes();
  await routes['GET /api/workouts/mets']({ url: '/api/workouts/mets?category=strength&intensity=vigorous' }, resCat);
  assert.equal(resCat.status, 200);
  assert.ok(resCat.body.activities.length >= 4);
  for (const a of resCat.body.activities) {
    assert.equal(a.category, 'strength');
    assert.equal(a.intensity, 'vigorous');
  }

  const resId = makeRes();
  await routes['GET /api/workouts/mets/{id}']({ activityId: 'met_running_10kmh' }, resId);
  assert.equal(resId.status, 200);
  assert.equal(resId.body.activity.met, 9.8);
});

test('POST /api/workouts/burn/activity personalizes by weight and Corrected MET (Mifflin-St Jeor)', async () => {
  const routes = makeHarness();

  // Standard MET: 60 kg vs 90 kg for 30 min running at 10 km/h (MET 9.8)
  const res60 = makeRes();
  await routes['POST /api/workouts/burn/activity']({
    body: { activityId: 'met_running_10kmh', durationMin: 30, weightKg: 60 }
  }, res60);
  assert.equal(res60.status, 200);
  assert.equal(res60.body.burn.formula, 'standard_met');
  assert.equal(res60.body.burn.weightBasis, 'user');
  assert.equal(res60.body.burn.grossKcal, 294); // 9.8 * 60 * 0.5

  const res90 = makeRes();
  await routes['POST /api/workouts/burn/activity']({
    body: { activityId: 'met_running_10kmh', durationMin: 30, weightKg: 90 }
  }, res90);
  assert.equal(res90.status, 200);
  assert.equal(res90.body.burn.grossKcal, 441); // 9.8 * 90 * 0.5

  // Corrected MET when height, age, and sex are supplied
  const resCorrected = makeRes();
  await routes['POST /api/workouts/burn/activity']({
    body: {
      activityId: 'met_running_10kmh',
      durationMin: 30,
      profile: { weightKg: 75, heightCm: 178, age: 30, sex: 'male' }
    }
  }, resCorrected);
  assert.equal(resCorrected.status, 200);
  assert.equal(resCorrected.body.burn.formula, 'corrected_met');
  assert.ok(resCorrected.body.burn.grossKcal > 250 && resCorrected.body.burn.grossKcal < 450);
  assert.ok(resCorrected.body.burn.netActiveKcal < resCorrected.body.burn.grossKcal);

  // Default 70kg fallback when no weight provided
  const resDefault = makeRes();
  await routes['POST /api/workouts/burn/activity']({
    body: { activityId: 'met_walk_moderate', durationMin: 60 }
  }, resDefault);
  assert.equal(resDefault.status, 200);
  assert.equal(resDefault.body.burn.weightBasis, 'default_70kg');
  assert.equal(resDefault.body.burn.weightKg, 70);
});

test('POST /api/workouts/burn/estimate separates active lifting/cardio work from inter-set recovery', async () => {
  const routes = makeHarness();
  const start = Date.UTC(2026, 11, 17, 10, 0, 0);
  const end = start + 50 * 60 * 1000; // 50-minute gym session

  const workout = {
    start,
    end,
    entries: [
      {
        n: 'Barbell Squat',
        bp: 'upper legs',
        sets: [
          { done: true, r: 8, w: 60, type: 'warmup' },
          { done: true, r: 8, w: 100, rpe: 8.5 },
          { done: true, r: 8, w: 100, rpe: 9 },
          { done: true, r: 6, w: 110, rpe: 9.5 }
        ]
      },
      {
        n: 'Biceps Dumbbell Curl',
        bp: 'upper arms',
        sets: [
          { done: true, r: 12, w: 14, rpe: 8 },
          { done: true, r: 12, w: 14, rpe: 8.5 },
          { done: true, r: 10, w: 14, rpe: 9 }
        ]
      },
      {
        n: 'Treadmill Running',
        bp: 'cardio',
        sets: [{ done: true, t: 600 }] // 10 minutes
      }
    ]
  };

  const res = makeRes();
  await routes['POST /api/workouts/burn/estimate']({
    body: {
      workout,
      profile: { weightKg: 80, heightCm: 180, age: 28, sex: 'male' }
    }
  }, res);

  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  const b = res.body.burn;
  assert.equal(b.durationMin, 50);
  assert.equal(b.formula, 'corrected_met');
  assert.equal(b.totalDoneSets, 8);
  assert.ok(b.activeWorkMin > 10 && b.activeWorkMin < 50);
  assert.ok(b.recoveryMin > 0);
  assert.ok(b.grossKcal > 150 && b.grossKcal < 600);
  assert.ok(b.netActiveKcal < b.grossKcal);

  const ids = b.breakdown.map(x => x.id);
  assert.ok(ids.includes('compound'));
  assert.ok(ids.includes('isolation'));
  assert.ok(ids.includes('cardio'));
  assert.ok(ids.includes('recovery'));
});

test('performance: 200 warm MET search + full workout burn estimations complete under 50ms', () => {
  const sampleWorkout = {
    durationMin: 45,
    entries: [
      { n: 'Bench Press', bp: 'chest', sets: [{ done: true, r: 10, rpe: 8 }, { done: true, r: 10, rpe: 8.5 }] },
      { n: 'Barbell Squat', bp: 'upper legs', sets: [{ done: true, r: 8, rpe: 9 }, { done: true, r: 8, rpe: 9 }] }
    ]
  };
  const profile = { weightKg: 78, heightCm: 178, age: 29, sex: 'male' };

  // Warm cache
  loadMetsCompendium();

  const t0 = performance.now();
  for (let i = 0; i < 200; i++) {
    searchMetsActivities({ q: 'دویدن' });
    calculateActivityBurn({ met: 8.5, durationMin: 30, profile });
    estimateWorkoutBurn(sampleWorkout, profile);
  }
  const elapsedMs = performance.now() - t0;
  assert.ok(elapsedMs < 50, `Expected 200 warm MET ops < 50ms, got ${elapsedMs.toFixed(2)}ms`);
});
