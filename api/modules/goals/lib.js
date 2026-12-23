/**
 * Pure, deterministic goals & hydration-target calculation engine for the backend.
 * Zero req/res, zero fs — directly unit-testable.
 */

const DEFAULT_WATER_GOAL_ML = 3000;
const MIN_WATER_GOAL_ML = 1500;
const CREATINE_BONUS_ML = 400;
const HOT_WEATHER_BONUS_ML = 350;
const WORKOUT_BASE_BONUS_ML = 500;

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

function latestBodyweight(state) {
  const list = Array.isArray(state?.bodyweight) ? state.bodyweight : [];
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const w = Number(list[i]?.w);
    if (Number.isFinite(w) && w > 20 && w < 400) return w;
  }
  return null;
}

function hasWorkoutOnDate(state, isoDate) {
  const workouts = Array.isArray(state?.workouts) ? state.workouts : [];
  return workouts.some(w => {
    if (!w || w.deleted || w._deleted || w.status === 'planned' || w.status === 'cancelled') return false;
    const d = typeof w.d === 'string' ? w.d.slice(0, 10) : (typeof w.date === 'string' ? w.date.slice(0, 10) : '');
    return d === isoDate;
  });
}

/**
 * Compute the authoritative daily hydration target (ml) and breakdown for `isoDate`.
 * @param {object|null} state
 * @param {string} [isoDate]
 * @returns {{ date: string, mode: string, targetMl: number, baseMl: number, workoutBonusMl: number, creatineBonusMl: number, hotWeatherBonusMl: number, weightKg: number }}
 */
export function computeHydrationTarget(state, isoDate = todayIso()) {
  const mode = state?.hydrationGoalMode || (state?.hydrationGoal ? 'manual' : 'smart');
  const lastBw = latestBodyweight(state);
  const customW = Number(state?.hydrationCustomWeight);
  const weightKg = Number.isFinite(customW) && customW > 30 ? customW : (lastBw ?? 75);

  if (mode === 'manual' && Number(state?.hydrationGoal) >= 1000) {
    const targetMl = Math.round(clamp(Number(state.hydrationGoal), 1000, 10000));
    return {
      date: isoDate,
      mode: 'manual',
      targetMl,
      baseMl: targetMl,
      workoutBonusMl: 0,
      creatineBonusMl: 0,
      hotWeatherBonusMl: 0,
      weightKg: round1(weightKg),
    };
  }

  const ratio = clamp(Number(state?.hydrationRatio) || 35, 20, 60);
  const baseMl = Math.round((weightKg * ratio) / 100) * 100;

  const workoutBonusMl = (state?.hydrationWorkoutAdd !== false && hasWorkoutOnDate(state, isoDate))
    ? WORKOUT_BASE_BONUS_ML
    : 0;

  const takesCreatine = state?.hydrationCreatineAdd === true || (
    state?.hydrationCreatineAdd !== false && (
      Number(state?.nutrition?.targets?.creatineTarget) > 0 ||
      Number(state?.nutrition?.logs?.[isoDate]?.creatine || 0) > 0
    )
  );
  const creatineBonusMl = takesCreatine ? CREATINE_BONUS_ML : 0;
  const hotWeatherBonusMl = state?.hydrationHotWeather ? HOT_WEATHER_BONUS_ML : 0;

  const total = Math.max(MIN_WATER_GOAL_ML, baseMl + workoutBonusMl + creatineBonusMl + hotWeatherBonusMl || DEFAULT_WATER_GOAL_ML);

  return {
    date: isoDate,
    mode: 'smart',
    targetMl: total,
    baseMl,
    workoutBonusMl,
    creatineBonusMl,
    hotWeatherBonusMl,
    weightKg: round1(weightKg),
  };
}

/**
 * Compute progressive weight milestones between `startWeightKg` and `targetWeightKg`.
 * @param {number|null} startWeightKg
 * @param {number|null} targetWeightKg
 * @param {number|null} currentWeightKg
 * @returns {Array<{ step: number, weightKg: number, pct: number, reached: boolean }>}
 */
export function computeWeightMilestones(startWeightKg, targetWeightKg, currentWeightKg) {
  if (!Number.isFinite(startWeightKg) || !Number.isFinite(targetWeightKg) || startWeightKg === targetWeightKg) {
    return [];
  }
  const delta = targetWeightKg - startWeightKg;
  const losing = delta < 0;
  return [0.25, 0.5, 0.75, 1.0].map((pct, i) => {
    const weightKg = round1(startWeightKg + delta * pct);
    const reached = Number.isFinite(currentWeightKg)
      ? (losing ? currentWeightKg <= weightKg : currentWeightKg >= weightKg)
      : false;
    return { step: i + 1, weightKg, pct: Math.round(pct * 100), reached };
  });
}

/**
 * Evaluate authoritative goals summary from a user's persisted state document.
 * @param {object|null} state
 * @param {string} [isoDate]
 * @returns {object}
 */
export function evaluateGoalsSummary(state, isoDate = todayIso()) {
  const goals = state?.goals || {};
  const type = typeof goals.type === 'string' ? goals.type : 'fat_loss';
  const currentWeightKg = latestBodyweight(state);
  const rawStart = Number(goals.startWeightKg);
  const startWeightKg = Number.isFinite(rawStart) && rawStart > 20 ? rawStart : currentWeightKg;
  const rawTarget = Number(goals.targetWeightKg ?? state?.targetW);
  const targetWeightKg = Number.isFinite(rawTarget) && rawTarget > 20 ? rawTarget : null;
  const weeklyPaceKg = clamp(Number(goals.weeklyPaceKg) || 0.5, 0.1, 2.0);

  let progressPct = 0;
  let remainingKg = null;
  let etaWeeks = null;
  if (Number.isFinite(startWeightKg) && Number.isFinite(targetWeightKg) && Number.isFinite(currentWeightKg)) {
    const totalDelta = targetWeightKg - startWeightKg;
    if (totalDelta === 0) {
      progressPct = 100;
      remainingKg = 0;
      etaWeeks = 0;
    } else {
      const doneDelta = currentWeightKg - startWeightKg;
      progressPct = Math.round(clamp((doneDelta / totalDelta) * 100, 0, 100));
      const rem = totalDelta < 0 ? Math.max(0, currentWeightKg - targetWeightKg) : Math.max(0, targetWeightKg - currentWeightKg);
      remainingKg = round1(rem);
      etaWeeks = Math.ceil(rem / weeklyPaceKg);
    }
  }

  const hydration = computeHydrationTarget(state, isoDate);
  const milestones = computeWeightMilestones(startWeightKg, targetWeightKg, currentWeightKg);

  return {
    type,
    date: isoDate,
    currentWeightKg: currentWeightKg != null ? round1(currentWeightKg) : null,
    startWeightKg: startWeightKg != null ? round1(startWeightKg) : null,
    targetWeightKg: targetWeightKg != null ? round1(targetWeightKg) : null,
    weeklyPaceKg,
    progressPct,
    remainingKg,
    etaWeeks,
    milestones,
    hydration,
  };
}
