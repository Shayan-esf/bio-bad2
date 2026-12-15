// ---- Reading a logged session back as numbers ---------------------------------------------------
//
// What a workout on the record contributes: its day and length, the sets and units done of it,
// the volume in the unit the entry was logged in, the streak of weeks it adds up. `metricRowsForEntry`
// is how a history row finds the rows of one mode in an entry logged before the mode was stored
// on it.

import { betterWeight, isAssisted } from '../../../exercises/lib/exercises.js'
import { completedVolumeOf, hasCompletedWork, isSideSet, isWarmupRow, modeForEntry, modeForSet, normalizeMode, phaseForSet } from '../workout-model.js'
import { isoOf, weekKey, weekStartOf } from '@shared/lib/i18n/format.js'
import { volumeFactor } from '../../../exercises/lib/dumbbells.js'

const objectOf = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {}

// Completed-state-independent work rows whose authoritative mode matches the requested mode.
const workRowsForMode = (entry = {}, mode = 'reps') => {
  const source = objectOf(entry)
  const target = objectOf(source.target || source)
  const expectedMode = normalizeMode(mode, 'reps')
  return (Array.isArray(source.sets) ? source.sets : [])
    .filter(set => phaseForSet(set) === 'work' && modeForSet(set, target) === expectedMode)
}

export function summarizeWorkoutHeatmap(workouts, metric = 'time') {
  const days = new Map()
  for (const workout of workouts || []) {
    const key = workoutDay(workout)
    if (!key) continue
    const day = days.get(key) || { n: 0, vol: 0, min: 0 }
    // Older logs can have a cached volume without set entries.
    const volume = Number(Array.isArray(workout.entries) ? workoutVolume(workout) : workout.vol)
    day.n++
    day.vol += Number.isFinite(volume) ? Math.max(0, volume) : 0
    day.min += Math.max(0, Math.round(workoutDuration(workout) / 60000))
    days.set(key, day)
  }
  const metricKey = metric === 'vol' ? 'vol' : 'min'
  const values = [...days.values()].map(day => day[metricKey]).filter(value => value > 0).sort((a, b) => a - b)
  const quantile = fraction => values[Math.min(values.length - 1, Math.floor(fraction * values.length))] || 0
  const [low, middle, high] = [quantile(0.25), quantile(0.5), quantile(0.75)]
  const level = day => {
    if (!day) return 0
    const value = day[metricKey]
    if (!value) return 1
    if (value >= high) return 4
    if (value >= middle) return 3
    return value >= low ? 2 : 1
  }
  return { days, level }
}

export function workoutVolume(w) {
  let v = 0
  // Count each completed limb at its own load, including drops. A rest-pause side's r already
  // includes its bursts. Unchecked limbs and warm-ups contribute no volume.
  // Warm-ups are excluded here as everywhere else. The config sheet promises it in so many
  // words ("left out of volume, records and progression") and every other consumer already
  // does it; this line was the one that did not, which only stopped being harmless when a
  // routine started planning warm-ups by default. The number is written into the saved
  // workout, so an inflated one would stay wrong forever.
  // A per-side row's mirror is `w = max(L, R), r = L + R` (workout-model syncSideAggregate) —
  // right for a headline, wrong for a product: 14×10 left and 12.5×6 right is 215, not 14×16.
  // Each side is its own weight × reps, with its own drops and bursts.
  // A dumbbell entry logged per bell counts both bells (volumeFactor, lib/exercise/dumbbells.js); every
  // other entry, and every one saved before the setting existed, counts its weight once.
  ;(Array.isArray(w?.entries) ? w.entries : []).forEach(e => {
    const f = volumeFactor(e)
    ;(Array.isArray(e?.sets) ? e.sets : []).forEach(s => {
      if (!isWarmupRow(s)) v += completedVolumeOf(s) * f
    })
  })
  return v
}

// Finished sessions carry their canonical local calendar day in `d`. Keep it aligned with
// History/calendar readers, and use the local start timestamp only for older records whose date
// is missing or malformed. Invalid records stay out of the activity map.
const timestampOf = value => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string' && value.trim()) {
    const n = Number(value)
    return Number.isFinite(n) ? n : null
  }
  return null
}

export function workoutDay(w) {
  const day = String(w?.d || '')
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    const date = new Date(day + 'T12:00:00')
    if (isoOf(date) === day) return day
  }
  const start = timestampOf(w?.start)
  if (start !== null) {
    const date = new Date(start)
    if (!Number.isNaN(date.getTime())) return isoOf(date)
  }
  return null
}

// Duration is derived from the completed session timestamps rather than a cached display value.
export function workoutDuration(w) {
  const start = timestampOf(w?.start)
  const end = timestampOf(w?.end)
  return start !== null && end !== null ? Math.max(0, end - start) : 0
}

// A unilateral row counts as two toward the "x / y sets" progress — one per side — since each
// side is logged and ticked on its own (issue #60). Every other row counts as one.
export const setUnits = s => (isSideSet(s) ? 2 : 1)

// How many of a row's units are done: both sides independently for a per-side row, else 0/1.
export const doneUnits = s => (isSideSet(s) ? (s.sides.L.done ? 1 : 0) + (s.sides.R.done ? 1 : 0) : (s.done ? 1 : 0))

// Total completion-units across a session's rows (both sides of every unilateral set counted).
export const setUnitsTotal = entries => (entries || []).reduce((n, e) => n + (Array.isArray(e?.sets) ? e.sets : []).reduce((m, s) => m + setUnits(s), 0), 0)

export function setsDone(w) {
  let n = 0
  ;(Array.isArray(w?.entries) ? w.entries : []).forEach(e => (Array.isArray(e?.sets) ? e.sets : []).forEach(s => { n += doneUnits(s) }))
  return n
}

