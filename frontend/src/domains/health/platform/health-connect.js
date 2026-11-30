// What the Android app writes to Health Connect (#200), worked out from the state alone. Health
// Connect is the phone's own store for health data: other apps read the workouts and weigh-ins from
// there. Nothing here talks to it — lib/app/health-sync.js hands these records to the native plugin.
//
// Write-only, and only on request: the user turns it on in Settings, on each phone. Every record
// carries a client id of its own (a workout's id, a weigh-in's day), so writing it again replaces
// it instead of adding a second one, and anything openGym wrote can be found and removed again.
import { workoutText } from '../../workout/lib/workout-text.js'
import { modeForEntry, hasCompletedWork } from '../../workout/lib/workout-model.js'
import { isoOf } from '@shared/lib/i18n/format.js'

const LB_PER_KG = 2.2046226218
// Health Connect refuses a title or notes over 1000 characters (ExerciseSessionRecord).
export const TEXT_MAX = 1000

// The session type Health Connect files a workout under. A workout with any strength work in it is
// strength training: ten minutes on the treadmill before the squats do not make it a walk. One that
// is all cardio takes the machine's type when the catalogue says which machine it is, and "other"
// when it does not (a custom exercise, burpees, cardio on two different machines).
// The native side maps each name to its ExerciseSessionRecord.EXERCISE_TYPE_* constant.
const CARDIO_TYPES = {
  '3666': 'walking',                // walking on incline treadmill
  '0685': 'running', '0684': 'running', '3656': 'running',
  '2138': 'biking_stationary', '0798': 'biking_stationary',
  '2141': 'elliptical', '2331': 'elliptical',
  '2311': 'stair_climbing_machine',
}
export const SESSION_TYPES = ['strength_training', 'walking', 'running', 'biking_stationary', 'elliptical', 'stair_climbing_machine', 'other_workout']

export function sessionType(w) {
  const done = (w?.entries || []).filter(e => (e.sets || []).some(hasCompletedWork))
  if (!done.length) return 'other_workout'
  if (done.some(e => modeForEntry(e) !== 'cardio')) return 'strength_training'
  const types = new Set(done.map(e => CARDIO_TYPES[e.id] || 'other_workout'))
  return types.size === 1 ? [...types][0] : 'other_workout'
}

const clip = s => (s.length > TEXT_MAX ? s.slice(0, TEXT_MAX - 1) + '…' : s)

// The exercises and sets as "Copy as text" writes them, without its heading: the title already
// carries the name, and Health Connect shows the date and the duration itself.
function sessionNotes(w, opts) {
  const blocks = workoutText(w, opts).split('\n\n').slice(1)
  return clip(blocks.join('\n\n'))
}

/**
 * One exercise session per finished workout. A workout with no start or end (or an end not after
 * its start) is left out rather than given made-up times: Health Connect needs both.
 */
export function sessionRecord(w, { unit, nameOf, speedUnit }) {
  const start = Number(w?.start), end = Number(w?.end)
  if (!w?.id || !(start > 0) || !(end > start)) return null
  return {
    id: 'opengym-w-' + w.id,
    start, end,
    type: sessionType(w),
    title: clip(String(w.name || '').trim()),
    notes: sessionNotes(w, { unit, nameOf, speedUnit }),
  }
}

/**
 * One weight record per weigh-in day. `t` is when it was typed, which for a weigh-in added to an
 * earlier day is not on that day; then it is put at 08:00 local time on the day it belongs to.
 */
export function weightRecord(b, unit) {
  const w = Number(b?.w)
  if (!b?.d || !(w > 0)) return null
  const typed = Number(b.t)
  const time = typed > 0 && isoOf(new Date(typed)) === b.d ? typed : localMorning(b.d)
  if (!(time > 0)) return null
  const kg = unit === 'lb' ? w / LB_PER_KG : w
  return { id: 'opengym-bw-' + b.d, time, kg: Math.round(kg * 1000) / 1000 }
}

function localMorning(iso) {
  const [y, m, d] = String(iso).split('-').map(Number)
  if (!y || !m || !d) return NaN
  return new Date(y, m - 1, d, 8, 0, 0, 0).getTime()
}

/** Everything the state has to give Health Connect: { sessions, weights, nutritions, hydrations }. */
export function healthRecords(S, { nameOf, speedUnit } = {}) {
  const unit = S?.unit === 'lb' ? 'lb' : 'kg'
  const out = {
    sessions: (S?.workouts || []).map(w => sessionRecord(w, { unit, nameOf, speedUnit })).filter(Boolean),
    weights: (S?.bodyweight || []).map(b => weightRecord(b, unit)).filter(Boolean),
  }
  const nuts = nutritionRecords(S)
  const hyds = hydrationRecords(S)
  if (nuts.length > 0) out.nutritions = nuts
  if (hyds.length > 0) out.hydrations = hyds
  return out
}

