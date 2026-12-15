// Pure helpers over the state object S (ported 1:1 from the vanilla app).
//
// Three families live beside this file and are re-exported from it, so every importer keeps
// reading them here: ./history-rows.js edits the set rows of one exercise, ./history-supersets.js
// pairs them and orders a session, ./history-metrics.js reads a logged session back as numbers.
import { todayISO, isoOf, fmtNum } from '@shared/lib/i18n/format.js'
import { fmtSpeed } from '../progression/speed.js'
import { hasIncline, inclineFrom } from '../incline.js'
import { isCardio, isBodyweightEq, betterWeight, isMachineExercise } from '../../../exercises/lib/exercises.js'
import { barWeightFor } from '../bar.js'
import { isWarmupRow, isFailureSet, nextDropWeight, splitBurstReps, makeSideSet, isSideSet, syncSideAggregate, dropsOf, clustersOf } from '../workout-model.js'
import { backoffStepOf, backoffWeights } from '../progression/backoff.js'
import { dbLoadOf, bellsIn, historyAs } from '../../../exercises/lib/dumbbells.js'
import { insertWarmupRow, isPerSide } from './history-rows.js'
import { bestWeightForEntry } from './history-metrics.js'
// i18n-core, not i18n: this file is imported by mcp/, which is plain Node with no Vite and no
// React. i18n.js is the Vite half — import.meta.glob over the locale packs, useSyncExternalStore
// for the hook — and it re-exports this very `t` from core, so nothing changes here except what
// gets dragged along behind it.
import { t } from '@shared/lib/i18n/i18n-core.js'
import { queueNext, pinState, queueLiveOn } from '../../../sync/lib/queue.js'
import { isPyramid, pyramidLabel, pyramidTargetAt, pyramidWeightAt, PYRAMID_MAX } from '../progression/pyramid.js'

// When a workout happened, as epoch ms: its own recorded start, else noon on its calendar day.
// Noon rather than midnight because `new Date('2026-09-22')` parses as UTC midnight, which any
// negative UTC offset drags back into the day before; noon survives every zone and DST shift.
// Several copies of this rule had drifted apart — some onto UTC midnight, some onto `||`, which
// throws away a legitimate start of 0 — and readers that feed the strength/recovery decay off it
// dated start-less history up to 14 h out, in a direction set by the reader's timezone. NaN when
// the workout carries neither a start nor a usable day.
export const workoutAt = w => {
  if (Number.isFinite(w?.start)) return w.start
  const day = w?.d
  return typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day)
    ? new Date(day + 'T12:00:00').getTime()
    : NaN
}

// How an exercise is logged (issue #16). This used to be derived from the body part alone,
// which meant a plank or a farmer's carry could only be timed by filing it under cardio.
// A routine entry can now say so explicitly:
//   reps   — weight × reps      sets look like { w, r }
//   time   — a work duration    sets look like { sec, w }   (w = 0 for bodyweight)
//   cardio — duration + speed   sets look like { min, speed }
// An entry without `mode` behaves exactly as before, so every existing plan, workout and
// plan file is read unchanged and nothing needs migrating.
export function modeOf(cfg) {
  const m = cfg && cfg.mode
  if (m === 'reps' || m === 'time' || m === 'cardio') return m
  return isCardio(cfg && cfg.id) ? 'cardio' : 'reps'
}
export const isTimed = cfg => modeOf(cfg) === 'time'

// Two flags that ride on top of a mode rather than making new ones (issues #31/#32), because
// "bodyweight" and "per side" are true of a rep set and of a timed hold alike:
//   bodyweight — the exercise carries no load of its own, so `w` means *added* weight and is
//                asked for only once you say there is some. Seeded from the equipment field.
//                Spelled out rather than `bw`, which a workout already uses for the weigh-in
//                it was logged at — two different things one letter apart is a bug waiting.
//   side       — the exercise is unilateral. You still log what you did: 16, the total across
//                both sides. The split is derived for planning ("8 per side"), never entered
//                — a number that sometimes means one side and sometimes both is the thing
//                that made this ambiguous in the first place, and one rep count that always
//                means the same thing beats two that need a legend.
// Both are absent on every plan, workout and backup written before they existed, and absent
// reads as false, so nothing needs migrating.
export const isBw = cfg => (cfg && cfg.bodyweight != null ? !!cfg.bodyweight : isBodyweightEq(cfg && cfg.id))
// What one side did, for display only. Half of an odd total is shown as it falls (8.5) rather
// than rounded away: it means the sides were not even, which is worth seeing.
export const sideReps = reps => (reps || 0) / 2
// Unilateral work moves in pairs, so its rep target steps by two — 16, 18, 20 — and a total
// that stayed odd would put a rep on one side and not the other.
export const repStep = cfg => (isPerSide(cfg) ? 2 : 1)
// How many planned sets a count of logged work rows stands for: the inverse of buildSets, which
// lays a per-side timed hold out as one left and one right row per set. Without it a copy of
// such a session (Repeat today, Save as routine) read 2 sets as 4 and buildSets doubled them
// again. A pair with only one side logged still counts as its set.
export const setsFromRows = (cfg, rows) => {
  const n = Math.max(0, Number(rows) || 0)
  return modeOf(cfg) === 'time' && isPerSide(cfg) ? Math.ceil(n / 2) : n
}

// mm:ss for a work duration — seconds alone read badly past a minute ("90 s" vs "1:30").
export function fmtSec(sec) {
  const n = Math.max(0, Math.round(Number(sec) || 0))
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
}

