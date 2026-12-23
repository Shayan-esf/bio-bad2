/**
 * Pure, deterministic 1RM estimation & progressive-overload hint engine for the backend.
 * Zero req/res, zero fs — directly unit-testable.
 */

export const REP_CAP = 15;

/**
 * Estimate 1RM (Epley formula) from weight (kg) and reps.
 * @param {number} weightKg
 * @param {number} reps
 * @returns {number}
 */
export function estimate1RM(weightKg, reps) {
  const w = Number(weightKg);
  const r = Number(reps);
  if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(r) || r <= 0) return 0;
  if (r === 1) return Math.round(w * 10) / 10;
  const effReps = Math.min(REP_CAP, r);
  return Math.round(w * (1 + effReps / 30) * 10) / 10;
}

function roundStep(val, step = 2.5) {
  return Math.round(val / step) * step;
}

/**
 * Compute per-exercise best estimated 1RM, last working set, and next overload hint.
 * @param {object|null} state
 * @param {{ limit?: number }} [opts]
 * @returns {{ exercises: Array<{ id: string, best1RM: number, lastWeightKg: number, lastReps: number, lastDate: string | null, suggestedWeightKg: number, suggestedReps: number, sessions: number }> }}
 */
export function evaluateWorkoutProgression(state, { limit = 50 } = {}) {
  const workouts = (Array.isArray(state?.workouts) ? state.workouts : [])
    .filter(w => w && !w.deleted && !w._deleted && w.status !== 'planned' && w.status !== 'cancelled');

  const map = new Map();

  for (const w of workouts) {
    const date = typeof w.d === 'string' ? w.d.slice(0, 10) : (typeof w.date === 'string' ? w.date.slice(0, 10) : null);
    const entries = Array.isArray(w.entries) ? w.entries : [];
    for (const entry of entries) {
      const id = entry?.id || entry?.exerciseId;
      if (!id || typeof id !== 'string') continue;
      const sets = Array.isArray(entry.sets) ? entry.sets.filter(s => s && !s.w && !s.warmup) : [];
      if (!sets.length) continue;

      let rec = map.get(id);
      if (!rec) {
        rec = { id, best1RM: 0, lastWeightKg: 0, lastReps: 0, lastDate: null, sessions: 0 };
        map.set(id, rec);
      }
      rec.sessions += 1;

      let sessionBestSet = null;
      let sessionBest1RM = 0;
      for (const s of sets) {
        const wKg = Number(s.kg ?? s.weight ?? s.wKg ?? 0);
        const reps = Number(s.r ?? s.reps ?? 0);
        const e1rm = estimate1RM(wKg, reps);
        if (e1rm > rec.best1RM) rec.best1RM = e1rm;
        if (e1rm > sessionBest1RM) {
          sessionBest1RM = e1rm;
          sessionBestSet = { wKg, reps };
        }
      }

      if (sessionBestSet && (!rec.lastDate || (date && date >= rec.lastDate))) {
        rec.lastWeightKg = sessionBestSet.wKg;
        rec.lastReps = sessionBestSet.reps;
        rec.lastDate = date || rec.lastDate;
      }
    }
  }

  const exercises = [...map.values()]
    .map(rec => {
      const bump = rec.lastReps >= 10 && rec.lastWeightKg > 0;
      const suggestedWeightKg = bump
        ? roundStep(rec.lastWeightKg + 2.5, 2.5)
        : rec.lastWeightKg;
      const suggestedReps = bump
        ? Math.max(6, rec.lastReps - 2)
        : Math.min(REP_CAP, rec.lastReps + 1);
      return {
        ...rec,
        suggestedWeightKg: Math.round(suggestedWeightKg * 10) / 10,
        suggestedReps,
      };
    })
    .sort((a, b) => b.best1RM - a.best1RM)
    .slice(0, Math.max(1, Math.min(200, Number(limit) || 50)));

  return { exercises };
}