export function setsDoneActive(A) {
  let n = 0
  if (A) (Array.isArray(A?.entries) ? A.entries : []).forEach(e => (Array.isArray(e?.sets) ? e.sets : []).forEach(s => { n += doneUnits(s) }))
  return n
}

export const lastBW = S => (S.bodyweight.length ? S.bodyweight[S.bodyweight.length - 1] : null)

export function streakWeeks(S) {
  if (!S.workouts.length) return 0
  const ws = weekStartOf(S)
  const weeks = new Set(S.workouts.map(w => weekKey(w.d, ws)))
  let streak = 0
  const cur = new Date()
  for (let i = 0; i < 520; i++) {
    const wk = weekKey(isoOf(cur), ws)
    if (weeks.has(wk)) streak++
    else if (i > 0) break
    cur.setDate(cur.getDate() - 7)
  }
  return streak
}

/** Completed non-warm-up sets across a workout's entries, counted the way setsDone counts them —
 *  each side of a unilateral row on its own — so "22 sets · 19 work" never reads as three
 *  warm-ups on a workout that had none. */
export function workSetsDone(w) {
  return (w?.entries || []).reduce(
    (n, e) => n + (Array.isArray(e?.sets) ? e.sets : []).reduce((m, s) => m + (isWarmupRow(s) ? 0 : doneUnits(s)), 0), 0,
  )
}

const METRIC_MODES = ['reps', 'time', 'cardio']

const completedRowsForMode = (entry, mode) => workRowsForMode(entry, mode).filter(s => hasCompletedWork(s) && !isWarmupRow(s))

export function metricRowsForEntry(entry, mode) {
  const requested = typeof mode === 'string' ? mode.trim().toLowerCase() : ''
  const resolved = METRIC_MODES.includes(requested) ? requested : metricModeForEntry(entry)
  return resolved ? completedRowsForMode(entry, resolved) : []
}

export function metricModeForEntry(entry, fallback = null) {
  for (const mode of METRIC_MODES) {
    if (completedRowsForMode(entry, mode).length) return mode
  }
  return modeForEntry(entry, fallback)
}

/** Every saved occurrence of an exercise in one workout, in its stored order. */
export function entriesForExercise(workout, exId) {
  if (exId == null || exId === '') return []
  return (workout?.entries || []).filter(entry => entry?.id === exId)
}

/** Metric data for every occurrence in one workout, including legacy reps topW-only records. */
export function metricEntriesForExercise(workout, exId) {
  return entriesForExercise(workout, exId)
    .map(entry => ({ entry, mode: metricModeForEntry(entry) }))
    .map(({ entry, mode }) => ({ entry, mode, rows: mode ? metricRowsForEntry(entry, mode) : [] }))
    .filter(item => item.rows.length || (item.mode === 'reps' && bestWeightForEntry(item.entry) > 0))
}

/** Total reps from one completed row, counting only completed limbs of a per-side row. */
export function completedRepsOf(set = {}) {
  if (isSideSet(set)) {
    return [set.sides.L, set.sides.R]
      .filter(side => side?.done === true)
      .reduce((total, side) => total + Math.max(0, Number(side.r) || 0), 0)
  }
  return set?.done === true ? Math.max(0, Number(set.r) || 0) : 0
}

export function bestWeightForEntry(entry = {}) {
  const target = entry.target || entry
  const workRows = Array.isArray(entry.sets)
    ? entry.sets.filter(s => phaseForSet(s) === 'work')
    : []
  const repsRows = metricRowsForEntry(entry, 'reps')
  // Reps rows are the authoritative load metric for a mixed entry. Otherwise use every
  // completed work row (timed holds can carry an added load too).
  const completedRows = repsRows.length
    ? repsRows
    : workRows.filter(set => hasCompletedWork(set) && !isWarmupRow(set))
  // On an assistance machine the smallest load is the best set, so "best" folds the other way
  // (issue #232). Everything below still returns a plain number — the caller does not branch.
  const assisted = isAssisted(entry.id ? { id: entry.id } : entry)
  let best = 0
  let hasUsableWeight = false
  completedRows.forEach(set => {
    const completedSets = isSideSet(set)
      ? [set.sides.L, set.sides.R].filter(side => side?.done === true)
      : [set]
    completedSets.forEach(completedSet => {
      const weight = Number(completedSet?.w)
      if (!Number.isFinite(weight)) return
      // A 0 on an assistance machine is a row with no load entered, not a set done with no help
      // at all — folding it in as "the least assistance ever" would invent a record nobody did
      // and then ask for negative help next time. Anyone truly needing none has left the machine
      // behind and should log the unassisted exercise instead.
      if (assisted && !(weight > 0)) return
      best = hasUsableWeight ? betterWeight(entry.id, best, weight) : weight
      hasUsableWeight = true
    })
  })

  // A real completed row, including an explicit zero for an unloaded bodyweight set, always
  // wins. A manual topW is only useful for old records whose rows did not carry a usable load.
  if (hasUsableWeight) return best

  const parentMode = modeForSet({}, target)
  const hasNonRepsWorkRow = workRows.some(set => modeForSet(set, target) !== 'reps')
  const hasWarmupRow = Array.isArray(entry.sets) && entry.sets.some(isWarmupRow)
  const topWeight = Number(entry.topW)
  // topW predates phase-tagged warm-ups. It remains a fallback for legacy all-work records,
  // but cannot override resolved work rows once any warm-up marker exists.
  if (parentMode === 'reps' && !hasNonRepsWorkRow && !hasWarmupRow && Number.isFinite(topWeight)
    && (best <= 0 || (assisted ? topWeight > 0 && topWeight < best : topWeight > best))) best = topWeight
  return best
}
