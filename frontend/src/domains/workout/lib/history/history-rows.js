// ---- Editing the set rows of one exercise -----------------------------------------------------
//
// The rows a set picker holds: warm-up and work rungs, side sets, drop and rest-pause sets.
// Everything here takes the array and answers with a new one (or mutates in place where the
// caller already copied): a load edited on one rung cascades down the ramp, a rung added to the
// warm-ups reramps the ones after it, a span is copied, inserted, moved or removed. How a row is
// read back as a label stays in ./history.js.

import { WEIGHT_ORIGIN_MANUAL, isDropSet, isRestPauseSet, isSideSet, isWarmupRow, makeSideSet, syncSideAggregate } from '../workout-model.js'
import { backoffAt } from '../progression/backoff.js'
import { inclineFrom } from '../incline.js'
import { ownedFloor } from '../../../exercises/lib/dumbbells.js'

export const isPerSide = cfg => !!(cfg && cfg.side)

/**
 * Cascade an explicit work-set load edit through the later inherited work sets.
 *
 * Missing `weightOrigin` is inherited for compatibility with existing sessions. A row or side
 * marked `manual` is an explicit exception, so it stays put even when it is heavier or lighter.
 * `side` narrows a per-side edit to one limb; without it both limbs are eligible independently.
 * Completed rows (and completed limbs) never get rewritten. Clearing an inherited load removes
 * its `w` key just like a direct edit.
 *
 * Only a work-set edit cascades, and only onto work sets. Warm-ups are a ramp (buildSets), each
 * rung its own load, so editing one rung leaves the rungs after it where they were (setting
 * warm-up 1 of a 60/90/105 ramp to 65 used to turn it into 65/65/65).
 *
 * `backoffStep` (an entry built with back-off sets, lib/progression/backoff.js): each later work row lands
 * one more step below the edited one rather than at the same load, so 26 → 27.5 on the top set
 * makes the back-off sets 25.5 and 23.5, not 27.5 three times.
 */
export function cascadeWeight(rows, from, value, side, backoffStep = 0) {
  const source = rows[from]
  if (!source || isWarmupRow(source)) return rows.slice()
  const sides = isSideSet(source) ? (side ? [side] : ['L', 'R']) : null
  const next = rows.slice()
  const stepDown = backoffStep > 0 && value != null
  let k = 0
  const setWeight = row => {
    const out = { ...row }
    if (value == null) delete out.w
    else out.w = stepDown ? backoffAt(value, k, backoffStep) : value
    return out
  }
  const setSideWeight = (row, key) => {
    const current = row.sides?.[key]
    if (!current || current.done === true || current.weightOrigin === WEIGHT_ORIGIN_MANUAL) return row
    const nextSide = setWeight(current)
    return syncSideAggregate({ ...row, sides: { ...row.sides, [key]: nextSide } })
  }
  for (let j = from + 1; j < next.length; j++) {
    const row = next[j]
    if (isWarmupRow(row)) continue
    // How many work sets below the edited one this row sits, done or not: a logged set in
    // between still holds its place in the sequence.
    k++
    if (sides) {
      if (!isSideSet(row)) continue
      let out = row
      for (const key of sides) out = setSideWeight(out, key)
      next[j] = out
    } else if (!isSideSet(row) && !row.done && row.weightOrigin !== WEIGHT_ORIGIN_MANUAL) {
      next[j] = setWeight(row)
    }
  }
  return next
}

/**
 * Insert a warm-up row at the end of the warm-up block, ramping toward the working weight.
 *
 * Each added row halves what is left between the last warm-up and the first work set, so the
 * first one lands at half the working weight, a second at three quarters, and so on — and a
 * row you edited by hand is what the next one ramps from. `step` is the exercise's own loading
 * step (progression.js's defaultIncrement, passed in by the caller so this module keeps no
 * dependency on progression — that one already imports from here): a warm-up you cannot
 * actually load onto the bar is noise.
 *
 * The reference is the first WORK row, never `rows[at - 1]` alone: for the first warm-up
 * `at` is 0, and reading `rows[-1]` used to fall through to the *last* row — the heaviest
 * work set — so "add warm-up set" handed you a full-weight set to correct by hand.
 */
/**
 * Recompute the warm-up block so it ramps toward the weight the work rows ACTUALLY carry.
 *
 * buildSets prepends the warm-ups before a prescription is applied, and applyPrescription
 * deliberately rewrites work rows only — so without this the ramp still aims at last
 * session's weight. On a deload that put the last warm-up above every work set, which is
 * the exact opposite of what a warm-up is for.
 *
 * A warm-up already logged keeps its weight and becomes what the next one ramps from: it
 * happened, and rewriting performed work is data loss. Entries with nothing to ramp toward
 * — cardio, bodyweight, an unloaded hold — are returned untouched. `floor` is the lift's bar
 * (barFloor): no open warm-up is ramped under it.
 */
