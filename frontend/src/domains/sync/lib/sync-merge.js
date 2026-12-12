/* Two copies of the account state, one merged copy.
 *
 * The server refuses a push over a document the device never saw (PUT /api/data with a stale
 * `baseRev` answers 409 and hands back the current document). Before revisions the newer `_ts`
 * simply replaced the other copy wholesale — which is exactly how a desktop tab that sat open
 * all day dropped the workout the phone logged in the meantime. The merge keeps both sides'
 * entries and lets the newer copy decide everything that has no natural union.
 *
 * Rules, by field:
 *   - scalars and settings, `week`, `dayPlan`, `wc`, `reminder`, `queue`, `rotation`, …: each from
 *     the copy that changed it last by its own stamp in `edited` (stampEdits; `week`, `dayPlan`,
 *     exNotes and barWeights per day or per exercise), from the copy with the newer `_ts` when
 *     neither side stamped it or on a tie
 *   - equipProfiles, gymCards: union by id; of an id that both have, field by field as below
 *   - workouts, routines, customEx, equipProfiles, gymCards: of an id that both have, each field
 *     from the side that changed it last by its own stamp (`_f`, stampEntry / mergeEntry), the
 *     version edited last for every field neither side stamped
 *   - customEx: union by id; of an id that both have, the version edited last by its own `_ts`
 *     (stampCustomEx), the newer copy's on a tie — a photo or link added on one device must not
 *     be lost to the other's copy just because that one logged a set since
 *   - workouts: union by id; of an id that both have, the version edited last by its own `_ts`
 *     (stampWorkout — a workout changed after it was logged: its sets edited, moved to another
 *     day, its length or note corrected), the newer copy's on a tie; sorted by day and start
 *     like every other writer. Its `media` list is the exception: the union by hash of both
 *     copies' lists (the kept version's in its order, then the other's extras), so a photo added
 *     on one device survives the other's edit of the same workout — or its own photo
 *     (mergeWorkoutMedia)
 *   - routines: union by id in the newer copy's order, a routine only the older copy has next to
 *     its neighbour there (unionByNeighbours); of an id that both have, the version
 *     edited last by its own `_ts` (stampRoutines), the newer copy's on a tie
 *   - bodyweight, measurements: union by day, the later-edited (`t`) entry of a day that both have
 *   - favEx: ordered set union, the newer copy first
 *   - exWeights: union by exercise, the better `w` for that exercise — larger for an ordinary
 *     lift, smaller on an assistance machine (a PR logged on the other device must not be
 *     forgotten, whichever way it runs). An exercise in a workout whose edited version was kept
 *     is the exception: the edit may have taken away the set the kept weight came from, so it
 *     is the best of the merged history and of the editing copy's own, and the other copy's
 *     can no longer bring a corrected typo back. exNotes, barWeights: key union
 *   - balanceOverrides, loadKind, plates, dbLoad, dumbbells, dayNotes: key union; of a key both
 *     have, the entry set last by its own `_ts`, a clear included (mergeStampedMap), the newer
 *     copy's on a tie. For plates and dumbbells the key is the unit, so the inventory of one unit
 *     is kept whole, as last edited; for dayNotes the key is the date, so each day's note is its own
 *   - `_ts`: the later of the two; `_rev` dropped (the server sets it); `active` left to the caller
 *
 * Two rules come before all of these:
 *
 *   - Units. Every weight in a copy is in its `unit`, so two copies in different units are never
 *     merged number by number: one is brought into the other's unit first (sameUnit). The unit
 *     that stays is the one chosen last — `unitSet.at`, stamped by a unit switch — or, with no
 *     stamp to tell, the newer copy's; with `prefer`, the preferred side's. A switch that only
 *     changed the label (`unitSet.convert === false`: the numbers were in the new unit all along)
 *     relabels the other copy instead of converting it. A copy converted to lb on one device used
 *     to meet the other device's kg copy and come back as kg with lb numbers under it.
 *   - Reset. "Reset everything" stamps the empty copy with `resetAt` and with `resetIds`: the keys
 *     of every entry it wiped — workouts, routines, custom exercises, weigh-ins (day and entry
 *     time), gym cards, equipment profiles, favourites, notes, bar weights and the stamped
 *     settings maps — of this device's copy and of the server's (resetIdsOf). A copy that has not
 *     seen that reset (an older or no `resetAt`) loses exactly those entries and keeps everything
 *     else, whatever its dates say: a CSV or Apple Health import of old sessions, a device whose
 *     clock runs behind, an entry with no date at all (sinceReset). Only a reset stamped before
 *     `resetIds` existed falls back to judging by time. The reset copy's settings and plan win
 *     whatever the `_ts`. `resetAt` only ever moves forward: the merge keeps the later one (with
 *     its ids; the union of both for the same reset; with `prefer`, the preferred side's), and so do a replace in
 *     the store and the server's PUT — a restored backup that carried no stamp would otherwise be
 *     taken for a copy older than the reset and wiped again. Before, a device with an unsent
 *     change got the 409, merged, and its union brought the whole wiped profile back. Not with
 *     `prefer`: a sign-in adds what a device logged signed out, which is not a copy of this
 *     account's history.
 *
 * After all of these, removals: an entry either copy records in `deleted` (stampDeletions) as
 * removed after it was last edited is left out, whatever the other copy still holds. With
 * `prefer` the reset stamp and the removals are the preferred side's only. Without it a
 * device that came back online after any time away brought back every workout, routine, custom
 * exercise, weigh-in or favourite the other device had removed meanwhile.
 *
 * Two families live beside this file and are re-exported from it, so every importer keeps reading
 * them here: ./sync-merge-fields.js holds the per-field stamping the rules above name, and
 * ./sync-merge-stamps.js writes the stamps this merge reads.
 */
