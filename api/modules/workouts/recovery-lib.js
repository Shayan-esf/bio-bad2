/**
 * Pure, deterministic muscle recovery & fatigue decay model for the backend.
 * Zero req/res, zero fs — directly unit-testable.
 */

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const SCAN_MS = 30 * DAY_MS;

export const FATIGUE_SETS_PER_UNIT = 8;
export const FATIGUE_MAX_SETS_PER_SESSION = 12;
export const LOW_FATIGUE_THRESHOLD = 0.25;

export const FATIGUE_STATES = Object.freeze({
  READY: 'ready',
  RECOVERING: 'recovering',
  FATIGUED: 'fatigued',
});

const HALF_LIFE_BY_MUSCLE = Object.freeze({
  trapezius: 16 * HOUR_MS,
  deltoids: 12 * HOUR_MS,
  chest: 16 * HOUR_MS,
  'upper-back': 16 * HOUR_MS,
  serratus: 12 * HOUR_MS,
  biceps: 12 * HOUR_MS,
  triceps: 12 * HOUR_MS,
  forearm: 12 * HOUR_MS,
  abs: 12 * HOUR_MS,
  obliques: 12 * HOUR_MS,
  'lower-back': 20 * HOUR_MS,
  gluteal: 20 * HOUR_MS,
  quadriceps: 20 * HOUR_MS,
  hamstring: 20 * HOUR_MS,
  adductors: 20 * HOUR_MS,
  'hip-flexors': 12 * HOUR_MS,
  calves: 20 * HOUR_MS,
  tibialis: 12 * HOUR_MS,
});

export function fatigueHalfLifeOf(slug) {
  return HALF_LIFE_BY_MUSCLE[slug] || 16 * HOUR_MS;
}

export function halfLifeDecay(ageMs, halfLifeMs) {
  if (!Number.isFinite(ageMs) || ageMs <= 0) return 1;
  return 0.5 ** (ageMs / halfLifeMs);
}

function classifyFatigue(value) {
  if (value > 0.5) return FATIGUE_STATES.FATIGUED;
  if (value >= LOW_FATIGUE_THRESHOLD) return FATIGUE_STATES.RECOVERING;
  return FATIGUE_STATES.READY;
}

function workoutTimestamp(workout) {
  if (Number.isFinite(workout?.end)) return workout.end;
  if (Number.isFinite(workout?.start)) return workout.start;
  const iso = typeof workout?.d === 'string' ? workout.d.slice(0, 10) : (typeof workout?.date === 'string' ? workout.date.slice(0, 10) : '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return Date.parse(`${iso}T12:00:00Z`);
  return NaN;
}

/**
 * Evaluate per-muscle fatigue, recovery percentage, and state from persisted workout history.
 * @param {object|null} state
 * @param {number} [nowMs]
 * @returns {{ muscles: Record<string, { fatigue: number, recoveryPct: number, state: string }>, readyCount: number, recoveringCount: number, fatiguedCount: number, overallRecoveryPct: number }}
 */
export function evaluateWorkoutRecovery(state, nowMs = Date.now()) {
  const slugs = Object.keys(HALF_LIFE_BY_MUSCLE);
  const fatigue = Object.fromEntries(slugs.map(s => [s, 0]));
  const workouts = Array.isArray(state?.workouts) ? state.workouts : [];

  for (const w of workouts) {
    if (!w || w.deleted || w._deleted || w.status === 'planned' || w.status === 'cancelled') continue;
    const ts = workoutTimestamp(w);
    if (!Number.isFinite(ts)) continue;
    const ageMs = nowMs - ts;
    if (ageMs < 0 || ageMs > SCAN_MS) continue;

    const perSessionSets = {};
    const entries = Array.isArray(w.entries) ? w.entries : [];
    for (const entry of entries) {
      const sets = Array.isArray(entry?.sets) ? entry.sets.filter(s => s && !s.w && !s.warmup).length : 0;
      if (sets <= 0) continue;
      const primaries = Array.isArray(entry?.muscles) ? entry.muscles : (entry?.muscle ? [entry.muscle] : []);
      const secondaries = Array.isArray(entry?.secondaryMuscles) ? entry.secondaryMuscles : [];
      for (const m of primaries) {
        if (m in fatigue) perSessionSets[m] = (perSessionSets[m] || 0) + sets;
      }
      for (const m of secondaries) {
        if (m in fatigue) perSessionSets[m] = (perSessionSets[m] || 0) + sets * 0.4;
      }
    }

    for (const [m, rawSets] of Object.entries(perSessionSets)) {
      const capped = Math.min(FATIGUE_MAX_SETS_PER_SESSION, rawSets);
      const unit = capped / FATIGUE_SETS_PER_UNIT;
      fatigue[m] += unit * halfLifeDecay(ageMs, fatigueHalfLifeOf(m));
    }
  }

  const muscles = {};
  let readyCount = 0;
  let recoveringCount = 0;
  let fatiguedCount = 0;
  let totalRecovery = 0;

  for (const slug of slugs) {
    const f = Math.round(Math.min(2, fatigue[slug]) * 1000) / 1000;
    const recoveryPct = Math.round(Math.max(0, Math.min(100, (1 - Math.min(1, f)) * 100)));
    const st = classifyFatigue(f);
    if (st === FATIGUE_STATES.READY) readyCount += 1;
    else if (st === FATIGUE_STATES.RECOVERING) recoveringCount += 1;
    else fatiguedCount += 1;
    totalRecovery += recoveryPct;
    muscles[slug] = { fatigue: f, recoveryPct, state: st };
  }

  return {
    muscles,
    readyCount,
    recoveringCount,
    fatiguedCount,
    overallRecoveryPct: Math.round(totalRecovery / slugs.length),
  };
}
