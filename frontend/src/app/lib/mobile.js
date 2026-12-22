// Mobile build (VITE_MOBILE=1) — the standalone app-store version (Capacitor native shell).
//
// The standalone app stores a durable local mirror because WebView localStorage can be evicted.
// A pinned BioPad build also syncs its account data to SERVER_URL; an unpinned development build
// can remain local. Workout reminders use native local notifications in either case.
//
// Like the demo build, MOBILE is replaced at build time, so all of this folds away in
// web bundles; the Capacitor plugins are only ever imported behind it.
import { Capacitor } from '@capacitor/core'
import { t, tn, getLang, baseLang } from '@shared/lib/i18n/i18n-core.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getGlp1ReminderSlots } from '@domains/nutrition/lib/glp1/glp1-schedule.js'
import { isoOf, todayISO } from '@shared/lib/i18n/format.js'
import { effectiveRoutineIds } from '@domains/workout/lib/history/history.js'
import { NUDGE_COPY, lineIndex, nudgeFor, nudgeMinute, toneOf } from './nudge.js'
import { excusedOn } from '@domains/workout/lib/day-notes.js'
import { fastingWindow, protocolById, normalizeFasting } from '@domains/nutrition/lib/fasting/fasting.js'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'
import { solarNextSession, solarReminderOf } from '@domains/solar/lib/solar-model.js'
import { localReminders } from '@domains/nutrition/lib/medication/local-routine.js'
import { reminderDays, reminderTimes } from '@domains/nutrition/lib/medication/schedule.js'

export const MOBILE = import.meta.env.VITE_MOBILE === '1'

// Native BioPad builds are pinned to one backend at build time. The URL is deliberately an
// origin (the web app's # route is client-side); account data and sync requests use its /api/*.
// Web builds keep their same-origin behavior and never use this setting.
const DEFAULT_SERVER_URL = 'https://bio.delbandcare.com:9443'
function serverOrigin(raw) {
  try {
    const url = new URL(String(raw || ''))
    if (url.protocol !== 'https:') return ''
    return url.origin
  } catch { return '' }
}
export const SERVER_URL = MOBILE
  ? (serverOrigin(import.meta.env.VITE_SERVER_URL) || (import.meta.env.PROD ? DEFAULT_SERVER_URL : ''))
  : ''

// Some features only make sense on Android. The in-app updater downloads an .apk and hands it
// to the system package installer — there is no equivalent on iOS (App Store only) or on the
// web build. On anything but a native Android shell this must stay off.
//
// @capacitor/core is imported dynamically (like every other Capacitor dependency here) so it
// never lands in the web bundle. Capacitor.getPlatform() returns 'android' | 'ios' | 'web'.
export async function isAndroid() {
  if (!MOBILE) return false
  try {
    const { Capacitor } = await import('@capacitor/core')
    return Capacitor.getPlatform() === 'android'
  } catch (e) {
    return false
  }
}

export async function isIOS() {
  if (!MOBILE) return false
  try {
    const { Capacitor } = await import('@capacitor/core')
    return Capacitor.getPlatform() === 'ios'
  } catch (e) {
    return false
  }
}

const FILE = 'opengym-state.json'

export async function nativeLoad() {
  try {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
    const r = await Filesystem.readFile({ path: FILE, directory: Directory.Data, encoding: Encoding.UTF8 })
    return JSON.parse(r.data)
  } catch (e) { return null }   // first launch, or unreadable — localStorage copy takes over
}

export async function nativeSave(state) {
  try {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
    await Filesystem.writeFile({ path: FILE, directory: Directory.Data, data: JSON.stringify(state), encoding: Encoding.UTF8 })
  } catch (e) { /* keep the localStorage copy */ }
}

// "Connect to my server" mode (lib/sync/remote.js): which of local-only / a paired remote account this
// device chose, kept in its own file — never inside opengym-state.json, since that file's content
// is exactly what pushState() PUTs to a server, and a device's own connection secret must never
// travel as if it were training data.
const REMOTE_FILE = 'opengym-remote.json'