import { beatsWeight } from '../../exercises/lib/exercises.js'
import { bestWeightForEntry } from '../../workout/lib/history/history.js'
import { convertStateUnit } from '../../workout/lib/progression/units.js'
import { sanitizeAccent } from '@app/lib/accent.js'
import { ENTRY_META, ORDER_KEY, STAMPED_MAPS, applyDeletions, applyEdits, byDayStart, clone, editedValue, fieldTime, isMap, list, mergeDeletions, mergeEdits, newerOf, stampDeletions, stampEdits, stampOf, undoOf, undoPick, unitOf, unitStamp, workoutKey, workoutTime } from './sync-merge-fields.js'

/**
 * Entries of `newer` in their order, then those of `older` whose key nothing in `newer` has.
 * Same key → `newer`'s entry. Duplicate keys within one list are dropped (first wins).
 */
export function unionById(newer = [], older = [], key = x => x?.id) {
  const seen = new Set()
  const out = []
  for (const x of [...list(newer), ...list(older)]) {
    const k = key(x)
    if (k == null) { out.push(x); continue }
    if (seen.has(k)) continue
    seen.add(k)
    out.push(x)
  }
  return out
}

/**
 * unionById for a list whose order the user set (routines): `newer`'s entries in their order, and
 * each entry only `older` has goes in right after its nearest earlier neighbour in `older` (at
 * the start when it has none there). Appending them sent a routine that one device put back
 * (Plan's Undo) to the end of the list whenever the other device's copy was the newer one.
 */
export function unionByNeighbours(newer = [], older = [], key = x => x?.id) {
  const out = unionById(newer, [], key)
  const at = new Set(out.map(key).filter(k => k != null))
  const keyless = []
  let prev = null
  for (const x of list(older)) {
    const k = key(x)
    if (k == null) { keyless.push(x); continue }
    if (!at.has(k)) {
      const i = prev == null ? -1 : out.findIndex(y => key(y) === prev)
      out.splice(i + 1, 0, x)
      at.add(k)
    }
    prev = k
  }
  return out.concat(keyless)
}

/**
 * The photos and videos of a workout both copies have: `kept`'s list as it stands (its order,
 * its refs), then every ref of `other`'s list whose hash `kept` lacks. Whole-record merging lost a
 * photo added on one device whenever the other edited that workout's note, date or length, or
 * added a photo of its own, later — the other copy's version was kept, and with it its list.
 *
 * The price is the file's known limit, one field in: with no record of what was removed, a photo
 * taken off on one device inside the conflict window comes back from the other copy that still
 * lists it — a resurrected photo is one tap to remove again, a lost one is gone. A removal the
 * other device has already pulled sticks, since neither copy lists it any more. Refs are carried
 * as they are; readers normalise and cap (workoutMediaOf). Mutates and returns `kept`.
 */
export function mergeWorkoutMedia(kept, other) {
  if (!kept || typeof kept !== 'object') return kept
  const mine = list(kept.media)
  const theirs = list(other?.media)
  if (!theirs.length) return kept
  const hashOf = m => (m && typeof m === 'object' && typeof m.hash === 'string' ? m.hash : null)
  const seen = new Set(mine.map(hashOf).filter(Boolean))
  const extra = []
  for (const m of theirs) {
    const h = hashOf(m)
    if (!h || seen.has(h)) continue
    seen.add(h)
    extra.push(clone(m))
  }
  if (extra.length) kept.media = [...(Array.isArray(kept.media) ? kept.media : []), ...extra]
  return kept
}
/** One entry per day; where both have a day, the one edited later (`t`); sorted by day. */
export function mergeBodyweight(a = [], b = []) {
  const byDay = new Map()
  for (const e of [...list(a), ...list(b)]) {
    if (!e || e.d == null) continue
    const cur = byDay.get(e.d)
    if (!cur || (e.t || 0) > (cur.t || 0)) byDay.set(e.d, e)
  }
  return [...byDay.values()].sort((x, y) => (x.d < y.d ? -1 : 1))
}