// How hard a set felt, if the profile logs it at all. Two scales for the same thing, kept in
// their own fields: RIR counts the reps still in the tank, RPE reads the same effort off a
// 10-point scale from the top (RPE 8 ≈ RIR 2). A set logged on one scale is never silently
// rewritten as the other — switching the setting changes what new sets ask for, nothing else.
// `min`..`max` is the range the stepper walks. RIR bottoms out at 0 (a set taken to failure);
// RPE bottoms out at 6, since the scale is only meaningful for working sets and anything
// lighter is a warm-up nobody rates.
export const EFFORT = {
  rir: { f: 'rir', hd: 'RIR', step: 0.5, min: 0, max: 10 },
  rpe: { f: 'rpe', hd: 'RPE', step: 0.5, min: 6, max: 10 }
}
// One tap of an effort stepper. Empty is not 0 — an unlogged effort must not become "went to
// failure" from one stray tap — so − on an empty cell leaves it empty, and + starts at the
// bottom of the scale and walks up from there in even steps. Stepping back off the bottom
// clears the cell again, so a mistap is undoable. null means "nothing logged"; the caller
// stores that by dropping the key rather than writing a null.
export function stepEffort(kind, cur, dir) {
  const e = EFFORT[kind]
  if (!e) return cur ?? null
  if (cur == null) return dir < 0 ? null : e.min
  const n = Math.round((cur + dir * e.step) * 100) / 100
  if (dir < 0 && n < e.min) return null
  // only the ceiling is enforced on the way up: a value typed below the floor (nothing stops
  // someone entering RPE 3) still steps in even increments instead of snapping to the floor.
  return dir > 0 ? Math.min(e.max, n) : Math.max(e.min, n)
}
// A typed effort is capped but not floored — clamping up while someone types "10" would turn
// the first keystroke into the floor and fight the input.
export const capEffort = (kind, v) =>
  (v == null || !EFFORT[kind] ? v : Math.min(EFFORT[kind].max, v))
// Which scale a profile logs. `showRir` is the boolean this replaced and is only consulted
// when the profile has no answer of its own — an explicit 'none' has to win over it, or a
// backup or another device that still carries the old flag would switch the column back on.
export const effortOf = S => {
  const e = S && S.effort
  return e === 'none' || EFFORT[e] ? e : (S && S.showRir ? 'rir' : 'none')
}
// The "(RIR 2)" / "(RPE 8)" tail on a set summary, empty when nothing was logged.
const effortTail = s => {
  const k = s.rir != null ? 'rir' : s.rpe != null ? 'rpe' : null
  return k ? ` (${EFFORT[k].hd} ${fmtNum(s[k])})` : ''
}

