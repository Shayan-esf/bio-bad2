/* Record extractors: blood_pressure, body_composition, temperature, cycle, vo2_max, glucose, exercise, mindfulness, fallback (pure). */
import { classifyBp, createRangeContext } from './readings-helpers.js';

export function bodyRecordsOf(store, type, { fromTime, toTime, limit = 100 } = {}) {
  const { from, to, dailyDates, isTimeInRange, isDateInRange } = createRangeContext(store, { fromTime, toTime });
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
}