// A warm-up rung rounded down to something loadable: the step's grid, or — when `step` is the
// list of dumbbells the profile owns (lib/exercise/dumbbells.js ownedWeightsFor, issue #376) — the
// heaviest bell at or under it.
const rungDown = (x, step) => (Array.isArray(step) ? ownedFloor(step, x) : Math.floor(x / step) * step)

export function rerampWarmups(rows, step = 2.5, floor = 0) {
  const firstWork = rows.findIndex(x => !isWarmupRow(x))
  if (firstWork <= 0) return rows
  const target = rows[firstWork].w || 0
  if (!(target > 0)) return rows
  const out = rows.slice()
  let from = 0
  for (let i = 0; i < firstWork; i++) {
    if (out[i].done) { from = out[i].w || 0; continue }
    const w = target > from
      ? Math.min(target, Math.max(0, floor, rungDown(from + (target - from) / 2, step)))
      : target
    // A per-side warm-up ramps the same bar for both limbs: set each side's weight and resync
    // the aggregate, so the L/R rows and the row's own `w` agree. A straight row sets `w` alone.
    out[i] = isSideSet(out[i])
      ? syncSideAggregate({ ...out[i], sides: { L: { ...out[i].sides.L, w }, R: { ...out[i].sides.R, w } } })
      : { ...out[i], w }
    from = w
  }
  return out
}

export function insertWarmupRow(rows, mode, target, step = 2.5, floor = 0) {
  const firstWork = rows.findIndex(x => !isWarmupRow(x))
  const at = firstWork === -1 ? rows.length : firstWork
  const prev = at > 0 ? rows[at - 1] : null            // the warm-up this one ramps from
  const work = firstWork === -1 ? null : rows[firstWork]
  const rampTo = to => {
    const from = prev ? (prev.w || 0) : 0
    // Nothing to ramp toward: bodyweight, cardio, a timed hold with no load.
    if (!(to > 0)) return 0
    // Already at or past the work weight — which happens when a warm-up was edited by hand
    // above it. Returning `from` here handed the next warm-up that same too-heavy number and
    // let it propagate down the block. A warm-up is never heavier than the set it warms up for.
    if (to <= from) return to
    // Rounded DOWN to the step: a warm-up that lands a notch light costs nothing, one that
    // lands a notch heavy is a set you have to strip plates off before you can use it. Never
    // under `floor` (barFloor), and never over the work weight even when the bar is heavier.
    return Math.min(to, Math.max(0, floor, rungDown(from + (to - from) / 2, step)))
  }
  const warm = mode === 'cardio'
    ? {
      min: prev ? prev.min : (work ? work.min : (target.min || 20)),
      speed: prev ? prev.speed : (work ? work.speed : (target.speed || 8)),
      ...inclineFrom(prev || work),
      done: false, phase: 'warmup', warmup: true,
    }
    : mode === 'time'
      ? {
        sec: prev ? prev.sec : (work ? work.sec : (target.sec || 45)),
        w: rampTo(work ? (work.w || 0) : (target.weight || 0)),
        done: false, phase: 'warmup', warmup: true,
      }
      : {
        w: rampTo(work ? (work.w || 0) : (target.weight || 0)),
        r: work ? work.r : (prev ? prev.r : target.reps),
        done: false, phase: 'warmup', warmup: true,
      }
  // A unilateral exercise warms up per side too (issue #60): the warm-up row splits into L/R
  // like the work sets it ramps toward, each side logged and ticked on its own with its own
  // reps and effort. The reps `r` above is the combined total (the work set's, or the plan's
  // even target), so makeSideSet halves it the same way a work row is split; both sides share
  // the ramped weight. Only reps-mode warm-ups split — a timed hold or a cardio warm-up is not
  // per-side. makeSideSet spreads the row, so `phase`/`warmup` carry onto the side set.
  const warmRow = mode === 'reps' && isPerSide(target) ? makeSideSet(warm) : warm
  const next = rows.slice()
  next.splice(at, 0, warmRow)
  return next
}

