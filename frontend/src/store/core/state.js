// The saved copy: its storage keys, their meanings, the defaults every copy starts from,
// and the builders that make one (fresh, restarted, loaded, restored over a server's).
// Module-level and import-safe — the store (useStore.js) owns the behaviour; this file owns
// the shape. Its only side effect is reading localStorage in loadState, when a copy is asked for.
import { RTL_LANGS } from '@shared/lib/i18n/i18n-core.js'
import { DEFAULT_ACCENT, sanitizeAccent } from '@app/lib/accent.js'
import { DEFAULT_THEME_PACK, DEFAULT_THEME_OPTIONS, sanitizeThemePack } from '@app/lib/theme-registry.js'
import { DEFAULT_FASTING_STATE, normalizeFasting } from '@domains/nutrition/lib/fasting/fasting.js'
import { createDefaultCalorieState, purgeDummyCalorieData } from '@shared/lib/nutrition/calorie-dataset.js'
import { DEF } from './default-state.js'
export { DEF } from './default-state.js'

export const KEY = 'gym_state_v1'
// Where the saved copy stands with the server: the revision it descends from, and its own `_ts`
// at that moment. `rev` goes back to the server as `baseRev` on every push, so a write over a
// document this device never saw is refused (409) instead of dropping another device's work;
// `ts` tells a pull whether anything changed here since. Each tab keeps its own in memory (`meta`
// in the store); this marker is written beside the saved copy for whichever tab loads it next.
// See pushState/pullState.
export const SYNC_KEY = 'gym_sync'
// Which write of the saved copy this is: a tab finds another tab's write by it (persist, joinSaved).
export const WID_KEY = 'gym_state_wid'
// Whose copy that write was: the owner (gym_owner) the writing tab held, '' for a guest's. A tab
// joins only a copy written under the owner it holds itself (joinSaved, syncFromSaved).
export const WID_OWNER_KEY = 'gym_state_owner'
export const DIRTY_KEY = 'gym_dirty'          // the saved copy owes the server a change
// An owed copy an older app (v1.3.9) left behind: its first sync stamps what it changed
// (lib/sync/sync-legacy.js), holding the fingerprint that app last agreed on with the server.
export const LEGACY_KEY = 'gym_legacy_owed'
export const SYNCED_AT_KEY = 'gym_synced_at'  // when this device and the server last held the same copy
export const SYNCED_FP_KEY = 'gym_synced_fp'  // a fingerprint of that copy (lib/sync/sync-changes.js)
// Changes a forced sign-out or disconnect kept on this device, by server and account, until it
// reaches that server as that account again. On a phone also a file beside the state mirror.
export const STASH_KEY = 'gym_stash'
export const STASH_FILE = 'opengym-stash.json'
// A browser sign-out whose request never reached the server. The session cookie is HttpOnly, so
// only the server's answer to /api/logout takes it out of the browser; until that answer comes,
// boot sends the logout again instead of asking /api/me, which would sign the browser straight
// back in with no passkey or password. Any sign-in replaces the cookie and clears the mark.
const LOGOUT_OWED_KEY = 'gym_logout_owed'
// A sign-in (or a phone's pairing) whose question about this device's own entries has not been
// answered yet (adoptProfile): { uid, rejoined, alwaysAsk }. Until it is, nothing syncs — the copy
// on this device may still be a guest's, and a pull or push in that window used to send it over the
// account's profile (QA, v1.3.9: a phone's one workout replaced the twelve on the server while the
// question was open). Kept in storage so an app killed with the question open asks it again on
// the next start instead of pushing the copy it still holds.
export const ADOPT_KEY = 'gym_adopt'
// Reads the mark with no argument, sets or clears it with one. Storage that cannot be read owes nothing.
export function logoutOwed(on) {
  try {
    if (on === undefined) return localStorage.getItem(LOGOUT_OWED_KEY) === '1'
    if (on) localStorage.setItem(LOGOUT_OWED_KEY, '1'); else localStorage.removeItem(LOGOUT_OWED_KEY)
  } catch { /* private mode with storage blocked */ }
  return false
}
// Mobile build: whose copy the file mirror (lib/app/mobile.js, opengym-state.json) holds, and which
// one — { owner, ts }, written after it (saveMirror). A device fact, so never inside S.
export const MIRROR_OWNER_FILE = 'opengym-state-owner.json'
export const CHECK_MIN_MS = 3000    // rev checks closer together than this are the same event (focus + visibility)
export const POLL_MS = 30000        // while the app is open and signed in, ask the server for its revision this often
export const POLL_RETRY_MS = 5000   // faster retry backoff when offline or changes are pending (Android WebView fallback)
export const AUTO_BACKUP_SOON_MS = 2000   // several photos picked at once make one backup
// Whether `next` has a workout photo or video that `prev` had on none of its workouts.
const workoutMediaHashes = S => (Array.isArray(S?.workouts) ? S.workouts : [])
  .flatMap(w => (Array.isArray(w?.media) ? w.media.map(m => m?.hash).filter(h => typeof h === 'string' && h) : []))
