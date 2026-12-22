/* Record extractors: sleep, heart_rate, steps, rhr, hrv, calories, spo2 (pure). */
import { createRangeContext } from './readings-helpers.js';

export function vitalsRecordsOf(store, type, { fromTime, toTime, limit = 100 } = {}) {
  const { from, to, dailyDates, isTimeInRange, isDateInRange } = createRangeContext(store, { fromTime, toTime });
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

  return null;
}