// The set-number menu's "Make it a warm-up set": the row takes the shape insertWarmupRow gives a
// warm-up (its weight, reps and tick kept; drops, bursts, sides and effort dropped, since a
// warm-up has none) and moves to the end of the warm-ups, so it is numbered, rested and left out
// of progression and records like any other warm-up. A row that is one already is left alone.
// Only a plain straight set: a warm-up is one weight times one rep count, so a drop set would
// lose its drops, a rest-pause row would add its bursts into one inflated rep count, and a
// per-side row would merge both sides with no way back (a per-side warm-up is never made a work
// set again).
export const canBeWarmup = row => !!row && !isWarmupRow(row) && !isSideSet(row) && !isDropSet(row) && !isRestPauseSet(row)

export function makeWarmupAt(rows, i) {
  const src = rows[i]
  if (!canBeWarmup(src)) return rows
  const warm = { w: src.w || 0, r: src.r, done: !!src.done, phase: 'warmup', warmup: true }
  if (src.at != null) warm.at = src.at
  return placeRow(rows, i, warm)
}

// And back: "Count it as a working set" makes it the first work set.
export function makeWorkAt(rows, i) {
  const src = rows[i]
  if (!src || !isWarmupRow(src)) return rows
  const { phase, warmup, ...work } = src
  return placeRow(rows, i, work)
}

// Takes row i out and puts `row` where the work sets begin.
const placeRow = (rows, i, row) => {
  const next = rows.filter((_, j) => j !== i)
  const firstWork = next.findIndex(x => !isWarmupRow(x))
  next.splice(firstWork === -1 ? next.length : firstWork, 0, row)
  return next
}

/** The rows one set takes up at `i`: a timed per-side hold is an L row and an R row that read
 *  as one set number (addSet pushes them as a pair), so taking one out takes its partner too.
 *  Anything else is the row alone. Returns [start, count]. */
export function setSpanAt(rows, i) {
  const row = rows[i]
  if (row?.side === 'L' && rows[i + 1]?.side === 'R') return [i, 2]
  if (row?.side === 'R' && rows[i - 1]?.side === 'L') return [i - 1, 2]
  return [i, 1]
}

// What a copied set leaves behind (v1.3.11, swipe right or "Copy this set"): the tick and when it
// happened, a hold's set-aside plan, the manual-weight marker (the copy follows a weight change
// above it like any inherited row) and the drop/burst sub-rows, which belong to the set that was
// actually done. Weight, reps, time, speed, effort, the warm-up phase, a pyramid's Max and the
// side layout all come along.
const NOT_COPIED = ['done', 'at', 'planSec', 'weightOrigin', 'type', 'drops', 'clusters']

const bare = src => {
  const out = { ...src }
  for (const k of NOT_COPIED) delete out[k]
  return out
}

function copyOfRow(src) {
  if (isSideSet(src)) {
    const side = sd => ({ ...bare(sd), done: false })
    return syncSideAggregate({ ...bare(src), sides: { L: side(src.sides.L), R: side(src.sides.R) }, done: false })
  }
  return { ...bare(src), done: false }
}

/** "One more like this one": a copy of row `i` right below it, unticked and without sub-rows.
 *  A timed per-side hold is planned as an L row then an R row (buildSets), so copying either
 *  half copies the pair and puts it after the pair, keeping every L next to its R. */
export function copySpanAt(rows, i) {
  const work = r => r && !isWarmupRow(r) ? r.side : null
  const start = work(rows[i]) === 'R' && work(rows[i - 1]) === 'L' ? i - 1 : i
  const end = work(rows[start]) === 'L' && work(rows[start + 1]) === 'R' ? start + 1 : start
  return { start, end }
}

export function copyRowAt(rows, i) {
  if (!rows[i]) return rows.slice()
  const { start, end } = copySpanAt(rows, i)
  const next = rows.slice()
  next.splice(end + 1, 0, ...rows.slice(start, end + 1).map(copyOfRow))
  return next
}

/** Undo for a removed set: `row` back at index `i` exactly as it was (tick, values, sub-rows).
 *  An index past the end (the entry lost rows since) lands it last. */
export function insertRowAt(rows, i, row) {
  const next = rows.slice()
  const at = Number.isInteger(i) ? Math.max(0, Math.min(i, next.length)) : next.length
  next.splice(at, 0, row)
  return next
}

/** Remove the set at `i` (both halves of a per-side pair), never emptying the entry. */
export function removeRowAt(rows, i) {
  const [start, count] = setSpanAt(rows, i)
  if (rows.length <= count) return rows.slice()
  const next = rows.slice()
  next.splice(start, count)
  return next
}

/** "Remove set": the last set, which for a timed per-side exercise is its last L/R pair. */
export const removeLastSet = rows => rows.length ? removeRowAt(rows, rows.length - 1) : rows.slice()
