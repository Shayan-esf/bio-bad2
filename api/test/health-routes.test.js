/* Tests for Health Metrics & Biometric Telemetry Routes and Store */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Point DATA_DIR to a temporary directory before importing store
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-health-test-'));
process.env.DATA_DIR = tempDir;

const { healthRoutes } = await import('../modules/health/routes.js');
const { loadHealthStore, purgeHealthStore, localDateKey } = await import('../modules/health/store.js');

function createHarness({ user = { id: 'u_test_athlete', name: 'Athlete' } } = {}) {
  let currentUser = user;
  const helpers = {
    json: (res, status, body) => {
      res.status = status;
      res.body = body;
      return res;
    },
    readBody: async req => req.body || {},
    readSession: () => currentUser
  };
  const routes = healthRoutes(helpers);

  const call = async (routeKey, { body = {}, url = `http://localhost${routeKey.split(' ')[1]}` } = {}) => {
    const req = { body, url };
    const res = {};
    await routes[routeKey](req, res);
    return res;
  };

  return {
    routes,
    call,
    setUser: u => { currentUser = u; }
  };
}

test('POST /api/health-metrics/sync: rejects unauthenticated user with 401', async () => {
  const harness = createHarness({ user: null });
  const res = await harness.call('POST /api/health-metrics/sync', { body: { dailySummaries: [] } });
  assert.equal(res.status, 401);
  assert.equal(res.body.ok, false);
});

test('POST /api/health-metrics/sync: saves daily summaries, sleep sessions, and heart rate samples', async () => {
  const harness = createHarness();
  const payload = {
    dailySummaries: [
      {
        date: '2026-10-16',
        steps: 8500,
        activeCalories: 350,
        sleepMinutes: 450,
        sleepScore: 82,
        restingHeartRate: 58,
        hrvRmssd: 64,
        weightKg: 75.2
      },
      {
        date: '2026-10-17',
        steps: 10200,
        activeCalories: 480,
        sleepMinutes: 495,
        sleepScore: 91,
        restingHeartRate: 54,
        hrvRmssd: 72,
        weightKg: 74.9
      }
    ],
    sleepSessions: [
      {
        id: 'sleep_session_1',
        start: 1773957600000,
        end: 1773987300000,
        title: 'Deep Rest',
        stages: [
          { stage: 'deep', durationMinutes: 120 },
          { stage: 'rem', durationMinutes: 110 }
        ]
      }
    ],
    heartRateSamples: [
      { t: 1773960000000, bpm: 52 },
      { t: 1773960300000, bpm: 55 }
    ]
  };

  const res = await harness.call('POST /api/health-metrics/sync', { body: payload });
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.totalDays, 2);
  assert.ok(res.body.insertedCount >= 4);

  // Verify storage directly
  const store = loadHealthStore('u_test_athlete');
  assert.ok(store);
  assert.equal(store.dailySummaries['2026-10-17'].steps, 10200);
  assert.equal(store.dailySummaries['2026-10-17'].restingHeartRate, 54);
  assert.equal(store.sessions.sleep.length, 1);
  assert.equal(store.sessions.sleep[0].id, 'sleep_session_1');
  assert.equal(store.samples.heartRate.length, 2);
});

test('GET /api/health-metrics/summary: calculates aggregate metrics and trends', async () => {
  const harness = createHarness();
  const res = await harness.call('GET /api/health-metrics/summary', {
    url: 'http://localhost/api/health-metrics/summary?limit=7'
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.summaries.length, 2);

  // Check calculated averages: (8500 + 10200) / 2 = 9350
  assert.equal(res.body.stats.avgDailySteps, 9350);
  // (58 + 54) / 2 = 56
  assert.equal(res.body.stats.avgRestingHeartRate, 56);
  // (64 + 72) / 2 = 68
  assert.equal(res.body.stats.avgHrvRmssd, 68);
});

test('GET /api/health-metrics/records: returns raw timeseries by category', async () => {
  const harness = createHarness();
  const resSleep = await harness.call('GET /api/health-metrics/records', {
    url: 'http://localhost/api/health-metrics/records?type=sleep'
  });
  assert.equal(resSleep.status, 200);
  assert.equal(resSleep.body.records.length, 1);
  assert.equal(resSleep.body.records[0].id, 'sleep_session_1');

  const resHR = await harness.call('GET /api/health-metrics/records', {
    url: 'http://localhost/api/health-metrics/records?type=heart_rate'
  });
  assert.equal(resHR.status, 200);
  assert.equal(resHR.body.records.length, 2);
  assert.equal(resHR.body.records[0].bpm, 52);
});

test('POST /api/health-metrics/sync: accepts full 40 health connect record types & generic records', async () => {
  const harness = createHarness();
  const payload = {
    dailySummaries: [
      {
        date: '2026-10-18',
        vo2Max: 48.5,
        bloodGlucose: 95,
        bloodPressureSystolic: 120,
        bloodPressureDiastolic: 80,
        oxygenSaturation: 98,
        respiratoryRate: 14,
        bodyTemperature: 36.6,
        hydrationLiters: 2.5,
        boneMassKg: 3.2,
        leanBodyMassKg: 62.5,
        basalMetabolicRateKcal: 1750,
        floorsClimbed: 12,
        powerWatts: 240
      }
    ],
    records: {
      vo2_max: [{ time: 1773970000000, vo2Max: 48.5 }],
      blood_pressure: [{ time: 1773970100000, systolic: 120, diastolic: 80 }]
    }
  };

  const res = await harness.call('POST /api/health-metrics/sync', { body: payload });
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);

  const store = loadHealthStore('u_test_athlete');
  assert.equal(store.dailySummaries['2026-10-18'].vo2Max, 48.5);
  assert.equal(store.dailySummaries['2026-10-18'].bloodPressureSystolic, 120);
  assert.equal(store.records.vo2_max.length, 1);
  assert.equal(store.records.blood_pressure.length, 1);
});

