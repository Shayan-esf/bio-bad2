import { isMachineExercise, exOr } from '../../exercises/lib/exercises.js'
import { ownedWeightsFor } from '../../exercises/lib/dumbbells.js'
import { defaultIncrement } from './progression/progression.js'
import { modeOf, isPerSide, cascadeWeight, insertWarmupRow, barFloor } from './history/history.js'
import { inclineFrom } from './incline.js'
import { isSideSet, isWarmupRow, makeSideSet, WEIGHT_ORIGIN_MANUAL } from './workout-model.js'

/**
 * The three writers a set row's own edits need, moved out of the workout screen untouched:
 * typing a field, adding a set, adding a warm-up. They mutate the entry they are handed, so the
 * screen's one `mutEntry` (store write + snapshot rules) stays the only path into the store.
 */

// Clearing an optional field drops the key rather than storing null, so a set only carries
// what was actually logged — in the session, in history and in a backup.
export function applySetField(e, s, i, field, v) {
  if (v == null) delete e.sets[i][field]; else e.sets[i][field] = v
  if (field === 'min') {
    if (v == null) delete e.sets[i].sec
    else e.sets[i].sec = Math.round(Number(v) * 60)
    delete e.sets[i].planSec
  } else if (field === 'level') {
    if (v == null) delete e.sets[i].w
    else {
      e.sets[i].w = Number(v)
      e.sets[i].weightOrigin = WEIGHT_ORIGIN_MANUAL
    }
  }
  // Typing a duration IS the new plan, the same way ticking the row ends it: a plan a displaced
  // hold put aside must not outrank what you just typed, or the field would read 45 and the ▶
  // would still hold the 30 the row was asking for before.
  if (field === 'sec') delete e.sets[i].planSec
  // Changing a work set's weight cascades to the following inherited work sets, so a correction
  // carries through without retyping every row while explicit manual exceptions stay put. A
  // warm-up edit stays on its own row, and the later rungs keep their ramp loads.
  if (field === 'w') {
    e.sets[i].weightOrigin = WEIGHT_ORIGIN_MANUAL
    e.sets = cascadeWeight(e.sets, i, v, undefined, e.target?.backoffStep)
    const numW = Number(v)
    if (numW > 0 && s) {
      if (!s.exWeights) s.exWeights = {}
      s.exWeights[e.id] = { w: numW, d: s.active?.d || new Date().toISOString().slice(0, 10) }
    }
  }
}

export function applyAddSet(e) {
  const l = e.sets[e.sets.length - 1]
  const m = modeOf({ ...(e.target || {}), id: e.id })
  if (m === 'cardio') e.sets.push({ min: l ? l.min : (e.target.min || 20), speed: l ? l.speed : (e.target.speed || 8), ...inclineFrom(l), done: false })
  else if (m === 'time') {
    const isMach = isMachineExercise(exOr(e.id), e.target)
    const min = l?.min ?? (e.target?.min || (l?.sec ? Math.round(l.sec / 60) : 10))
    const sec = l ? l.sec : (e.target?.sec || (min ? min * 60 : 45))
    const level = l?.level ?? (e.target?.level || l?.w || (e.target?.weight != null ? e.target.weight : 1))
    const w = l ? (l.w || 0) : (e.target?.weight || 0)
    const baseRow = isMach
      ? { min, sec, level, w: level, done: false }
      : { sec, w, ...(l?.min != null ? { min } : {}), ...(l?.level != null ? { level } : {}), done: false }
    // A timed per-side exercise is planned in pairs (buildWorkSets), so one more "set" is one
    // more hold on each side, not a lone row an L/R count would fall out of sync with.
    if (isPerSide({ ...(e.target || {}), id: e.id })) e.sets.push({ ...baseRow, side: 'L' }, { ...baseRow, side: 'R' })
    else e.sets.push(baseRow)
  }
  else {
    // An extra set past a pyramid copies the last one's target, Max included.
    const row = { w: l ? l.w : 0, r: l ? l.r : e.target.reps, done: false, ...(l && l.max ? { max: true } : {}) }
    // A unilateral exercise keeps adding per-side rows (issue #60): seed each side from the
    // previous set's own side when it had one, else split the row's total evenly.
    e.sets.push(isPerSide({ ...(e.target || {}), id: e.id })
      ? (l && isSideSet(l)
        ? makeSideSet({ w: l.sides.L.w, r: (l.sides.L.r || 0) * 2 })
        : makeSideSet(row))
      : row)
  }
}

function setWarmupReps(row, reps, perSide) {
  if (!row || !Number.isFinite(reps) || reps <= 0) return row
  if (perSide && isSideSet(row)) {
    const each = Math.max(1, Math.round(reps / 2))
    return {
      ...row,
      r: each * 2,
      sides: {
        L: { ...row.sides.L, r: each },
        R: { ...row.sides.R, r: each },
      },
    }
  }
  return { ...row, r: reps }
}

export function applyAddWarmup(e, S) {
  const cfg = { ...(e.target || {}), id: e.id }
  const m = modeOf(cfg)
  const floor = barFloor(S, e.id)
  // A warm-up of a dumbbell lift lands on a bell you own when the profile lists them (#376).
  const ramp = (m === 'reps' && ownedWeightsFor(S, cfg)) || defaultIncrement(e.id, S.unit)

  // When warm-ups already exist (e.g. manual add from the ⋯ menu or shortcuts), append one more rung.
  if (e.sets.some(isWarmupRow) || m !== 'reps') {
    e.sets = insertWarmupRow(e.sets, m, e.target || {}, ramp, floor)
    return
  }

  const work = e.sets.find(s => !isWarmupRow(s))
  const workW = Number(work?.w ?? e.target?.weight ?? 0) || 0
  const workR = Number(work?.r ?? e.target?.reps ?? 10) || 10
  const perSide = isPerSide(cfg)
  const baseReps = perSide ? Math.max(1, Math.round(workR / 2)) : workR
  const scaleReps = n => (perSide ? n * 2 : n)
  const firstReps = scaleReps(Math.max(5, Math.min(baseReps, 8)))
  const secondReps = scaleReps(Math.max(3, Math.min(baseReps, 5)))

  const oneSet = insertWarmupRow(e.sets, m, e.target || {}, ramp, floor)
  const w1 = Number(oneSet[0]?.w) || 0
  const twoSetMinLoad = S?.unit === 'lb' ? 45 : 20

  // Heavy enough for a two-step ramp (~50% then ~75%) only when the second rung is strictly
  // between the first warm-up and the working weight (never duplicate weights, never on light/BW sets).
  if (workW > 0 && (floor > 0 ? workW > floor : workW >= twoSetMinLoad)) {
    const twoSets = insertWarmupRow(oneSet, m, e.target || {}, ramp, floor)
    const w2 = Number(twoSets[1]?.w) || 0
    if (w2 > w1 && w2 < workW) {
      twoSets[0] = setWarmupReps(twoSets[0], firstReps, perSide)
      twoSets[1] = setWarmupReps(twoSets[1], secondReps, perSide)
      e.sets = twoSets
      return
    }
  }

  oneSet[0] = setWarmupReps(oneSet[0], firstReps, perSide)
  e.sets = oneSet
}
