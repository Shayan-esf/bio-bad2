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
        start: Date.parse('2026-10-16T00:00:00Z'),
        end: Date.parse('2026-10-16T08:15:00Z'),
        title: 'Deep Rest',
        stages: [
          { stage: 'deep', durationMinutes: 120 },
          { stage: 'rem', durationMinutes: 110 }
        ]
      }
    ],
    heartRateSamples: [
      { t: Date.parse('2026-10-16T01:00:00Z'), bpm: 52 },
      { t: Date.parse('2026-10-16T01:05:00Z'), bpm: 55 }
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
  assert.equal(store.sessions.sleep[0].deepMinutes, 120);
  assert.equal(store.sessions.sleep[0].remMinutes, 110);
  assert.equal(store.samples.heartRate.length, 2);
});

test('POST /api/health-metrics/sync: accepts Apple Health sleep session with startTime/endTime and computes stage breakdown', async () => {
  const harness = createHarness({ user: { id: 'u_apple_sleep_test', name: 'Apple sleep' } });
  const startTime = 1774044000000; // 00:00
  const endTime = 1774072800000; // 08:00 (480 mins)
  const payload = {
    sleepSessions: [
      {
        id: 'apple_sleep_session_1',
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        title: 'Sleep',
        stages: [
          { stage: 'deep', startTime: new Date(startTime).toISOString(), endTime: new Date(startTime + 100 * 60000).toISOString() },
          { stage: 'rem', startTime: new Date(startTime + 100 * 60000).toISOString(), endTime: new Date(startTime + 200 * 60000).toISOString() },
          { stage: 'light', startTime: new Date(startTime + 200 * 60000).toISOString(), endTime: new Date(startTime + 450 * 60000).toISOString() },
          { stage: 'awake', startTime: new Date(startTime + 450 * 60000).toISOString(), endTime: new Date(endTime).toISOString() }
        ]
      }
    ]
  };

  const res = await harness.call('POST /api/health-metrics/sync', { body: payload });
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);

  const store = loadHealthStore('u_apple_sleep_test');
  const session = store.sessions.sleep.find(s => s.id === 'apple_sleep_session_1');
  assert.ok(session);
  assert.equal(session.durationMinutes, 480);
  assert.equal(session.deepMinutes, 100);
  assert.equal(session.remMinutes, 100);
  assert.equal(session.lightMinutes, 250);
  assert.equal(session.awakeMinutes, 30);
  assert.ok(session.sleepEfficiency >= 90);

  // Check /api/health-metrics/latest includes stage breakdown in latestVitals
  const latestRes = await harness.call('GET /api/health-metrics/latest');
  assert.equal(latestRes.status, 200);
  assert.equal(latestRes.body.latestVitals.deepSleepMinutes, 100);
  assert.equal(latestRes.body.latestVitals.remSleepMinutes, 100);
  assert.equal(latestRes.body.latestVitals.lightSleepMinutes, 250);
  assert.equal(latestRes.body.latestVitals.awakeMinutes, 30);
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

test('GET /api/health-metrics/records: returns structured card detail telemetry and clinical analytics', async () => {
  const harness = createHarness();

  // 1. Steps Detail Query
  const stepsRes = await harness.call('GET /api/health-metrics/records', {
    url: 'http://localhost/api/health-metrics/records?type=steps'
  });
  assert.equal(stepsRes.status, 200);
  assert.equal(stepsRes.body.ok, true);
  assert.equal(stepsRes.body.type, 'steps');
  assert.ok(stepsRes.body.records.length >= 2);
  assert.ok(stepsRes.body.stats.avgDailySteps > 0);
  assert.ok(stepsRes.body.stats.totalSteps > 0);
  assert.equal(stepsRes.body.unit, 'steps');

  // 2. Blood Pressure Detail Query
  const bpRes = await harness.call('GET /api/health-metrics/records', {
    url: 'http://localhost/api/health-metrics/records?type=blood_pressure'
  });
  assert.equal(bpRes.status, 200);
  assert.equal(bpRes.body.ok, true);
  assert.ok(bpRes.body.records.length >= 1);
  assert.ok(bpRes.body.records[0].systolic > 0);
  assert.ok(bpRes.body.records[0].diastolic > 0);
  assert.ok(bpRes.body.records[0].map > 0);
  assert.ok(bpRes.body.stats.avgSystolic > 0);
  assert.equal(bpRes.body.unit, 'mmHg');

  // 3. HRV Recovery Detail Query
  const hrvRes = await harness.call('GET /api/health-metrics/records', {
    url: 'http://localhost/api/health-metrics/records?type=hrv'
  });
  assert.equal(hrvRes.status, 200);
  assert.equal(hrvRes.body.ok, true);
  assert.ok(hrvRes.body.records.length >= 2);
  assert.ok(hrvRes.body.stats.avgHrvRmssd > 0);
  assert.ok(hrvRes.body.stats.baselineHrvRmssd > 0);
  assert.ok(['optimal', 'recovering', 'fatigued'].includes(hrvRes.body.stats.status));

  // 4. Summary includes comprehensive multi-domain stats
  const summaryRes = await harness.call('GET /api/health-metrics/summary');
  assert.equal(summaryRes.status, 200);
  assert.ok(summaryRes.body.stats.avgDailySteps > 0);
  assert.ok(summaryRes.body.stats.avgBloodPressureSystolic > 0);
  assert.ok(summaryRes.body.stats.avgOxygenSaturation > 0);
});

test('GET /api/health-metrics/status: reports telemetry status and counts', async () => {
  const harness = createHarness({ user: { id: 'u_status_isolated', name: 'Status' } });
  await harness.call('POST /api/health-metrics/sync', { body: {
    dailySummaries: [{ date: '2026-10-16', steps: 8000 }, { date: '2026-10-17', steps: 9000 }],
    sleepSessions: [{ id: 'status_sleep', start: Date.parse('2026-10-16T00:00:00Z'), end: Date.parse('2026-10-16T08:00:00Z') }],
    heartRateSamples: [{ t: Date.parse('2026-10-16T01:00:00Z'), bpm: 52 }, { t: Date.parse('2026-10-16T01:05:00Z'), bpm: 55 }]
  } });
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

test("GET & POST /api/health-metrics/womens: manages women's health state and persistence", async () => {
  const harness = createHarness({ user: { id: 'u_test_woman' } });

  // 1. Initial GET loads default state
  const getRes = await harness.call('GET /api/health-metrics/womens');
  assert.equal(getRes.status, 200);
  assert.equal(getRes.body.ok, true);
  assert.ok(getRes.body.data.cycle);
  assert.equal(getRes.body.data.cycle.cycleLength, 28);
  assert.equal(getRes.body.data.cycle.periodLength, 5);

  // 2. Patch cycle, pregnancy, and todayLog
  const patchRes = await harness.call('POST /api/health-metrics/womens', {
    body: {
      cycle: { day: 15, cycleLength: 30 },
      pregnancy: { week: 16, dueDate: '۱۰ آذر ۱۴۰۵' },
      todayLog: { flow: 'light', symptoms: ['headache'] }
    }
  });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.body.ok, true);
  assert.equal(patchRes.body.data.cycle.day, 15);
  assert.equal(patchRes.body.data.cycle.cycleLength, 30);
  assert.equal(patchRes.body.data.pregnancy.week, 16);
  assert.equal(patchRes.body.data.todayLog.flow, 'light');

  // 3. Add symptom log
  const logRes = await harness.call('POST /api/health-metrics/womens/log', {
    body: {
      id: 'log_test_1',
      day: 15,
      answers: { physical: ['fatigue'] },
      notes: 'test note'
    }
  });
  assert.equal(logRes.status, 200);
  assert.equal(logRes.body.ok, true);
  const foundLog = logRes.body.data.logs.find(l => l.id === 'log_test_1');
  assert.ok(foundLog);
  assert.equal(foundLog.day, 15);

  // 4. Delete log
  const delLogRes = await harness.call('DELETE /api/health-metrics/womens/log', {
    url: 'http://localhost/api/health-metrics/womens/log?id=log_test_1'
  });
  assert.equal(delLogRes.status, 200);
  assert.equal(delLogRes.body.ok, true);
  assert.ok(!delLogRes.body.data.logs.some(l => l.id === 'log_test_1'));

  // 5. Start period today
  const periodRes = await harness.call('POST /api/health-metrics/womens/start-period');
  assert.equal(periodRes.status, 200);
  assert.equal(periodRes.body.data.cycle.day, 1);

  // 6. Update companions & send nudge
  const compRes = await harness.call('POST /api/health-metrics/womens/companions', {
    body: {
      newCompanion: { id: 'c_test', name: 'همراه تست', relation: 'همراه' }
    }
  });
  assert.equal(compRes.status, 200);
  assert.ok(compRes.body.data.companions.some(c => c.id === 'c_test'));

  const nudgeRes = await harness.call('POST /api/health-metrics/womens/nudge', {
    body: { to: 'c_test', message: 'خداقوت' }
  });
  assert.equal(nudgeRes.status, 200);
  assert.ok(nudgeRes.body.data.nudges.some(n => n.to === 'c_test'));

  // 7. Reset store
  const resetRes = await harness.call('POST /api/health-metrics/womens/reset');
  assert.equal(resetRes.status, 200);
  assert.equal(resetRes.body.data.cycle.day, 2);
});



test('health metrics preserve SDNN independently from RMSSD and erase both on vital deletion', async () => {
  const harness = createHarness({ user: { id: 'u_sdnn_recovery', name: 'SDNN' } });
  const result = await harness.call('POST /api/health-metrics/sync', { body: { dailySummaries: [
    { date: '2026-10-16', hrvSdnn: 56 },
    { date: '2026-10-17', hrvRmssd: 40, hrvSdnn: 50 }
  ] } });
  assert.equal(result.status, 200);
  const rows = loadHealthStore('u_sdnn_recovery').dailySummaries;
  assert.equal(rows['2026-10-16'].hrvSdnn, 56);
  assert.equal(rows['2026-10-16'].hrvRmssd, undefined);
  assert.equal(rows['2026-10-17'].hrvRmssd, 40);
  assert.equal(rows['2026-10-17'].hrvSdnn, 50);
  purgeHealthStore('u_sdnn_recovery', 'vitals');
  assert.equal(loadHealthStore('u_sdnn_recovery').dailySummaries['2026-10-17'].hrvSdnn, undefined);
});