test('POST /api/health-metrics/sync: handles travel and timezone offsets correctly', async () => {
  const harness = createHarness();
  // Tokyo sleep session: ends 2026-10-18 22:00:00 UTC, +09:00 (+32400s) -> local morning 2026-10-19 07:00:00
  const endUtc = Date.UTC(2026, 9, 18, 22, 0, 0);
  const startUtc = endUtc - 8 * 3600000;

  assert.equal(localDateKey(endUtc, 32400), '2026-10-19');
  assert.equal(localDateKey(Date.UTC(2026, 9, 19, 2, 0, 0), -18000), '2026-10-18');

  const payload = {
    sleepSessions: [
      {
        id: 'sleep_tokyo_1',
        start: startUtc,
        end: endUtc,
        startZoneOffsetSeconds: 32400,
        endZoneOffsetSeconds: 32400,
        title: 'Tokyo Night'
      }
    ]
  };

  const res = await harness.call('POST /api/health-metrics/sync', { body: payload });
  assert.equal(res.status, 200);

  const store = loadHealthStore('u_test_athlete');
  const sleepRec = store.sessions.sleep.find(s => s.id === 'sleep_tokyo_1');
  assert.ok(sleepRec);
  assert.equal(sleepRec.wakeDate, '2026-10-19');
  // Auto-credited to 2026-10-19 daily summary
  assert.equal(store.dailySummaries['2026-10-19'].sleepMinutes, 480);
});

test('GET /api/health-metrics/history: returns audit log of sync events', async () => {
  const harness = createHarness();
  const res = await harness.call('GET /api/health-metrics/history', {
    url: 'http://localhost/api/health-metrics/history?limit=10'
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.ok(Array.isArray(res.body.history));
  assert.ok(res.body.history.length > 0);

  const latest = res.body.history[0];
  assert.ok(latest.id.startsWith('sync_'));
  assert.equal(latest.status, 'success');
  assert.ok(latest.timestamp > 0);
  assert.equal(res.body.totalSyncs, res.body.history.length);
});

test('GET /api/health-metrics/latest: returns latest consolidated telemetry snapshot', async () => {
  const harness = createHarness();
  const res = await harness.call('GET /api/health-metrics/latest');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.hasData, true);
  assert.ok(res.body.lastSyncAt > 0);
  assert.ok(res.body.dailySummary);
  assert.equal(res.body.dailySummary.date, '2026-10-19');
  assert.ok(res.body.latestVitals);
  assert.equal(res.body.latestVitals.sleepMinutes, 480);
});

test('GET /api/health-metrics/status: reports telemetry status and counts', async () => {
  const harness = createHarness();
  const res = await harness.call('GET /api/health-metrics/status');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.recordCounts.dailySummaries, 2);
  assert.equal(res.body.recordCounts.sleepSessions, 1);
  assert.equal(res.body.recordCounts.heartRateSamples, 2);
});

test('DELETE /api/health-metrics?category=heart_rate: granularly clears heart rate data while keeping summaries', async () => {
  const harness = createHarness();
  const res = await harness.call('DELETE /api/health-metrics', {
    url: 'http://localhost/api/health-metrics?category=heart_rate'
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.category, 'heart_rate');

  const store = loadHealthStore('u_test_athlete');
  assert.equal(store.samples.heartRate.length, 0);
  // Summaries still exist
  assert.ok(Object.keys(store.dailySummaries).length > 0);
  assert.equal(store.dailySummaries['2026-10-17'].restingHeartRate, undefined);
  assert.equal(store.dailySummaries['2026-10-17'].steps, 10200);
});

test('DELETE /api/health-metrics: purges user health data', async () => {
  const harness = createHarness();
  const res = await harness.call('DELETE /api/health-metrics');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);

  // Verifying status shows 0 records
  const statusRes = await harness.call('GET /api/health-metrics/status');
  assert.equal(statusRes.body.recordCounts.dailySummaries, 0);
});