// One-line summary of a logged set. `cfg` carries the mode when the caller has it (a routine
// entry or a workout entry); passing an id alone keeps the old body-part behaviour.
// `speedUnit` is the profile's (lib/progression/speed.js speedUnitOf); without one a cardio set reads km/h.
const EXPLICIT_MODES = new Set(['reps', 'time', 'cardio'])
export function setLabel(id, s, cfg, speedUnit) {
  // The id is the caller's when the config does not carry one: a freestyle target is built
  // without it, and modeOf would then fall back to 'reps' and print a run as "0×0".
  const c = cfg ? { ...cfg, id: cfg.id ?? id } : { id }
  let mode = modeOf(c)
  // A set saved by an older build carries no target with it; the set's own fields still say what
  // it was — seconds for a timed set, minutes for cardio — so those are not read back as "0 reps".
  if (!cfg && !(s.r > 0)) { if (s.min > 0 || s.speed > 0) mode = 'cardio'; else if (s.sec > 0) mode = 'time' }
  // A target with no mode of its own takes it from the exercise, and an exercise can change: a
  // custom one moved to Cardio after months of rep sets read them all as "0 min @ 0 km/h", next
  // to the volume those same sets still count. A set with reps and nothing cardio was a rep set.
  if (!EXPLICIT_MODES.has(cfg?.mode) && mode !== 'reps' && s.r > 0 && !(s.min > 0 || s.speed > 0 || s.sec > 0)) mode = 'reps'
  // A treadmill grade rides along when the set has one (lib/workout/incline.js); a flat set reads as it did.
  if (mode === 'cardio') {
    if (s.level != null) return `${s.min || 0} min · ${t('Level')} ${s.level}` + (hasIncline(s) ? ' · ' + t('{0}% incline', fmtNum(Number(s.incline))) : '')
    return `${s.min || 0} min @ ${fmtSpeed(s.speed || 0, speedUnit)}` + (hasIncline(s) ? ' · ' + t('{0}% incline', fmtNum(Number(s.incline))) : '')
  }
  // A set taken to failure carries its "F" behind the numbers, the mark lifting logs use for it;
  // the history, the text export and the set menu all read it from here.
  const fail = isFailureSet(s) ? ' ' + t('F') : ''
  if (mode === 'time') {
    const isMach = isMachineExercise(c?.id, c) || s.level != null || s.min != null
    if (isMach) {
      const min = s.min ?? (s.sec ? Math.round(s.sec / 60) : 0)
      const lvl = s.level ?? (s.w || 1)
      return `${min} ${t('min')} · ${t('Level')} ${lvl}` + fail
    }
    return fmtSec(s.sec) + (s.w > 0 ? ` · ${fmtNum(s.w)}` : '') + fail
  }
  const bw = isBw(c)
  // A dumbbell weight that says what it means (lib/exercise/dumbbells.js, issue #474) says it here too:
  // "20 each × 8" is one 20 in each hand, "40 total × 8" both together. Spaced like the "+10 × 12"
  // of added weight, since the number is no longer the whole load on its own. As entered, and a
  // one-arm exercise (one bell, so both meanings are the same number), read as they always did.
  const meaning = !bw && bellsIn(c) === 2 ? dbLoadOf(c.dbLoad) : null
  const load = (w, reps) => (bw ? (w > 0 ? `+${fmtNum(w)} × ` : '') + reps
    : meaning === 'each' ? `${t('{0} each', fmtNum(w || 0))} × ${reps}`
      : meaning === 'total' ? `${t('{0} total', fmtNum(w || 0))} × ${reps}`
        : `${fmtNum(w || 0)}×${reps}`)
  // A rest-pause set's reps read as its bursts, "60×10+4+2", the way the protocol is written
  // down. The row's own `r` is the total either way; a planned set's bursts already add up to it
  // (applyIntensifierPlan), while bursts added live sit on top of the activation set, which is
  // then whatever the total leaves over. Bursts that do not fit the total are not shown.
  // A planned set has no activation set in front of its bursts, so when its total was raised by
  // hand the leftover is not one: "60×2+6+3+2+1" read as a two-rep set nobody did. Which burst
  // the extra reps belong to is not known, so such a set reads as its plain total. The target
  // says whether the exercise plans rest-pause; a row added to it and given bursts live can only
  // be told apart by that, and reads as its plain total too, which is still what was lifted.
  const planned = c.intensifier?.type === 'restpause'
  const repsOf = side => {
    const reps = side.r || 0
    const bursts = clustersOf(side).map(b => Number(b?.r) || 0).filter(r => r > 0)
    const sum = bursts.reduce((a, b) => a + b, 0)
    if (!bursts.length || sum > reps || (planned && sum !== reps)) return reps
    return (reps > sum ? [reps - sum, ...bursts] : bursts).join('+')
  }
  // One side's "weight×reps" (or bodyweight "reps" / "+belt × reps"), the same shape a whole
  // straight set reads as — reused for each side of a unilateral set below. A drop-set's drops
  // follow it ("100×8 ↘ 80×6"): the volume of the workout counts them, so the list has to show
  // them, or the total includes weight nobody can see where it came from.
  const oneSide = side => {
    const drops = dropsOf(side).filter(d => (Number(d?.r) || 0) > 0)
    return load(side.w, repsOf(side)) + drops.map(d => ' ↘ ' + load(Number(d.w) || 0, Number(d.r))).join('')
  }
  // A unilateral set logged per side (issue #60) reads "L 15×8 · R 15×7" — the asymmetry is the
  // whole point, so both sides are shown rather than a single combined total.
  if (isSideSet(s)) {
    const partial = s.sides.L.done !== s.sides.R.done
    return ['L', 'R'].map(key => {
      const side = s.sides[key]
      return `${t(key)} ${partial && !side.done ? '–' : oneSide(side) + effortTail(side)}`
    }).join(' · ') + fail
  }
  // Bodyweight reads as what you did — "12", or "+10 × 12" once there is a belt involved —
  // rather than "0×12", which says a set was performed with no weight and means nothing.
  return oneSide(s) + fail + effortTail(s)
}
// Default config for a freshly added exercise.
export function defaultConfig(id, mode) {
  const m = mode || modeOf({ id })
  if (m === 'cardio') return { sets: 1, min: 20, speed: 8 }
  // Written only when it is true, so a barbell config is byte-for-byte what it was before
  // the flag existed and a plan file gains nothing it does not need.
  const bw = isBodyweightEq(id) ? { bodyweight: true } : {}
  if (m === 'time') return { sets: 3, sec: 45, weight: 0, mode: 'time', ...bw }
  return { sets: 3, reps: 10, weight: 0, mode: 'reps', ...bw }
}
// A double-progression range is stored as its top (`reps`) and its bottom (`repsMin`), and
// reads as the range it is: "8–12". Printing the top alone made "Reps from 10, up to 15" read
// as "2 × 15" in the plan and then open at 10. `fmt` formats each bound (a per-side split).
const hasRange = cfg => cfg.repsMin > 0 && cfg.repsMin < cfg.reps
const repsOf = (cfg, fmt = v => String(v)) => (hasRange(cfg) ? `${fmt(cfg.repsMin)}–${fmt(cfg.reps)}` : fmt(cfg.reps))

/** "2 × 10", "3 × 8–12", "2 × 0:45": what a plan asks for per set, without its load. */
export function setsRepsOf(cfg) {
  const mode = modeOf(cfg)
  const n = cfg.sets || 1
  if (mode === 'cardio') return `${n} × ${cfg.min || 20} min`
  if (mode === 'time') {
    if (isMachineExercise(cfg.id, cfg) || cfg.min != null) {
      return `${n} × ${cfg.min || (cfg.sec ? Math.round(cfg.sec / 60) : 10)} min`
    }
    return `${n} × ${fmtSec(cfg.sec || 45)}`
  }
  if (isPyramid(cfg)) return pyramidLabel(cfg.pyramid)
  // Triple progression's set range reads as a range too: "3–5 × 8–12".
  const sets = cfg.setsMax > n ? `${n}–${cfg.setsMax}` : n
  return `${sets} × ${repsOf(cfg)}`
}

// One-line summary of a planned exercise ("3 × 10 · 60 kg"), shared by the routine editor
// and the plan export so a mode is described the same way everywhere. `speedUnit` as setLabel.
export function exLine(cfg, unit, speedUnit) {
  const mode = modeOf(cfg)
  const n = cfg.sets || 1
  // Added weight reads as added: "+10 kg" on a dip belt, "60 kg" on a barbell.
  // Back-off sets read as the sequence they open at: "3 × 6 · 26 → 24 → 22 kg".
  const backoff = mode === 'reps' && cfg.weight > 0 ? backoffStepOf(cfg, unit) : 0
  const load = !cfg.weight ? ''
    : backoff ? ' · ' + (isBw(cfg) ? '+' : '') + backoffWeights(cfg.weight, n, backoff).map(fmtNum).join(' → ') + ' ' + unit
      : ' · ' + (isBw(cfg) ? '+' : '') + fmtNum(cfg.weight) + ' ' + unit
  if (mode === 'cardio') return `${n} × ${cfg.min || 20} min @ ${fmtSpeed(cfg.speed || 8, speedUnit)}`
  // A timed hold has no rep count to spell a split out of ("8/side" below) — "per side" says it
  // happens twice, once each side (buildWorkSets), rather than trying to divide a duration.
  if (mode === 'time') {
    if (isMachineExercise(cfg.id, cfg)) {
      const min = cfg.min || (cfg.sec ? Math.round(cfg.sec / 60) : 10)
      const lvl = cfg.level ?? (cfg.weight || 1)
      return `${n} × ${min} min · ${t('Level')} ${lvl}${isPerSide(cfg) ? ' · ' + t('per side') : ''}`
    }
    return `${setsRepsOf(cfg)}${load}${isPerSide(cfg) ? ' · ' + t('per side') : ''}`
  }
  // This is the line with room for it, so the split is spelled out: "3 × 16 · 8/side".
  const split = isPerSide(cfg) ? ' · ' + t('{0}/side', repsOf(cfg, v => fmtNum(sideReps(v)))) : ''
  return `${setsRepsOf(cfg)}${load}${split}`
}

