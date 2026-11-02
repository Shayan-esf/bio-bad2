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
export function latestOf(store) {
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
export function summaryOf(store, { fromDate, toDate, limit = 30 } = {}) {
  if (!store) return { ok: true, summaries: [], stats: null };

  const dates = Object.keys(store.dailySummaries || {}).sort();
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
function classifyBp(sys, dia) {
  if (sys == null || dia == null) return 'unknown';
  if (sys >= 140 || dia >= 90) return 'stage2';
  if (sys >= 130 || dia >= 80) return 'stage1';
  if (sys >= 120 && dia < 80) return 'elevated';
  if (sys < 90 || dia < 60) return 'low';
  return 'optimal';
}

/**
 * Returns raw records or processed timeseries with card-specific statistics.
 */
export function recordsOf(store, { type, fromTime, toTime, limit = 100 } = {}) {
  if (!store) return { ok: true, type, records: [], stats: null };

  const from = fromTime ? Number(fromTime) : 0;
  const to = toTime ? Number(toTime) : Infinity;
  const dailyDates = Object.keys(store.dailySummaries || {}).sort();

  // Helper to extract date from record or timestamp
  const isTimeInRange = time => {
    const t = Number(time || 0);
    return t >= from && t <= to;
  };

  // Helper to test ISO date (YYYY-MM-DD) vs epoch range
  const isDateInRange = dateStr => {
    if (!fromTime && !toTime) return true;
    const epoch = new Date(`${dateStr}T12:00:00Z`).getTime();
    return epoch >= from && epoch <= to;
  };

  // 1. Sleep sessions & stages
  if (type === 'sleep') {
    const records = (store.sessions.sleep || [])
      .filter(s => s.start >= from && s.start <= to)
      .slice(0, limit);
    let totalDur = 0, totalDeep = 0, totalRem = 0, totalLight = 0, totalAwake = 0, totalEff = 0, effCount = 0;
    for (const r of records) {
      totalDur += r.durationMinutes || 0;
      if (r.deepMinutes) totalDeep += r.deepMinutes;
      if (r.remMinutes) totalRem += r.remMinutes;
      if (r.lightMinutes) totalLight += r.lightMinutes;
      if (r.awakeMinutes) totalAwake += r.awakeMinutes;
      if (r.sleepEfficiency != null) { totalEff += r.sleepEfficiency; effCount++; }
    }
    const count = records.length;
    const stats = {
      totalSessions: count,
      avgDurationMinutes: count > 0 ? Math.round(totalDur / count) : null,
      avgDeepMinutes: count > 0 ? Math.round(totalDeep / count) : null,
      avgRemMinutes: count > 0 ? Math.round(totalRem / count) : null,
      avgLightMinutes: count > 0 ? Math.round(totalLight / count) : null,
      avgAwakeMinutes: count > 0 ? Math.round(totalAwake / count) : null,
      avgSleepEfficiency: effCount > 0 ? Math.round(totalEff / effCount) : null
    };
    return { ok: true, type, records, stats, unit: 'minutes', metricName: 'Sleep Telemetry' };
  }

  // 2. High-frequency heart rate samples & training zones
  if (type === 'heart_rate') {
    const records = (store.samples.heartRate || [])
      .filter(h => h.t >= from && h.t <= to)
      .slice(-limit);
    let minBpm = Infinity, maxBpm = -Infinity, totalBpm = 0;
    const zones = { warmup: 0, fatBurn: 0, cardio: 0, anaerobic: 0, peak: 0 };
    for (const r of records) {
      const bpm = Number(r.bpm);
      totalBpm += bpm;
      if (bpm < minBpm) minBpm = bpm;
      if (bpm > maxBpm) maxBpm = bpm;
      if (bpm < 100) zones.warmup++;
      else if (bpm <= 120) zones.fatBurn++;
      else if (bpm <= 140) zones.cardio++;
      else if (bpm <= 160) zones.anaerobic++;
      else zones.peak++;
    }
    const count = records.length;
    const stats = {
      sampleCount: count,
      avgBpm: count > 0 ? Math.round(totalBpm / count) : null,
      minBpm: count > 0 ? minBpm : null,
      maxBpm: count > 0 ? maxBpm : null,
      zones
    };
    return { ok: true, type, records, stats, unit: 'bpm', metricName: 'Heart Rate Samples' };
  }

  // 3. Daily Steps & mobility progression
  if (type === 'steps') {
    const records = [];
    let totalSteps = 0, maxSteps = 0, bestDate = null, totalDistance = 0, totalCal = 0;
    for (const d of dailyDates) {
      if (!isDateInRange(d)) continue;
      const s = store.dailySummaries[d];
      if (!s || s.steps == null) continue;
      const steps = Math.max(0, Number(s.steps) || 0);
      const dist = s.distanceMeters != null ? Math.round(Number(s.distanceMeters)) : Math.round(steps * 0.72);
      const activeCal = s.activeCalories != null ? Math.round(Number(s.activeCalories)) : 0;
      records.push({
        date: d,
        steps,
        distanceMeters: dist,
        activeCalories: activeCal,
        cadence: s.stepsCadence || null,
        floorsClimbed: s.floorsClimbed || null
      });
      totalSteps += steps;
      totalDistance += dist;
      totalCal += activeCal;
      if (steps > maxSteps) {
        maxSteps = steps;
        bestDate = d;
      }
    }
    const sliced = records.slice(-limit);
    const count = records.length;
    const stats = {
      totalSteps,
      avgDailySteps: count > 0 ? Math.round(totalSteps / count) : null,
      maxDailySteps: maxSteps,
      bestDate,
      totalDistanceMeters: totalDistance,
      totalActiveCalories: totalCal,
      daysTracked: count
    };
    return { ok: true, type, records: sliced, stats, unit: 'steps', metricName: 'Daily Steps & Mobility' };
  }

  // 4. Resting Heart Rate timeseries
  if (type === 'resting_heart_rate' || type === 'rhr') {
    const records = [];
    let total = 0, min = Infinity, max = -Infinity;
    for (const d of dailyDates) {
      if (!isDateInRange(d)) continue;
      const s = store.dailySummaries[d];
      if (!s || s.restingHeartRate == null) continue;
      const bpm = Math.round(Number(s.restingHeartRate));
      records.push({ date: d, bpm });
      total += bpm;
      if (bpm < min) min = bpm;
      if (bpm > max) max = bpm;
    }
    const sliced = records.slice(-limit);
    const count = records.length;
    const stats = {
      avgRestingHeartRate: count > 0 ? Math.round(total / count) : null,
      minRestingHeartRate: count > 0 ? min : null,
      maxRestingHeartRate: count > 0 ? max : null,
      latestRestingHeartRate: count > 0 ? records[count - 1].bpm : null,
      daysTracked: count
    };
    return { ok: true, type, records: sliced, stats, unit: 'bpm', metricName: 'Resting Heart Rate' };
  }

  // 5. HRV Recovery (RMSSD)
  if (type === 'hrv' || type === 'hrv_recovery') {
    const records = [];
    let total = 0, min = Infinity, max = -Infinity;
    for (const d of dailyDates) {
      if (!isDateInRange(d)) continue;
      const s = store.dailySummaries[d];
      if (!s || s.hrvRmssd == null) continue;
      const rmssd = Number(Number(s.hrvRmssd).toFixed(1));
      records.push({ date: d, rmssd });
      total += rmssd;
      if (rmssd < min) min = rmssd;
      if (rmssd > max) max = rmssd;
    }
    const count = records.length;
    const avg = count > 0 ? Math.round(total / count) : null;
    const recent7 = records.slice(-7);
    const baseline = recent7.length > 0 ? Math.round(recent7.reduce((a, b) => a + b.rmssd, 0) / recent7.length) : avg;
    const latest = count > 0 ? records[count - 1].rmssd : null;
    const ratio = (latest && baseline) ? latest / baseline : 1;
    const status = ratio < 0.75 ? 'fatigued' : ratio < 0.9 ? 'recovering' : 'optimal';
    const stats = {
      avgHrvRmssd: avg,
      baselineHrvRmssd: baseline,
      minHrvRmssd: count > 0 ? min : null,
      maxHrvRmssd: count > 0 ? max : null,
      latestHrvRmssd: latest,
      status,
      daysTracked: count
    };
    return { ok: true, type, records: records.slice(-limit), stats, unit: 'ms', metricName: 'Heart Rate Variability' };
  }

  // 6. Energy Expenditure & Calories Burn
  if (type === 'calories' || type === 'active_calories') {
    const records = [];
    let totalActive = 0, totalExp = 0, peak = 0, bestDate = null;
    for (const d of dailyDates) {
      if (!isDateInRange(d)) continue;
      const s = store.dailySummaries[d];
      if (!s || (s.activeCalories == null && s.totalCalories == null)) continue;
      const active = s.activeCalories != null ? Math.round(Number(s.activeCalories)) : 0;
      const total = s.totalCalories != null ? Math.round(Number(s.totalCalories)) : active;
      records.push({
        date: d,
        activeCalories: active,
        totalCalories: total,
        bmrKcal: s.basalMetabolicRateKcal || null
      });
      totalActive += active;
      totalExp += total;
      if (active > peak) {
        peak = active;
        bestDate = d;
      }
    }
    const count = records.length;
    const stats = {
      totalActiveCalories: totalActive,
      totalCaloriesBurned: totalExp,
      avgActiveCalories: count > 0 ? Math.round(totalActive / count) : null,
      avgTotalCalories: count > 0 ? Math.round(totalExp / count) : null,
      peakActiveCalories: peak,
      bestDate,
      daysTracked: count
    };
    return { ok: true, type, records: records.slice(-limit), stats, unit: 'kcal', metricName: 'Calories & Energy Burn' };
  }

  // 7. Blood Oxygen (SpO2)
  if (type === 'blood_oxygen' || type === 'spo2' || type === 'oxygen_saturation' || type === 'blood_oxygen_drops' || type === 'oxygen_drops') {
    const records = [];
    // Check records bucket first
    const recSpo2 = store.records?.oxygen_saturation || store.records?.spo2 || store.records?.blood_oxygen || [];
    for (const r of recSpo2) {
      if (!isTimeInRange(r.time || r.start)) continue;
      const val = Number(r.percentage ?? r.spo2 ?? r.oxygenSaturation ?? r.value);
      if (val > 0) records.push({ time: r.time || r.start, spo2: val, durationMinutes: r.durationMinutes || 15 });
    }
    // Merge daily summaries
    for (const d of dailyDates) {
      if (!isDateInRange(d)) continue;
      const s = store.dailySummaries[d];
      if (!s || s.oxygenSaturation == null) continue;
      records.push({
        date: d,
        spo2: Number(s.oxygenSaturation),
        durationMinutes: s.durationUnder90Minutes || (Number(s.oxygenSaturation) < 90 ? 15 : 0)
      });
    }
    let total = 0, min = Infinity, max = -Infinity, lowCount = 0, dropsUnder90 = 0;
    const dropDates = new Set();
    const drops = [];
    for (const r of records) {
      total += r.spo2;
      if (r.spo2 < min) min = r.spo2;
      if (r.spo2 > max) max = r.spo2;
      if (r.spo2 < 95) lowCount++;
      if (r.spo2 < 90) {
        dropsUnder90++;
        const dateStr = r.date || (r.time ? new Date(r.time).toISOString().slice(0, 10) : null);
        if (dateStr) dropDates.add(dateStr);
        const timestamp = r.time || (r.date ? new Date(`${r.date}T02:00:00Z`).getTime() : Date.now());
        const hour = new Date(timestamp).getHours();
        const isNight = hour >= 22 || hour < 8;
        drops.push({
          id: r.id || `drop-${timestamp}-${drops.length}`,
          durationMinutes: r.durationMinutes || 15,
          value: r.durationMinutes || 15,
          spo2: r.spo2,
          timestamp,
          date: dateStr,
          isNight
        });
      }
    }
    const count = records.length;
    const avg = count > 0 ? Math.round((total / count) * 10) / 10 : null;
    const totalMinutes = drops.reduce((sum, d) => sum + (d.durationMinutes || 0), 0) || (dropsUnder90 * 15);
    const stats = {
      avgSpo2: avg,
      minSpo2: count > 0 ? min : null,
      maxSpo2: count > 0 ? max : null,
      latestSpo2: count > 0 ? records[count - 1].spo2 : null,
      lowReadingsCount: lowCount,
      durationUnder90Minutes: totalMinutes,
      dropsCount: drops.length || dropsUnder90,
      dropsNightsCount: dropDates.size,
      drops,
      status: avg != null ? (avg >= 95 ? 'optimal' : avg >= 90 ? 'acceptable' : 'low') : 'optimal',
      totalReadings: count
    };
    return { ok: true, type, records: records.slice(-limit), drops, stats, unit: '%', metricName: 'Blood Oxygen (SpO2)' };
  }

  // 8. Blood Pressure & Vascular Telemetry
  if (type === 'blood_pressure' || type === 'bp') {
    const records = [];
    const recBp = store.records?.blood_pressure || [];
    for (const r of recBp) {
      if (!isTimeInRange(r.time || r.start)) continue;
      const sys = Math.round(Number(r.systolic));
      const dia = Math.round(Number(r.diastolic));
      if (sys > 0 && dia > 0) {
        records.push({
          time: r.time || r.start,
          systolic: sys,
          diastolic: dia,
          pulse: r.pulse || null,
          map: Math.round(dia + (sys - dia) / 3),
          pulsePressure: sys - dia,
          category: classifyBp(sys, dia)
        });
      }
    }
    for (const d of dailyDates) {
      if (!isDateInRange(d)) continue;
      const s = store.dailySummaries[d];
      if (!s || s.bloodPressureSystolic == null || s.bloodPressureDiastolic == null) continue;
      const sys = Math.round(Number(s.bloodPressureSystolic));
      const dia = Math.round(Number(s.bloodPressureDiastolic));
      records.push({
        date: d,
        systolic: sys,
        diastolic: dia,
        map: Math.round(dia + (sys - dia) / 3),
        pulsePressure: sys - dia,
        category: classifyBp(sys, dia)
      });
    }
    let totalSys = 0, totalDia = 0, minDia = Infinity, maxSys = -Infinity;
    for (const r of records) {
      totalSys += r.systolic;
      totalDia += r.diastolic;
      if (r.diastolic < minDia) minDia = r.diastolic;
      if (r.systolic > maxSys) maxSys = r.systolic;
    }
    const count = records.length;
    const avgSys = count > 0 ? Math.round(totalSys / count) : null;
    const avgDia = count > 0 ? Math.round(totalDia / count) : null;
    const stats = {
      avgSystolic: avgSys,
      avgDiastolic: avgDia,
      minDiastolic: count > 0 ? minDia : null,
      maxSystolic: count > 0 ? maxSys : null,
      latestSystolic: count > 0 ? records[count - 1].systolic : null,
      latestDiastolic: count > 0 ? records[count - 1].diastolic : null,
      avgMap: avgSys && avgDia ? Math.round(avgDia + (avgSys - avgDia) / 3) : null,
      category: classifyBp(avgSys, avgDia),
      totalReadings: count
    };
    return { ok: true, type, records: records.slice(-limit), stats, unit: 'mmHg', metricName: 'Blood Pressure Telemetry' };
  }

  // 9. Body Composition & Smart Scale
  if (type === 'body_composition' || type === 'weight') {
    const records = [];
    const recW = store.records?.weight || [];
    for (const r of recW) {
      if (!isTimeInRange(r.time || r.start)) continue;
      const kg = Number(r.kg ?? r.weightKg);
      if (kg > 0) {
        records.push({
          time: r.time || r.start,
          weightKg: Number(kg.toFixed(2)),
          bodyFatPercent: r.fat != null ? Number(Number(r.fat).toFixed(1)) : null
        });
      }
    }
    for (const d of dailyDates) {
      if (!isDateInRange(d)) continue;
      const s = store.dailySummaries[d];
      if (!s || s.weightKg == null) continue;
      records.push({
        date: d,
        weightKg: Number(Number(s.weightKg).toFixed(2)),
        bodyFatPercent: s.bodyFatPercent != null ? Number(Number(s.bodyFatPercent).toFixed(1)) : null,
        boneMassKg: s.boneMassKg || null,
        leanBodyMassKg: s.leanBodyMassKg || null
      });
    }
    let minW = Infinity, maxW = -Infinity, totalFat = 0, fatCount = 0;
    for (const r of records) {
      if (r.weightKg < minW) minW = r.weightKg;
      if (r.weightKg > maxW) maxW = r.weightKg;
      if (r.bodyFatPercent != null) {
        totalFat += r.bodyFatPercent;
        fatCount++;
      }
    }
    const count = records.length;
    const initialW = count > 0 ? records[0].weightKg : null;
    const currentW = count > 0 ? records[count - 1].weightKg : null;
    const deltaW = (initialW != null && currentW != null) ? Number((currentW - initialW).toFixed(2)) : null;
    const stats = {
      initialWeightKg: initialW,
      currentWeightKg: currentW,
      weightDeltaKg: deltaW,
      minWeightKg: count > 0 ? minW : null,
      maxWeightKg: count > 0 ? maxW : null,
      avgBodyFatPercent: fatCount > 0 ? Number((totalFat / fatCount).toFixed(1)) : null,
      totalReadings: count
    };
    return { ok: true, type, records: records.slice(-limit), stats, unit: 'kg', metricName: 'Body Composition & Scale' };
  }

  // 10. Nightly Skin Temperature
  if (type === 'skin_temperature' || type === 'temperature') {
    const records = [];
    const recT = store.records?.skin_temperature || [];
    for (const r of recT) {
      if (!isTimeInRange(r.time || r.start)) continue;
      const delta = Number(r.delta ?? r.temperature);
      if (Number.isFinite(delta)) records.push({ time: r.time || r.start, deltaCelsius: Number(delta.toFixed(2)) });
    }
    for (const d of dailyDates) {
      if (!isDateInRange(d)) continue;
      const s = store.dailySummaries[d];
      if (!s || s.skinTemperature == null) continue;
      records.push({ date: d, deltaCelsius: Number(Number(s.skinTemperature).toFixed(2)) });
    }
    let total = 0, min = Infinity, max = -Infinity;
    for (const r of records) {
      total += r.deltaCelsius;
      if (r.deltaCelsius < min) min = r.deltaCelsius;
      if (r.deltaCelsius > max) max = r.deltaCelsius;
    }
    const count = records.length;
    const avg = count > 0 ? Number((total / count).toFixed(2)) : null;
    const latest = count > 0 ? records[count - 1].deltaCelsius : null;
    const status = latest != null ? (latest > 0.5 ? 'elevated' : latest < -0.5 ? 'drop' : 'stable') : 'stable';
    const stats = {
      avgDeltaCelsius: avg,
      minDeltaCelsius: count > 0 ? min : null,
      maxDeltaCelsius: count > 0 ? max : null,
      latestDeltaCelsius: latest,
      status,
      totalReadings: count
    };
    return { ok: true, type, records: records.slice(-limit), stats, unit: '°C', metricName: 'Nightly Skin Temperature' };
  }

  // 11. Menstrual Cycle & Reproductive Health
  if (type === 'menstrual_cycle' || type === 'cycle') {
    const records = [];
    for (const d of dailyDates) {
      if (!isDateInRange(d)) continue;
      const s = store.dailySummaries[d];
      if (!s || (s.menstruationPeriod == null && s.menstruationFlow == null && s.cervicalMucus == null)) continue;
      records.push({
        date: d,
        period: s.menstruationPeriod ?? null,
        flow: s.menstruationFlow ?? null,
        cervicalMucus: s.cervicalMucus ?? null,
        ovulationResult: s.ovulationTestResult ?? null
      });
    }
    const count = records.length;
    const stats = {
      trackedDays: count,
      latestEntry: count > 0 ? records[count - 1] : null
    };
    return { ok: true, type, records: records.slice(-limit), stats, unit: 'day', metricName: "Women's Health & Cycle" };
  }

  // 12. Cardio Fitness (VO2 Max)
  if (type === 'vo2_max' || type === 'cardio_fitness') {
    const records = [];
    const recVo2 = store.records?.vo2_max || [];
    for (const r of recVo2) {
      if (!isTimeInRange(r.time || r.start)) continue;
      const val = Number(r.vo2Max ?? r.value);
      if (val > 0) records.push({ time: r.time || r.start, vo2Max: Number(val.toFixed(1)) });
    }
    for (const d of dailyDates) {
      if (!isDateInRange(d)) continue;
      const s = store.dailySummaries[d];
      if (!s || s.vo2Max == null) continue;
      records.push({ date: d, vo2Max: Number(Number(s.vo2Max).toFixed(1)) });
    }
    let total = 0, min = Infinity, max = -Infinity;
    for (const r of records) {
      total += r.vo2Max;
      if (r.vo2Max < min) min = r.vo2Max;
      if (r.vo2Max > max) max = r.vo2Max;
    }
    const count = records.length;
    const avg = count > 0 ? Number((total / count).toFixed(1)) : null;
    const latest = count > 0 ? records[count - 1].vo2Max : null;
    const category = latest != null
      ? (latest >= 50 ? 'superior' : latest >= 43 ? 'excellent' : latest >= 36 ? 'good' : latest >= 30 ? 'fair' : 'poor')
      : 'good';
    const stats = {
      latestVo2Max: latest,
      avgVo2Max: avg,
      minVo2Max: count > 0 ? min : null,
      maxVo2Max: count > 0 ? max : null,
      category,
      totalReadings: count
    };
    return { ok: true, type, records: records.slice(-limit), stats, unit: 'mL/kg/min', metricName: 'Cardio Fitness (VO2 Max)' };
  }

  // 13. Blood Glucose
  if (type === 'blood_glucose' || type === 'glucose') {
    const records = [];
    const recG = store.records?.blood_glucose || [];
    for (const r of recG) {
      if (!isTimeInRange(r.time || r.start)) continue;
      const val = Number(r.glucose ?? r.value);
      if (val > 0) records.push({ time: r.time || r.start, glucose: Math.round(val), relationToMeal: r.relationToMeal || null });
    }
    for (const d of dailyDates) {
      if (!isDateInRange(d)) continue;
      const s = store.dailySummaries[d];
      if (!s || s.bloodGlucose == null) continue;
      records.push({ date: d, glucose: Math.round(Number(s.bloodGlucose)) });
    }
    let total = 0, min = Infinity, max = -Infinity;
    for (const r of records) {
      total += r.glucose;
      if (r.glucose < min) min = r.glucose;
      if (r.glucose > max) max = r.glucose;
    }
    const count = records.length;
    const stats = {
      avgGlucose: count > 0 ? Math.round(total / count) : null,
      minGlucose: count > 0 ? min : null,
      maxGlucose: count > 0 ? max : null,
      latestGlucose: count > 0 ? records[count - 1].glucose : null,
      totalReadings: count
    };
    return { ok: true, type, records: records.slice(-limit), stats, unit: 'mg/dL', metricName: 'Blood Glucose' };
  }

  // 14. Exercise & Mindfulness
  if (type === 'exercise') {
    const records = (store.sessions.exercise || [])
      .filter(e => (e.start || 0) >= from && (e.start || 0) <= to)
      .slice(0, limit);
    return { ok: true, type, records, stats: { totalSessions: records.length } };
  }
  if (type === 'mindfulness') {
    const records = (store.sessions.mindfulness || [])
      .filter(m => (m.start || 0) >= from && (m.start || 0) <= to)
      .slice(0, limit);
    return { ok: true, type, records, stats: { totalSessions: records.length } };
  }

  // 15. Generic records fallback
  if (store.records && store.records[type]) {
    const records = (store.records[type] || [])
      .filter(r => {
        const time = r.time || r.start || r.t || 0;
        return time >= from && time <= to;
      })
      .slice(-limit);
    return { ok: true, type, records, stats: { totalReadings: records.length } };
  }

  // Default: daily summaries list
  const records = Object.values(store.dailySummaries || [])
    .filter(s => s && isDateInRange(s.date))
    .slice(-limit);
  return { ok: true, type: type || 'daily', records, stats: { totalDays: records.length } };
}
