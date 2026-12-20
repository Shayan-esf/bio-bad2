/* Health Connect & Biometric Telemetry Store
 * Manages per-user health data stored in DATA_DIR/health-<uid>.json.
 * Provides idempotent record merging, daily aggregations, and privacy purges.
 *
 * This file is the door: the document's shape, where its bytes live, and the privacy erase that
 * deletes them. The merge that decides what a batch means is metrics.js, and what a loaded
 * document answers is readings.js — neither of them opens a file.
 */

import fs from 'node:fs';
import { createDocumentStore } from '../../store/document.js';
import { dataDir } from '../../kernel/config.js';
import { applyHealthBatch } from './metrics.js';
import { latestOf, recordsOf, summaryOf, syncHistoryOf } from './readings.js';
import { log } from '../../kernel/log.js';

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

/**
 * Loads user's health telemetry document from disk.
 */
export function loadHealthStore(uid) {
  if (!uid) return null;
  return health.load(uid);
}

/**
 * Saves or updates health records idempotently.
 */
export function saveHealthBatch(uid, batch = {}) {
  if (!uid || typeof batch !== 'object') {
    throw new Error('Valid uid and batch payload required');
  }

  const store = loadHealthStore(uid);
  const now = Date.now();
  store.updatedAt = now;
  store.lastSyncAt = now;

  const { insertedCount, syncEvent } = applyHealthBatch(store, batch, now);

  // Write durably to disk
  health.save(uid, store);

  return {
    ok: true,
    insertedCount,
    lastSyncAt: now,
    totalDays: Object.keys(store.dailySummaries).length,
    syncEvent
  };
}

/**
 * The four reads, each loading the document and handing it to readings.js.
 */
export function getHealthSyncHistory(uid, opts) { return syncHistoryOf(loadHealthStore(uid), opts); }
export function getHealthLatest(uid) { return latestOf(loadHealthStore(uid)); }
export function getHealthSummary(uid, opts) { return summaryOf(loadHealthStore(uid), opts); }
export function getHealthRecords(uid, opts) { return recordsOf(loadHealthStore(uid), opts); }

/**
 * Permanently removes user's health telemetry file or clears a specific category for privacy compliance.
 */
export function purgeHealthStore(uid, category = null) {
  const filePath = healthFileFor(uid);
  if (!filePath || !fs.existsSync(filePath)) {
    return { ok: true, purged: false };
  }

  if (!category) {
    try {
      fs.unlinkSync(filePath);
      return { ok: true, purged: true };
    } catch (err) {
      log.warn(`[health-store] Error unlinking ${filePath}:`, err.message);
      return { ok: false, error: err.message };
    }
  }

  // Granular erasure by category
  const store = loadHealthStore(uid);
  const cat = String(category).toLowerCase().trim();

  if (cat === 'sleep') {
    store.sessions.sleep = [];
    for (const d of Object.values(store.dailySummaries || {})) {
      delete d.sleepMinutes;
      delete d.sleepScore;
    }
  } else if (cat === 'heart_rate' || cat === 'heartrate' || cat === 'vitals') {
    store.samples.heartRate = [];
    for (const d of Object.values(store.dailySummaries || {})) {
      delete d.restingHeartRate;
      delete d.hrvRmssd;
      delete d.hrvSdnn;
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
  return { ok: true, purged: true, category };
}