// The kept load per exercise. "The larger one wins" held while the app only ever raised it —
// but an assistance machine progresses downwards, so there the smaller number is the newer,
// harder setting and taking the larger would hand back the help the other device just dropped
// (issue #232). `beatsWeight` knows which way round each exercise runs; the date breaks a tie
// on an exercise where both sides moved in the same direction.
function mergeExWeights(n = {}, o = {}) {
  const out = { ...(o || {}), ...(n || {}) }
  for (const k of Object.keys(o || {})) {
    if (!(n && n[k] && o[k])) continue
    if (beatsWeight(k, o[k].w || 0, n[k].w || 0)) out[k] = o[k]
  }
  return out
}

// The kept load of an exercise that a kept workout edit touched (see mergeStates): the best set in
// the merged history, or the editing copy's own kept load when that is better still — the other
// copy's may be the very typo the edit corrected. `sources` are the exWeights of each copy whose
// edit was kept. Nothing left to read removes the key, as the edit itself did.
function correctedExWeight(id, workouts, sources) {
  let best = null
  const consider = c => { if (c && c.w > 0 && (!best || beatsWeight(id, c.w, best.w))) best = c }
  for (const w of workouts) {
    for (const e of list(w?.entries)) if (e?.id === id) consider({ w: bestWeightForEntry(e), d: w.d })
  }
  for (const src of sources) consider(src?.[id])
  return best
}

/**
 * Stamps `_ts` on a saved workout changed after it was logged — its sets edited, moved to another
 * day or time, its length or its note corrected — the edit time mergeStates needs to keep the
 * version edited last, the way stampRoutines does for a plan. Without it the copy that was newer
 * as a whole decided: a phone that logged a weigh-in after the desktop corrected a workout brought
 * the uncorrected one back on the next conflict. Mutates and returns `w`.
 */
export function stampWorkout(w, now = Date.now()) {
  if (w && typeof w === 'object') w._ts = now
  return w
}

// ---- Undo ---------------------------------------------------------------------------------------
//
// An Undo that puts a field back exactly as it was before one change (a swipe's removal) is itself
// a change, stamped after the removal so it beats it on every device that already took the
// removal. But it also beat a change another device made to the same field before the removal
// and never saw: a set count edited offline in the routine whose exercise was swiped away and put
// back, a loop reordered offline while one routine was taken out of it and put back. The Undo
// meant "as if nothing happened", and that edit was lost.
//
// So such an Undo marks the field with what it undid: `[base, del, at]`, the field's stamp before
// the removal, the removal's stamp and the Undo's own (in an entry's `_u`, per field; in the
// copy's `undone`, per setting or plan day, as `edited` is). A merge then lets the other side's
// value win when its stamp falls strictly between `base` and `del`: a change made after the value
// the Undo put back, and before the removal it took back, which this device never saw. The value
// that wins is stamped just after the Undo, so every copy settles on it. A removal or edit seen
// after the removal (a stamp from `del` on) still loses to the Undo, as before.

/**
 * What an Undo needs to mark what it put back (see above), taken right after the change it may
 * undo: for every stamped setting or plan day that change moved, its stamp before and after, and
 * its value before. `before` and `after` are the copies around the change.
 */
export function undoMarks(before, after) {
  const eb = isMap(before?.edited) ? before.edited : {}, ea = isMap(after?.edited) ? after.edited : {}
  const out = {}
  for (const [k, at] of Object.entries(ea)) {
    if (Number(at) === Number(eb[k] || 0)) continue
    out[k] = [Number(eb[k]) || 0, Number(at) || 0, JSON.stringify(editedValue(before, k) ?? null)]
  }
  return out
}
/**
 * In an Undo's draft `s`, after it put things back: marks every setting and plan day of `marks`
 * (undoMarks) that is now exactly what it was before the change, and that nothing changed since.
 */