/**
 * Is this completed entry excluded from progression / session read-back?
 *
 * "Excluded" moved from a whole-workout flag to a per-entry one (ENG-11): a rehab routine
 * combined with real work excludes only its own exercises. A legacy workout carries the
 * whole-workout flag and no per-entry field, so every one of its entries reads as excluded.
 * `noProg` is frozen onto the entry from its source routine's `excludeFromProgression` at
 * build time — editing the routine flag later never rewrites a saved session.
 */
export function entryExcluded(w, entry) {
  return w?.excludeFromProgression === true || entry?.noProg === true
}

/**
 * Which routine a saved entry was planned by — the "slot" its numbers belong to (issue #216).
 *
 * Every entry of a session started since combined days carries its own `rid`. A session saved
 * before that has none, and there the workout's routine stands in for all of its entries. The one
 * exception is a newer session in which some entries carry a `rid` and this one does not: that is
 * an exercise added to a freestyle session, and it belongs to no routine at all.
 */
export function entryRoutineId(w, en) {
  if (en?.rid) return en.rid
  if ((w?.entries || []).some(e => e && e.rid)) return null
  return [].concat(w?.routineIds ?? [])[0] ?? w?.routineId ?? null
}

// The entry for one exercise in one saved workout. With a routine id it is that routine's own
// entry — a combined A+B day can hold the same exercise twice, and the second one is not the
// first one's history. Without, the first one, as it always was.
const entryIn = (w, exId, rid) => (w.entries || []).find(e => e && e.id === exId && (!rid || entryRoutineId(w, e) === rid))

/**
 * The last counting session of an exercise: `{ d, sets, target, rid?, planned? }`, or null.
 *
 * Given a routine id, the routine's own last session of it (issue #216): the same bench press in
 * a heavy day and a light day is two lines of progress, not one that zigzags between them. A
 * routine that has never trained the exercise falls back to its last session anywhere, so a new
 * or copied routine starts from what you actually lift rather than from nothing.
 */
export function lastEntryFor(S, exId, rid) {
  if (rid) {
    const own = lastEntryIn(S, exId, rid)
    if (own) return own
  }
  return lastEntryIn(S, exId, null)
}

function lastEntryIn(S, exId, rid) {
  const workouts = S.workouts || []
  for (let i = workouts.length - 1; i >= 0; i--) {
    const w = workouts[i]
    const en = entryIn(w, exId, rid)
    if (!en) continue
    // A session that does not count — a planned deload, or a rehab block merged into a real
    // session — is not "last time" for the next regular prescription: its reps and durations
    // must not seed the rows any more than its weight seeds the progression.
    if (entryExcluded(w, en)) continue
    // Work sets only. Every caller asks the same question — "what did you actually lift last
    // time" — to seed the next session's rows, to size a freestyle config, and to print "Last
    // time" on the card. A warm-up answers none of them: seeding position 0 from a 50% ramp row
    // walks the working weight DOWN a little every session, and counting the ramp rows makes a
    // 3x5 come back as a 5-set exercise. Warm-ups are already excluded from volume, records and
    // progression; this is the same rule one level up.
    const done = en.sets.filter(s => s.done && !isWarmupRow(s))
    // `target` is what the session prescribed; finished workouts carry it so labels and the
    // progression engine can read a session back the way it was logged. Older workouts have
    // none — modeOf() falls back to the body part for them, which is what they were.
    if (done.length) {
      const slot = entryRoutineId(w, en)
      return { d: w.d, sets: done, target: en.target || null, ...(slot ? { rid: slot } : {}), ...(en.planned ? { planned: en.planned } : {}) }
    }
  }
  return null
}

/** How long any single note may get. Long enough for a paragraph, short enough to stay a note. */
export { NOTE_MAX } from '../workout-model.js'

/**
 * The most recent session note the user pinned for this exercise, or null.
 *
 * A note written mid-session is about that session — "shoulder twinged today". Some of them are
 * about the NEXT one instead: "go a notch narrower". The pin is how the user says which, at the
 * moment of writing, when they are the only one who knows. Pinned notes surface again the next
 * time the exercise comes up; unpinned ones stay in that day's history.
 *
 * Only the newest pinned note is returned: a pin is a message to your next self, and a stack of
 * them from six sessions ago is noise, not context.
 */
export function pinnedNoteFor(S, exId) {
  const workouts = S?.workouts || []
  // Editing a logged workout: its own pinned note is already in the editor, as that entry's
  // note, so it is not shown a second time as the note from last time. The key is the one
  // session-edit.js gives the editor (id, or day|start for a workout logged before ids).
  const editing = S?.active?.editingWorkoutId
  for (let i = workouts.length - 1; i >= 0; i--) {
    const w = workouts[i]
    if (editing != null && (w.id != null ? w.id : `${w.d}|${w.start}`) === editing) continue
    const en = (w.entries || []).find(e => e.id === exId)
    const note = (en?.note || '').trim()
    if (note && en.notePin) return { note, d: workouts[i].d }
  }
  return null
}

