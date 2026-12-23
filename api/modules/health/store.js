/* Health Connect & Biometric Telemetry Store
 * Manages per-user health data stored in DATA_DIR/health-<uid>.json.
 * Provides idempotent record merging, daily aggregations, and privacy purges.
 *
 * This file is the door: the document's shape, where its bytes live, and the privacy erase that
 * deletes them. The merge that decides what a batch means is metrics.js, and what a loaded
 * document answers is readings.js — neither of them opens a file.
 */

import { createDocumentStore } from '../../store/document.js';
import { dataDir } from '../../kernel/config.js';
import { applyHealthBatch } from './metrics.js';
import { latestOf, recordsOf, summaryOf, syncHistoryOf } from './readings.js';
import { createHealthCache } from './cache.js';
export { removeWomensStore } from './womens-store.js';

/* A day's date key is derivation, not file handling — but the routes and the tests read it
   through the door, so the door answers it by name. */
export { localDateKey } from './metrics.js';

const DATA = dataDir();

const DEFAULT_HEALTH_DOC = uid => ({
  version: 2,
  uid: String(uid || ''),
  createdAt: Date.now(),
  updatedAt: Date.now(),
  lastSyncAt: 0,
  dailySummaries: {},
  sessions: {
    sleep: [],
    exercise: [],
    mindfulness: [],
    plannedExercise: []
  },
  samples: {
    heartRate: []
  },
  records: {},
  syncHistory: []
});

/* The document is the file: version 2, epoch-millisecond stamps, and the compact bytes this
   store wrote before the others existed. shape is its own normalisation, unchanged, including
   the typeof check that answers a file holding a bare number with the default. */
const health = createDocumentStore({
  dataDir: DATA,
  prefix: 'health',
  tag: 'health-store',
  log: 'warn',
  indent: null,
  shape: (value, uid) => (value && typeof value === 'object'
    ? {
      ...DEFAULT_HEALTH_DOC(uid),
      ...value,
      dailySummaries: value.dailySummaries || {},
      sessions: value.sessions || { sleep: [], exercise: [], mindfulness: [], plannedExercise: [] },
      samples: value.samples || { heartRate: [] },
      records: value.records || {},
      syncHistory: Array.isArray(value.syncHistory) ? value.syncHistory : []
    }
    : DEFAULT_HEALTH_DOC(uid))
});

export const healthFileFor = health.fileFor;

const healthCache = createHealthCache();

export function invalidateHealthCache(uid) {
  healthCache.invalidate(uid);
}

export function healthCacheStats() {
  return healthCache.stats();
}

function loadHealthEntry(uid) {
  if (!uid) return null;
  const mtime = health.modifiedAt(uid);
  if (mtime == null) healthCache.invalidate(uid);
  const cached = healthCache.get(uid, mtime);
  if (cached) return cached;
  const doc = health.load(uid);
  return healthCache.set(uid, doc, mtime);
}

/**
 * Loads user's health telemetry document from disk (cached with mtime & byte/entry bounds).
 */
export function loadHealthStore(uid) {
  if (!uid) return null;
  return loadHealthEntry(uid)?.doc ?? null;
}

/**
 * Saves or updates health records idempotently.
 */
export function saveHealthBatch(uid, batch = {}) {
  if (!uid || typeof batch !== 'object') {
    throw new Error('Valid uid and batch payload required');
  }

  // Always read fresh from disk before mutating so concurrent external writes are not overwritten.
  const store = health.load(uid);
  const now = Date.now();
  store.updatedAt = now;
  store.lastSyncAt = now;

  const { insertedCount, syncEvent } = applyHealthBatch(store, batch, now);

  // Write durably to disk and refresh/invalidate cache immediately.
  health.save(uid, store);
  healthCache.set(uid, store, health.modifiedAt(uid));

  return {
    ok: true,
    insertedCount,
    lastSyncAt: now,
    totalDays: Object.keys(store.dailySummaries).length,
    syncEvent
  };
}

/**
 * The four reads, each using the bounded cache + pre-sorted date index (D01).
 */