export function markUndone(s, marks) {
  if (!s || !isMap(marks)) return s
  const ed = isMap(s.edited) ? s.edited : {}
  for (const [k, [base, del, was]] of Object.entries(marks)) {
    if ((Number(ed[k]) || 0) !== del || JSON.stringify(editedValue(s, k) ?? null) !== was) continue
    s.undone = { ...(isMap(s.undone) ? s.undone : {}), [k]: [base, del] }
  }
  return s
}
/**
 * The same for one field `k` of an entry `x` in an Undo's draft: `base` and `del` are the field's
 * stamps before and after the change it undid. Only when nothing changed the field since.
 */
export function markEntryUndone(x, k, base, del) {
  if (!x || typeof x !== 'object' || !(del > 0) || fieldTime(x, k) !== del) return x
  x._u = { ...(isMap(x._u) ? x._u : {}), [k]: [Number(base) || 0, del] }
  return x
}

/**
 * Two versions of one entry: the version edited last (`_ts`; `a` on a tie), with every field the
 * other side changed later (`_f`) taken from that side, removal included. Returns a new object.
 */
export function mergeEntry(a, b) {
  const [n, o] = (Number(b?._ts) || 0) > (Number(a?._ts) || 0) ? [b, a] : [a, b]
  const out = clone(n)
  // Keep independent challenge runs and combine days completed on separate devices.
  const challengeRuns = new Map()
  for (const run of [...(o.challengeRuns || []), ...(n.challengeRuns || [])]) {
    if (!run?.runId) continue
    const previous = challengeRuns.get(run.runId)
    const completedDays = [...new Set([...(previous?.completedDays || []), ...(run.completedDays || [])])].sort((a, b) => a - b)
    challengeRuns.set(run.runId, {
      ...previous, ...run, completedDays,
      completedAt: run.completedAt || previous?.completedAt || (completedDays.length >= run.durationDays ? Date.now() : undefined),
      lastCompletedDate: [previous?.lastCompletedDate, run.lastCompletedDate].filter(Boolean).sort().at(-1),
    })
  }
  if (challengeRuns.size) out.challengeRuns = [...challengeRuns.values()].sort((a, b) => a.startedAt - b.startedAt)
  if (n.guidedProgress || o.guidedProgress) {
    out.guidedProgress = { ...(o.guidedProgress || {}) }
    for (const [key, progress] of Object.entries(n.guidedProgress || {})) {
      if (!out.guidedProgress[key] || (progress.updatedAt || 0) >= (out.guidedProgress[key].updatedAt || 0)) out.guidedProgress[key] = progress
    }
  }
  const f = { ...(isMap(o._f) ? o._f : {}) }
  for (const [k, v] of Object.entries(isMap(n._f) ? n._f : {})) if (!((Number(f[k]) || 0) > (Number(v) || 0))) f[k] = v
  const u = {}
  let bumped = 0
  for (const k of new Set([...Object.keys(n), ...Object.keys(o), ...Object.keys(f)])) {
    if (ENTRY_META.has(k)) continue
    const tn = fieldTime(n, k), to = fieldTime(o, k)
    const [side, at] = undoPick(tn, undoOf(n._u, k, tn), to, undoOf(o._u, k, to))
    if (side === 'y') { if (k in o) out[k] = clone(o[k]); else delete out[k] }
    if (at > Math.max(tn, to)) { f[k] = at; bumped = Math.max(bumped, at) }
    const kept = side === 'y' ? undoOf(o._u, k, at) : side === 'x' ? undoOf(n._u, k, at) : undoOf(n._u, k, at) || undoOf(o._u, k, at)
    if (kept) u[k] = clone(kept)
  }
  if (Object.keys(f).length) out._f = f; else delete out._f
  if (Object.keys(u).length) out._u = u; else delete out._u
  const ts = Math.max(Number(a?._ts) || 0, Number(b?._ts) || 0, bumped)
  if (ts) out._ts = ts
  return out
}

/**
 * A settings map whose entries carry their own edit time (`{ …, _ts }`), such as the Structural
 * Balance overrides or the plate-loading choices: every key of either side, and of a key both have, the entry set last — the
 * same rule a routine follows. Taking the newer copy's entry lost a choice made on one device
 * whenever the other had since logged a set; a plain key union brought a cleared entry back
 * from the side that still had it. So a clear is written as a stamped entry, not a delete, and
 * wins like any other edit. On a tie, or with `prefer`, the newer (preferred) side's entry stays.
 */
export function mergeStampedMap(newer, older, prefer) {
  const n = isMap(newer) ? newer : {}
  const o = isMap(older) ? older : {}
  const out = { ...o, ...n }
  if (!prefer) for (const k of Object.keys(o)) if (k in n && stampOf(o[k]) > stampOf(n[k])) out[k] = o[k]
  return out
}