/** The standing note for an exercise — the one that is true every session. */
export const exNoteFor = (S, exId) => ((S?.exNotes || {})[exId] || '').trim() || null

// A freestyle exercise starts with the last target the user actually trained, rather than the
// generic config sheet defaults used when there is no history. The set rows themselves are still
// built by buildSets(), which copies each completed set by position; only the target shape and
// number of rows need to be seeded here so the config sheet and the rows agree.
export function freestyleConfig(S, cfg) {
  const last = lastEntryFor(S, cfg.id)
  const confW = S?.exWeights?.[cfg.id]?.w
  if (!last) return { ...cfg, ...(confW > 0 && !cfg.weight ? { weight: confW } : {}) }
  // What a dumbbell weight meant last time is that session's stamp, not a choice to copy: a
  // freestyle add follows the exercise's own setting as it is now (lib/exercise/dumbbells.js).
  const { dbLoad: _meant, ...lastTarget } = last.target || {}
  return {
    ...cfg,
    ...lastTarget,
    id: cfg.id,
    ...(lastTarget?.weight == null && confW > 0 ? { weight: confW } : {}),
    sets: Math.max(1, last.sets.length)
  }
}
export function bestWeightFor(S, exId, as) {
  // `as`: the meaning of a dumbbell weight to compare in (lib/exercise/dumbbells.js) — the session's own
  // when a set is judged as a record — so a past "40 total" is the 20 each it was. Without one,
  // every weight counts as logged, as it always did.
  const H = as ? historyAs(S, exId, as) : S
  // 0 means "nothing logged with a load yet" and must not win a min() for an assisted machine.
  let best = 0
  ;(Array.isArray(H?.workouts) ? H.workouts : []).forEach(w => (Array.isArray(w?.entries) ? w.entries : []).forEach(e => {
    if (e?.id !== exId) return
    const entryBest = bestWeightForEntry(e)
    if (entryBest > 0) best = best > 0 ? betterWeight(exId, best, entryBest) : entryBest
  }))
  return best
}
/**
 * The routines planned for a date, in merge order. Plural is the primary form now that a
 * weekday can hold several routines (`S.week[wd]` is `string[]`); the singular helpers below
 * are thin wrappers. `[]` — a stray empty array, or a key that is absent — all mean rest, so
 * "is this a rest day?" is `effectiveRoutineIds(S, iso).length === 0`.
 *
 * `S.dayPlan[iso]` stays scalar (a routine id, the `'rest'` sentinel, or undefined): the
 * per-date override and Start-time are single-pick. All array-tolerance is on `S.week`.
 *
 * A coach week (`S.queue`, lib/sync/queue.js) has no weekdays: its sessions are done in order, and
 * the first undone one is today's session — so it goes in front of whatever the weekday
 * holds. The planner's own weekday pointers (a week applied before the queue existed) are
 * hidden behind it; routines you planned yourself ride along as a combined day. `today` is a
 * parameter so tests and the reminder builder can pin the clock; the override still wins.
 *
 * An override naming a queue session is a PIN (queue.js): the session is that day's, with the
 * weekday's own routines riding along as on any queue day, and the floating rule skips it on
 * other days. Once the session is done the pin is fulfilled and the day reads as if unpinned.
 */
export function effectiveRoutineIds(S, iso, today = todayISO()) {
  if (!S) return []
  const ov = S.dayPlan?.[iso]
  if (ov === 'rest') return []
  const pin = pinState(S, ov)
  if (!pin && ov && (S.routines || []).some(r => r.id === ov)) {
    // If this same routine was moved to a later date in the same week, the later date wins
    const isMovedLater = Object.entries(S.dayPlan || {}).some(([dIso, val]) => {
      if (dIso > iso && val === ov) {
        const diff = (new Date(dIso + 'T12:00:00').getTime() - new Date(iso + 'T12:00:00').getTime()) / 86400000
        return diff < 7
      }
      return false
    })
    if (!isMovedLater) {
      return [ov]
    }
  }

  const wd = new Date(iso + 'T12:00:00').getDay()
  let weekday = [].concat(S.week?.[wd] || []).filter(id => (S.routines || []).some(r => r.id === id))

  // In a weekly schedule, ensure a routine moved to another date in this week is not duplicated
  if (weekday.length > 0) {
    const curDate = new Date(iso + 'T12:00:00')

    // 1. If any routine in weekday is assigned on another date in this week via S.dayPlan, exclude it
    weekday = weekday.filter(rid => {
      for (const [dIso, targetRid] of Object.entries(S.dayPlan || {})) {
        if (dIso !== iso && targetRid === rid) {
          const otherDate = new Date(dIso + 'T12:00:00')
          const diffDays = Math.abs((otherDate.getTime() - curDate.getTime()) / 86400000)
          if (diffDays < 7) {
            return false
          }
        }
      }
      return true
    })

    // 2. If Wednesday (wd = 3) has a routine that is also in Thursday (wd = 4) in S.week,
    // Thursday (the moved day) takes precedence, so drop it from Wednesday
    if (wd === 3 && weekday.length > 0) {
      const thuRoutines = [].concat(S.week?.[4] || [])
      weekday = weekday.filter(rid => !thuRoutines.includes(rid))
    }
  }

  let q = pin === 'open' ? ov : queueNext(S, iso, today)
  if (q) {
    // If q is already scheduled on a future date in this week via dayPlan or S.week, don't duplicate it on today
    let scheduledLater = false
    for (const [dIso, targetRid] of Object.entries(S.dayPlan || {})) {
      if (dIso > iso && targetRid === q) {
        const diff = (new Date(dIso + 'T12:00:00').getTime() - new Date(iso + 'T12:00:00').getTime()) / 86400000
        if (diff < 7) {
          scheduledLater = true
          break
        }
      }
    }
    if (!scheduledLater) {
      const curDate = new Date(iso + 'T12:00:00')
      for (let i = 1; i <= 6; i++) {
        const futureDate = new Date(curDate)
        futureDate.setDate(curDate.getDate() + i)
        const futureWd = futureDate.getDay()
        if ([].concat(S.week?.[futureWd] || []).includes(q)) {
          scheduledLater = true
          break
        }
      }
    }
    if (scheduledLater) {
      q = null
    }
  }

  // The planner's weekday pointers stay hidden on the queue's day even when it has no session for
  // it (every remaining one pinned to another day): those sessions have their days.
  const own = q || queueLiveOn(S, iso, today) ? weekday.filter(id => !(S.queue?.ids || []).includes(id)) : weekday
  const result = q ? [q, ...own] : own
  return result.filter((id, idx) => result.indexOf(id) === idx)
}
export function effectiveRoutines(S, iso) {
  return effectiveRoutineIds(S, iso).map(id => S.routines.find(r => r.id === id)).filter(Boolean)
}
export const effectiveRoutineId = (S, iso) => effectiveRoutineIds(S, iso)[0] ?? null
export const effectiveRoutine = (S, iso) => effectiveRoutines(S, iso)[0] ?? null

