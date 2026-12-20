// The saved copy: its storage keys, their meanings, the defaults every copy starts from,
// and the builders that make one (fresh, restarted, loaded, restored over a server's).
// Module-level and import-safe — the store (useStore.js) owns the behaviour; this file owns
// the shape. Its only side effect is reading localStorage in loadState, when a copy is asked for.
import { RTL_LANGS } from '@shared/lib/i18n/i18n-core.js'
import { WC_DEFAULT } from '@domains/workout/lib/workout-controls.js'
import { DEFAULT_TEMPLATE_ID } from '@domains/workout/lib/progression/structuralBalanceTemplates.js'
import { sanitizeAccent } from '@app/lib/accent.js'
import { DEFAULT_THEME_PACK, DEFAULT_THEME_OPTIONS, sanitizeThemePack } from '@app/lib/theme-registry.js'
import { DEFAULT_NUTRITION_TARGETS, DEFAULT_NUTRITION_PRESETS } from '@domains/nutrition/lib/nutrition/nutrition.js'
import { DEFAULT_CAFFEINE_SETTINGS } from '@domains/nutrition/lib/caffeine/caffeine.js'
import { DEFAULT_FASTING_STATE, normalizeFasting } from '@domains/nutrition/lib/fasting/fasting.js'
import { DEFAULT_SUBSCRIPTION } from '@domains/subscription/lib/subscription.js'
import { DEFAULT_PROFILE } from '@shared/lib/profile/profile-model.js'
import { DEFAULT_GOALS } from '@domains/goals/lib/goals-model.js'
import { createDefaultCalorieState, purgeDummyCalorieData } from '@shared/lib/nutrition/calorie-dataset.js'
import { DEFAULT_TRAINER_STATE } from '@data/coaching/trainer-defaults.js'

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
export const DEF = {
  unit: 'kg', restSec: 90, restPauseSec: 15, sound: true, soundOnSilent: false, vibrateOnSilent: false, timerFlash: false, timedSetOvertime: false, keepAwake: true, lang: 'fa',
  alarmStyle: 'loud', alarmSoundUri: null, alarmSoundName: null, notifSoundUri: null, notifSoundName: null, restGlow: true, toastSound: false,
  widgetStyle: 'classic', widgetGlass: true, widgetOpacity: 0.75,
  smartReminder: false, progressReminder: { on: false, days: 14, time: '09:00' },
  theme: 'light', themePack: DEFAULT_THEME_PACK, themeOptions: { ...DEFAULT_THEME_OPTIONS }, accent: 'sky', body: 'male', targetW: null,
  weightGoalMarginKg: 0,
  bodyweight: [], routines: [], week: {}, dayPlan: {},
  // A note per day off (#261): { [iso]: { tag, text, _ts } } (lib/workout/day-notes.js). A noted day is
  // excused from the missed-day nudge; each day merges on its own stamp (lib/sync/sync-merge.js).
  dayNotes: {},
  assistantWorkoutLimit: null,
  // Readiness & CNS biological recovery tracking: { [iso]: { stress, mood, energy, soreness, hrvRmssd, restingHeartRate, recorded, _ts } }
  readiness: {},
  // Sleep & Circadian recovery logs: { [iso]: { bedTime, wakeTime, mainMinutes, napMinutes, totalMinutes, quality, factors, notes, recorded, _ts } }
  sleep: {},
  // Body measurements (#82): one check-in per day, values in cm whatever the weight unit
  // (lib/history/measurements.js); merged across devices like weigh-ins (lib/sync/sync-merge.js).
  measurements: [], measurementEnabled: null, customMeasurements: [],
  // Daily sports nutrition & supplements (protein, creatine, essential vitamins)
  nutrition: {
    targets: { ...DEFAULT_NUTRITION_TARGETS },
    presets: [...DEFAULT_NUTRITION_PRESETS],
    logs: {},
  },
  // Calorie counter, Mifflin-St Jeor daily intake, Iranian meal logs & water tracking
  calories: createDefaultCalorieState(),
  // Daily caffeine intake, timing window, and sleep architecture clearance
  caffeine: {
    settings: { ...DEFAULT_CAFFEINE_SETTINGS },
    logs: {},
  },
  // Temptations resistance tracker (خوشمزه‌های وسوسه‌انگیز)
  temptations: {
    logs: [],
  },
  // Subscription tier, billing cycle, remaining days, and invoice history
  subscription: {
    ...DEFAULT_SUBSCRIPTION,
  },
  // Athlete biological profile, circadian schedule, goals & Delband questionnaire
  profile: {
    ...DEFAULT_PROFILE,
  },
  // Unified Goals & Milestone Architecture (North Star, Daily Process Habits, Roadmaps)
  goals: {
    ...DEFAULT_GOALS,
  },
  // Coach & Trainer Hub: Trainee roster, VIP private & semi-private classes, presets, attendance
  trainer: {
    ...DEFAULT_TRAINER_STATE,
  },
  // Connected Health Connect biometric telemetry & wearable integrations
  healthMetrics: {
    enabled: false,
    lastSyncAt: null,
    autoSync: true,
    providers: {
      healthConnect: { available: false, granted: false, lastSync: null },
    },
  },
  queue: null,   // a planner's floating week (lib/sync/queue.js) — via the API, or by this rotation feature (below)
  // The in-app rotation's reusable definition — { id, sequence, label } (lib/workout/rotation.js). Never
  // a live queue: it only ever feeds `queue`, and `queue.rotationId` says the pass is managed here.
  rotation: null,
  // null | 'week' | 'rotation' — which of the two scheduling screens Home/Plan show. A live
  // queue always wins regardless of this (scheduleModeOf, lib/workout/rotation.js): the flag exists only
  // to keep Rotation selected, and the weekday grid hidden, from the moment it's chosen in
  // Settings/Plan through to the first routine being added — there's no queue yet to derive it from.
  scheduleMode: null,
  exWeights: {}, workouts: [], active: null, customEx: [], gifSize: 'full',
  // Stats activity heatmap metric. Profiles without this key continue to open on time.
  heatmapMetric: 'time',
  // How the active workout is laid out — 'cards' (one exercise at a time with Prev/Next),
  // 'list' (every exercise stacked and scrollable) or 'compact' (that stack stripped to just
  // names and set rows — no media, tags, notes, last-time or progression line). Purely
  // presentational: profiles written before this setting existed overlay onto DEF and keep the
  // 'cards' behaviour. beginWorkout copies the value onto s.active, so the header ⋮ menu can
  // override it for the running session without touching this saved default.
  workoutView: 'cards',
  // List and Compact fold a finished exercise into one line (Settings → Workout; #241). The
  // workout's Layout menu can flip it for the running session (s.active.collapseCompleted).
  collapseCompleted: false,
  // How the Library, the exercise picker and the muscle explorer show exercises — 'list' (rows
  // with a small thumbnail) or 'cards' (a grid of pictures with the name underneath). Switched
  // by the button in those headers (ExerciseViewToggle); older profiles overlay onto the list.
  exerciseView: 'list',
  // Which controls the workout screen shows besides the sets themselves. The default is the
  // lean layout: one "more" button per exercise and a menu on each set number. Every switch
  // brings one of the old always-visible button groups back (Settings → During a workout).
  wc: { ...WC_DEFAULT },
  // One-time hints already shown to this profile, synced so each shows once per person rather
  // than once per device: { swipeSets: true } after the first swipe-on-sets nudge (Workout.jsx).
  hints: {},
  // effort: which per-set effort scale is logged — 'none' | 'rir' | 'rpe'. null, not 'none', so
  // that a profile which never chose (loaded state is overlaid on DEF, on every path: local,
  // server pull, backup import) still falls back to the `showRir` boolean this replaced and
  // keeps the column it had. See effortOf.
  // nudge/tone: the missed-workout nudge (lib/app/nudge.js), opt-in, rides on the reminder.
  reminder: { on: false, time: '08:00', tz: null, nudge: false, tone: 'friendly', morningCheckIn: true, morningTime: '07:30', waterReminder: false, waterIntervalHours: 2, waterStartTime: '08:00', waterEndTime: '22:00' }, effort: null, autoBackup: false,
  customReminders: [],
  // Equipment profiles (issue: filter Library/picker/routines by what you actually own —
  // e.g. "Home" vs "Gym" — building on the session-only equipment filter from issue #6).
  equipProfiles: [], activeEquipId: null, equipFilterOn: false,
  // Standing per-exercise notes, keyed by exercise id: the gym-specific facts that are true
  // every time you do the movement ("seat 4, pin 7"). Distinct from a routine's `note`, which
  // belongs to one exercise in one plan, and from a session note, which belongs to one day.
  exNotes: {},
  // Favourite exercise ids (issue #6) — sorted to the top of the picker/Library. Personal, so
  // it syncs with the profile but is never part of a shared plan bundle (lib/exercise/favourites.js).
  favEx: [],
  // First day of the week as a getDay() index — 1 Monday, 0 Sunday. Monday is the default so
  // every profile written before this setting existed keeps the week it has been looking at.
  // See lib/i18n/format.js: nothing reads this field directly, everything goes through the helpers.
  weekStart: 1,
  // Decimals on displayed weights: 1 by default, 2 for anyone loading quarter plates or
  // microplates (issue #139). Display only — nothing is stored or rounded differently.
  wdec: 1,
  // Cardio speed shown in 'kmh' or 'mph'. null follows the weight unit (lb reads mph). Display
  // only as well: every speed is stored in km/h (lib/progression/speed.js).
  speedUnit: null,
  // Per-exercise bar weight overrides, keyed by exercise id, in the profile unit (see
  // lib/workout/bar.js). Personal equipment, so it syncs with the account but never travels in a
  // shared plan. Logged weights stay the total — this only feeds the plate math.
  barWeights: {},
  // Per-exercise default settings (repsOnly, eachSide, restSec, weightStack, suggestQuick,
  // countBodyweight, bodyweightShare, assisted, prog, warmupSets), keyed by exercise id.
  exSettings: {},
  // Plate inventory, per unit: { lb: { 45: 1, 35: 1, …, _ts }, kg: { … } } — pairs of each size
  // you own (lib/workout/plates.js), stamped with when the list was last changed so a sync keeps the
  // later one (lib/sync/sync-merge.js). Kept per unit: a 45 lb plate is not a 20.4 kg one, so a unit
  // switch shows the other unit's inventory instead of converting this one. Absent for a unit,
  // or a list with no sizes = the standard set, plenty of each. Display only, like barWeights.
  plates: {},
  // How an exercise is plate-loaded when the equipment does not say, keyed by exercise id:
  // { kind: 'pairs' | 'single' | 'none' | null, _ts } (lib/workout/plates.js loadKindFor). A plate-loaded
  // leg press is 'single'; a barbell you never load plates on is 'none'. Absent or null = derived
  // from the equipment. Stamped like the plate list, for the same reason.
  loadKind: {},
  // What a dumbbell or kettlebell weight means, keyed by exercise id: { mode: 'each' | 'total' |
  // null, _ts } (lib/exercise/dumbbells.js). Absent or null = as entered, counted once, which is how every
  // set was read before the choice existed. A routine slot can say its own (cfg.dbLoad).
  dbLoad: {},
  // The dumbbells you own, per unit: { kg: { weights: [3, 6, 8, …], _ts }, lb: { … } }
  // (lib/exercise/dumbbells.js). Single bells, lightest first. Kept per unit and stamped like the plates;
  // absent or empty = no list, and dumbbell lifts step by their increment as before.
  dumbbells: {},
  // Gym check-in cards (see views/today/CheckIn.jsx). Each is a membership
  // code shown as a QR/barcode at the gym's turnstile — added by typing it, importing a photo
  // of the card, or scanning it. We only ever keep the code's VALUE, never a photo: the image
  // is regenerated from `value` every time it's shown (lib/app/qr.js). `fmt` is the barcode symbology
  // ('qrcode' | 'ean13' | 'code128' | … — lower-cased BarcodeFormat) so it renders as the same
  // kind of code the gym issued. Just data, so it syncs and backs up like everything else.
  //   [{ id, label, value, fmt }]
  gymCards: [],
  // Gym membership pass & club subscription (self-declared or coach-issued)
  gymMembership: null,
  // Weekly diet regimen & macro plan
  dietPlan: null,
  // Intermittent fasting session (lib/fasting/fasting.js). A saved copy replaces this object
  // wholesale, so readers always go through normalizeFasting — the first version of the card
  // wrote only the keys it happened to touch.
  fasting: { ...DEFAULT_FASTING_STATE },
  // The card the check-in screen last settled on, so it reopens where you left it (handy when
  // you have more than one gym). Holds a gymCards id, or null before any card exists / is chosen;
  // a stale id (card since removed) is simply ignored by the view.
  lastGymCardId: null,
  // Whether the check-in feature is on at all (Settings toggle). Off hides the Home
  // card and the /checkin route; the saved gymCards stay so turning it back on restores them.
  // Defaults on; an older profile without the key reads as on (`!== false`).
  checkIn: true,
  // Whether the body-weight summary card is shown on Home. Off only hides that card: existing
  // entries, Stats, imports and the separate pre-workout weigh-in flow keep working.
  // Defaults on; an older profile without the key reads as on (`!== false`).
  showWeightCard: true,
  // Whether Start opens the quick weigh-in first (sheets.jsx startFlow, issue #137). Off starts
  // the session straight away; weight can still be logged from Home/Stats. On here, so an
  // older profile without the key reads as on (`!== false`) and keeps the step it had; a profile
  // started from nothing begins with it off (freshState below, v1.3.11): most people weigh in at
  // home in the morning, not at the gym, and the step cost a tap every workout.
  weighIn: true,
  // The connection banner at the top (components/sync/SyncBanner.jsx, #369/#330). Off hides it; a
  // stuck sync then shows as a dot on Home instead. Defaults on; an older profile without the
  // key reads as on (`!== false`).
  connStatus: true,
  // Whether "Share as image" puts this session's muscle map on the card (sheets.jsx
  // ShareWorkoutImage, #453). On by default; absent reads as on (`!== false`).
  shareMap: true,
  // The quiet line a device with no server shows ("On this phone only…", "Guest mode…", #454).
  // That is a choice, not a fault, so its × hides it for good; a real problem still shows the bar.
  // Defaults on; an older profile without the key reads as on (`!== false`).
  connLocal: true,
  // Where a planned session's reps come from (Settings → During a workout, lib/workout/session-start.js):
  // 'plan' opens at the routine's own sets × reps and lets history and progression decide the
  // weight; 'last' carries the reps over from the last session, the way it always worked before.
  // Absent reads as 'plan' too, which is what the MCP bridge sees on a raw state file.
  startFrom: 'plan',
  // Per-language choice for translated exercise names: whether the original English name is
  // shown in parentheses next to the translation. Map { '<lang>': boolean }; a missing key
  // (any profile written before this setting existed) reads as shown.
  enParens: {},
  // Per-language choice for translated exercise names: whether the translation is replaced
  // entirely by the original English name. Independent of enParens and keyed by the same base
  // language, so e.g. Italian can keep its parens while German pins names to English. Map
  // { '<lang>': boolean }; a missing key reads as off (translation shown as usual).
  enOnly: {},
  // What the line under an exercise holds today's rows against (#173, views/workout/Workout.jsx): 'last'
  // is the last time in that routine, 'best' the best set of the exercise ever logged. Tapping
  // the line switches it. Absent reads as 'last', the line as it always was.
  logRef: 'last',
  // Structural Balance (views/progress/StructuralBalance.jsx): which built-in ratio template is active,
  // and per-role exercise overrides keyed by `${templateId}:${roleId}` — see
  // lib/progression/structuralBalance.js's overrideKey(). An override (`{ id, _ts }`, `id: null` once
  // cleared) replaces that role's curated exercise-id whitelist with a single user-chosen
  // exercise id; the stamp is what lets a sync keep the choice made last (lib/sync/sync-merge.js).
  balanceTemplate: DEFAULT_TEMPLATE_ID, balanceOverrides: {},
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

export function sanitizeWeeklyPlan(s) {
  if (!s || typeof s !== 'object') return s
  const week = s.week
  const dayPlan = s.dayPlan

  if (week && typeof week === 'object') {
    // If Thursday (4) has routines, ensure Wednesday (3) doesn't duplicate them
    const thuIds = [].concat(week[4] || [])
    if (thuIds.length && week[3]) {
      const remainingWed = [].concat(week[3] || []).filter(id => !thuIds.includes(id))
      if (remainingWed.length) week[3] = remainingWed
      else delete week[3]
    }

    // Keep routine assignments exclusive across weekdays in S.week
    // Order: Sat(6), Sun(0), Mon(1), Tue(2), Thu(4), Fri(5), Wed(3) (Thursday has priority over Wednesday)
    const seen = new Set()
    const checkOrder = [6, 0, 1, 2, 4, 5, 3]
    for (const d of checkOrder) {
      if (week[d]) {
        const ids = [].concat(week[d] || [])
        const clean = ids.filter(id => {
          if (seen.has(id)) return false
          seen.add(id)
          return true
        })
        if (clean.length) week[d] = clean
        else delete week[d]
      }
    }
  }

  // If dayPlan has duplicate routine assignments within 7 days, keep the latest date
  if (dayPlan && typeof dayPlan === 'object') {
    const entries = Object.entries(dayPlan).filter(([, val]) => val && val !== 'rest')
    const byRid = {}
    for (const [iso, rid] of entries) {
      if (!byRid[rid]) byRid[rid] = []
      byRid[rid].push(iso)
    }
    for (const [, isos] of Object.entries(byRid)) {
      if (isos.length > 1) {
        isos.sort()
        const latestIso = isos[isos.length - 1]
        for (let i = 0; i < isos.length - 1; i++) {
          const earlierIso = isos[i]
          const diff = (new Date(latestIso + 'T12:00:00').getTime() - new Date(earlierIso + 'T12:00:00').getTime()) / 86400000
          if (diff < 7) {
            delete dayPlan[earlierIso]
          }
        }
      }
    }
  }
  return s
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