/**
 * `follow` in the unit of `lead`: converted, or only relabelled when `lead`'s last switch kept the
 * numbers (see the file's header). Returns `follow` itself when the units already agree.
 */
export function inUnitOf(follow, lead) {
  const to = unitOf(lead)
  if (!follow || unitOf(follow) === to) return follow
  if (lead?.unitSet?.convert === false) return { ...follow, unit: to }
  return convertStateUnit({ ...follow, unit: unitOf(follow) }, to)
}

// What a reset records of the entries it wiped (resetIds), by field: how an entry is named.
const bodyweightKey = e => `${e?.d}|${e?.t ?? ''}`
const RESET_LISTS = {
  workouts: workoutKey, routines: x => x?.id, customEx: x => x?.id, bodyweight: bodyweightKey,
  measurements: bodyweightKey, gymCards: x => x?.id, equipProfiles: x => x?.id, favEx: x => x,
}
const RESET_MAPS = ['exNotes', 'barWeights', ...STAMPED_MAPS]
/** An entry's name in resetIds: a workout's id (or day and start), a weigh-in's day and time, … */
export const entryKey = (field, x) => String(RESET_LISTS[field](x))
// Per field, the most names a reset keeps — far more workouts than anyone logs, and a bound on
// the document all the same. Past it the oldest names go first.
export const RESET_ID_MAX = 20000
const capIds = xs => (xs.length > RESET_ID_MAX ? xs.slice(xs.length - RESET_ID_MAX) : xs)

/** Every field's names from `a` then `b`, each once, capped (see RESET_ID_MAX). */
export function mergeResetIds(a, b) {
  const out = {}
  for (const f of [...Object.keys(RESET_LISTS), ...RESET_MAPS]) {
    const xs = [...new Set([...list(a?.[f]), ...list(b?.[f])].filter(k => k != null).map(String))]
    if (xs.length) out[f] = capIds(xs)
  }
  return out
}

/** The names of every entry the given copies hold — what a reset wipes (see the file's header). */
export function resetIdsOf(...copies) {
  let out = {}
  for (const S of copies) {
    if (!S || typeof S !== 'object') continue
    const one = {}
    for (const [f, key] of Object.entries(RESET_LISTS)) one[f] = list(S[f]).filter(x => x != null).map(key)
    for (const f of RESET_MAPS) one[f] = Object.keys(isMap(S[f]) ? S[f] : {})
    out = mergeResetIds(out, one)
  }
  return out
}

/**
 * What a copy that has not seen a reset still contributes after it (see the file's header): with
 * the reset's `ids`, everything but the entries it wiped; without (a reset from before ids were
 * kept), only the entries made after `at`. The kept loads are those of the workouts that remain.
 */
export function sinceReset(S, at, ids) {
  const out = clone(S)
  if (ids && typeof ids === 'object') {
    for (const [f, key] of Object.entries(RESET_LISTS)) {
      const gone = new Set(list(ids[f]).map(String))
      if (Array.isArray(S[f])) out[f] = clone(S[f].filter(x => x == null || !gone.has(String(key(x)))))
    }
    for (const f of RESET_MAPS) {
      const gone = new Set(list(ids[f]).map(String))
      if (isMap(S[f])) out[f] = clone(Object.fromEntries(Object.entries(S[f]).filter(([k]) => !gone.has(k))))
    }
  } else {
    const after = v => (Number(v) || 0) > at
    out.workouts = list(S.workouts).filter(w => w && after(workoutTime(w)))
    out.routines = list(S.routines).filter(r => r && after(r._ts))
    out.customEx = list(S.customEx).filter(c => c && after(c._ts))
    out.bodyweight = list(S.bodyweight).filter(e => e && after(e.t))
    out.measurements = list(S.measurements).filter(e => e && after(e.t))
    // No time of their own: taken for what they were before the reset, which cleared them.
    out.equipProfiles = []
    out.gymCards = []
    out.favEx = []
    out.exNotes = {}
    out.barWeights = {}
    for (const f of STAMPED_MAPS) {
      out[f] = Object.fromEntries(Object.entries(isMap(S[f]) ? S[f] : {}).filter(([, v]) => after(stampOf(v))))
    }
  }
  const ex = {}
  for (const w of out.workouts) {
    for (const e of list(w.entries)) {
      if (e?.id == null) continue
      const wt = bestWeightForEntry(e)
      if (wt > 0 && (!ex[e.id] || beatsWeight(e.id, wt, ex[e.id].w))) ex[e.id] = { w: wt, d: w.d }
    }
  }
  out.exWeights = ex
  // The reset copy's settings, plan and unit win whatever this copy's own stamps say (the file's
  // header): stamps from before the reset would otherwise outrank the fresh profile's defaults,
  // a unit switch made long ago would bring the old unit back over the reset's.
  delete out.edited
  delete out.undone
  delete out.unitSet
  return out
}