/** Nutrition records from daily calorie and macro logs */
export function nutritionRecords(S) {
  const days = S?.calories?.days || {}
  const out = []
  const slotTimes = { breakfast: 8, lunch: 13, dinner: 20, snack: 16 }
  for (const [iso, day] of Object.entries(days)) {
    if (!day) continue
    for (const slot of ['breakfast', 'lunch', 'dinner', 'snack']) {
      const items = Array.isArray(day[slot]) ? day[slot] : []
      if (items.length === 0) continue
      let kcal = 0, protein = 0, carbs = 0, fat = 0
      for (const it of items) {
        if (it.consumed === false) continue
        kcal += it.kcal || 0
        protein += it.protein || 0
        carbs += it.carbs || 0
        fat += it.fat || 0
      }
      if (kcal > 0 || protein > 0 || carbs > 0 || fat > 0) {
        const [y, m, d] = iso.split('-').map(Number)
        if (!y || !m || !d) continue
        const hour = slotTimes[slot] || 12
        const start = new Date(y, m - 1, d, hour, 0, 0, 0).getTime()
        out.push({
          id: `opengym-nut-${iso}-${slot}`,
          start,
          end: start + 30 * 60000,
          calories: Math.round(kcal),
          protein: Math.round(protein),
          carbs: Math.round(carbs),
          fat: Math.round(fat),
          name: slot.charAt(0).toUpperCase() + slot.slice(1),
        })
      }
    }
  }
  return out
}

/** Hydration records from daily water tracker */
export function hydrationRecords(S) {
  const days = S?.calories?.days || {}
  const out = []
  for (const [iso, day] of Object.entries(days)) {
    const ml = day?.waterMl || (day?.water != null ? day.water * 250 : 0)
    if (ml > 0) {
      const [y, m, d] = iso.split('-').map(Number)
      if (!y || !m || !d) continue
      const start = new Date(y, m - 1, d, 12, 0, 0, 0).getTime()
      out.push({
        id: `opengym-hyd-${iso}`,
        start,
        end: start + 10 * 60000,
        liters: Math.round((ml / 1000) * 100) / 100,
      })
    }
  }
  return out
}

