/* Tests for D01 (bounded health read cache + pre-sorted date index)
   and S03 (complete granular & full privacy purge + cache invalidation). */

import fs from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHealthCache } from '../modules/health/cache.js';
import { tempData } from './helpers.mjs';

tempData();

const {
  healthFileFor,
  getHealthLatest,
  getHealthSummary,
  purgeHealthStore,
  healthCacheStats,
  invalidateHealthCache,
} = await import('../modules/health/store.js');

test('D01: createHealthCache enforces maxEntries, maxBytes, TTL, and mtime invalidation', () => {
  let fakeNow = 1000;
  const cache = createHealthCache({ maxEntries: 2, maxBytes: 4096, ttlMs: 5000, now: () => fakeNow });

  const d1 = { dailySummaries: { '2026-01-03': { steps: 10 }, '2026-01-01': { steps: 5 } } };
  const d2 = { dailySummaries: { '2026-02-01': { steps: 20 } } };
  const d3 = { dailySummaries: { '2026-03-01': { steps: 30 } } };

  const e1 = cache.set('u1', d1, 100);
  assert.deepEqual(e1.sortedDates, ['2026-01-01', '2026-01-03']);

  cache.set('u2', d2, 100);
  // Touch u1 so u2 becomes LRU
  assert.ok(cache.get('u1', 100));
  cache.set('u3', d3, 100);

  assert.equal(cache.stats().entries, 2);
  assert.equal(cache.get('u2', 100), null); // evicted LRU
  assert.ok(cache.get('u1', 100));

  // mtime change invalidates entry
  assert.equal(cache.get('u1', 200), null);

  // TTL expiry invalidates entry
  cache.set('u1', d1, 200);
  fakeNow += 6000;
  assert.equal(cache.get('u1', 200), null);
});

test('S03 + D01: granular purge erases all category fields & records and invalidates cache', () => {
  invalidateHealthCache();
  const uid = 'u_s03_purge';

  fs.writeFileSync(healthFileFor(uid), JSON.stringify({
    version: 2,
    uid,
    lastSyncAt: Date.now(),
    dailySummaries: {
      '2026-12-20': {
        date: '2026-12-20',
        steps: 8000,
        sleepMinutes: 420,
        deepSleepMinutes: 90,
        remSleepMinutes: 100,
        lightSleepMinutes: 210,
        awakeMinutes: 20,
        sleepEfficiency: 95,
        inBedMinutes: 440,
        restingHeartRate: 58,
        bloodPressureSystolic: 120,
        bloodPressureDiastolic: 80,
        oxygenSaturation: 98,
        weightKg: 75.5,
      },
    },
    sessions: { sleep: [{ durationMinutes: 420, deepMinutes: 90 }], exercise: [], mindfulness: [], plannedExercise: [] },
    samples: { heartRate: [{ bpm: 58 }] },
    records: {
      weight: [{ ts: 1, kg: 75.5 }],
      blood_pressure: [{ ts: 1, systolic: 120, diastolic: 80 }],
      spo2: [{ ts: 1, percentage: 98 }],
    },
    syncHistory: [{ at: Date.now(), count: 3 }],
  }));

  // Prime cache
  const before = getHealthLatest(uid);
  assert.equal(before.latestVitals.deepSleepMinutes, 90);
  assert.equal(before.latestVitals.bloodPressureSystolic, 120);
  assert.equal(before.latestVitals.weightKg, 75.5);
  assert.ok(healthCacheStats().entries >= 1);

  // 1. Purge sleep -> all sleep stage & efficiency metrics must disappear immediately
  purgeHealthStore(uid, 'sleep');
  const afterSleep = getHealthLatest(uid);
  assert.equal(afterSleep.latestVitals.sleepMinutes, null);
  assert.equal(afterSleep.latestVitals.deepSleepMinutes, null);
  assert.equal(afterSleep.latestVitals.remSleepMinutes, null);
  assert.equal(afterSleep.latestVitals.sleepEfficiency, null);
  assert.equal(afterSleep.latestVitals.steps, 8000); // untouched

  // 2. Purge vitals -> BP, SpO2, RHR and fallback records must disappear
  purgeHealthStore(uid, 'vitals');
  const afterVitals = getHealthLatest(uid);
  assert.equal(afterVitals.latestVitals.restingHeartRate, null);
  assert.equal(afterVitals.latestVitals.bloodPressureSystolic, null);
  assert.equal(afterVitals.latestVitals.oxygenSaturation, null);

  // 3. Purge body -> weightKg and records.weight must disappear
  purgeHealthStore(uid, 'body');
  const afterBody = getHealthLatest(uid);
  assert.equal(afterBody.latestVitals.weightKg, null);

  // 4. Full purge -> file removed & cache invalidated so hasData becomes false
  const full = purgeHealthStore(uid);
  assert.equal(full.purged, true);
  const afterFull = getHealthLatest(uid);
  assert.equal(afterFull.hasData, false);
  const summaryAfter = getHealthSummary(uid, { limit: 7 });
  assert.equal(summaryAfter.summaries.length, 0);
});