// Small JSON files in the app's private data directory, for device facts that must not ride
// in S (which syncs and exports): the pairing, and how the Coach runs on this phone.
export async function readJsonFile(name) {
  try {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
    const r = await Filesystem.readFile({ path: name, directory: Directory.Data, encoding: Encoding.UTF8 })
    return JSON.parse(r.data)
  } catch (e) { return null }
}
export async function writeJsonFile(name, data) {
  try {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
    await Filesystem.writeFile({ path: name, directory: Directory.Data, data: JSON.stringify(data), encoding: Encoding.UTF8 })
  } catch (e) { /* not a Capacitor build, or the write failed — the caller's in-memory copy stands */ }
}

export async function loadRemoteFile() {
  try {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
    const r = await Filesystem.readFile({ path: REMOTE_FILE, directory: Directory.Data, encoding: Encoding.UTF8 })
    return JSON.parse(r.data)
  } catch (e) { return null }   // never decided yet
}

export async function saveRemoteFile(data) {
  try {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
    await Filesystem.writeFile({ path: REMOTE_FILE, directory: Directory.Data, data: JSON.stringify(data), encoding: Encoding.UTF8 })
  } catch (e) { /* worst case: onboarding asks again next launch */ }
}

// Keep enough dates queued to cover normal app use between foregrounds without creating an
// unbounded notification list. The next sync cancels and replaces this whole window.
export const REMINDER_WINDOW_DAYS = 60
const PROGRESS_PHOTO_ID = 7000

export function buildProgressPhotoNotifications(S, now = new Date()) {
  const pr = S?.progressReminder
  if (!pr?.on) return []
  const days = Math.max(3, Math.min(90, Number(pr.days) || 14))
  const [hour, minute] = String(pr.time || '09:00').split(':').map(Number)
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return []
  const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, hour, minute, 0, 0)
  if (at <= now) return []
  const fa = baseLang(getLang()) === 'fa'
  return [{
    id: PROGRESS_PHOTO_ID,
    title: t("BioPad Progress Photo"),
    body: fa
      ? `زمان ثبت عکس پیشرفت دوره‌ای (${toPersianDigits(String(days))} روزه) فرا رسیده است.`
      : `Time for your ${days}-day progress photo check-in.`,
    schedule: { at, allowWhileIdle: true },
    extra: { route: '/progress-photos' },
  }]
}
const WORKOUT_SNOOZE = 'biopad_workout_notification_snooze'
export function clearWorkoutSnooze() {
  try { localStorage.removeItem(WORKOUT_SNOOZE) } catch { /* local storage unavailable */ }
}

export function snoozeWorkoutReminder(S) {
  const now = new Date()
  const at = new Date(now.getTime() + 30 * 60000)
  if (isoOf(at) !== isoOf(now) || quietForSchedule(S?.androidPush, clockOf(at))) return false
  try {
    localStorage.setItem(WORKOUT_SNOOZE, String(at.getTime()))
    return true
  } catch { return false }
}

const REMINDER_ID_BASE = 1000
const LEGACY_REMINDER_IDS = Array.from({ length: 7 }, (_, d) => ({ id: 100 + d }))

// Pure date expansion for the native reminder. `now` is injectable so the calendar boundary,
// completed-day suppression, and today's past-time rule stay deterministic in tests.
export function buildReminderNotifications(S, now = new Date(), android = false) {
  const r = S?.reminder
  if (!r?.on) return []
  const routines = Array.isArray(S.routines) ? S.routines : []
  const completed = new Set((S.workouts || []).map(w => w?.d))
  const state = { ...S, routines, week: S.week || {}, dayPlan: S.dayPlan || {} }
  const [hour, minute] = (r.time || '08:00').split(':').map(Number)
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return []
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  const notifications = []
  for (let offset = 0; offset < REMINDER_WINDOW_DAYS; offset++) {
    const day = new Date(date)
    day.setDate(date.getDate() + offset)
    const iso = isoOf(day)
    // A day you noted as sick or away (lib/workout/day-notes.js) is off the hook, reminder included.
    if (completed.has(iso) || (offset === 0 && S.active && !S.active.editingWorkoutId) || excusedOn(S, iso)) continue
    // A weekday can hold several routines; name them all, or fall back to a count. Each day is
    // asked as if it were today: a coach week's next session is due every day until it is done,
    // so it is reminded every day (the app re-syncs these after every workout and on open).
    const dayRoutines = effectiveRoutineIds(state, iso, iso).map(id => routines.find(x => x.id === id)).filter(Boolean)
    if (!dayRoutines.length) continue
    const label = dayRoutines.length <= 2 ? dayRoutines.map(r => r.name).join(' + ') : tn('{0} routine', '{0} routines', dayRoutines.length)
    const at = new Date(day)
    at.setHours(hour, minute, 0, 0)
    let snoozed = false
    if (android && offset === 0) {
      try {
        const postponed = new Date(Number(localStorage.getItem(WORKOUT_SNOOZE)))
        if (isoOf(postponed) === iso) { at.setTime(postponed.getTime()); snoozed = true }
      } catch { /* no saved snooze */ }
    }
    if (android) {
      while (isoOf(at) === iso && quietForSchedule(S?.androidPush, clockOf(at))) at.setMinutes(at.getMinutes() + 1)
      if (isoOf(at) !== iso) continue
    }
    if (at <= now) continue
    notifications.push({
      ...(android ? { actionTypeId: snoozed ? 'biopad-workout-snoozed' : 'biopad-workout',
        extra: { route: '/home', workoutDate: iso } } : {}),
      id: REMINDER_ID_BASE + offset,
      title: t('Workout day'),
      body: t('{0} is on the plan today. Let’s go!', label),
      schedule: { at, allowWhileIdle: true },
    })
  }
  return notifications
}

