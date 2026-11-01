/* Health Connect & Biometric Telemetry Store
 * Manages per-user health data stored in DATA_DIR/health-<uid>.json.
 * Provides idempotent record merging, daily aggregations, and privacy purges.
 */

import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from '../../durable.js';

const DATA = process.env.DATA_DIR || '/data';

export function healthFileFor(uid) {
  if (!uid) return null;
  const safeUid = String(uid).replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(DATA, `health-${safeUid}.json`);
}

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

/**
 * Calculates ISO date (YYYY-MM-DD) based on epoch timestamp and sensor zone offset in seconds.
 * Prevents timezone displacement errors during athlete travel.
 */
export function localDateKey(epochMs, zoneOffsetSeconds = null) {
  if (!epochMs) return null;
  const ms = Number(epochMs);
  if (!Number.isFinite(ms) || ms <= 0) return null;

  if (zoneOffsetSeconds != null && Number.isFinite(Number(zoneOffsetSeconds))) {
    const localMs = ms + (Number(zoneOffsetSeconds) * 1000);
    return new Date(localMs).toISOString().slice(0, 10);
  }
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Loads user's health telemetry document from disk.
 */
export function loadHealthStore(uid) {
  if (!uid) return null;
  const filePath = healthFileFor(uid);
  if (!filePath) return null;

  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        return {
          ...DEFAULT_HEALTH_DOC(uid),
          ...parsed,
          dailySummaries: parsed.dailySummaries || {},
          sessions: parsed.sessions || { sleep: [], exercise: [], mindfulness: [], plannedExercise: [] },
          samples: parsed.samples || { heartRate: [] },
          records: parsed.records || {},
          syncHistory: Array.isArray(parsed.syncHistory) ? parsed.syncHistory : []
        };
      }
    }
  } catch (err) {
    console.warn(`[health-store] Error reading health store for ${uid}:`, err.message);
  }

  return DEFAULT_HEALTH_DOC(uid);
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

  let insertedCount = 0;

  // 1. Process Daily Summaries (steps, active calories, sleep hours, resting HR, weight, etc.)
  if (Array.isArray(batch.dailySummaries)) {
    for (const item of batch.dailySummaries) {
      if (!item) continue;
      const dateKey = item.date
        ? String(item.date).slice(0, 10)
        : (item.time || item.start
            ? localDateKey(item.time || item.start, item.zoneOffsetSeconds ?? item.offsetSeconds)
            : null);
      if (!dateKey) continue;
      const existing = store.dailySummaries[dateKey] || {};

      store.dailySummaries[dateKey] = {
        ...existing,
        ...item,
        date: dateKey,
        zoneOffsetSeconds: item.zoneOffsetSeconds != null
          ? Number(item.zoneOffsetSeconds)
          : existing.zoneOffsetSeconds,
        // Activity & Energy
        steps: item.steps != null ? Math.max(0, Number(item.steps) || 0) : existing.steps,
        stepsCadence: item.stepsCadence != null ? Number(item.stepsCadence) || 0 : existing.stepsCadence,
        activeCalories: item.activeCalories != null ? Math.max(0, Number(item.activeCalories) || 0) : existing.activeCalories,
        totalCalories: item.totalCalories != null ? Math.max(0, Number(item.totalCalories) || 0) : existing.totalCalories,
        basalMetabolicRateKcal: item.basalMetabolicRateKcal != null ? Number(item.basalMetabolicRateKcal) || 0 : existing.basalMetabolicRateKcal,
        distanceMeters: item.distanceMeters != null ? Math.max(0, Number(item.distanceMeters) || 0) : existing.distanceMeters,
        elevationGainedMeters: item.elevationGainedMeters != null ? Number(item.elevationGainedMeters) || 0 : existing.elevationGainedMeters,
        floorsClimbed: item.floorsClimbed != null ? Number(item.floorsClimbed) || 0 : existing.floorsClimbed,
        wheelchairPushes: item.wheelchairPushes != null ? Number(item.wheelchairPushes) || 0 : existing.wheelchairPushes,
        speedMps: item.speedMps != null ? Number(item.speedMps) || 0 : existing.speedMps,
        cyclingCadenceRpm: item.cyclingCadenceRpm != null ? Number(item.cyclingCadenceRpm) || 0 : existing.cyclingCadenceRpm,
        powerWatts: item.powerWatts != null ? Number(item.powerWatts) || 0 : existing.powerWatts,
        // Sleep & Autonomic Vitals
        sleepMinutes: item.sleepMinutes != null ? Math.max(0, Number(item.sleepMinutes) || 0) : existing.sleepMinutes,
        sleepScore: item.sleepScore != null ? Math.min(100, Math.max(0, Number(item.sleepScore) || 0)) : existing.sleepScore,
        restingHeartRate: item.restingHeartRate != null ? Number(item.restingHeartRate) || 0 : existing.restingHeartRate,
        hrvRmssd: item.hrvRmssd != null ? Number(item.hrvRmssd) || 0 : existing.hrvRmssd,
        vo2Max: item.vo2Max != null ? Number(item.vo2Max) || 0 : existing.vo2Max,
        oxygenSaturation: item.oxygenSaturation != null ? Number(item.oxygenSaturation) || 0 : existing.oxygenSaturation,
        respiratoryRate: item.respiratoryRate != null ? Number(item.respiratoryRate) || 0 : existing.respiratoryRate,
        bloodPressureSystolic: item.bloodPressureSystolic != null ? Number(item.bloodPressureSystolic) || 0 : existing.bloodPressureSystolic,
        bloodPressureDiastolic: item.bloodPressureDiastolic != null ? Number(item.bloodPressureDiastolic) || 0 : existing.bloodPressureDiastolic,
        bloodGlucose: item.bloodGlucose != null ? Number(item.bloodGlucose) || 0 : existing.bloodGlucose,
        // Temperature & Hydration
        bodyTemperature: item.bodyTemperature != null ? Number(item.bodyTemperature) || 0 : existing.bodyTemperature,
        skinTemperature: item.skinTemperature != null ? Number(item.skinTemperature) || 0 : existing.skinTemperature,
        basalBodyTemperature: item.basalBodyTemperature != null ? Number(item.basalBodyTemperature) || 0 : existing.basalBodyTemperature,
        hydrationLiters: item.hydrationLiters != null ? Number(item.hydrationLiters) || 0 : existing.hydrationLiters,
        // Body Composition & Anthropometry
        weightKg: item.weightKg != null ? Number(item.weightKg) || 0 : existing.weightKg,
        heightMeters: item.heightMeters != null ? Number(item.heightMeters) || 0 : existing.heightMeters,
        bodyFatPercent: item.bodyFatPercent != null ? Number(item.bodyFatPercent) || 0 : existing.bodyFatPercent,
        boneMassKg: item.boneMassKg != null ? Number(item.boneMassKg) || 0 : existing.boneMassKg,
        bodyWaterMassKg: item.bodyWaterMassKg != null ? Number(item.bodyWaterMassKg) || 0 : existing.bodyWaterMassKg,
        leanBodyMassKg: item.leanBodyMassKg != null ? Number(item.leanBodyMassKg) || 0 : existing.leanBodyMassKg,
        // Reproductive & Cycle Tracking
        menstruationPeriod: item.menstruationPeriod ?? existing.menstruationPeriod,
        menstruationFlow: item.menstruationFlow ?? existing.menstruationFlow,
        cervicalMucus: item.cervicalMucus ?? existing.cervicalMucus,
        cervicalPosition: item.cervicalPosition ?? existing.cervicalPosition,
        ovulationTestResult: item.ovulationTestResult ?? existing.ovulationTestResult,
        intermenstrualBleeding: item.intermenstrualBleeding ?? existing.intermenstrualBleeding,
        sexualActivity: item.sexualActivity ?? existing.sexualActivity,
        updatedAt: now
      };
      insertedCount++;
    }
  }

  // 2. Process Sleep Sessions (idempotent by id or start time)
  if (Array.isArray(batch.sleepSessions)) {
    const sleepList = store.sessions.sleep || [];
    const sleepMap = new Map();
    for (const s of sleepList) {
      const key = s.id || `${s.start}_${s.end}`;
      sleepMap.set(key, s);
    }

    for (const s of batch.sleepSessions) {
      if (!s || !s.start || !s.end) continue;
      const key = s.id || `${s.start}_${s.end}`;
      const durationMins = Math.max(0, Math.round((Number(s.end) - Number(s.start)) / 60000));
      const wakeOffset = s.endZoneOffsetSeconds ?? s.startZoneOffsetSeconds ?? s.zoneOffsetSeconds;
      const wakeDateKey = localDateKey(s.end, wakeOffset);

      sleepMap.set(key, {
        id: key,
        start: Number(s.start),
        end: Number(s.end),
        startZoneOffsetSeconds: s.startZoneOffsetSeconds != null ? Number(s.startZoneOffsetSeconds) : undefined,
        endZoneOffsetSeconds: s.endZoneOffsetSeconds != null ? Number(s.endZoneOffsetSeconds) : undefined,
        wakeDate: wakeDateKey,
        durationMinutes: s.durationMinutes || durationMins,
        title: s.title || 'Sleep Session',
        stages: Array.isArray(s.stages) ? s.stages : [],
        updatedAt: now
      });

      // Credit sleep duration to the wake-up date's dailySummary if not explicitly given
      if (wakeDateKey) {
        const existingDaily = store.dailySummaries[wakeDateKey] || { date: wakeDateKey, updatedAt: now };
        if (existingDaily.sleepMinutes == null || existingDaily.sleepMinutes === 0) {
          existingDaily.sleepMinutes = durationMins;
          existingDaily.updatedAt = now;
          store.dailySummaries[wakeDateKey] = existingDaily;
        }
      }
      insertedCount++;
    }

    // Sort descending by start time and keep recent 120 sessions
    store.sessions.sleep = Array.from(sleepMap.values())
      .sort((a, b) => b.start - a.start)
      .slice(0, 120);
  }

  // 3. Process Heart Rate Samples (bounded to keep storage lightweight)
  if (Array.isArray(batch.heartRateSamples)) {
    const hrList = store.samples.heartRate || [];
    const existingTimes = new Set(hrList.map(h => h.t));

    for (const sample of batch.heartRateSamples) {
      if (!sample || !sample.t || !sample.bpm) continue;
      const t = Number(sample.t);
      if (!existingTimes.has(t)) {
        hrList.push({ t, bpm: Math.round(sample.bpm) });
        existingTimes.add(t);
        insertedCount++;
      }
    }

    // Keep latest 2,000 samples sorted ascending by time
    store.samples.heartRate = hrList
      .sort((a, b) => a.t - b.t)
      .slice(-2000);
  }

  // 4. Process Exercise, Planned Exercise & Mindfulness Sessions
  if (Array.isArray(batch.exerciseSessions)) {
    store.sessions.exercise = (store.sessions.exercise || []).concat(batch.exerciseSessions).slice(-200);
    insertedCount += batch.exerciseSessions.length;
  }
  if (Array.isArray(batch.mindfulnessSessions)) {
    store.sessions.mindfulness = (store.sessions.mindfulness || []).concat(batch.mindfulnessSessions).slice(-200);
    insertedCount += batch.mindfulnessSessions.length;
  }
  if (Array.isArray(batch.plannedExerciseSessions)) {
    store.sessions.plannedExercise = (store.sessions.plannedExercise || []).concat(batch.plannedExerciseSessions).slice(-200);
    insertedCount += batch.plannedExerciseSessions.length;
  }

  // 5. Generic Health Connect Records Bucket (for any of the 40 types)
  if (batch.records && typeof batch.records === 'object') {
    store.records = store.records || {};
    for (const [recType, list] of Object.entries(batch.records)) {
      if (!Array.isArray(list)) continue;
      const existing = store.records[recType] || [];
      const seen = new Set(existing.map(r => r.id || `${r.time || r.start}`));
      for (const item of list) {
        if (!item) continue;
        const key = item.id || `${item.time || item.start}`;
        if (!seen.has(key)) {
          existing.push({ ...item, id: key, updatedAt: now });
          seen.add(key);
          insertedCount++;
        }
      }
      store.records[recType] = existing.slice(-1000);
    }
  }

  // 6. Record sync event in syncHistory log (bounded to last 50 events)
  const syncEvent = {
    id: `sync_${now}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: now,
    insertedCount,
    daysCount: Array.isArray(batch.dailySummaries) ? batch.dailySummaries.length : 0,
    sleepSessionsCount: Array.isArray(batch.sleepSessions) ? batch.sleepSessions.length : 0,
    heartRateSamplesCount: Array.isArray(batch.heartRateSamples) ? batch.heartRateSamples.length : 0,
    recordsCount: batch.records ? Object.values(batch.records).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0) : 0,
    source: batch.source || 'Health Connect',
    status: 'success'
  };
  store.syncHistory = [syncEvent, ...(store.syncHistory || [])].slice(0, 50);

  // Write durably to disk
  const filePath = healthFileFor(uid);
  if (filePath) {
    atomicWrite(filePath, JSON.stringify(store));
  }

  return {
    ok: true,
    insertedCount,
    lastSyncAt: now,
    totalDays: Object.keys(store.dailySummaries).length,
    syncEvent
  };
}

/**
 * Returns sync event history for the athlete.
 */
export function getHealthSyncHistory(uid, { limit = 20 } = {}) {
  const store = loadHealthStore(uid);
  if (!store) return { ok: true, history: [], totalSyncs: 0 };

  const history = (store.syncHistory || []).slice(0, limit);
  return {
    ok: true,
    history,
    lastSyncAt: store.lastSyncAt,
    totalSyncs: (store.syncHistory || []).length
  };
}

/**
 * Returns latest consolidated health telemetry snapshot for dashboard cards.
 */
export function getHealthLatest(uid) {
  const store = loadHealthStore(uid);
  if (!store) {
    return {
      ok: true,
      hasData: false,
      lastSyncAt: 0,
      dailySummary: null,
      latestSleep: null,
      latestHeartRate: null,
      latestVitals: null,
      historyCount: 0
    };
  }

  const dateKeys = Object.keys(store.dailySummaries || {}).sort();
  const latestDateKey = dateKeys.length > 0 ? dateKeys[dateKeys.length - 1] : null;
  const latestDaily = latestDateKey ? store.dailySummaries[latestDateKey] : null;

  const latestSleep = Array.isArray(store.sessions?.sleep) && store.sessions.sleep.length > 0
    ? store.sessions.sleep[0]
    : null;

  const hrSamples = store.samples?.heartRate || [];
  const latestHeartRate = hrSamples.length > 0 ? hrSamples[hrSamples.length - 1] : null;

  // Check records bucket fallbacks for any metric not present in latest daily
  const getLatestRecord = key => {
    const arr = store.records && store.records[key];
    if (Array.isArray(arr) && arr.length > 0) {
      return arr[arr.length - 1];
    }
    return null;
  };

  const recWeight = getLatestRecord('weight');
  const recBp = getLatestRecord('blood_pressure');
  const recSpo2 = getLatestRecord('oxygen_saturation') || getLatestRecord('spo2');
  const recTemp = getLatestRecord('skin_temperature');
  const recVo2 = getLatestRecord('vo2_max');
  const recGlucose = getLatestRecord('blood_glucose');

  const weightKg = latestDaily?.weightKg ?? recWeight?.kg ?? recWeight?.weightKg ?? null;
  const bodyFatPercent = latestDaily?.bodyFatPercent ?? recWeight?.fat ?? recWeight?.bodyFatPercent ?? null;
  const bloodPressureSystolic = latestDaily?.bloodPressureSystolic ?? recBp?.systolic ?? null;
  const bloodPressureDiastolic = latestDaily?.bloodPressureDiastolic ?? recBp?.diastolic ?? null;
  const oxygenSaturation = latestDaily?.oxygenSaturation ?? recSpo2?.percentage ?? recSpo2?.oxygenSaturation ?? null;
  const skinTemperature = latestDaily?.skinTemperature ?? recTemp?.delta ?? recTemp?.temperature ?? null;
  const vo2Max = latestDaily?.vo2Max ?? recVo2?.vo2Max ?? null;
  const bloodGlucose = latestDaily?.bloodGlucose ?? recGlucose?.glucose ?? null;

  const hasData = Boolean(
    latestDaily ||
    latestSleep ||
    latestHeartRate ||
    weightKg != null ||
    bloodPressureSystolic != null ||
    oxygenSaturation != null ||
    store.lastSyncAt > 0 ||
    (store.syncHistory && store.syncHistory.length > 0)
  );

  return {
    ok: true,
    hasData,
    lastSyncAt: store.lastSyncAt || 0,
    dailySummary: latestDaily,
    latestSleep,
    latestHeartRate,
    latestVitals: {
      steps: latestDaily?.steps ?? null,
      activeCalories: latestDaily?.activeCalories ?? null,
      totalCalories: latestDaily?.totalCalories ?? null,
      restingHeartRate: latestDaily?.restingHeartRate ?? null,
      hrvRmssd: latestDaily?.hrvRmssd ?? null,
      sleepMinutes: latestDaily?.sleepMinutes ?? (latestSleep?.durationMinutes ?? null),
      sleepScore: latestDaily?.sleepScore ?? null,
      weightKg,
      bodyFatPercent,
      boneMassKg: latestDaily?.boneMassKg ?? null,
      leanBodyMassKg: latestDaily?.leanBodyMassKg ?? null,
      heightMeters: latestDaily?.heightMeters ?? null,
      bloodPressureSystolic,
      bloodPressureDiastolic,
      oxygenSaturation,
      skinTemperature,
      respiratoryRate: latestDaily?.respiratoryRate ?? null,
      vo2Max,
      bloodGlucose
    },
    historyCount: (store.syncHistory || []).length
  };
}

/**
 * Returns aggregated health summary for a date range (defaults to last 14 days).
 */
export function getHealthSummary(uid, { fromDate, toDate, limit = 30 } = {}) {
  const store = loadHealthStore(uid);
  if (!store) return { ok: true, summaries: [], stats: null };

  const dates = Object.keys(store.dailySummaries).sort();
  let filtered = dates;

  if (fromDate) filtered = filtered.filter(d => d >= fromDate);
  if (toDate) filtered = filtered.filter(d => d <= toDate);

  if (limit && limit > 0) {
    filtered = filtered.slice(-limit);
  }

  const summaries = filtered.map(d => store.dailySummaries[d]);

  // Compute aggregate averages
  let totalSteps = 0, stepsCount = 0;
  let totalSleep = 0, sleepCount = 0;
  let totalRHR = 0, rhrCount = 0;
  let totalHRV = 0, hrvCount = 0;

  for (const s of summaries) {
    if (s.steps != null && s.steps > 0) { totalSteps += s.steps; stepsCount++; }
    if (s.sleepMinutes != null && s.sleepMinutes > 0) { totalSleep += s.sleepMinutes; sleepCount++; }
    if (s.restingHeartRate != null && s.restingHeartRate > 0) { totalRHR += s.restingHeartRate; rhrCount++; }
    if (s.hrvRmssd != null && s.hrvRmssd > 0) { totalHRV += s.hrvRmssd; hrvCount++; }
  }

  const stats = {
    avgDailySteps: stepsCount > 0 ? Math.round(totalSteps / stepsCount) : null,
    avgSleepMinutes: sleepCount > 0 ? Math.round(totalSleep / sleepCount) : null,
    avgRestingHeartRate: rhrCount > 0 ? Math.round(totalRHR / rhrCount) : null,
    avgHrvRmssd: hrvCount > 0 ? Math.round(totalHRV / hrvCount) : null,
    daysTracked: summaries.length
  };

  return {
    ok: true,
    summaries,
    stats,
    lastSyncAt: store.lastSyncAt
  };
}

/**
 * Returns raw records by type (e.g. sleep sessions, heartRate).
 */
export function getHealthRecords(uid, { type, fromTime, toTime, limit = 100 } = {}) {
  const store = loadHealthStore(uid);
  if (!store) return { ok: true, records: [] };

  const from = fromTime ? Number(fromTime) : 0;
  const to = toTime ? Number(toTime) : Infinity;

  let records = [];
  if (type === 'sleep') {
    records = (store.sessions.sleep || [])
      .filter(s => s.start >= from && s.start <= to)
      .slice(0, limit);
  } else if (type === 'exercise') {
    records = (store.sessions.exercise || [])
      .filter(e => (e.start || 0) >= from && (e.start || 0) <= to)
      .slice(0, limit);
  } else if (type === 'mindfulness') {
    records = (store.sessions.mindfulness || [])
      .filter(m => (m.start || 0) >= from && (m.start || 0) <= to)
      .slice(0, limit);
  } else if (type === 'heart_rate') {
    records = (store.samples.heartRate || [])
      .filter(h => h.t >= from && h.t <= to)
      .slice(-limit);
  } else if (store.records && store.records[type]) {
    records = (store.records[type] || [])
      .filter(r => {
        const time = r.time || r.start || r.t || 0;
        return time >= from && time <= to;
      })
      .slice(-limit);
  } else {
    // Default: daily summaries list
    records = Object.values(store.dailySummaries || [])
      .slice(-limit);
  }

  return { ok: true, type, records };
}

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
      console.warn(`[health-store] Error unlinking ${filePath}:`, err.message);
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
  atomicWrite(filePath, JSON.stringify(store));
  return { ok: true, purged: true, category };
}
