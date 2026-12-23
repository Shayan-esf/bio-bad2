/**
 * Pure, deterministic badge evaluation engine for the backend.
 * Single source of truth for server-verified badge progress and earned IDs.
 * No req/res, no fs — directly unit-testable.
 */

function clampProgress(value) {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.min(1, Math.round(value * 1000) / 1000);
}

function uniqueDays(entries, pickDate) {
  const days = new Set();
  for (const item of entries || []) {
    const raw = pickDate(item);
    if (typeof raw === 'string' && raw.length >= 10) days.add(raw.slice(0, 10));
  }
  return days.size;
}

export function evaluateWeightBadges(state) {
  const list = Array.isArray(state?.bodyweight) ? state.bodyweight : [];
  const daysLogged = list.length;
  const first = daysLogged > 0 ? Number(list[0]?.w) : null;
  const latest = daysLogged > 0 ? Number(list[daysLogged - 1]?.w) : null;
  const targetW = state?.targetW != null ? Number(state.targetW) : null;
  const targetReached = Number.isFinite(targetW) && Number.isFinite(latest) && latest <= targetW;
  const targetProgress = targetReached
    ? 1
    : (Number.isFinite(first) && Number.isFinite(latest) && Number.isFinite(targetW) && first !== targetW
      ? clampProgress((first - latest) / (first - targetW))
      : 0);

  return [
    { id: 'weight_first_log', category: 'weight', currentValue: daysLogged, targetValue: 1, progress: clampProgress(daysLogged / 1), earned: daysLogged >= 1 },
    { id: 'weight_log_7', category: 'weight', currentValue: daysLogged, targetValue: 7, progress: clampProgress(daysLogged / 7), earned: daysLogged >= 7 },
    { id: 'weight_log_30', category: 'weight', currentValue: daysLogged, targetValue: 30, progress: clampProgress(daysLogged / 30), earned: daysLogged >= 30 },
    { id: 'weight_target_reached', category: 'weight', currentValue: latest, targetValue: targetW, progress: targetProgress, earned: Boolean(targetReached) },
  ];
}

export function evaluateWorkoutBadges(state) {
  const workouts = Array.isArray(state?.workouts) ? state.workouts : [];
  const count = workouts.length;
  let totalSets = 0;
  for (const w of workouts) {
    for (const ex of Array.isArray(w?.exercises) ? w.exercises : []) {
      totalSets += Array.isArray(ex?.sets) ? ex.sets.length : 0;
    }
  }
  const activeDays = uniqueDays(workouts, w => w?.date || w?.startedAt || w?.at);

  return [
    { id: 'workout_first', category: 'workout', currentValue: count, targetValue: 1, progress: clampProgress(count / 1), earned: count >= 1 },
    { id: 'workout_10', category: 'workout', currentValue: count, targetValue: 10, progress: clampProgress(count / 10), earned: count >= 10 },
    { id: 'workout_50', category: 'workout', currentValue: count, targetValue: 50, progress: clampProgress(count / 50), earned: count >= 50 },
    { id: 'workout_100', category: 'workout', currentValue: count, targetValue: 100, progress: clampProgress(count / 100), earned: count >= 100 },
    { id: 'workout_sets_500', category: 'workout', currentValue: totalSets, targetValue: 500, progress: clampProgress(totalSets / 500), earned: totalSets >= 500 },
    { id: 'workout_days_30', category: 'workout', currentValue: activeDays, targetValue: 30, progress: clampProgress(activeDays / 30), earned: activeDays >= 30 },
  ];
}

export function evaluateNutritionBadges(state) {
  const waterLogs = Array.isArray(state?.waterLogs) ? state.waterLogs : [];
  const mealLogs = Array.isArray(state?.calorieLogs) ? state.calorieLogs : (Array.isArray(state?.meals) ? state.meals : []);
  const waterDays = uniqueDays(waterLogs, l => l?.date || l?.at);
  const mealDays = uniqueDays(mealLogs, l => l?.date || l?.at);

  return [
    { id: 'water_days_7', category: 'nutrition', currentValue: waterDays, targetValue: 7, progress: clampProgress(waterDays / 7), earned: waterDays >= 7 },
    { id: 'meal_days_7', category: 'nutrition', currentValue: mealDays, targetValue: 7, progress: clampProgress(mealDays / 7), earned: mealDays >= 7 },
    { id: 'meal_days_30', category: 'nutrition', currentValue: mealDays, targetValue: 30, progress: clampProgress(mealDays / 30), earned: mealDays >= 30 },
  ];
}

/**
 * Evaluate all server-authoritative badges from a user's persisted state document.
 * @param {object|null} state
 * @returns {{ badges: Array, earnedIds: string[], earnedCount: number, totalCount: number, stats: object }}
 */
export function evaluateUserBadges(state) {
  const safeState = state && typeof state === 'object' ? state : {};
  const badges = [
    ...evaluateWeightBadges(safeState),
    ...evaluateWorkoutBadges(safeState),
    ...evaluateNutritionBadges(safeState),
  ];
  const earnedIds = badges.filter(b => b.earned).map(b => b.id);
  return {
    badges,
    earnedIds,
    earnedCount: earnedIds.length,
    totalCount: badges.length,
    stats: {
      workouts: Array.isArray(safeState.workouts) ? safeState.workouts.length : 0,
      weighIns: Array.isArray(safeState.bodyweight) ? safeState.bodyweight.length : 0,
    },
  };
}