// The missed-workout nudge (lib/app/nudge.js) as native notifications: one per future date that would
// be a missed day if nothing gets logged before its evening. nudgeFor() reads only workouts up to
// that date, so asking about tomorrow and the day after already applies the back-off of a break
// that goes on — at most 3 of these are ever queued past the last workout. Logging a workout
// resyncs (every persist does), which drops the day and resets the count.
export const NUDGE_WINDOW_DAYS = 7
const NUDGE_ID_BASE = 2000
export function buildNudgeNotifications(S, now = new Date()) {
  const r = S?.reminder
  if (!r?.on || !r.nudge) return []
  const at = nudgeMinute(r.time || '08:00')
  if (at == null) return []
  const routines = Array.isArray(S.routines) ? S.routines : []
  const copy = NUDGE_COPY[toneOf(r)]
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  const notifications = []
  for (let offset = 0; offset < NUDGE_WINDOW_DAYS; offset++) {
    const day = new Date(date)
    day.setDate(date.getDate() + offset)
    const iso = isoOf(day)
    // a session on screen right now is today's workout in the making, not a miss
    if (offset === 0 && S.active) continue
    const ids = nudgeFor(S, iso)
    if (!ids) continue
    const names = ids.map(id => routines.find(x => x.id === id)?.name).filter(Boolean)
    const label = names.length && names.length <= 2 ? names.join(' + ') : tn('{0} routine', '{0} routines', ids.length)
    const when = new Date(day)
    when.setHours(Math.floor(at / 60), at % 60, 0, 0)
    if (when <= now) continue
    notifications.push({
      id: NUDGE_ID_BASE + offset,
      title: t(copy.title),
      body: t(copy.lines[lineIndex(iso, copy.lines.length)], label),
      schedule: { at: when, allowWhileIdle: true },
    })
  }
  return notifications
}

// The morning recovery check-in reminder
export const CHECKIN_WINDOW_DAYS = 7
const CHECKIN_ID_BASE = 3000

export function buildMorningCheckInNotifications(S, now = new Date()) {
  const r = S?.reminder
  const enabled = r?.on && r?.morningCheckIn !== false
  if (!enabled) return []

  const timeStr = r?.morningTime || '07:30'
  const [hour, minute] = timeStr.split(':').map(Number)
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return []

  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  const notifications = []

  for (let offset = 0; offset < CHECKIN_WINDOW_DAYS; offset++) {
    const day = new Date(date)
    day.setDate(date.getDate() + offset)
    const iso = isoOf(day)

    // Today is offset 0: if already logged, suppress notification
    if (offset === 0) {
      const read = S?.readiness?.[iso]
      const slp = S?.sleep?.[iso]
      if (read?.recorded || slp?.recorded) continue
    }

    const when = new Date(day)
    when.setHours(hour, minute, 0, 0)
    if (when <= now) continue

    notifications.push({
      id: CHECKIN_ID_BASE + offset,
      title: t('Morning Recovery Check-In'),
      body: t('How did you sleep? Check your recovery battery before today’s training.'),
      schedule: { at: when, allowWhileIdle: true },
    })
  }
  return notifications
}

