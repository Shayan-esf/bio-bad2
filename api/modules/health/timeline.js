/* Pure Health Timeline Builder
 * Derives chronological, real-data health & activity events for a given date
 * from the user's health telemetry document (health-<uid>.json) and app state (state-<uid>.json).
 * Never fabricates events; only records backed by stored measurements or user logs are emitted.
 */

import { localDateKey } from './metrics.js';

function toFaDigits(value) {
  const map = '۰۱۲۳۴۵۶۷۸۹';
  return String(value).replace(/\d/g, d => map[Number(d)]);
}

function toMs(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) return raw;
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = Date.parse(raw);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return null;
}

function sameDay(ms, dateKey) {
  if (!ms || !dateKey) return false;
  return localDateKey(ms) === dateKey;
}

/**
 * Builds a newest-first list of meaningful health & activity events for `date`.
 * @param {object} params
 * @param {object|null} params.store - Loaded health store document
 * @param {object|null} params.state - Loaded user app state (S)
 * @param {string} [params.date] - YYYY-MM-DD local date key
 * @param {number} [params.now] - Current epoch ms (filters future events)
 * @param {number} [params.limit] - Max events to return
 */
export function buildHealthTimeline({
  store = null,
  state = null,
  date = localDateKey(Date.now()),
  now = Date.now(),
  limit = 30
} = {}) {
  const events = [];
  const seenKeys = new Set();

  const pushEvent = ({ id, kind, titleFa, titleEn, at, factsFa = [], factsEn = [] }) => {
    const ts = toMs(at);
    if (!ts || ts > now) return;
    const dedupKey = id || `${kind}:${Math.round(ts / 60000)}`;
    if (seenKeys.has(dedupKey)) return;
    seenKeys.add(dedupKey);
    events.push({
      id: dedupKey,
      kind,
      titleFa,
      titleEn,
      at: ts,
      factsFa,
      factsEn
    });
  };

  // 1. Sleep sessions ending on `date`
  const sleepSessions = Array.isArray(store?.sessions?.sleep) ? store.sessions.sleep : [];
  for (const s of sleepSessions) {
    const endMs = toMs(s.end ?? s.endTime);
    if (!sameDay(endMs, date)) continue;
    const mins = Number(s.durationMinutes) || 0;
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    const factsFa = [];
    const factsEn = [];
    if (mins > 0) {
      factsFa.push(rem > 0 ? `${toFaDigits(hrs)} ساعت و ${toFaDigits(rem)} دقیقه` : `${toFaDigits(hrs)} ساعت`);
      factsEn.push(rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`);
    }
    if (s.deepMinutes > 0) {
      factsFa.push(`خواب عمیق ${toFaDigits(Math.round(s.deepMinutes))} دقیقه`);
      factsEn.push(`Deep ${Math.round(s.deepMinutes)}m`);
    }
    if (s.sleepEfficiency > 0) {
      factsFa.push(`کیفیت ${toFaDigits(Math.round(s.sleepEfficiency))}٪`);
      factsEn.push(`Efficiency ${Math.round(s.sleepEfficiency)}%`);
    }
    pushEvent({
      id: s.id ? `sleep:${s.id}` : undefined,
      kind: 'sleep',
      titleFa: 'پایان خواب شبانه',
      titleEn: 'Sleep Completed',
      at: endMs,
      factsFa,
      factsEn
    });
  }

  // 2. Wearable exercise sessions
  const exerciseSessions = Array.isArray(store?.sessions?.exercise) ? store.sessions.exercise : [];
  for (const ex of exerciseSessions) {
    const atMs = toMs(ex.end ?? ex.endTime ?? ex.start ?? ex.startTime);
    if (!sameDay(atMs, date)) continue;
    const mins = Number(ex.durationMinutes) || (ex.start && ex.end ? Math.round((toMs(ex.end) - toMs(ex.start)) / 60000) : 0);
    const kcal = Number(ex.calories ?? ex.activeCalories) || 0;
    const factsFa = [];
    const factsEn = [];
    if (mins > 0) {
      factsFa.push(`${toFaDigits(Math.round(mins))} دقیقه`);
      factsEn.push(`${Math.round(mins)} min`);
    }
    if (kcal > 0) {
      factsFa.push(`${toFaDigits(Math.round(kcal))} کیلوکالری`);
      factsEn.push(`${Math.round(kcal)} kcal`);
    }
    pushEvent({
      id: ex.id ? `ex:${ex.id}` : undefined,
      kind: ex.kind === 'walk' ? 'walk' : 'workout',
      titleFa: ex.titleFa || ex.title || 'جلسه تمرینی',
      titleEn: ex.titleEn || ex.title || 'Workout Session',
      at: atMs,
      factsFa,
      factsEn
    });
  }

  // 3. App-logged workouts from state.sessions
  const appSessions = Array.isArray(state?.sessions) ? state.sessions : [];
  for (const sess of appSessions) {
    const atMs = toMs(sess.endedAt ?? sess.completedAt ?? sess.at ?? sess.date);
    if (!sameDay(atMs, date)) continue;
    const mins = Number(sess.durationMinutes ?? sess.minutes) || (sess.durationSec ? Math.round(sess.durationSec / 60) : 0);
    const kcal = Number(sess.kcal ?? sess.calories) || 0;
    const factsFa = [];
    const factsEn = [];
    if (mins > 0) {
      factsFa.push(`${toFaDigits(Math.round(mins))} دقیقه`);
      factsEn.push(`${Math.round(mins)} min`);
    }
    if (kcal > 0) {
      factsFa.push(`${toFaDigits(Math.round(kcal))} کیلوکالری`);
      factsEn.push(`${Math.round(kcal)} kcal`);
    }
    const label = sess.routineName || sess.title || sess.name;
    pushEvent({
      id: sess.id ? `app-ex:${sess.id}` : undefined,
      kind: 'workout',
      titleFa: label ? `تمرین ${label}` : 'تمرین ثبت‌شده',
      titleEn: label ? `Workout: ${label}` : 'Logged Workout',
      at: atMs,
      factsFa,
      factsEn
    });
  }

  // 4. Notable Heart Rate Peak on `date`
  const hrSamples = Array.isArray(store?.samples?.heartRate) ? store.samples.heartRate : [];
  let peakHr = null;
  for (const sample of hrSamples) {
    const ts = toMs(sample.t ?? sample.time ?? sample.timestamp);
    if (!ts || ts > now || !sameDay(ts, date)) continue;
    const bpm = Number(sample.bpm ?? sample.value);
    if (!Number.isFinite(bpm) || bpm <= 0) continue;
    if (!peakHr || bpm > peakHr.bpm) {
      peakHr = { bpm: Math.round(bpm), ts };
    }
  }
  if (peakHr && peakHr.bpm >= 105) {
    pushEvent({
      id: `hr-peak:${date}`,
      kind: 'heart',
      titleFa: 'اوج ضربان قلب امروز',
      titleEn: 'Peak Heart Rate',
      at: peakHr.ts,
      factsFa: [`${toFaDigits(peakHr.bpm)} bpm`, peakHr.bpm >= 140 ? 'شدت بالا' : 'فعالیت قلبی'],
      factsEn: [`${peakHr.bpm} bpm`, peakHr.bpm >= 140 ? 'High intensity' : 'Active zone']
    });
  }

  // 5. Blood Oxygen readings on `date` (notable drop < 95% or latest)
  const spo2Records = [
    ...(Array.isArray(store?.records?.oxygen_saturation) ? store.records.oxygen_saturation : []),
    ...(Array.isArray(store?.records?.spo2) ? store.records.spo2 : [])
  ];
  let latestSpo2 = null;
  for (const rec of spo2Records) {
    const ts = toMs(rec.time ?? rec.t ?? rec.timestamp ?? rec.start);
    if (!ts || ts > now || !sameDay(ts, date)) continue;
    const val = Number(rec.percentage ?? rec.spo2 ?? rec.oxygenSaturation);
    if (!Number.isFinite(val) || val <= 0) continue;
    if (!latestSpo2 || ts > latestSpo2.ts) {
      latestSpo2 = { val: Math.round(val), ts };
    }
  }
  if (latestSpo2) {
    const isLow = latestSpo2.val < 95;
    pushEvent({
      id: `spo2:${date}`,
      kind: 'oxygen',
      titleFa: isLow ? 'افت اکسیژن خون' : 'اندازه‌گیری اکسیژن خون',
      titleEn: isLow ? 'Low Blood Oxygen' : 'Blood Oxygen Reading',
      at: latestSpo2.ts,
      factsFa: [`${toFaDigits(latestSpo2.val)}٪ SpO2`, isLow ? 'نیازمند توجه' : 'نرمال'],
      factsEn: [`${latestSpo2.val}% SpO2`, isLow ? 'Below 95%' : 'Normal']
    });
  }

  // 6. Skin Temperature deviation on `date`
  const tempRecords = Array.isArray(store?.records?.skin_temperature) ? store.records.skin_temperature : [];
  let latestTemp = null;
  for (const rec of tempRecords) {
    const ts = toMs(rec.time ?? rec.t ?? rec.timestamp ?? rec.start);
    if (!ts || ts > now || !sameDay(ts, date)) continue;
    const delta = rec.delta != null ? Number(rec.delta) : null;
    const abs = rec.temperature != null ? Number(rec.temperature) : null;
    if (delta == null && abs == null) continue;
    if (!latestTemp || ts > latestTemp.ts) {
      latestTemp = { delta, abs, ts };
    }
  }
  if (latestTemp && latestTemp.delta != null) {
    const d = Number(latestTemp.delta.toFixed(1));
    const sign = d > 0 ? '+' : '';
    const isElevated = Math.abs(d) >= 0.4;
    pushEvent({
      id: `temp:${date}`,
      kind: 'temperature',
      titleFa: d > 0.4 ? 'افزایش دمای پوست' : 'پایش دمای پوست',
      titleEn: d > 0.4 ? 'Elevated Skin Temp' : 'Skin Temp Check',
      at: latestTemp.ts,
      factsFa: [`${sign}${toFaDigits(d)} °C`, isElevated ? 'اختلاف محسوس' : 'پایدار'],
      factsEn: [`${sign}${d} °C`, isElevated ? 'Notable delta' : 'Stable']
    });
  }

  // 7. Blood Pressure readings on `date`
  const bpRecords = Array.isArray(store?.records?.blood_pressure) ? store.records.blood_pressure : [];
  for (const rec of bpRecords) {
    const ts = toMs(rec.time ?? rec.t ?? rec.timestamp);
    if (!sameDay(ts, date)) continue;
    if (rec.systolic == null || rec.diastolic == null) continue;
    const sys = Math.round(Number(rec.systolic));
    const dia = Math.round(Number(rec.diastolic));
    const factsFa = [`${toFaDigits(sys)}/${toFaDigits(dia)} mmHg`];
    const factsEn = [`${sys}/${dia} mmHg`];
    if (rec.pulse) {
      factsFa.push(`نبض ${toFaDigits(Math.round(rec.pulse))}`);
      factsEn.push(`Pulse ${Math.round(rec.pulse)}`);
    }
    pushEvent({
      id: `bp:${Math.round(ts / 60000)}`,
      kind: 'pressure',
      titleFa: sys >= 130 || dia >= 80 ? 'فشار خون بالاتر از نرمال' : 'ثبت فشار خون',
      titleEn: sys >= 130 || dia >= 80 ? 'Elevated Blood Pressure' : 'Blood Pressure Logged',
      at: ts,
      factsFa,
      factsEn
    });
  }

  // 8. Weight / Body Composition on `date`
  const weightRecords = Array.isArray(store?.records?.weight) ? store.records.weight : [];
  for (const rec of weightRecords) {
    const ts = toMs(rec.time ?? rec.t ?? rec.timestamp);
    if (!sameDay(ts, date)) continue;
    const kg = Number(rec.kg ?? rec.weightKg);
    if (!Number.isFinite(kg) || kg <= 0) continue;
    const factsFa = [`${toFaDigits(Number(kg.toFixed(1)))} کیلوگرم`];
    const factsEn = [`${Number(kg.toFixed(1))} kg`];
    if (rec.fat ?? rec.bodyFatPercent) {
      const fat = Number((rec.fat ?? rec.bodyFatPercent).toFixed(1));
      factsFa.push(`${toFaDigits(fat)}٪ چربی`);
      factsEn.push(`${fat}% fat`);
    }
    pushEvent({
      id: `weight:${date}`,
      kind: 'weight',
      titleFa: 'ثبت وزن و ترکیب بدنی',
      titleEn: 'Body Composition Logged',
      at: ts,
      factsFa,
      factsEn
    });
  }

  // 9. Daily Steps milestone (from dailySummaries)
  const daily = store?.dailySummaries?.[date];
  if (daily?.steps >= 5000) {
    const stepTs = Math.min(now, store?.lastSyncAt && sameDay(store.lastSyncAt, date) ? store.lastSyncAt : now);
    const goal = Number(state?.goals?.activity?.steps ?? state?.goals?.steps) || 10000;
    const hitGoal = daily.steps >= goal;
    pushEvent({
      id: `steps:${date}`,
      kind: 'walk',
      titleFa: hitGoal ? 'تکمیل هدف گام روزانه' : 'تحرک و پیاده‌روی امروز',
      titleEn: hitGoal ? 'Daily Step Goal Reached' : 'Daily Steps Milestone',
      at: stepTs,
      factsFa: [
        `${toFaDigits(Math.round(daily.steps).toLocaleString())} گام`,
        ...(daily.distanceMeters ? [`${toFaDigits((daily.distanceMeters / 1000).toFixed(1))} کیلومتر`] : [])
      ],
      factsEn: [
        `${Math.round(daily.steps).toLocaleString()} steps`,
        ...(daily.distanceMeters ? [`${(daily.distanceMeters / 1000).toFixed(1)} km`] : [])
      ]
    });
  }

  // 10. Meals / Nutrition logged in app state on `date`
  const mealEntries = Array.isArray(state?.calorieLogs?.[date])
    ? state.calorieLogs[date]
    : Array.isArray(state?.meals)
      ? state.meals.filter(m => m.date === date || sameDay(toMs(m.at), date))
      : [];
  for (const meal of mealEntries.slice(0, 6)) {
    const ts = toMs(meal.at ?? meal.createdAt);
    if (!ts) continue;
    const kcal = Number(meal.kcal ?? meal.calories) || 0;
    const prot = Number(meal.protein ?? meal.p) || 0;
    if (kcal <= 0) continue;
    const factsFa = [`${toFaDigits(Math.round(kcal))} کیلوکالری`];
    const factsEn = [`${Math.round(kcal)} kcal`];
    if (prot > 0) {
      factsFa.push(`پروتئین ${toFaDigits(Math.round(prot))} گرم`);
      factsEn.push(`${Math.round(prot)}g protein`);
    }
    pushEvent({
      id: meal.id ? `meal:${meal.id}` : undefined,
      kind: 'calories',
      titleFa: meal.nameFa || meal.name || meal.mealTypeFa || 'وعده ثبت‌شده',
      titleEn: meal.nameEn || meal.name || 'Meal Logged',
      at: ts,
      factsFa,
      factsEn
    });
  }

  events.sort((a, b) => b.at - a.at);
  const clampedLimit = Math.max(1, Math.min(60, Number(limit) || 30));
  const sliced = events.slice(0, clampedLimit);

  return {
    ok: true,
    date,
    count: sliced.length,
    total: events.length,
    events: sliced
  };
}
