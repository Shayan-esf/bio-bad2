/* What a Health Connect batch becomes.
 *
 * Merging is the whole job here: which local day a sample belongs to, what a sleep session
 * credits, which of the sixty-odd fields a watch can report survive a second upload of the same
 * day. It takes a document already in memory and mutates it, and never asks where it came from or
 * where it goes — store.js reads the file, this decides what is in it, store.js writes it back.
 */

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
 * Extracts and sums sleep stage durations (deep, rem, light/core, awake, inBed) and efficiency.
 */
export function calculateSleepStages(stages = [], totalDurationMins = 0) {
  let deepMinutes = 0;
  let remMinutes = 0;
  let lightMinutes = 0;
  let awakeMinutes = 0;
  let inBedMinutes = 0;

  if (Array.isArray(stages)) {
    for (const st of stages) {
      if (!st) continue;
      let dur = 0;
      if (st.durationMinutes != null && Number.isFinite(Number(st.durationMinutes))) {
        dur = Math.max(0, Math.round(Number(st.durationMinutes)));
      } else {
        const sStart = st.start != null ? Number(st.start) : (st.startTime ? new Date(st.startTime).getTime() : 0);
        const sEnd = st.end != null ? Number(st.end) : (st.endTime ? new Date(st.endTime).getTime() : 0);
        if (sEnd > sStart) {
          dur = Math.max(0, Math.round((sEnd - sStart) / 60000));
        }
      }

      const stageType = String(st.stage || st.type || '').toLowerCase();
      if (stageType.includes('deep')) {
        deepMinutes += dur;
      } else if (stageType.includes('rem')) {
        remMinutes += dur;
      } else if (stageType.includes('awake') || stageType.includes('out_of_bed')) {
        awakeMinutes += dur;
      } else if (stageType.includes('in_bed') || stageType.includes('inbed')) {
        inBedMinutes += dur;
      } else if (stageType.includes('light') || stageType.includes('core') || stageType.includes('sleeping')) {
        lightMinutes += dur;
      }
    }
  }

  const asleepMinutes = deepMinutes + remMinutes + lightMinutes;
  const effectiveInBed = inBedMinutes > 0
    ? inBedMinutes
    : (totalDurationMins > 0 ? totalDurationMins : (asleepMinutes + awakeMinutes));
  const sleepEfficiency = effectiveInBed > 0 && asleepMinutes > 0
    ? Math.min(100, Math.max(0, Math.round((asleepMinutes / effectiveInBed) * 100)))
    : null;

  return {
    deepMinutes: deepMinutes || undefined,
    remMinutes: remMinutes || undefined,
    lightMinutes: lightMinutes || undefined,
    awakeMinutes: awakeMinutes || undefined,
    inBedMinutes: inBedMinutes || undefined,
    sleepEfficiency: sleepEfficiency != null ? sleepEfficiency : undefined
  };
}

/**
 * Folds one uploaded batch into a loaded health document.
 */