// One-off alerts for the current phase and its planned eating window. Rescheduling on
// state changes removes old alerts when a session is corrected or ended early.
const FASTING_ID = 4000
const FASTING_ALERT_COUNT = 4
export function buildFastingNotifications(S, now = new Date()) {
  const f = normalizeFasting(S?.fasting)
  if (!f.reminder || !f.startTime) return []
  const w = fastingWindow(f, now.getTime())
  if (w.isStale) return []
  const protocol = protocolById(f.protocol)
  const fa = baseLang(getLang()) === 'fa'
  const alerts = []
  const add = (id, at, title, body) => {
    if (at > now.getTime()) alerts.push({ id, title, body, schedule: { at: new Date(at), allowWhileIdle: true } })
  }
  const lead = 30 * 60 * 1000
  if (f.isFasting) {
    const hours = fa ? toPersianDigits(protocol.fastHours) : String(protocol.fastHours)
    add(FASTING_ID + 1, w.endMs - lead, t("Your fast is nearly over"), t("Your fast ends and your eating window starts in 30 minutes."))
    add(FASTING_ID, w.endMs, t('Fasting ends'), t('The {0}-hour fast is over; your eating window is open.', hours))
  }
  if (protocol.eatHours > 0) {
    add(FASTING_ID + 2, w.eatEndMs - lead, t("Eating window nearly over"), t("Your eating window ends in 30 minutes."))
    add(FASTING_ID + 3, w.eatEndMs, t("Eating window ended"), t("Your eating window has ended."))
  }
  return alerts
}

// Solar add-on session reminder. One native note per day of the coming week, but only on days
// the week's quota is still open and no session is logged: solarNextSession() reads each date as
// "today", so a logged day, a met quota, or a switched-off add-on simply drops out of the queue.
export const SOLAR_WINDOW_DAYS = 7
const SOLAR_ID_BASE = 5000
export function buildSolarNotifications(S, now = new Date()) {
  if (!isAddonActive(S, 'solar_lotion')) return []
  const r = solarReminderOf(S)
  if (!r.on) return []
  const [hour, minute] = (r.time || '18:00').split(':').map(Number)
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return []
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  const notifications = []
  for (let offset = 0; offset < SOLAR_WINDOW_DAYS; offset++) {
    const day = new Date(date)
    day.setDate(date.getDate() + offset)
    if (solarNextSession(S, isoOf(day)).status !== 'due') continue
    const at = new Date(day)
    at.setHours(hour, minute, 0, 0)
    if (at <= now) continue
    notifications.push({
      id: SOLAR_ID_BASE + offset,
      title: t('Solar session'),
      body: t('Log today’s solar session and your skin check-in.'),
      schedule: { at, allowWhileIdle: true },
    })
  }
  return notifications
}

const WEIGHT_ALARM_BASE = 6500
const CUSTOM_ALARM_BASE = 10000
const WATER_ALARM_BASE = 7000
const minutesOf = value => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value || '')
  ? Number(value.slice(0, 2)) * 60 + Number(value.slice(3)) : null
const clockOf = date => date.getHours() * 60 + date.getMinutes()

function quietForSchedule(prefs, minute) {
  if (prefs?.quiet === false) return false
  const from = minutesOf(prefs?.from) ?? 1320
  const to = minutesOf(prefs?.to) ?? 420
  if (from === to) return false
  return from < to ? minute >= from && minute < to : minute >= from || minute < to
}

