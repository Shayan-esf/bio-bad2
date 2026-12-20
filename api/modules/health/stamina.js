/* Pure Stamina, Training Load & Calorie-Burn Analytics Engine.
 * Derived strictly from real workouts, hard sets, RPE/RIR, active calories & steps.
 * Zero VO2max requirement, zero fs imports, zero sibling-feature imports.
 */

import { localDateKey } from './metrics.js';
import {
  clamp, round1, staminaBandsFor, classifyBandIndex, evaluateLoadStatus,
  buildStaminaFactors, buildStaminaLevers, buildStaminaBadges, buildStaminaCeiling,
} from './stamina-meta.js';

export const STAMINA_ENGINE_VERSION = 'biopad-stamina-v2';
export { staminaBandsFor };

function validNum(n, min = -Infinity, max = Infinity) {
  if (n == null || n === '' || typeof n === 'boolean') return null;
  const v = Number(n);
  return Number.isFinite(v) && v >= min && v <= max ? v : null;
}

function avgOf(arr) {
  const nums = arr.filter(v => v != null && Number.isFinite(v));
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
}

function dateBefore(iso, days) {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

function dateKeyOfRecord(rec) {
  if (!rec) return null;
  if (typeof rec.d === 'string' && /^\d{4}-\d{2}-\d{2}/.test(rec.d)) return rec.d.slice(0, 10);
  if (typeof rec.date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(rec.date)) return rec.date.slice(0, 10);
  const ts = validNum(rec.end ?? rec.endedAt ?? rec.completedAt ?? rec.start ?? rec.startedAt ?? rec.at ?? rec.time, 1);
  if (ts != null) return localDateKey(ts, rec.zoneOffsetSeconds);
  const parsed = Date.parse(rec.endTime || rec.startTime || rec.at || '');
  return Number.isFinite(parsed) && parsed > 0 ? localDateKey(parsed) : null;
}

function collectActivityByDate({ store, state, anchorDate, days = 35 }) {
  const earliest = dateBefore(anchorDate, days);
  const byDate = new Map();
  const seen = new Set();

  const ensureDay = key => {
    if (!byDate.has(key)) byDate.set(key, { minutes: 0, calories: 0, load: 0, sessions: 0, hardSets: 0 });
    return byDate.get(key);
  };

  const addEntry = ({ id, date, minutes, calories, rpe, hardSets, avgHr, kind }) => {
    if (!date || date < earliest || date > anchorDate) return;
    if (id != null) {
      const key = `${kind}:${id}`;
      if (seen.has(key)) return;
      seen.add(key);
    }
    const day = ensureDay(date);
    const dur = Math.max(0, Math.min(360, validNum(minutes, 0, 1440) || 0));
    const kcal = Math.max(0, validNum(calories, 0, 10000) || 0);
    const sets = Math.max(0, validNum(hardSets, 0, 200) || 0);
    const hr = validNum(avgHr, 35, 230);
    const effort = validNum(rpe, 1, 10);
    let sessionLoad = 0;
    if (dur > 0 && effort != null) sessionLoad = dur * (effort / 10) * 1.45;
    else if (dur > 0) sessionLoad = dur * (hr != null ? clamp((hr - 60) / 110, 0.35, 1.35) : (kcal > 0 ? clamp(kcal / (dur * 8), 0.45, 1.35) : 0.72));
    else if (sets > 0) sessionLoad = sets * 4.2;
    else if (kcal > 0) sessionLoad = kcal / 6.5;

    day.minutes += dur;
    day.calories += kcal;
    day.load += sessionLoad;
    day.sessions += 1;
    day.hardSets += sets;
  };

  for (const listKey of ['workouts', 'sessions', 'activities']) {
    const list = Array.isArray(state?.[listKey]) ? state[listKey] : [];
    for (const w of list) {
      if (!w || w.completed === false || w.deleted || w._deleted || w.status === 'planned' || w.status === 'cancelled') continue;
      const date = dateKeyOfRecord(w);
      if (!date) continue;
      const startTs = validNum(w.start ?? w.startedAt, 1);
      const endTs = validNum(w.end ?? w.endedAt ?? w.completedAt, 1);
      const elapsedMin = startTs != null && endTs != null && endTs > startTs ? (endTs - startTs) / 60000 : null;
      const minutes = validNum(elapsedMin ?? w.durationMin ?? w.durationMinutes ?? w.minutes ?? (w.durationSec != null ? w.durationSec / 60 : null) ?? w.duration, 0, 1440);
      const calories = validNum(w.netActiveKcal ?? w.activeCalories ?? w.kcal ?? w.calories ?? w.telemetry?.calories, 0, 10000);
      let hardSets = 0;
      const rpeSamples = [];
      if (Array.isArray(w.entries)) {
        for (const entry of w.entries) {
          for (const set of Array.isArray(entry?.sets) ? entry.sets : []) {
            if (!set || set.done === false || set.warmup || set.isWarmup || set.type === 'warmup') continue;
            hardSets += 1;
            const setRpe = validNum(set.rpe, 1, 10);
            const setRir = validNum(set.rir, 0, 10);
            if (setRpe != null) rpeSamples.push(setRpe);
            else if (setRir != null) rpeSamples.push(clamp(10 - setRir, 1, 10));
          }
        }
      }
      addEntry({
        id: w.id ?? w._wid ?? w.workoutId ?? `${date}_${w.start ?? w.at ?? hardSets}`,
        date, minutes, calories, rpe: validNum(w.rpe ?? w.sessionRpe, 1, 10) ?? avgOf(rpeSamples),
        hardSets, avgHr: validNum(w.avgHeartRate ?? w.telemetry?.avgHeartRate, 35, 230),
        kind: 'workout',
      });
    }
  }

  for (const ex of Array.isArray(store?.sessions?.exercise) ? store.sessions.exercise : []) {
    if (!ex) continue;
    const date = dateKeyOfRecord(ex);
    const startTs = validNum(ex.start, 1) ?? (ex.startTime ? Date.parse(ex.startTime) : null);
    const endTs = validNum(ex.end, 1) ?? (ex.endTime ? Date.parse(ex.endTime) : null);
    addEntry({
      id: ex.id ?? `${date}_${startTs ?? ex.durationMinutes}`,
      date,
      minutes: validNum(ex.durationMinutes ?? (startTs && endTs && endTs > startTs ? (endTs - startTs) / 60000 : null), 0, 1440),
      calories: validNum(ex.activeCalories ?? ex.calories, 0, 10000),
      rpe: validNum(ex.rpe, 1, 10), hardSets: 0,
      avgHr: validNum(ex.avgHeartRate ?? ex.avgBpm, 35, 230), kind: 'exercise',
    });
  }
  return byDate;
}

export function buildStaminaReport({ store = null, state = null, date = localDateKey(Date.now()) } = {}) {
  const summaries = store?.dailySummaries || {};
  const stateSummaries = state?.healthMetrics?.dailySummaries || {};
  const getSummary = key => (summaries[key] || stateSummaries[key]) ? { ...(stateSummaries[key] || {}), ...(summaries[key] || {}) } : null;

  const calorieGoal = validNum(state?.goals?.activity?.calories ?? state?.goals?.activeCalories, 100, 5000) ?? 600;
  const stepsGoal = validNum(state?.goals?.activity?.steps ?? state?.goals?.steps, 500, 100000) ?? 10000;
  const activityByDate = collectActivityByDate({ store, state, anchorDate: date, days: 35 });

  const dates28 = Array.from({ length: 28 }, (_, i) => dateBefore(date, 27 - i));
  const dailySeries = dates28.map(key => {
    const row = getSummary(key) || {};
    const act = activityByDate.get(key) || { minutes: 0, calories: 0, load: 0, sessions: 0, hardSets: 0 };
    const sensorCal = validNum(row.activeCalories, 0, 10000);
    const steps = validNum(row.steps, 0, 100000);
    const activeCalories = sensorCal != null && sensorCal > 0
      ? Math.round(sensorCal)
      : (act.calories > 0 ? Math.round(act.calories) : (steps != null && steps > 0 ? Math.round(steps * 0.04) : null));
    const hasActivity = act.sessions > 0 || (activeCalories != null && activeCalories > 0) || (steps != null && steps > 0);
    const rawLoad = act.load > 0 ? act.load : (activeCalories != null && activeCalories > 0 ? activeCalories / 8.5 : (steps != null && steps > 2000 ? steps / 220 : 0));
    return {
      date: key, load: Math.round(rawLoad), minutes: Math.round(act.minutes),
      sessions: act.sessions, hardSets: act.hardSets, activeCalories, steps,
      hrv: validNum(row.hrvRmssd, 5, 300), rhr: validNum(row.restingHeartRate, 30, 140), hasActivity,
    };
  });

  const last7 = dailySeries.slice(-7);
  const prior21 = dailySeries.slice(0, 21);
  const firstActiveIdx = dailySeries.findIndex(d => d.hasActivity || d.load > 0);
  const trackedDays = firstActiveIdx >= 0 ? dailySeries.slice(firstActiveIdx) : [];
  const loadDaysWithData = trackedDays.filter(d => d.hasActivity || d.load > 0).length;
  const firstPriorIdx = prior21.findIndex(d => d.hasActivity || d.load > 0);
  const priorTracked = firstPriorIdx >= 0 ? prior21.slice(firstPriorIdx) : [];
  const priorActiveCount = priorTracked.filter(d => d.hasActivity || d.load > 0).length;
  const acuteRaw = loadDaysWithData > 0 ? (avgOf(last7.map(d => d.load)) || 0) : null;
  // Prefer uncoupled chronic baseline (prior 21 days) when enough history exists
  // so acute weekly spikes do not dilute their own baseline toward 1.0.
  const chronicLoadRaw = (priorTracked.length >= 7 && priorActiveCount >= 3)
    ? avgOf(priorTracked.map(d => d.load))
    : (trackedDays.length >= 7
      ? avgOf(trackedDays.map(d => d.load))
      : (loadDaysWithData >= 3 ? avgOf(trackedDays.filter(d => d.hasActivity).map(d => d.load)) : null));
  const acuteLoad = acuteRaw != null ? Math.round(acuteRaw) : null;
  const chronicLoad = chronicLoadRaw != null && chronicLoadRaw > 0 ? Math.round(chronicLoadRaw) : null;
  const acwrRaw = acuteRaw != null && chronicLoadRaw != null && chronicLoadRaw >= 10 ? acuteRaw / chronicLoadRaw : null;
  const acwr = acwrRaw != null ? round1(acwrRaw) : null;
  const loadState = evaluateLoadStatus(acwrRaw);

  const calories7 = last7.map(d => d.activeCalories).filter(v => v != null);
  const avgDailyCalories = calories7.length ? Math.round(avgOf(calories7)) : null;
  const weeklyCalories = calories7.length ? calories7.reduce((a, b) => a + b, 0) : null;
  const todayCalories = last7[last7.length - 1]?.activeCalories ?? null;

  const steps7 = last7.map(d => d.steps).filter(v => v != null);
  const avgDailySteps = steps7.length ? Math.round(avgOf(steps7)) : null;
  const weeklyMinutes = last7.reduce((sum, d) => sum + d.minutes, 0);
  const weeklySessions = last7.reduce((sum, d) => sum + d.sessions, 0);
  const weeklyHardSets = last7.reduce((sum, d) => sum + d.hardSets, 0);
  const activeDays7 = last7.filter(d => d.sessions > 0 || (d.steps != null && d.steps >= stepsGoal * 0.6)).length;

  // 4 real-data pillars summing to 100% (NO VO2max needed)
  const components = [];
  const loadScore = acwrRaw == null ? null : (acwrRaw >= 0.85 && acwrRaw <= 1.25
    ? Math.round(clamp(92 - Math.abs(acwrRaw - 1.05) * 40))
    : acwrRaw < 0.85 ? Math.round(clamp(78 - (0.85 - acwrRaw) * 70)) : Math.round(clamp(82 - (acwrRaw - 1.25) * 85)));
  if (loadScore != null) components.push({ key: 'training_load', score: loadScore, weight: 0.30 });

  const calorieScore = avgDailyCalories != null ? Math.round(clamp((avgDailyCalories / calorieGoal) * 100)) : null;
  if (calorieScore != null) components.push({ key: 'calorie_burn', score: calorieScore, weight: 0.25 });

  const consistencyScore = loadDaysWithData > 0
    ? Math.round(clamp((weeklyMinutes / 150) * 100) * 0.55 + clamp((activeDays7 / 5) * 100) * 0.45)
    : null;
  if (consistencyScore != null) components.push({ key: 'aerobic_consistency', score: consistencyScore, weight: 0.25 });

  const capacityScore = weeklyHardSets > 0
    ? Math.round(clamp((weeklyHardSets / 36) * 100))
    : (avgDailySteps != null ? Math.round(clamp((avgDailySteps / stepsGoal) * 100)) : null);
  if (capacityScore != null) components.push({ key: 'work_capacity', score: capacityScore, weight: 0.20 });

  const totalWeight = components.reduce((sum, c) => sum + c.weight, 0);
  const score = components.length >= 2 && totalWeight >= 0.40
    ? Math.round(clamp(components.reduce((sum, c) => sum + c.score * c.weight, 0) / totalWeight))
    : null;

  const bands = staminaBandsFor();
  const bandIndex = classifyBandIndex(score, bands);
  const gapToNextBand = score != null && bandIndex != null && bandIndex > 0
    ? Math.max(0, bands[bandIndex - 1].min - score)
    : null;

  const captionFa = score == null ? 'داده ناکافی' : score >= 85 ? 'نخبه تمرینی' : score >= 70 ? 'آمادگی عالی' : score >= 55 ? 'پایهٔ خوب' : score >= 40 ? 'در حال رشد' : 'شروع مسیر';
  const captionEn = score == null ? 'Insufficient data' : score >= 85 ? 'Peak endurance' : score >= 70 ? 'Excellent' : score >= 55 ? 'Solid base' : score >= 40 ? 'Building' : 'Starting out';

  const priorLoadAvg = prior21.some(d => d.hasActivity) ? Math.round(avgOf(prior21.map(d => d.load)) || 0) : null;
  const loadDelta = acuteLoad != null && priorLoadAvg != null ? acuteLoad - priorLoadAvg : (last7.length >= 2 && loadDaysWithData > 0 ? last7[last7.length - 1].load - last7[0].load : null);

  return {
    ok: true, version: STAMINA_ENGINE_VERSION, date, score, captionFa, captionEn,
    insufficientData: score == null, coverage: Math.round(totalWeight * 100),
    bands, bandIndex, gapToNextBand,
    load: { acute: acuteLoad, chronic: chronicLoad, priorAvg: priorLoadAvg, acwr, ...loadState, weeklyMinutes, weeklySessions, weeklyHardSets, activeDays7 },
    calories: { today: todayCalories, avgDaily: avgDailyCalories, weeklyTotal: weeklyCalories, dailyGoal: calorieGoal },
    steps: { avgDaily: avgDailySteps, dailyGoal: stepsGoal },
    factors: buildStaminaFactors({ acwr, acuteLoad, loadScore, loadState, weeklyHardSets, avgDailyCalories, weeklyCalories, calorieScore, calorieGoal, loadDaysWithData, weeklyMinutes, consistencyScore, weeklySessions, activeDays7, capacityScore, avgDailySteps, stepsGoal }),
    levers: buildStaminaLevers({ acwr, calorieGoal, stepsGoal }),
    badges: buildStaminaBadges({ weeklySessions, avgDailyCalories, calorieGoal, acwr, loadState, weeklyMinutes, weeklyHardSets, activeDays7 }),
    ceiling: buildStaminaCeiling({ acwr, avgDailyCalories, calorieGoal }),
    growthSeries: { kind: 'load', unit: 'بار تمرینی', points: last7.map(d => ({ date: d.date, value: d.load })), delta: loadDelta },
    weekSeries: last7, dailySeries28: dailySeries,
  };
}