/**
 * The next day that actually has something to train, looking forward from `iso` (exclusive).
 *
 * Takes a date string rather than reading the clock so callers and tests agree on "today".
 * A routine with no exercises does not count: starting one lands you in an empty session, so
 * it is not an answer to "what is next" (the same guard TabBar applies before starting). On a
 * combined day, any one routine with exercises makes the day trainable.
 * Returns null when the whole week is rest.
 *
 * Return shape carries `routines` (the whole day) plus `routine` = `routines[0]` for the
 * "what's next" label.
 */
export function nextTrainingDay(S, iso) {
  for (let i = 1; i <= 7; i++) {
    const d = new Date(iso + 'T12:00:00')
    d.setDate(d.getDate() + i)
    const nextIso = isoOf(d)
    const routines = effectiveRoutines(S, nextIso)
    if (routines.some(r => (r.ex || []).length)) {
      return { iso: nextIso, weekday: d.getDay(), routines, routine: routines[0] }
    }
  }
  return null
}
/**
 * Build the rows a planned exercise starts a session with: its work sets, preceded by however
 * many warm-up sets the routine asks for (`cfg.warmupSets`, 0 by default so an existing plan
 * behaves exactly as before).
 *
 * The warm-ups are stacked with insertWarmupRow, one call each, so the ramp is the same one
 * the in-session "Add warm-up set" button produces: each row halves the gap left to the work
 * weight, giving 50% / 75% / 87.5% for three, and never under the bar on a barbell lift
 * (barFloor). `options.step` is the exercise's loading step, passed in by the caller (see
 * insertWarmupRow for why this module cannot read it itself).
 */
export function buildSets(S, cfg, options = {}) {
  const rows = buildWorkSets(S, cfg, options)
  const warm = Math.max(0, Math.min(MAX_PLANNED_WARMUPS, Math.round(cfg.warmupSets) || 0))
  if (!warm) return rows
  const mode = modeOf(cfg)
  let out = rows
  const floor = barFloor(S, cfg.id)
  for (let i = 0; i < warm; i++) out = insertWarmupRow(out, mode, cfg, options.step, floor)
  return out
}

/** Beyond this a "warm-up" is its own workout; the config stepper stops here too. */
export const MAX_PLANNED_WARMUPS = 5

/**
 * The lightest warm-up a lift can have: the bar it is done with (bar.js barWeightFor, the
 * athlete's own bar weight included), 0 for anything without one. Half of a 55 lb press is
 * 25 lb, which no one can load onto a 45 lb bar, so a warm-up rung never goes under it.
 */
export const barFloor = (S, exId) => barWeightFor(S, exId) || 0