export function buildPersonalNotifications(S, { weightOnly = false } = {}) {
  const fa = baseLang(getLang()) === 'fa'
  const native = []
  const prefs = S?.androidPush
  const quiet = minute => quietForSchedule(prefs, minute)
  const reminder = S?.reminder
  if (!weightOnly && reminder?.waterReminder) {
    const start = minutesOf(reminder.waterStartTime) ?? 480
    const end = minutesOf(reminder.waterEndTime) ?? 1320
    const step = Math.max(60, Math.min(180, Number(reminder.waterIntervalHours || 2) * 60))
    const span = (end - start + 1440) % 1440
    for (let offset = 0; offset < span; offset += step) {
      const minute = (start + offset) % 1440
      if (quiet(minute)) continue
      native.push({
        id: WATER_ALARM_BASE + minute,
        title: t("Water reminder"),
        body: t("Log your water in BioPad."),
        schedule: { on: { hour: Math.floor(minute / 60), minute: minute % 60, second: 0 } },
        extra: { route: '/home' },
      })
    }
  }
  for (const [index, item] of (S?.customReminders || []).entries()) {
    if (!item || item.on === false || !item.title || !Array.isArray(item.days)) continue
    const weight = item.id === 'weight-checkin'
    if (weightOnly && !weight) continue
    const minute = minutesOf(item.time)
    if (minute === null || quiet(minute)) continue
    for (const day of new Set(item.days)) {
      if (!Number.isInteger(day) || day < 0 || day > 6) continue
      native.push({
        id: weight ? WEIGHT_ALARM_BASE + day : CUSTOM_ALARM_BASE + index * 7 + day,
        title: String(item.title).slice(0, 120),
        body: String(item.note || (t("Your BioPad reminder"))).slice(0, 240),
        schedule: { on: { weekday: day + 1, hour: Math.floor(minute / 60), minute: minute % 60, second: 0 } },
        extra: { route: weight ? '/weight-trend' : '/notifications' },
      })
    }
  }
  return native
}

const MED_ALARM_BASE = 7000
const MED_ALARM_MAX = 200

export function buildMedicationNotifications(reminders = null) {
  const list = Array.isArray(reminders) ? reminders : localReminders()
  const today = todayISO()
  const fa = baseLang(getLang()) === 'fa'
  const out = []
  let seq = 0

  for (const row of list) {
    if (!row || row.active === false || !row.name) continue
    if (row.course?.endDate && row.course.endDate < today) continue
    const slots = reminderTimes(row)
    if (!slots.length) continue
    const days = reminderDays(row)
    for (const slotTime of slots) {
      const minute = minutesOf(slotTime)
      if (minute === null) continue
      for (const day of days) {
        if (seq >= MED_ALARM_MAX) return out
        out.push({
          id: MED_ALARM_BASE + seq++,
          title: fa ? 'یادآور مصرف دارو' : 'Medication reminder',
          body: fa ? `زمان مصرف «${row.name}» است.` : `Time to take ${row.name}.`,
          schedule: { on: { weekday: day + 1, hour: Math.floor(minute / 60), minute: minute % 60, second: 0 } },
          extra: { route: '/nutrition?section=medications' },
        })
      }
    }
  }
  return out
}

export async function syncMedicationLocalNotifications(reminders = null) {
  if (!MOBILE) return false
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications')
    const android = Capacitor.getPlatform() === 'android'
    await LocalNotifications.cancel({
      notifications: Array.from({ length: MED_ALARM_MAX }, (_, i) => ({ id: MED_ALARM_BASE + i })),
    }).catch(() => {})
    const medAlerts = buildMedicationNotifications(reminders)
    if (!medAlerts.length) return true
    const perm = await LocalNotifications.checkPermissions()
    if (perm.display !== 'granted') return false
    if (android) {
      const channelId = 'biopad_local_reminders'
      await LocalNotifications.createChannel({ id: channelId, name: t("BioPad reminders"), importance: 3 })
      await LocalNotifications.schedule({
        notifications: medAlerts.map(item => ({
          ...item,
          channelId,
          smallIcon: 'ic_stat_dumbbell',
          iconColor: '#6366f1',
        })),
      })
    } else {
      await LocalNotifications.schedule({ notifications: medAlerts })
    }
    return true
  } catch {
    return false
  }
}

let scheduling = Promise.resolve()
export function syncReminder(S, interactive = false) {
  const run = () => scheduleReminders(S, interactive)
  scheduling = scheduling.then(run, run)
  return scheduling
}