export function getHealthSyncHistory(uid, opts) { return syncHistoryOf(loadHealthStore(uid), opts); }
export function getHealthLatest(uid) {
  const entry = loadHealthEntry(uid);
  return latestOf(entry?.doc ?? null, entry?.sortedDates);
}
export function getHealthSummary(uid, opts) {
  const entry = loadHealthEntry(uid);
  return summaryOf(entry?.doc ?? null, opts, entry?.sortedDates);
}
export function getHealthRecords(uid, opts) { return recordsOf(loadHealthStore(uid), opts); }

/**
 * Permanently removes user's health telemetry file or clears a specific category for privacy compliance.
 */
export function purgeHealthStore(uid, category = null) {
  healthCache.invalidate(uid);
  if (!category) {
    try {
      return { ok: true, purged: health.remove(uid, { strict: true }) };
    } catch {
      return { ok: false, error: 'health_erasure_failed' };
    }
  }
  if (!health.exists(uid)) return { ok: true, purged: false };

  // Granular erasure by category (S03: clears summary fields, sessions, samples, and fallback records)
  const store = health.load(uid);
  const cat = String(category).toLowerCase().trim();

  if (cat === 'sleep') {
    store.sessions.sleep = [];
    const sleepKeys = [
      'sleepMinutes', 'sleepScore', 'deepSleepMinutes', 'remSleepMinutes',
      'lightSleepMinutes', 'awakeMinutes', 'sleepEfficiency', 'inBedMinutes'
    ];
    for (const d of Object.values(store.dailySummaries || {})) {
      for (const k of sleepKeys) delete d[k];
    }
  } else if (cat === 'heart_rate' || cat === 'heartrate' || cat === 'vitals') {
    store.samples.heartRate = [];
    const vitalKeys = [
      'restingHeartRate', 'hrvRmssd', 'hrvSdnn', 'bloodPressureSystolic',
      'bloodPressureDiastolic', 'oxygenSaturation', 'skinTemperature',
      'respiratoryRate', 'vo2Max', 'bloodGlucose'
    ];
    for (const d of Object.values(store.dailySummaries || {})) {
      for (const k of vitalKeys) delete d[k];
    }
    if (store.records) {
      for (const rk of ['blood_pressure', 'oxygen_saturation', 'spo2', 'skin_temperature', 'vo2_max', 'blood_glucose']) {
        delete store.records[rk];
      }
    }
  } else if (cat === 'reproductive' || cat === 'cycle') {
    const reproKeys = [
      'menstruationPeriod', 'menstruationFlow', 'cervicalMucus', 'cervicalPosition',
      'ovulationTestResult', 'intermenstrualBleeding', 'sexualActivity'
    ];
    for (const d of Object.values(store.dailySummaries || {})) {
      for (const k of reproKeys) delete d[k];
    }
  } else if (cat === 'body_composition' || cat === 'body') {
    const bodyKeys = [
      'weightKg', 'heightMeters', 'bodyFatPercent', 'boneMassKg', 'bodyWaterMassKg', 'leanBodyMassKg'
    ];
    for (const d of Object.values(store.dailySummaries || {})) {
      for (const k of bodyKeys) delete d[k];
    }
    if (store.records) delete store.records.weight;
  } else if (cat === 'activity') {
    const actKeys = [
      'steps', 'stepsCadence', 'activeCalories', 'totalCalories', 'distanceMeters',
      'elevationGainedMeters', 'floorsClimbed', 'wheelchairPushes', 'speedMps',
      'cyclingCadenceRpm', 'powerWatts'
    ];
    for (const d of Object.values(store.dailySummaries || {})) {
      for (const k of actKeys) delete d[k];
    }
  }

  if (store.records && store.records[category]) {
    delete store.records[category];
  }
  if (store.sessions && store.sessions[category]) {
    store.sessions[category] = [];
  }

  store.updatedAt = Date.now();
  health.save(uid, store);
  healthCache.invalidate(uid);
  return { ok: true, purged: true, category };
}