export function applyHealthBatch(store, batch, now) {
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
        deepSleepMinutes: item.deepSleepMinutes != null
          ? Math.max(0, Number(item.deepSleepMinutes) || 0)
          : (item.deepMinutes != null ? Math.max(0, Number(item.deepMinutes) || 0) : existing.deepSleepMinutes),
        remSleepMinutes: item.remSleepMinutes != null
          ? Math.max(0, Number(item.remSleepMinutes) || 0)
          : (item.remMinutes != null ? Math.max(0, Number(item.remMinutes) || 0) : existing.remSleepMinutes),
        lightSleepMinutes: item.lightSleepMinutes != null
          ? Math.max(0, Number(item.lightSleepMinutes) || 0)
          : (item.lightMinutes != null ? Math.max(0, Number(item.lightMinutes) || 0) : existing.lightSleepMinutes),
        awakeMinutes: item.awakeMinutes != null
          ? Math.max(0, Number(item.awakeMinutes) || 0)
          : existing.awakeMinutes,
        sleepEfficiency: item.sleepEfficiency != null
          ? Math.min(100, Math.max(0, Number(item.sleepEfficiency) || 0))
          : existing.sleepEfficiency,
        inBedMinutes: item.inBedMinutes != null
          ? Math.max(0, Number(item.inBedMinutes) || 0)
          : existing.inBedMinutes,
        restingHeartRate: item.restingHeartRate != null ? Number(item.restingHeartRate) || 0 : existing.restingHeartRate,
        hrvRmssd: item.hrvRmssd != null ? Number(item.hrvRmssd) || 0 : existing.hrvRmssd,
        hrvSdnn: item.hrvSdnn != null ? Number(item.hrvSdnn) || 0 : existing.hrvSdnn,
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
      if (!s) continue;
      const startMs = s.start != null
        ? Number(s.start)
        : (s.startTime ? new Date(s.startTime).getTime() : null);
      const endMs = s.end != null
        ? Number(s.end)
        : (s.endTime ? new Date(s.endTime).getTime() : null);
      if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) continue;

      const key = s.id || `${startMs}_${endMs}`;
      const durationMins = Math.max(0, Math.round((endMs - startMs) / 60000));
      const wakeOffset = s.endZoneOffsetSeconds ?? s.startZoneOffsetSeconds ?? s.zoneOffsetSeconds;
      const wakeDateKey = localDateKey(endMs, wakeOffset);

      const computedStages = calculateSleepStages(s.stages, durationMins);
      const deepMinutes = s.deepMinutes != null
        ? Math.max(0, Number(s.deepMinutes) || 0)
        : (s.deepSleepMinutes != null ? Math.max(0, Number(s.deepSleepMinutes) || 0) : computedStages.deepMinutes);
      const remMinutes = s.remMinutes != null
        ? Math.max(0, Number(s.remMinutes) || 0)
        : (s.remSleepMinutes != null ? Math.max(0, Number(s.remSleepMinutes) || 0) : computedStages.remMinutes);
      const lightMinutes = s.lightMinutes != null
        ? Math.max(0, Number(s.lightMinutes) || 0)
        : (s.lightSleepMinutes != null ? Math.max(0, Number(s.lightSleepMinutes) || 0) : computedStages.lightMinutes);
      const awakeMinutes = s.awakeMinutes != null
        ? Math.max(0, Number(s.awakeMinutes) || 0)
        : computedStages.awakeMinutes;
      const sleepEfficiency = s.sleepEfficiency != null
        ? Math.min(100, Math.max(0, Number(s.sleepEfficiency) || 0))
        : computedStages.sleepEfficiency;
      const inBedMinutes = s.inBedMinutes != null
        ? Math.max(0, Number(s.inBedMinutes) || 0)
        : computedStages.inBedMinutes;

      sleepMap.set(key, {
        id: key,
        start: startMs,
        end: endMs,
        startZoneOffsetSeconds: s.startZoneOffsetSeconds != null ? Number(s.startZoneOffsetSeconds) : undefined,
        endZoneOffsetSeconds: s.endZoneOffsetSeconds != null ? Number(s.endZoneOffsetSeconds) : undefined,
        wakeDate: wakeDateKey,
        durationMinutes: s.durationMinutes || durationMins,
        title: s.title || 'Sleep Session',
        stages: Array.isArray(s.stages) ? s.stages : [],
        deepMinutes: deepMinutes != null ? deepMinutes : undefined,
        remMinutes: remMinutes != null ? remMinutes : undefined,
        lightMinutes: lightMinutes != null ? lightMinutes : undefined,
        awakeMinutes: awakeMinutes != null ? awakeMinutes : undefined,
        sleepEfficiency: sleepEfficiency != null ? sleepEfficiency : undefined,
        inBedMinutes: inBedMinutes != null ? inBedMinutes : undefined,
        updatedAt: now
      });

      // Credit sleep duration & stage metrics to wake-up date's dailySummary if not explicitly given
      if (wakeDateKey) {
        const existingDaily = store.dailySummaries[wakeDateKey] || { date: wakeDateKey, updatedAt: now };
        let touched = false;
        if (existingDaily.sleepMinutes == null || existingDaily.sleepMinutes === 0) {
          existingDaily.sleepMinutes = durationMins;
          touched = true;
        }
        if (existingDaily.deepSleepMinutes == null && deepMinutes != null) {
          existingDaily.deepSleepMinutes = deepMinutes;
          touched = true;
        }
        if (existingDaily.remSleepMinutes == null && remMinutes != null) {
          existingDaily.remSleepMinutes = remMinutes;
          touched = true;
        }
        if (existingDaily.lightSleepMinutes == null && lightMinutes != null) {
          existingDaily.lightSleepMinutes = lightMinutes;
          touched = true;
        }
        if (existingDaily.awakeMinutes == null && awakeMinutes != null) {
          existingDaily.awakeMinutes = awakeMinutes;
          touched = true;
        }
        if (existingDaily.sleepEfficiency == null && sleepEfficiency != null) {
          existingDaily.sleepEfficiency = sleepEfficiency;
          touched = true;
        }
        if (existingDaily.inBedMinutes == null && inBedMinutes != null) {
          existingDaily.inBedMinutes = inBedMinutes;
          touched = true;
        }
        if (touched) {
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

  return { insertedCount, syncEvent };
}