export const gainedWorkoutMedia = (prev, next) => {
  const had = new Set(workoutMediaHashes(prev))
  return workoutMediaHashes(next).some(h => !had.has(h))
}
export const clone = o => JSON.parse(JSON.stringify(o))

// First run on a device defaults to Persian ('fa');
// the boot script in index.html mirrors this check for the
// pre-paint direction. The choice is persisted like any other setting once the user
// picks a language.
const detectedLang = () => {
  try {
    const base = (navigator.language || '').toLowerCase().split('-')[0]
    if (RTL_LANGS.has(base)) return base
  } catch (e) { /* ignore */ }
  return 'fa'
}

// A copy started from nothing on this device. `langAuto` marks its language as one nobody has
// picked yet, so the instance's DEFAULT_LANG or the browser's language may set it
// (lib/i18n/default-lang.js, #303); picking one in Settings clears it. DEF does not carry the mark:
// merged under a saved copy it would claim that every existing profile never chose.
export function freshState() {
  const s = clone(DEF)
  s.lang = detectedLang()
  s.langAuto = true
  s.weighIn = false
  // Exercise animations: Small (v1.3.11), a thumbnail beside the exercise name that a tap opens,
  // so the first set is on screen without scrolling. DEF stays 'full' for a profile saved before.
  s.gifSize = 'mini'
  return s
}

// A copy that starts over on this device: Reset everything, or another account signing in here.
// It is a new profile like freshState's (weigh-in off, small animations), but in the language
// already on screen, and still marked as never picked when it never was.
export function restartedState(cur) {
  const s = freshState()
  if (cur?.lang) { s.lang = cur.lang; s.langAuto = cur.langAuto === true }
  return s
}

export function sanitizeWorkouts(workouts) {
  if (!Array.isArray(workouts)) return []
  for (const w of workouts) {
    if (w && typeof w === 'object') {
      if (!Array.isArray(w.entries)) w.entries = []
      if (!Array.isArray(w.media)) w.media = []
    }
  }
  return workouts
}

// The same routine can be planned on several days. Only duplicate slots
// within one day are redundant. Preserve scalar IDs from older sync clients.
function sanitizeWeeklyPlan(state) {
  const { week } = state
  if (!week || typeof week !== 'object') return
  state.week = Object.fromEntries(Object.entries(week).map(([day, ids]) =>
    [day, Array.isArray(ids) ? [...new Set(ids)] : ids]
  ))
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      const s = sanitizeThemePack(sanitizeAccent(Object.assign(clone(DEF), saved)))
      if (!saved.lang) s.lang = detectedLang()
      if (s.calories) s.calories = purgeDummyCalorieData(s.calories)
      sanitizeWorkouts(s.workouts)
      sanitizeWeeklyPlan(s)
      s.fasting = normalizeFasting(s.fasting)
      return s
    }
  } catch (e) { /* ignore */ }
  return freshState()
}

// Whether a copy holds anything of its own worth keeping over another: workouts, routines,
// weigh-ins and custom exercises. A custom exercise is all a new guest may have made — with its
// photo or video, which the server counts as unreferenced until the state that names it lands —
// so a profile created from such a copy takes it at once, like one holding a workout.
export const hasData = st => !!((st.workouts || []).length || (st.routines || []).length || (st.bodyweight || []).length || (st.customEx || []).length || (st.measurements || []).length)

// Decide whether a pulled account state may replace the local saved state. A local active workout
// is deliberately carried forward: the server stores completed/saved state, while the in-progress
// session belongs to the device that is currently running it.
export function restoredStateFor(local, remote, dirty = false) {
  if (!remote || (hasData(local) && (dirty || (remote._ts || 0) < (local._ts || 0)))) return null
  const next = sanitizeThemePack(sanitizeAccent(Object.assign(clone(DEF), remote)))
  if (local.active) next.active = local.active
  if (next.calories) next.calories = purgeDummyCalorieData(next.calories)
  sanitizeWeeklyPlan(next)
  return next
}