// (Re)schedule the workout-day reminder: one one-off notification per future calendar date in
// the bounded window. Cheap enough to run after any state change — the plan or the reminder time
// may just have been edited. `interactive` gates the OS permission prompt to the Settings toggle;
// a background resync never pops a dialog.
async function scheduleReminders(S, interactive) {
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications')
    const android = Capacitor.getPlatform() === 'android'
    const pending = android && LocalNotifications.getPending ? await LocalNotifications.getPending().catch(() => null) : null
    const personal = pending?.notifications.filter(({ id }) =>
      (id >= WATER_ALARM_BASE && id < WATER_ALARM_BASE + 1440) || id >= CUSTOM_ALARM_BASE
    ) || []
    await LocalNotifications.cancel({ notifications: [
      ...personal,
      ...LEGACY_REMINDER_IDS,
      ...Array.from({ length: 7 }, (_, day) => ({ id: WEIGHT_ALARM_BASE + day })),
      ...Array.from({ length: REMINDER_WINDOW_DAYS }, (_, d) => ({ id: REMINDER_ID_BASE + d })),
      ...Array.from({ length: NUDGE_WINDOW_DAYS }, (_, d) => ({ id: NUDGE_ID_BASE + d })),
      ...Array.from({ length: CHECKIN_WINDOW_DAYS }, (_, d) => ({ id: CHECKIN_ID_BASE + d })),
      ...Array.from({ length: SOLAR_WINDOW_DAYS }, (_, d) => ({ id: SOLAR_ID_BASE + d })),
      ...Array.from({ length: FASTING_ALERT_COUNT }, (_, i) => ({ id: FASTING_ID + i })),
      { id: PROGRESS_PHOTO_ID },
      ...Array.from({ length: 16 }, (_, index) => ({ id: 6000 + index })),
      ...Array.from({ length: MED_ALARM_MAX }, (_, index) => ({ id: MED_ALARM_BASE + index })),
    ] }).catch(() => {})
    // Each builder gates itself on its own switch: the fasting end-of-fast note belongs to the
    // fast, not to the workout-day reminder, which may be off.
    const notifications = [
      ...buildReminderNotifications(S, new Date(), android),
      ...buildNudgeNotifications(S),
      ...buildMorningCheckInNotifications(S),
      ...buildSolarNotifications(S),
      ...buildFastingNotifications(S),
      ...buildProgressPhotoNotifications(S),
      ...(S?.glp1?.protocol?.reminderEnabled ? getGlp1ReminderSlots(S.glp1, new Date()).map((slot, index) => ({
        id: 6000 + index,
        title: 'یادآور بیوپاد',
        body: 'زمان یکی از نوبت‌های ثبت‌شده در برنامه شماست.',
        schedule: { at: slot.date, allowWhileIdle: true },
      })) : []),
    ]
    const medNotifications = buildMedicationNotifications()
    const onDevice = android
      ? [...notifications.filter(item => !quietForSchedule(S?.androidPush, clockOf(item.schedule.at))), ...buildPersonalNotifications(S), ...medNotifications]
      : [...notifications, ...buildPersonalNotifications(S, { weightOnly: true }), ...medNotifications]
    if (!onDevice.length && !interactive) return true
    let perm = await LocalNotifications.checkPermissions()
    if (perm.display !== 'granted' && interactive) perm = await LocalNotifications.requestPermissions()
    if (perm.display !== 'granted') return false
    if (!onDevice.length) return true
    if (android) {
      const fa = baseLang(getLang()) === 'fa'
      const start = { id: 'workout-open', title: t("Start workout"), foreground: true }
      await LocalNotifications.registerActionTypes?.({ types: [
        { id: 'biopad-workout', actions: [start, { id: 'workout-snooze', title: t("In 30 minutes"), foreground: true }] },
        { id: 'biopad-workout-snoozed', actions: [start] },
      ] })
      const channelId = 'biopad_local_reminders'
      await LocalNotifications.createChannel({ id: channelId, name: t("BioPad reminders"), importance: 3 })
      await LocalNotifications.schedule({ notifications: onDevice.map(item => ({
        ...item,
        channelId,
        smallIcon: 'ic_stat_dumbbell',
        iconColor: '#2563eb',
        extra: item.extra || { route: item.id >= FASTING_ID && item.id < FASTING_ID + FASTING_ALERT_COUNT ? '/fasting' : item.id === PROGRESS_PHOTO_ID ? '/progress-photos' : item.id >= 6000 ? '/glp1' :
          item.id >= SOLAR_ID_BASE ? '/solar' : '/home' },
      })) })
    } else await LocalNotifications.schedule({ notifications: onDevice })
    return true
  } catch (e) { return false }
}

// The OS prompt behind a reminder switch. Only ever called from a tap, so `interactive` defaults
// to on; returns whether notifications will actually be delivered.
export async function ensureNotifyPermission(interactive = true) {
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications')
    let perm = await LocalNotifications.checkPermissions()
    if (perm.display !== 'granted' && interactive) perm = await LocalNotifications.requestPermissions()
    return perm.display === 'granted'
  } catch (e) { return false }
}

