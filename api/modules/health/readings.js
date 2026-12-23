/* What a loaded health document answers: aggregates, metrics timeseries & card detail analytics.
 *
 * The four shapes the health routes return, read off a document rather than a file: what the
 * dashboard cards show, what the trend range averages, what a raw record query walks, what the
 * sync log lists. A null document — a uid that never synced — is every one of their first branch,
 * which is why they take the document and not the uid.
 */

/**
 * Returns sync event history for the athlete.
 */
import { vitalsRecordsOf } from './readings-records-vitals.js';
import { bodyRecordsOf } from './readings-records-body.js';

export function syncHistoryOf(store, { limit = 20 } = {}) {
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
export function latestOf(store, preSortedDates = null) {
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

  const dateKeys = Array.isArray(preSortedDates) ? preSortedDates : Object.keys(store.dailySummaries || {}).sort();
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
      deepSleepMinutes: latestDaily?.deepSleepMinutes ?? (latestSleep?.deepMinutes ?? null),
      remSleepMinutes: latestDaily?.remSleepMinutes ?? (latestSleep?.remMinutes ?? null),
      lightSleepMinutes: latestDaily?.lightSleepMinutes ?? (latestSleep?.lightMinutes ?? null),
      awakeMinutes: latestDaily?.awakeMinutes ?? (latestSleep?.awakeMinutes ?? null),
      sleepEfficiency: latestDaily?.sleepEfficiency ?? (latestSleep?.sleepEfficiency ?? null),
      inBedMinutes: latestDaily?.inBedMinutes ?? (latestSleep?.inBedMinutes ?? null),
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
export function summaryOf(store, { fromDate, toDate, limit = 30 } = {}, preSortedDates = null) {
  if (!store) return { ok: true, summaries: [], stats: null };

  const dates = Array.isArray(preSortedDates) ? preSortedDates : Object.keys(store.dailySummaries || {}).sort();
  let filtered = dates;

  if (fromDate) filtered = filtered.filter(d => d >= fromDate);
  if (toDate) filtered = filtered.filter(d => d <= toDate);

  if (limit && limit > 0) {
    filtered = filtered.slice(-limit);
  }

  const summaries = filtered.map(d => store.dailySummaries[d]);

  // Compute aggregate averages across all biometric domains
  let totalSteps = 0, stepsCount = 0, maxSteps = 0;
  let totalActiveCalories = 0, activeCalCount = 0;
  let totalAllCalories = 0, totalCalCount = 0;
  let totalSleep = 0, sleepCount = 0;
  let totalDeep = 0, deepCount = 0;
  let totalRem = 0, remCount = 0;
  let totalLight = 0, lightCount = 0;
  let totalAwake = 0, awakeCount = 0;
  let totalEfficiency = 0, efficiencyCount = 0;
  let totalScore = 0, scoreCount = 0;
  let totalRHR = 0, rhrCount = 0, minRHR = Infinity, maxRHR = -Infinity;
  let totalHRV = 0, hrvCount = 0, minHRV = Infinity, maxHRV = -Infinity;
  let totalSystolic = 0, totalDiastolic = 0, bpCount = 0;
  let totalSpo2 = 0, spo2Count = 0, minSpo2 = Infinity;
  let totalDropsUnder90 = 0, dropsNightsCount = 0, totalDurationUnder90 = 0;
  let totalSkinDelta = 0, skinDeltaCount = 0;
  let totalVo2 = 0, vo2Count = 0, latestVo2 = null;
  let totalGlucose = 0, glucoseCount = 0;
  let totalRespRate = 0, respCount = 0;
  const weightReadings = [];
  const bodyFatReadings = [];

  for (const s of summaries) {
    if (!s) continue;
    if (s.steps != null && s.steps > 0) {
      totalSteps += s.steps;
      stepsCount++;
      if (s.steps > maxSteps) maxSteps = s.steps;
    }
    if (s.activeCalories != null && s.activeCalories > 0) { totalActiveCalories += s.activeCalories; activeCalCount++; }
    if (s.totalCalories != null && s.totalCalories > 0) { totalAllCalories += s.totalCalories; totalCalCount++; }
    if (s.sleepMinutes != null && s.sleepMinutes > 0) { totalSleep += s.sleepMinutes; sleepCount++; }
    if (s.deepSleepMinutes != null && s.deepSleepMinutes > 0) { totalDeep += s.deepSleepMinutes; deepCount++; }
    if (s.remSleepMinutes != null && s.remSleepMinutes > 0) { totalRem += s.remSleepMinutes; remCount++; }
    if (s.lightSleepMinutes != null && s.lightSleepMinutes > 0) { totalLight += s.lightSleepMinutes; lightCount++; }
    if (s.awakeMinutes != null && s.awakeMinutes > 0) { totalAwake += s.awakeMinutes; awakeCount++; }
    if (s.sleepEfficiency != null && s.sleepEfficiency > 0) { totalEfficiency += s.sleepEfficiency; efficiencyCount++; }
    if (s.sleepScore != null && s.sleepScore > 0) { totalScore += s.sleepScore; scoreCount++; }
    if (s.restingHeartRate != null && s.restingHeartRate > 0) {
      totalRHR += s.restingHeartRate;
      rhrCount++;
      if (s.restingHeartRate < minRHR) minRHR = s.restingHeartRate;
      if (s.restingHeartRate > maxRHR) maxRHR = s.restingHeartRate;
    }
    if (s.hrvRmssd != null && s.hrvRmssd > 0) {
      totalHRV += s.hrvRmssd;
      hrvCount++;
      if (s.hrvRmssd < minHRV) minHRV = s.hrvRmssd;
      if (s.hrvRmssd > maxHRV) maxHRV = s.hrvRmssd;
    }
    if (s.bloodPressureSystolic != null && s.bloodPressureSystolic > 0 && s.bloodPressureDiastolic != null && s.bloodPressureDiastolic > 0) {
      totalSystolic += s.bloodPressureSystolic;
      totalDiastolic += s.bloodPressureDiastolic;
      bpCount++;
    }
    if (s.oxygenSaturation != null && s.oxygenSaturation > 0) {
      totalSpo2 += s.oxygenSaturation;
      spo2Count++;
      if (s.oxygenSaturation < minSpo2) minSpo2 = s.oxygenSaturation;
    }
    if (s.durationUnder90Minutes != null && s.durationUnder90Minutes > 0) {
      totalDurationUnder90 += s.durationUnder90Minutes;
      dropsNightsCount++;
      totalDropsUnder90 += s.dropsCount || 1;
    } else if (s.oxygenSaturation != null && s.oxygenSaturation > 0 && s.oxygenSaturation < 90) {
      totalDurationUnder90 += 15;
      dropsNightsCount++;
      totalDropsUnder90++;
    }
    if (s.skinTemperature != null && Number.isFinite(Number(s.skinTemperature))) {
      totalSkinDelta += Number(s.skinTemperature);
      skinDeltaCount++;
    }
    if (s.vo2Max != null && s.vo2Max > 0) {
      totalVo2 += s.vo2Max;
      vo2Count++;
      latestVo2 = s.vo2Max;
    }
    if (s.bloodGlucose != null && s.bloodGlucose > 0) {
      totalGlucose += s.bloodGlucose;
      glucoseCount++;
    }
    if (s.respiratoryRate != null && s.respiratoryRate > 0) {
      totalRespRate += s.respiratoryRate;
      respCount++;
    }
    if (s.weightKg != null && s.weightKg > 0) {
      weightReadings.push(Number(s.weightKg));
    }
    if (s.bodyFatPercent != null && s.bodyFatPercent > 0) {
      bodyFatReadings.push(Number(s.bodyFatPercent));
    }
  }

  const avgSystolic = bpCount > 0 ? Math.round(totalSystolic / bpCount) : null;
  const avgDiastolic = bpCount > 0 ? Math.round(totalDiastolic / bpCount) : null;
  const bpCategory = avgSystolic != null && avgDiastolic != null
    ? (avgSystolic >= 140 || avgDiastolic >= 90 ? 'stage2'
      : avgSystolic >= 130 || avgDiastolic >= 80 ? 'stage1'
      : avgSystolic >= 120 && avgDiastolic < 80 ? 'elevated'
      : avgSystolic < 90 || avgDiastolic < 60 ? 'low' : 'optimal')
    : null;

  const stats = {
    avgDailySteps: stepsCount > 0 ? Math.round(totalSteps / stepsCount) : null,
    maxDailySteps: stepsCount > 0 ? maxSteps : null,
    totalSteps: stepsCount > 0 ? totalSteps : 0,
    avgActiveCalories: activeCalCount > 0 ? Math.round(totalActiveCalories / activeCalCount) : null,
    avgTotalCalories: totalCalCount > 0 ? Math.round(totalAllCalories / totalCalCount) : null,
    avgSleepMinutes: sleepCount > 0 ? Math.round(totalSleep / sleepCount) : null,
    avgDeepSleepMinutes: deepCount > 0 ? Math.round(totalDeep / deepCount) : null,
    avgRemSleepMinutes: remCount > 0 ? Math.round(totalRem / remCount) : null,
    avgLightSleepMinutes: lightCount > 0 ? Math.round(totalLight / lightCount) : null,
    avgAwakeMinutes: awakeCount > 0 ? Math.round(totalAwake / awakeCount) : null,
    avgSleepEfficiency: efficiencyCount > 0 ? Math.round(totalEfficiency / efficiencyCount) : null,
    avgSleepScore: scoreCount > 0 ? Math.round(totalScore / scoreCount) : null,
    avgRestingHeartRate: rhrCount > 0 ? Math.round(totalRHR / rhrCount) : null,
    minRestingHeartRate: rhrCount > 0 ? minRHR : null,
    maxRestingHeartRate: rhrCount > 0 ? maxRHR : null,
    avgHrvRmssd: hrvCount > 0 ? Math.round(totalHRV / hrvCount) : null,
    minHrvRmssd: hrvCount > 0 ? minHRV : null,
    maxHrvRmssd: hrvCount > 0 ? maxHRV : null,
    avgBloodPressureSystolic: avgSystolic,
    avgBloodPressureDiastolic: avgDiastolic,
    bloodPressureCategory: bpCategory,
    avgOxygenSaturation: spo2Count > 0 ? Math.round((totalSpo2 / spo2Count) * 10) / 10 : null,
    minOxygenSaturation: spo2Count > 0 ? minSpo2 : null,
    totalDurationUnder90Minutes: totalDurationUnder90,
    dropsNightsCount,
    totalDropsCount: totalDropsUnder90,
    avgSkinTemperatureDelta: skinDeltaCount > 0 ? Number((totalSkinDelta / skinDeltaCount).toFixed(2)) : null,
    latestWeightKg: weightReadings.length > 0 ? weightReadings[weightReadings.length - 1] : null,
    minWeightKg: weightReadings.length > 0 ? Math.min(...weightReadings) : null,
    maxWeightKg: weightReadings.length > 0 ? Math.max(...weightReadings) : null,
    avgBodyFatPercent: bodyFatReadings.length > 0 ? Number((bodyFatReadings.reduce((a, b) => a + b, 0) / bodyFatReadings.length).toFixed(1)) : null,
    latestVo2Max: latestVo2 != null ? Number(Number(latestVo2).toFixed(1)) : null,
    avgVo2Max: vo2Count > 0 ? Number((totalVo2 / vo2Count).toFixed(1)) : null,
    avgBloodGlucose: glucoseCount > 0 ? Math.round(totalGlucose / glucoseCount) : null,
    avgRespiratoryRate: respCount > 0 ? Number((totalRespRate / respCount).toFixed(1)) : null,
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
 * Classifies blood pressure into clinical staging.
 */
export function recordsOf(store, opts = {}) {
  const { type } = opts;
  const fromVitals = vitalsRecordsOf(store, type, opts);
  if (fromVitals !== null) return fromVitals;
  return bodyRecordsOf(store, type, opts);
}
