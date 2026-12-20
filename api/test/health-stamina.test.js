/* Unit & Route Tests for Backend Stamina, Movement Load (ACWR) & Calorie-Burn Engine (v2, no VO2max) */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-stamina-test-'));
process.env.DATA_DIR = tempDir;

const { healthRoutes } = await import('../modules/health/routes.js');
const { saveHealthBatch } = await import('../modules/health/store.js');
const { buildStaminaReport, staminaBandsFor } = await import('../modules/health/stamina.js');

function dateBefore(iso, days) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

test('buildStaminaReport returns null score and honest insufficientData when empty', () => {
  const report = buildStaminaReport({ store: null, state: null, date: '2026-10-20' });
  assert.equal(report.ok, true);
  assert.equal(report.score, null);
  assert.equal(report.insufficientData, true);
  assert.equal(report.load.acwr, null);
  assert.equal(report.bandIndex, null);
  assert.equal(report.badges.every(b => !b.earned), true);
  assert.equal(report.factors.some(f => f.id === 'vo2max'), false);
});

test('buildStaminaReport computes score, ACWR, calorie burn, hard sets & endurance tier from real data (no VO2max)', () => {
  const iso = '2026-10-20';
  const dailySummaries = {};
  for (let i = 0; i < 14; i++) {
    dailySummaries[dateBefore(iso, i)] = { steps: 9500, activeCalories: 520 };
  }
  const workouts = [];
  for (let i = 0; i < 14; i += 2) {
    workouts.push({
      id: `w_${i}`,
      d: dateBefore(iso, i),
      durationMin: 45,
      calories: 420,
      rpe: 7,
      title: i % 4 === 0 ? 'دویدن صبحگاهی' : 'تمرین قدرتی',
      entries: [{ sets: [{ done: true, rir: 2 }, { done: true, rir: 1 }, { done: true, rir: 2 }, { done: true, warmup: true }] }],
    });
  }
  const report = buildStaminaReport({
    store: { dailySummaries, sessions: { exercise: [] }, records: {} },
    state: { workouts, goals: { activity: { calories: 500, steps: 10000 } } },
    date: iso,
  });

  assert.equal(report.ok, true);
  assert.equal(report.version, 'biopad-stamina-v2');
  assert.equal(report.insufficientData, false);
  assert.ok(report.score >= 50 && report.score <= 100);
  assert.ok(report.bandIndex >= 0 && report.bandIndex <= 4);
  assert.equal(report.load.status, 'optimal');
  assert.equal(report.load.weeklyHardSets, 12);
  assert.equal(report.calories.avgDaily, 520);
  assert.equal(report.factors.length, 4);
  assert.equal(report.factors.some(f => f.id === 'work_capacity'), true);
  assert.equal(report.growthSeries.kind, 'load');
  assert.ok(report.badges.some(b => b.id === 'stamina_burn_goal' && b.earned));
  assert.ok(report.badges.some(b => b.id === 'stamina_optimal_load' && b.earned));
});

test('buildStaminaReport flags overload ceiling constraint when ACWR > 1.3', () => {
  const iso = '2026-10-20';
  const workouts = [];
  for (let i = 7; i < 28; i += 4) {
    workouts.push({ id: `old_${i}`, d: dateBefore(iso, i), durationMin: 25, rpe: 5 });
  }
  for (let i = 0; i < 7; i++) {
    workouts.push({ id: `new_${i}`, d: dateBefore(iso, i), durationMin: 90, rpe: 9 });
  }
  const report = buildStaminaReport({ store: null, state: { workouts }, date: iso });
  assert.ok(report.load.acwr > 1.3);
  assert.equal(report.load.status, 'overload');
  assert.equal(report.ceiling.overloaded, true);
  assert.equal(report.ceiling.maxMinutes, 35);
  assert.equal(report.ceiling.rpeCeiling, 5);
});

test('staminaBandsFor returns 5 score-based endurance tiers', () => {
  const bands = staminaBandsFor();
  assert.equal(bands.length, 5);
  assert.equal(bands[0].min, 85);
  assert.equal(bands[4].min, 0);
});

test('GET /api/health-metrics/stamina enforces auth and returns computed report', async () => {
  const uid = 'u_stamina_route_v2';
  saveHealthBatch(uid, {
    dailySummaries: [
      { date: '2026-10-19', steps: 10000, activeCalories: 480 },
      { date: '2026-10-20', steps: 11000, activeCalories: 510 },
    ],
  });
  let currentUser = null;
  const routes = healthRoutes({
    json: (res, status, body) => { res.status = status; res.body = body; return res; },
    readBody: async req => req.body || {},
    readSession: () => currentUser,
    readState: () => ({ workouts: [{ id: 'w1', d: '2026-10-20', durationMin: 40, rpe: 7 }] }),
  });

  const unauth = {};
  await routes['GET /api/health-metrics/stamina']({ url: 'http://localhost/api/health-metrics/stamina' }, unauth);
  assert.equal(unauth.status, 401);

  currentUser = { id: uid };
  const okRes = {};
  await routes['GET /api/health-metrics/stamina']({ url: 'http://localhost/api/health-metrics/stamina?date=2026-10-20' }, okRes);
  assert.equal(okRes.status, 200);
  assert.equal(okRes.body.ok, true);
  assert.equal(okRes.body.calories.avgDaily, 495);
  assert.equal(okRes.body.factors.some(f => f.id === 'vo2max'), false);
});