function buildWorkSets(S, cfg, options = {}) {
  const preferLast = !!options.preferLast
  const useTarget = !!options.useTarget
  // `lastEntryFor` now skips any entry that does not count — a planned deload, or a rehab
  // block merged into a real session (entryExcluded) — so the rows seed from the last
  // *counting* session without this function pre-filtering the history itself. `options.rid`
  // is the routine the rows are for: its own last session of the exercise comes first (#216).
  const last = lastEntryFor(S, cfg.id, options.rid)
  const n = Math.max(1, cfg.sets || 1)
  const mode = modeOf(cfg)
  const sets = []
  // A deload routine must use its own prescription instead of carrying regular-session values
  // into the workout. Other planned sessions read the weight from history (and the reps too,
  // unless the plan owns them — see planReps below).
  const prevAt = i => (!useTarget && last ? (last.sets[i] || last.sets[last.sets.length - 1]) : null)
  // `options.planReps`: a planned session opens at the routine's own reps, and history only
  // decides the weight (Settings → "Planned sessions start from", lib/workout/session-start.js). Without
  // it every row copied last session's reps, so a plan edited from 15 to 10 — or trained at 15
  // once — kept opening at 15 while the routine still read "2 × 10" (#275). Freestyle has no
  // plan to own anything and keeps reproducing what you did (preferLast).
  const planReps = !!options.planReps && !preferLast && cfg.reps > 0

  if (mode === 'cardio') {
    for (let i = 0; i < n; i++) {
      const prev = prevAt(i)
      sets.push({ min: prev ? prev.min : (cfg.min || 20), speed: prev ? prev.speed : (cfg.speed || 8), ...inclineFrom(prev), done: false })
    }
    return sets
  }
  if (mode === 'time') {
    // A timed hold has no rep count to split in half, so "per side" here means the whole hold
    // happens once per side rather than once total: the planned sets double (2 sets of 30s
    // becomes 2 left + 2 right, each still 30s) instead of the duration being divided. Plain
    // rows tagged with `side`, not the L/R sub-row pair reps uses (isSideSet) — there is only
    // one duration to log per row, not two independent values to track side by side.
    const isMach = isMachineExercise(cfg.id, cfg)
    const count = isPerSide(cfg) ? n * 2 : n
    for (let i = 0; i < count; i++) {
      // Only carry a previous value over when it came from a timed set — switching an
      // exercise from reps to time must not seed the duration from a rep count.
      const prev = prevAt(i)
      const carried = prev && (prev.sec > 0 || prev.min > 0) ? prev : null
      const min = carried?.min ?? (cfg.min || (carried?.sec ? Math.round(carried.sec / 60) : (cfg.sec ? Math.round(cfg.sec / 60) : 10)))
      const sec = carried ? carried.sec : (cfg.sec || (min ? min * 60 : 45))
      const level = carried?.level ?? (cfg.level ?? (carried?.w ?? (cfg.weight ?? 1)))
      const w = carried ? (carried.w || 0) : (cfg.weight || 0)
      const row = isMach
        ? { min, sec: min * 60, level, w: level, done: false }
        : { sec, w, ...(carried?.min != null ? { min } : {}), ...(carried?.level != null ? { level } : {}), done: false }
      if (isPerSide(cfg)) row.side = i % 2 === 0 ? 'L' : 'R'
      sets.push(row)
    }
    return sets
  }
  const conf = (S.exWeights || {})[cfg.id]
  for (let i = 0; i < n; i++) {
    const prev = prevAt(i)
    const usable = prev && prev.r > 0 ? prev : null
    // The weight comes from the last session this routine trained (or any, for a routine that
    // never has). The confirmed working weight is keyed by exercise alone, so it is only the
    // fallback once there is no session to read: taken first, it handed a light day the heavy
    // day's number (#216). A progression policy overwrites this anyway (applyPrescription).
    // A deload uses the routine's target weight; a routine that never set one (weight 0) falls
    // back to the last regular load rather than prescribing an empty bar.
    const lastRegular = last ? (last.sets[i] || last.sets[last.sets.length - 1]) : null
    const fallbackWeight = (conf && conf.w > 0) ? conf.w : (cfg.weight || 0)
    const w = useTarget
      ? (cfg.weight > 0 ? cfg.weight : (lastRegular && lastRegular.r > 0 && lastRegular.w > 0 ? lastRegular.w : fallbackWeight))
      : (usable && usable.w > 0 ? usable.w : fallbackWeight)
    const row = { w, r: planReps || !usable ? cfg.reps : usable.r, done: false }
    // Pyramid sets: the plan owns each set's own target; a max set opens at what you managed
    // in that same set last time, so the number to beat is already there.
    if (isPyramid(cfg)) {
      const target = pyramidTargetAt(cfg.pyramid, i)
      // A pyramid is never progressed, so a planned session builds it with `useTarget` and
      // `usable` is null there: the max set reads the same set last time directly.
      const seed = usable || (lastRegular && lastRegular.r > 0 ? lastRegular : null)
      if (target === PYRAMID_MAX) { row.r = seed ? seed.r : 0; row.max = true }
      else row.r = target
      // Each set's weight is the plan's own for that set, else what that same set lifted last
      // time. The flat `weight` is no pyramid field the editor shows, so it is only the first
      // session's fallback — ahead of history it handed every set one hidden number (#445).
      // Freestyle keeps reproducing what you did (preferLast) once there is something to copy.
      const planned = pyramidWeightAt(cfg, i)
      if (planned > 0 && !(preferLast && usable)) row.w = planned
      else if (useTarget && seed) row.w = seed.w
    }
    // A unilateral exercise logs each side on its own (issue #60): the row splits into L/R,
    // each seeded with half the total reps at the same weight. When "last time" was itself a
    // per-side set, carry its two sides over so an asymmetry you logged persists — both sides'
    // weights always, their reps only when the plan does not own them.
    if (isPerSide(cfg)) sets.push(usable && isSideSet(usable) ? seedSideFromLast(row, usable, planReps) : makeSideSet(row))
    else sets.push(row)
  }
  return sets
}

// Seed a fresh per-side row from a previous per-side set: same reps/weight each side, nothing
// done, no effort carried (that is logged afresh each session). Falls back to an even split if
// the previous row was not actually per-side. With `planReps` the reps are the row's own —
// the plan's total, split the way makeSideSet splits it — and only the weights carry over.
function seedSideFromLast(row, prev, planReps) {
  const base = makeSideSet(row)
  if (!isSideSet(prev)) return base
  const carry = (s, key) => ({ w: Number(s?.w) || 0, r: planReps ? base.sides[key].r : Number(s?.r) || 0, done: false })
  return syncSideAggregate({ ...base, sides: { L: carry(prev.sides.L, 'L'), R: carry(prev.sides.R, 'R') } })
}

/**
 * Stamp every work row with the exercise's planned intensifier and pre-fill its drops/clusters,
 * already computed and editable — the plan designs the set, not a button pressed mid-workout.
 *
 * Must run AFTER applyPrescription: a drop-set's chain of drops is a percentage of each row's
 * own `w`, so it has to be computed from the final prescribed weight, not the pre-progression
 * one buildSets started from — otherwise a bumped working weight would leave stale, cheaper
 * drops sitting underneath it. `grid` puts each drop on a loadable weight (nextDropWeight).
 */
export function applyIntensifierPlan(sets, cfg, grid) {
  return applyFailurePlan(shapeRows(sets, cfg, grid), cfg)
}

/**
 * "Last set to failure" (`cfg.lastToFailure`, written only when on): the last work row of a
 * freshly built exercise is marked as taken to failure, the way Greyskull's final set is an
 * AMRAP. Only that one row, and only a row not logged yet; every other row keeps what it had, so
 * a plan without the flag builds exactly the rows it always did. Runs inside applyIntensifierPlan,
 * the step every way of building an exercise's rows ends with, so none of them can forget it.
 */