// A record's content as a short fingerprint, to tell a changed record from one already written as
// it is. Key order is fixed by the builders above, so the same record always gives the same one.
// cyrb53: 53 bits are plenty to tell two versions of one record apart, and the file that keeps a
// fingerprint per record stays small next to a history of hundreds of workouts with their notes.
export function recordKey(rec) {
  const str = JSON.stringify(rec)
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

/**
 * What a sync has to do, given the records now and `written`, what this phone wrote before
 * ({ [id]: { k: 'session' | 'weight', h: recordKey } }). New and changed records are written,
 * records that are gone from openGym (a deleted workout, a removed weigh-in) are removed.
 * Returns { sessions, weights, remove: { sessions: [id], weights: [id] }, written } — `written`
 * being what the phone has written once the sync went through.
 */
export function planSync({ sessions = [], weights = [], nutritions = [], hydrations = [] } = {}, written = {}) {
  const next = {}
  const out = {
    sessions: [],
    weights: [],
    remove: { sessions: [], weights: [] }
  }
  if (nutritions.length > 0 || Object.values(written).some(w => w?.k === 'nutrition')) {
    out.nutritions = []
    out.remove.nutritions = []
  }
  if (hydrations.length > 0 || Object.values(written).some(w => w?.k === 'hydration')) {
    out.hydrations = []
    out.remove.hydrations = []
  }
  const take = (list, k, into) => {
    for (const rec of list) {
      if (next[rec.id]) continue   // two workouts with one id: the first is the one written
      const h = recordKey(rec)
      next[rec.id] = { k, h }
      if (written[rec.id]?.h !== h && into) into.push(rec)
    }
  }
  take(sessions, 'session', out.sessions)
  take(weights, 'weight', out.weights)
  if (out.nutritions) take(nutritions, 'nutrition', out.nutritions)
  if (out.hydrations) take(hydrations, 'hydration', out.hydrations)
  for (const [id, was] of Object.entries(written || {})) {
    if (next[id]) continue
    if (was?.k === 'session') out.remove.sessions.push(id)
    else if (was?.k === 'weight') out.remove.weights.push(id)
    else if (was?.k === 'nutrition' && out.remove.nutritions) out.remove.nutritions.push(id)
    else if (was?.k === 'hydration' && out.remove.hydrations) out.remove.hydrations.push(id)
  }
  out.written = next
  return out
}

/** Every record this phone wrote, by type — what "remove what openGym wrote" takes away. */
export function writtenIds(written = {}) {
  const out = { sessions: [], weights: [] }
  if (Object.values(written).some(w => w?.k === 'nutrition')) out.nutritions = []
  if (Object.values(written).some(w => w?.k === 'hydration')) out.hydrations = []
  for (const [id, was] of Object.entries(written || {})) {
    if (was?.k === 'session') out.sessions.push(id)
    else if (was?.k === 'weight') out.weights.push(id)
    else if (was?.k === 'nutrition' && out.nutritions) out.nutritions.push(id)
    else if (was?.k === 'hydration' && out.hydrations) out.hydrations.push(id)
  }
  return out
}

/**
 * Downsamples high-frequency heart rate samples into 1-minute buckets,
 * filtering out sensor disconnect glitches (< 30 bpm or > 230 bpm).
 */
export function downsampleHeartRate(samples = [], bucketMinutes = 1) {
  if (!Array.isArray(samples) || samples.length === 0) return []
  const valid = samples.filter(s => s && s.t > 0 && s.bpm >= 30 && s.bpm <= 230)
  if (valid.length === 0) return []

  const bucketMs = bucketMinutes * 60000
  const buckets = new Map()

  for (const s of valid) {
    const bucketKey = Math.floor(s.t / bucketMs) * bucketMs
    let b = buckets.get(bucketKey)
    if (!b) {
      b = { count: 0, sum: 0, min: s.bpm, max: s.bpm }
      buckets.set(bucketKey, b)
    }
    b.count++
    b.sum += s.bpm
    b.min = Math.min(b.min, s.bpm)
    b.max = Math.max(b.max, s.bpm)
  }

  const out = []
  for (const [t, b] of buckets.entries()) {
    out.push({
      t,
      bpm: Math.round(b.sum / b.count),
      min: b.min,
      max: b.max,
    })
  }

  return out.sort((a, b) => a.t - b.t)
}

/**
 * Deduplicates and merges overlapping sleep sessions from multiple watches/sources.
 */
export function mergeOverlappingSleep(sessions = []) {
  if (!Array.isArray(sessions) || sessions.length <= 1) return sessions || []
  const sorted = [...sessions]
    .filter(s => s && s.start > 0 && s.end > s.start)
    .sort((a, b) => a.start - b.start)

  if (sorted.length <= 1) return sorted

  const merged = []
  let curr = sorted[0]

  for (let i = 1; i < sorted.length; i++) {
    const next = sorted[i]
    if (next.start <= curr.end) {
      curr = {
        ...curr,
        end: Math.max(curr.end, next.end),
        title: curr.title || next.title,
        stages: (curr.stages || []).concat(next.stages || []),
      }
    } else {
      merged.push(curr)
      curr = next
    }
  }
  merged.push(curr)
  return merged
}

/**
 * Maps a Health Connect SleepSessionRecord to OpenGym domain sleep format (S.sleep[isoDate]).
 */
export function mapSleepRecordToDomain(session) {
  if (!session || !session.start || !session.end) return null
  const fallbackOffset = -new Date().getTimezoneOffset() * 60
  const startOffsetMs = (session.startZoneOffsetSeconds != null ? session.startZoneOffsetSeconds : fallbackOffset) * 1000
  const endOffsetMs = (session.endZoneOffsetSeconds != null
    ? session.endZoneOffsetSeconds
    : (session.startZoneOffsetSeconds != null ? session.startZoneOffsetSeconds : fallbackOffset)) * 1000

  // Adjusted UTC timestamps so getUTC* reflect the location's local time at measurement
  const startDate = new Date(Number(session.start) + startOffsetMs)
  const endDate = new Date(Number(session.end) + endOffsetMs)

  const iso = endDate.toISOString().slice(0, 10)
  const bedHours = String(startDate.getUTCHours()).padStart(2, '0')
  const bedMins = String(startDate.getUTCMinutes()).padStart(2, '0')
  const wakeHours = String(endDate.getUTCHours()).padStart(2, '0')
  const wakeMins = String(endDate.getUTCMinutes()).padStart(2, '0')

  const diffMs = Number(session.end) - Number(session.start)
  const mainMinutes = session.durationMinutes ?? Math.max(0, Math.round(diffMs / 60000))

  return {
    iso: session.date ?? iso,
    entry: {
      recorded: true,
      bedTime: `${bedHours}:${bedMins}`,
      wakeTime: `${wakeHours}:${wakeMins}`,
      mainMinutes,
      napMinutes: 0,
      totalMinutes: mainMinutes,
      quality: mainMinutes >= 450 ? 'excellent' : mainMinutes >= 390 ? 'good' : 'fair',
      factors: ['health_connect_sync'],
      notes: 'همگام‌سازی خودکار از Health Connect',
      _ts: Date.now()
    }
  }
}

/**
 * Maps incoming Health Connect vitals into domain metrics.
 */
export function mapVitalsToDomain(rawVitals = {}) {
  const out = {}
  if (rawVitals.restingHeartRate != null) out.restingHeartRate = Math.round(Number(rawVitals.restingHeartRate))
  if (rawVitals.hrvRmssd != null) out.hrvRmssd = Math.round(Number(rawVitals.hrvRmssd))
  if (rawVitals.steps != null) out.steps = Math.max(0, Math.round(Number(rawVitals.steps)))
  if (rawVitals.activeCalories != null) out.activeCalories = Math.max(0, Math.round(Number(rawVitals.activeCalories)))
  if (rawVitals.weightKg != null) out.weightKg = Number(Number(rawVitals.weightKg).toFixed(2))
  return out
}