// `prefer` names the side whose settings, plan and per-exercise config win regardless of `_ts`:
// on sign-in the server's profile is the truth and the device only contributes the entries it
// logged while signed out. Without it the newer copy decides, as for a conflict between devices.
export function mergeStates(a0, b0, { prefer } = {}) {
  if (!a0) return b0 ? clone(b0) : b0
  if (!b0) return clone(a0)
  let a = a0, b = b0
  // A reset seen by one copy only: the other keeps what was made after it, and the reset copy
  // decides the rest (the file's header).
  let side = prefer === 'a' || prefer === 'b' ? prefer : newerOf(a, b) === a ? 'a' : 'b'
  const ra = Number(a.resetAt) || 0, rb = Number(b.resetAt) || 0
  if (!prefer) {
    if (ra > rb) { b = sinceReset(b, ra, a.resetIds); side = 'a' }
    else if (rb > ra) { a = sinceReset(a, rb, b.resetIds); side = 'b' }
  }
  // The reset stamp only moves forward, with the names it wiped. With `prefer` it is the
  // preferred side's: a reset made on a guest copy, or on a phone in local mode, wiped that copy,
  // not the account it signs in to — carried over, it made every other device of the account drop
  // its unsent settings and plan as if the account had been reset (a backup import keeps the
  // stamp of the copy it replaces on its own, keepReset).
  const resetAt = prefer ? (prefer === 'a' ? ra : rb) : Math.max(ra, rb)
  const resetIds = prefer ? (prefer === 'a' ? a0 : b0).resetIds || null
    : ra === rb ? (a0.resetIds || b0.resetIds ? mergeResetIds(a0.resetIds, b0.resetIds) : null)
    : (ra > rb ? a0 : b0).resetIds || null
  // One unit before anything is compared.
  let lead = null
  if (unitOf(a) !== unitOf(b)) {
    lead = prefer || unitStamp(a) === unitStamp(b) ? (side === 'a' ? a : b) : unitStamp(a) > unitStamp(b) ? a : b
    if (lead === a) b = inUnitOf(b, a); else a = inUnitOf(a, b)
  }
  const n = side === 'a' ? a : b
  const o = n === a ? b : a
  const out = clone(n)
  // The unit is the lead's by now; so is the record of choosing it.
  const unitBy = lead || (unitStamp(a) >= unitStamp(b) ? a : b)
  if (unitBy.unitSet) out.unitSet = clone(unitBy.unitSet)
  out.workouts = unionById(n.workouts, o.workouts, workoutKey).map(clone)
  // A workout edited after it was logged keeps the version edited last, whichever copy is newer
  // as a whole — the same rule as a routine's. `editedBy` notes, per exercise, the copies whose
  // edit of its sets was kept, for the kept loads below. `prefer` (sign-in) keeps the preferred
  // side's version as it is.
  const editedBy = new Map()
  if (!prefer) {
    const mine = new Set(list(n.workouts).map(workoutKey))
    const other = new Map(list(o.workouts).map(w => [workoutKey(w), w]))
    out.workouts = out.workouts.map(w => {
      const key = workoutKey(w)
      const alt = mine.has(key) ? other.get(key) : null
      if (!alt) return w
      // Field by field (mergeEntry): the sets from the side that edited them last, the note from
      // the side that edited it last.
      const kept = mergeEntry(w, alt)
      const [last, first, byLast, byFirst] = (alt._ts || 0) > (w._ts || 0) ? [alt, w, o, n] : [w, alt, n, o]
      if ((last._ts || 0) !== (first._ts || 0) && JSON.stringify(last.entries) !== JSON.stringify(first.entries)) {
        const by = JSON.stringify(kept.entries) === JSON.stringify(first.entries) ? byFirst : byLast
        for (const e of [...list(kept.entries), ...list(w.entries), ...list(alt.entries)]) {
          if (e?.id == null) continue
          if (!editedBy.has(e.id)) editedBy.set(e.id, new Set())
          editedBy.get(e.id).add(by.exWeights)
        }
      }
      return kept
    })
  }
  // Of a workout both copies have, the kept version's media list gains the other's extras — with
  // `prefer` too: signing in must not drop a photo added while signed out any more than a
  // conflict may.
  {
    const nBy = new Map(list(n.workouts).map(w => [workoutKey(w), w]))
    const oBy = new Map(list(o.workouts).map(w => [workoutKey(w), w]))
    for (const w of out.workouts) {
      const key = workoutKey(w)
      const x = nBy.get(key), y = oBy.get(key)
      if (x && y) { mergeWorkoutMedia(w, x); mergeWorkoutMedia(w, y) }
    }
  }
  out.workouts.sort(byDayStart)
  for (const f of ['routines', 'customEx', 'equipProfiles', 'gymCards']) {
    if (list(n[f]).length || list(o[f]).length) out[f] = (f === 'routines' ? unionByNeighbours : unionById)(n[f], o[f]).map(clone)
  }
  // The routines in the order chosen last (`edited.routineOrder`), the newer copy's without a
  // stamp to tell; one only the other copy has still goes next to its neighbour there. Each entry
  // is still the newer copy's version here, merged with the other's below.
  if (!prefer && out.routines && (Number(o.edited?.[ORDER_KEY]) || 0) > (Number(n.edited?.[ORDER_KEY]) || 0)) {
    const mine = new Map(list(n.routines).filter(r => r?.id != null).map(r => [r.id, r]))
    out.routines = unionByNeighbours(o.routines, n.routines).map(r => clone(r?.id != null && mine.has(r.id) ? mine.get(r.id) : r))
  }
  // A routine edited on both sides keeps the version edited last. Taking the newer copy's
  // version dropped a plan edit made on one device whenever the other had since logged a set or
  // flipped a setting — its whole copy was newer, its version of that routine was not. `prefer`
  // (sign-in) keeps the preferred side's plan as it is.
  // Field by field (mergeEntry): a routine's sets changed on one device and its name on the other
  // are both kept. The same for a custom exercise (a photo added on one device survives a rename
  // on the other), an equipment profile and a gym card.
  if (!prefer) {
    for (const f of ['routines', 'customEx', 'equipProfiles', 'gymCards']) {
      if (!out[f]) continue
      const other = new Map(list(o[f]).filter(x => x?.id != null).map(x => [x.id, x]))
      out[f] = out[f].map(x => {
        const alt = x?.id != null && other.get(x.id)
        return alt ? mergeEntry(x, alt) : x
      })
    }
  }
  out.bodyweight = mergeBodyweight(n.bodyweight, o.bodyweight).map(clone)
  // A day's body measurements are one check-in, kept and merged the way a weigh-in is.
  if (list(n.measurements).length || list(o.measurements).length) out.measurements = mergeBodyweight(n.measurements, o.measurements).map(clone)
  if (list(n.favEx).length || list(o.favEx).length) out.favEx = [...new Set([...list(n.favEx), ...list(o.favEx)])]
  // What either device removed stays removed (the `deleted` section above). A workout taken out
  // this way leaves its exercises' kept loads to be read again, as an edit of it would: from the
  // merged history and from the deleting copy's own, which already let go of what it held.
  // With `prefer` only the preferred side's removals count: a guest's are about the guest's own
  // entries, and keyed by day (weigh-ins) or exercise (favourites) they also named the account's
  // weigh-in of that day and its favourite, which the guest never had.
  const deleted = prefer ? mergeDeletions(prefer === 'a' ? a.deleted : b.deleted, null) : mergeDeletions(a.deleted, b.deleted)
  for (const w of applyDeletions(out, deleted)) {
    const k = String(workoutKey(w))
    const by = [n, o].filter(S => Number(S.deleted?.workouts?.[k]) > 0).map(S => S.exWeights)
    for (const e of list(w.entries)) {
      if (e?.id == null) continue
      if (!editedBy.has(e.id)) editedBy.set(e.id, new Set())
      for (const src of by) editedBy.get(e.id).add(src)
    }
  }
  out.exWeights = clone(mergeExWeights(n.exWeights, o.exWeights))
  for (const [id, sources] of editedBy) {
    const kept = correctedExWeight(id, out.workouts, sources)
    if (kept) out.exWeights[id] = clone(kept)
    else delete out.exWeights[id]
  }
  for (const f of ['exNotes', 'barWeights']) {
    if (n[f] || o[f]) out[f] = clone({ ...(o[f] || {}), ...(n[f] || {}) })
  }
  if (n.caffeine || o.caffeine) {
    const nc = n.caffeine || {}, oc = o.caffeine || {}
    const mergedLogs = { ...(oc.logs || {}), ...(nc.logs || {}) }
    if (oc.logs && nc.logs) {
      for (const day of Object.keys(nc.logs)) {
        if (oc.logs[day] && Array.isArray(nc.logs[day]) && Array.isArray(oc.logs[day])) {
          const nList = nc.logs[day]
          const oList = oc.logs[day]
          const nIds = new Set(nList.map(e => e.id))
          mergedLogs[day] = [...nList, ...oList.filter(e => e?.id && !nIds.has(e.id))]
        }
      }
    }
    out.caffeine = {
      settings: clone({ ...(oc.settings || {}), ...(nc.settings || {}) }),
      logs: clone(mergedLogs),
    }
  }
  if (n.subscription || o.subscription) {
    const ns = n.subscription || {}, os = o.subscription || {}
    const baseSub = side === 'a' ? n.subscription : o.subscription
    const leadSub = baseSub || ns || os
    const invs = unionById(ns.invoices || [], os.invoices || [])
    out.subscription = {
      ...clone(leadSub),
      invoices: invs.map(clone),
    }
  }
  if (n.profile || o.profile) {
    const np = n.profile || {}, op = o.profile || {}
    const pLead = (np._ts || 0) >= (op._ts || 0) ? np : op
    const pOther = pLead === np ? op : np
    out.profile = clone({ ...pOther, ...pLead })
  }
  // The plate-loading choices (lib/workout/plates.js) are stamped the same way: an exercise's loading and
  // a unit's plate inventory are each one choice, made on one device, that a later set logged on
  // the other must not undo.
  for (const f of STAMPED_MAPS) {
    if (n[f] || o[f]) out[f] = clone(mergeStampedMap(n[f], o[f], prefer))
  }
  // Each stamped setting and plan day from the copy that changed it last (the `edited` section
  // above). `prefer` (sign-in) keeps the preferred side's, stamps and all.
  if (!prefer) {
    const bumps = applyEdits(out, n, o)
    const edited = mergeEdits(n.edited, o.edited)
    if (edited) { Object.assign(edited, bumps); out.edited = edited } else delete out.edited
    // An Undo's markers that still describe the merged stamp of their setting.
    const undone = {}
    for (const k of new Set([...Object.keys(isMap(n.undone) ? n.undone : {}), ...Object.keys(isMap(o.undone) ? o.undone : {})])) {
      const at = Number(edited?.[k]) || 0
      const m = undoOf(n.undone, k, at) || undoOf(o.undone, k, at)
      if (m && !(k in bumps)) undone[k] = clone(m)
    }
    if (Object.keys(undone).length) out.undone = undone; else delete out.undone
  }
  if (deleted) out.deleted = deleted; else delete out.deleted
  out._ts = Math.max(a._ts || 0, b._ts || 0)
  if (resetAt) out.resetAt = resetAt
  if (resetIds) out.resetIds = resetIds
  else delete out.resetIds
  delete out._rev
  delete out._wid
  delete out._wids
  delete out._unstamped   // the server's own notes (api/sync-stamps.js), never a client's
  delete out._prior
  // The accent fields end up in CSS: whatever either copy brought, only a clean value goes on.
  sanitizeAccent(out)
  return out
}