// Capacitor emits appStateChange when the native shell returns to the foreground. The visibility
// listener also covers WebView/browser transitions, and both are harmless on a non-mobile build.
let reminderSyncStarted = false
export function initReminderSync(getState) {
  if (!MOBILE || reminderSyncStarted) return
  reminderSyncStarted = true
  const resync = () => {
    if (document.visibilityState === 'hidden') return
    syncReminder(getState()).catch(() => {})
  }
  document.addEventListener('visibilitychange', resync)
  // addListener is a promise of its own — it rejects when the App plugin is not behind the bridge
  // (a native project cap sync never updated, a custom platform) — so it is returned into the
  // catch below. Dropped inside a block, as it was before, that rejection went unhandled.
  import('@capacitor/app').then(({ App }) =>
    App.addListener('appStateChange', ({ isActive }) => { if (isActive) resync() })
  ).catch(() => {})
}

// Runs cb whenever the native shell returns to the foreground — the store pulls the account's
// state then, so a phone that sat in a pocket all afternoon shows what the desktop did. No-op
// off mobile; the store's own visibility/focus listeners cover the browser.
export function onAppActive(cb) {
  if (!MOBILE) return
  // Returned, not dropped, for the same reason as in initReminderSync.
  import('@capacitor/app').then(({ App }) =>
    App.addListener('appStateChange', ({ isActive }) => { if (isActive) cb() })
  ).catch(() => {})
}

// Runs cb whenever the native shell moves to the background — the store flushes any pending
// save/push before Android suspends or kills the WebView. No-op off mobile.
export function onAppBackground(cb) {
  if (!MOBILE) return
  import('@capacitor/app').then(({ App }) =>
    App.addListener('appStateChange', ({ isActive }) => { if (!isActive) cb() })
  ).catch(() => {})
}

// WKWebView can't do blob-URL downloads, so the backup goes out through the OS share sheet
// (Files, AirDrop, mail, …) from a temp file instead.
export async function shareExport(json, filename) {
  const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
  const { Share } = await import('@capacitor/share')
  const w = await Filesystem.writeFile({ path: filename, directory: Directory.Cache, data: json, encoding: Encoding.UTF8 })
  await Share.share({ title: filename, url: w.uri })
}

// The same for a binary export — the backup with photos and videos (lib/sync/backup-media.js). The
// file crosses the native bridge as base64 in 3 MB pieces, never as one string the size of the
// whole zip, which could be a few hundred MB.
export async function shareExportBlob(blob, filename) {
  const { Filesystem, Directory } = await import('@capacitor/filesystem')
  const { Share } = await import('@capacitor/share')
  const { toBase64 } = await import('@domains/media/lib/media-store-fs.js')
  const CHUNK = 3 * 1024 * 1024
  for (let o = 0; o < blob.size || o === 0; o += CHUNK) {
    const data = toBase64(new Uint8Array(await blob.slice(o, o + CHUNK).arrayBuffer()))
    if (o === 0) await Filesystem.writeFile({ path: filename, directory: Directory.Cache, data })
    else await Filesystem.appendFile({ path: filename, directory: Directory.Cache, data })
    if (!blob.size) break
  }
  const { uri } = await Filesystem.getUri({ path: filename, directory: Directory.Cache })
  await Share.share({ title: filename, url: uri })
}

// Hand a self-contained HTML document (lib/workout/plan-share.js planPrintHTML) to the OS print flow.
// Android routes it through the system PrintManager — "Save as PDF", "Save to Drive", a real
// printer; iOS through the print sheet — "Save to Files" (as PDF), share, print. Either way the
// platform renders the PDF, so no PDF library rides in the bundle. The local `Print` plugin is
// registered natively (android MainActivity, ios PrintPlugin.m); on the web build this file's
// callers gate on MOBILE and never reach here.
export async function printHtml(html, name) {
  const { registerPlugin } = await import('@capacitor/core')
  const Print = registerPlugin('Print')
  await Print.printHtml({ html, name })
}

export {
  AUTO_BACKUP_DIR,
  AUTO_BACKUP_KEEP,
  BACKUP_FOLDER_FILE,
  writeAutoBackup,
  backupFolder,
  onBackupFolderChange,
  chooseBackupFolder,
  resetBackupFolder,
  _resetBackupFolder,
} from './mobile-backup.js'