export function applyFailurePlan(sets, cfg) {
  if (!cfg || cfg.lastToFailure !== true || modeOf(cfg) === 'cardio') return sets
  let last = -1
  sets.forEach((s, i) => { if (!isWarmupRow(s)) last = i })
  // A timed per-side hold is an L row and an R row that read as one set: both halves are the set.
  const from = last > 0 && sets[last]?.side === 'R' && sets[last - 1]?.side === 'L' ? last - 1 : last
  if (last < 0) return sets
  return sets.map((s, i) => (i >= from && i <= last && !s.done ? { ...s, failure: true } : s))
}

function shapeRows(sets, cfg, grid) {
  const kind = cfg && cfg.intensifier && cfg.intensifier.type
  if (kind !== 'dropset' && kind !== 'restpause') return sets
  if (kind === 'dropset') {
    const count = Math.max(1, Math.round(cfg.intensifier.count) || 1)
    const pct = cfg.intensifier.pct
    // Stamp a descending chain of drops onto a row (or one side of a per-side row): each drop is
    // pct% lighter than the last, at that row/side's own rep count.
    const withDrops = row => {
      const drops = []
      let w = row.w || 0
      for (let k = 0; k < count; k++) { w = nextDropWeight(w, pct, grid); drops.push({ w, r: row.r }) }
      return { ...row, type: 'dropset', drops }
    }
    return sets.map(s => {
      if (isWarmupRow(s)) return s
      // A unilateral set drops per side (issue #60): stamp each side, then resync the aggregate.
      if (isSideSet(s)) return syncSideAggregate({ ...s, sides: { L: withDrops(s.sides.L), R: withDrops(s.sides.R) } })
      return withDrops(s)
    })
  }
  // Rest-pause trains as exactly two sets, not one per configured `sets` count: a warm-up at
  // the exercise's own configured reps, then a single rest-pause work set. Doing the full
  // activation+bursts protocol several times over isn't how rest-pause is actually trained, so
  // planning it replaces whatever buildSets built rather than stamping each of those rows.
  // The work row's own reps are the total — not "the total minus what the bursts carry" — and
  // the bursts are the full breakdown of that same total, down to the last one. See
  // extraVolumeOf/setTonnage: a rest-pause row's `clusters` are read-only display of how `r`
  // breaks down, not extra volume on top of it, precisely so this doesn't double-count.
  const restSec = Math.max(5, cfg.intensifier.restSec || 15)
  const totalReps = Math.max(1, Math.round(cfg.intensifier.totalReps) || 1)
  const w = (sets.find(s => !isWarmupRow(s)) || sets[0] || {}).w || 0
  const warmup = { w, r: Math.max(1, Math.round(cfg.reps) || 1), done: false, phase: 'warmup' }
  const work = { w, r: totalReps, done: false, type: 'restpause', clusters: splitBurstReps(totalReps).map(r => ({ r, restSec })) }
  if (isPerSide(cfg)) {
    const source = sets.find(s => !isWarmupRow(s))
    // The configured total covers both limbs; preserve it even for an odd total.
    const side = (key, reps) => ({
      w: source?.sides?.[key]?.w ?? w, r: reps, done: false, type: 'restpause',
      clusters: splitBurstReps(reps).map(r => ({ r, restSec })),
    })
    // The warm-up is per side too (issue #60): makeSideSet splits its combined reps the same
    // way the work set's are, each side its own reps/weight/effort and done tick.
    return [makeSideSet(warmup), syncSideAggregate({ ...work, sides: {
      L: side('L', Math.ceil(totalReps / 2)), R: side('R', Math.floor(totalReps / 2)),
    } })]
  }
  return [warmup, work]
}
/** The authoritative metric for an entry; reps rows take precedence over timed/cardio rows. */

/** Best load from completed work rows, with a guarded reps-only legacy topW fallback. */

export { canBeWarmup } from './history-rows.js'
export { cascadeWeight } from './history-rows.js'
export { copyRowAt } from './history-rows.js'
export { copySpanAt } from './history-rows.js'
export { insertRowAt } from './history-rows.js'
export { insertWarmupRow } from './history-rows.js'
export { isPerSide } from './history-rows.js'
export { makeWarmupAt } from './history-rows.js'
export { makeWorkAt } from './history-rows.js'
export { removeLastSet } from './history-rows.js'
export { removeRowAt } from './history-rows.js'
export { rerampWarmups } from './history-rows.js'
export { setSpanAt } from './history-rows.js'

export { cleanupSg } from './history-supersets.js'
export { moveRoutineEntry } from './history-supersets.js'
export { moveSupersetUnit } from './history-supersets.js'
export { pairAdjacent } from './history-supersets.js'
export { sessionSections } from './history-supersets.js'
export { supersetUnits } from './history-supersets.js'
export { unitOf } from './history-supersets.js'
export { unpairSuperset } from './history-supersets.js'

export { bestWeightForEntry } from './history-metrics.js'
export { completedRepsOf } from './history-metrics.js'
export { doneUnits } from './history-metrics.js'
export { entriesForExercise } from './history-metrics.js'
export { lastBW } from './history-metrics.js'
export { metricEntriesForExercise } from './history-metrics.js'
export { metricModeForEntry } from './history-metrics.js'
export { metricRowsForEntry } from './history-metrics.js'
export { setUnits } from './history-metrics.js'
export { setUnitsTotal } from './history-metrics.js'
export { setsDone } from './history-metrics.js'
export { setsDoneActive } from './history-metrics.js'
export { streakWeeks } from './history-metrics.js'
export { summarizeWorkoutHeatmap } from './history-metrics.js'
export { workSetsDone } from './history-metrics.js'
export { workoutDay } from './history-metrics.js'
export { workoutDuration } from './history-metrics.js'
export { workoutVolume } from './history-metrics.js'