/**
 * `next` replacing `cur` wholesale (a backup import, a reset) never takes the reset stamp back:
 * the later `resetAt` stays, with its names — a restored backup that carried none would otherwise
 * be taken, on every device that saw the reset, for a copy from before it and wiped again.
 * Mutates and returns `next`.
 */
export function keepReset(cur, next) {
  if (!next || typeof next !== 'object') return next
  const rc = Number(cur?.resetAt) || 0, rn = Number(next.resetAt) || 0
  if (rc > rn) {
    next.resetAt = cur.resetAt
    if (cur.resetIds) next.resetIds = clone(cur.resetIds); else delete next.resetIds
  } else if (rc && rc === rn && (cur.resetIds || next.resetIds)) {
    next.resetIds = mergeResetIds(cur.resetIds, next.resetIds)
  }
  return next
}

export { DELETED_MAX } from './sync-merge-fields.js'
export { ORDER_KEY } from './sync-merge-fields.js'
export { STAMPED_MAPS } from './sync-merge-fields.js'
export { mergeDeletions } from './sync-merge-fields.js'
export { mergeEdits } from './sync-merge-fields.js'
export { newerOf } from './sync-merge-fields.js'
export { orderMoved } from './sync-merge-fields.js'
export { stampDeletions } from './sync-merge-fields.js'
export { stampEdits } from './sync-merge-fields.js'

export { highestStamp } from './sync-merge-stamps.js'
export { localExtras } from './sync-merge-stamps.js'
export { stampChange } from './sync-merge-stamps.js'
export { stampCustomEx } from './sync-merge-stamps.js'
export { stampEntries } from './sync-merge-stamps.js'
export { stampEntry } from './sync-merge-stamps.js'
export { stampReplace } from './sync-merge-stamps.js'
export { stampRestore } from './sync-merge-stamps.js'
export { stampRoutines } from './sync-merge-stamps.js'
