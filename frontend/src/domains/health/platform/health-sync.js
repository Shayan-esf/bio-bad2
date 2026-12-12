// Health Connect on the Android app (#200): turning it on, and keeping it in step with the log.
// What gets written is worked out in lib/app/health-connect.js; this file owns the native plugin
// (HealthConnectPlugin.java) and the phone's own record of what it wrote.
//
// It is a fact about this phone, not about the training log: kept in its own file in the app's
// data directory, never in S, so it does not sync to a server, ride in a backup, or switch on a
// second phone. Off until the user turns it on; nothing is asked of Health Connect before that.
//
// The web build never gets here (MOBILE is a build-time flag), and iOS answers 'unsupported'.
import { MOBILE, isAndroid, readJsonFile, writeJsonFile } from '@app/lib/mobile.js'
export { MOBILE } from '@app/lib/mobile.js'
import {
  healthRecords,
  planSync,
  writtenIds,
  mapSleepRecordToDomain,
  mapVitalsToDomain,
  downsampleHeartRate
} from './health-connect.js'
import { syncHealthTelemetry } from './health-api.js'
import { byMeasurementTime, healthDayRange, healthRecordDate, recordTime, sleepDays, sleepSessionMetrics } from '../model/provider-records.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n-core.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'

export const HEALTH_FILE = 'opengym-health.json'
const OFF = { on: false, written: {}, at: 0, error: null }

// Wrapped in an object, as in rest-alert.js: a Capacitor plugin proxy answers `then`, so a
// promise resolved with the bare proxy never settles.
let pluginP = null
const plugin = () => pluginP || (pluginP = (async () => {
  if (!(await isAndroid())) return null
  const { registerPlugin } = await import('@capacitor/core')
  return {
    HC: registerPlugin('HealthConnect'),
    PhoneActivity: registerPlugin('PhoneActivity')
  }
})().catch(() => null))

// The file's content, read once and then kept here: a save while it is off (the usual case) must
// not cost a file read, and every change to it goes through saveHealth anyway.
let cached = null
export async function loadHealth() {
  if (cached) return cached
  const f = await readJsonFile(HEALTH_FILE)
  cached = f && typeof f === 'object' ? { ...OFF, ...f, written: f.written && typeof f.written === 'object' ? f.written : {} } : { ...OFF }
  return cached
}
const saveHealth = h => { cached = h; return writeJsonFile(HEALTH_FILE, h) }

/** { status: 'available' | 'update' | 'missing' | 'unsupported', granted } */
export async function healthStatus() {
  if (!MOBILE) return { status: 'unsupported', granted: false }
  try {
    const p = await plugin()
    if (!p) return { status: 'unsupported', granted: false }
    return await p.HC.status()
  } catch { return { status: 'unsupported', granted: false } }
}

/** Health Connect's own screen for what apps wrote, or its store page where it is missing. */
export async function openHealthConnect() {
  if (!MOBILE) return { ok: false, reason: 'web' }
  try {
    const p = await plugin()
    if (p?.HC?.openSettings) {
      await p.HC.openSettings()
      return { ok: true }
    }
  } catch (err) {
    return { ok: false, error: err?.message || 'unknown' }
  }
  return { ok: false, reason: 'unsupported' }
}

const nameOf = e => (EXIDX[e.id] ? exerciseNameFor(EXIDX[e.id]) : (e.n || e.id))

// One sync at a time. A change that comes in while one runs is not lost: the running one is
// followed by a single further pass with the newest state.
let running = null
let again = null
const listeners = new Set()
/** Called with the file's new content after every sync, for the Settings row. */
export function onHealthChange(cb) { listeners.add(cb); return () => listeners.delete(cb) }
const told = h => { listeners.forEach(cb => { try { cb(h) } catch { /* a closed screen */ } }) }

/**
 * Writes what changed since the last sync and removes what was deleted from openGym. A no-op
 * while it is off. Resolves with the file's content afterwards; `error` is 'permission' when
 * Health Connect refused (the user took the permission back), 'unavailable' when it is gone.
 */
export function syncHealth(S) {
  if (!MOBILE) return Promise.resolve(null)
  // Not read yet: initHealthSync reads it at launch and syncs then, which covers a save made
  // before that; the save path itself never waits on the file.
  if (!cached || !cached.on || cached.writeGranted === false) return Promise.resolve(cached)
  if (running) { again = S; return running }
  again = null
  running = (async () => {
    let h = await loadHealth()
    let next = S
    while (next) {
      if (h.on) h = await syncOnce(next, h)
      // A state that came in meanwhile, taken only now: cleared before a pass, it would lose a
      // change made while the pass was starting.
      next = again
      again = null
    }
    return h
  })().finally(() => { running = null })
  return running
}

async function syncOnce(S, h) {
  const p = await plugin()
  if (!p) return h
  const plan = planSync(healthRecords(S, { nameOf, speedUnit: speedUnitOf(S) }), h.written)
  const hasWrites = plan.sessions.length > 0 || plan.weights.length > 0 || (plan.nutritions?.length || 0) > 0 || (plan.hydrations?.length || 0) > 0
  const hasRemoves = plan.remove.sessions.length > 0 || plan.remove.weights.length > 0 || (plan.remove.nutritions?.length || 0) > 0 || (plan.remove.hydrations?.length || 0) > 0
  const nothing = !hasWrites && !hasRemoves
  if (nothing) {
    if (!h.error) return h
    // Nothing to write, but the last attempt failed: clear it once Health Connect says yes again.
    const st = await p.HC.status().catch(() => null)
    if (!(st?.status === 'available' && st.granted)) return h
    const out = { ...h, error: null }
    await saveHealth(out)
    told(out)
    return out
  }
  let out = { ...h }
  try {
    if (hasWrites) {
      const writePayload = {}
      if (plan.sessions.length) writePayload.sessions = plan.sessions
      if (plan.weights.length) writePayload.weights = plan.weights
      if (plan.nutritions?.length) writePayload.nutritions = plan.nutritions
      if (plan.hydrations?.length) writePayload.hydrations = plan.hydrations
      await p.HC.write(writePayload)
      // Written but not yet removed: kept as written, so a failed remove is tried again.
      const kept = Object.fromEntries(Object.entries(h.written).filter(([id]) => !plan.written[id]))
      out.written = { ...kept, ...plan.written }
    }
    if (hasRemoves) {
      await p.HC.remove(plan.remove)
    }
    out = { ...out, written: plan.written, at: Date.now(), error: null }
  } catch (e) {
    out.error = e?.code === 'permission' ? 'permission' : e?.code === 'unavailable' ? 'unavailable' : 'failed'
  }
  await saveHealth(out)
  told(out)
  return out
}

/**
 * Turning it on: asks for the two write permissions, then writes the whole log once. Resolves
 * with { ok, reason } — reason 'denied' when the user did not grant both, or the status when
 * Health Connect is not there to ask.
 */
export async function enableHealth(S) {
  const p = await plugin()
  if (!p) return { ok: false, reason: 'unsupported' }
  const st = await p.HC.status().catch(() => ({ status: 'unsupported' }))
  if (st.status !== 'available') return { ok: false, reason: st.status }
  const requiredReadPermissions = [
    'android.permission.health.READ_STEPS',
    'android.permission.health.READ_OXYGEN_SATURATION',
  ]
  if (st.skinTemperatureSupported !== false) requiredReadPermissions.push('android.permission.health.READ_SKIN_TEMPERATURE')
  const lacksRequestedMetric = Array.isArray(st.grantedPermissions)
    && requiredReadPermissions.some(permission => !st.grantedPermissions.includes(permission))
  const permissions = (st.granted || st.readGranted) && st.readGranted !== false && !lacksRequestedMetric
    ? st
    : await p.HC.requestPermissions().catch(() => st)
  if (!permissions.granted && !permissions.readGranted) return { ok: false, reason: 'denied' }
  const h = await loadHealth()
  await saveHealth({ ...h, on: true, ...(permissions.readGranted != null ? { writeGranted: !!permissions.granted } : {}), error: null })
  const after = permissions.granted ? await syncHealth(S) : await loadHealth()
  return { ok: !after?.error, reason: after?.error || null, health: after }
}

/**
 * Turning it off stops the writing. With `removeWritten`, what openGym wrote is taken out of
 * Health Connect too; without it, it stays there as the user's own data. Rejects when the
 * removal fails, and then stays on, so nothing is left behind that the phone forgot it wrote.
 */
export async function disableHealth({ removeWritten = false } = {}) {
  if (running) await running.catch(() => {})
  const h = await loadHealth()
  if (removeWritten) {
    const ids = writtenIds(h.written)
    const removePayload = {}
    if (ids.sessions.length) removePayload.sessions = ids.sessions
    if (ids.weights.length) removePayload.weights = ids.weights
    if (ids.nutritions?.length) removePayload.nutritions = ids.nutritions
    if (ids.hydrations?.length) removePayload.hydrations = ids.hydrations
    if (Object.keys(removePayload).length) {
      const p = await plugin()
      if (!p) throw new Error('unavailable')
      await p.HC.remove(removePayload)
    }
  }
  const out = { ...h, on: false, error: null, written: removeWritten ? {} : h.written }
  await saveHealth(out)
  told(out)
  return out
}

// Back in the foreground: a change synced from another device while the phone was away, or a
// permission the user granted again in Health Connect's own settings, is picked up then.
let started = false
export function initHealthSync(getState) {
  if (!MOBILE || started) return
  started = true
  import('@capacitor/app').then(({ App }) => {
    App.addListener('appStateChange', ({ isActive }) => { if (isActive) syncHealth(getState()).catch(() => {}) })
  }).catch(() => {})
  // Once at launch, for a workout finished just before the app was closed. Reading the file here
  // also settles whether it is on, which the saves wait for (syncHealth).
  setTimeout(() => loadHealth().then(() => syncHealth(getState())).catch(() => {}), 3000)
}

/**
 * Reads detailed biometric records (sleep, resting HR, HRV) from Health Connect.
 */
export async function readHealthVitals({ startTime = Date.now() - 7 * 86400000, endTime = Date.now(), fields, strict = false } = {}) {
  const p = await plugin()
  if (!p) return {
    sleep: [], heartRate: [], restingHeartRate: [], hrv: [],
    oxygenSaturation: [], bloodPressure: [], skinTemperature: [],
    weight: [], bodyFat: [], boneMass: [], leanBodyMass: [],
    vo2Max: [], respiratoryRate: [], bloodGlucose: [], menstruation: []
  }
  try {
    return await p.HC.readRecords({ start: startTime, end: endTime, ...(fields ? { fields } : {}) })
  } catch (err) {
    if (strict) throw err
    console.warn('[health-sync] read records failed:', err.message)
    return {
      sleep: [], heartRate: [], restingHeartRate: [], hrv: [],
      oxygenSaturation: [], bloodPressure: [], skinTemperature: [],
      weight: [], bodyFat: [], boneMass: [], leanBodyMass: [],
      vo2Max: [], respiratoryRate: [], bloodGlucose: [], menstruation: []
    }
  }
}

/**
 * Reads daily aggregates (steps, active calories) from Health Connect.
 */
export async function readHealthAggregates({ startTime, endTime, includeHourlySteps = false, strict = false } = {}) {
  const today = healthDayRange()
  startTime ??= today.startTime
  endTime ??= today.endTime
  const p = await plugin()
  if (!p || endTime <= startTime) return {}
  let aggregates = {}
  let healthConnectError = null
  try {
    aggregates = await p.HC.readAggregates({ start: startTime, end: endTime, includeHourlySteps })
  } catch (err) {
    healthConnectError = err
  }
  // Health Connect remains the source for distance, calories and historical records. If it
  // has no step total for today (or is not authorized), use Android's on-device step sensor.
  if (aggregates?.steps == null) {
    try {
      const phone = await p.PhoneActivity.readTodaySteps()
      if (phone?.available) {
        return {
          ...aggregates,
          steps: phone.steps,
          stepsSource: phone.source,
          ...(includeHourlySteps && Array.isArray(phone.hourlySteps) && phone.hourlySteps.length > 0
            ? { hourlySteps: phone.hourlySteps }
            : {}),
        }
      }
    } catch (sensorError) {
      if (strict) throw sensorError
    }
  }
  if (healthConnectError && strict) throw healthConnectError
  if (healthConnectError) console.warn('[health-sync] read aggregates failed:', healthConnectError.message)
  return aggregates
}

/**
 * Reads Health Connect metrics from device and pushes a comprehensive batch to the backend.
 */
export async function syncHealthVitalsToBackend(opts = {}) {
  const now = Date.now()
  const zoneOffsetSeconds = (-new Date().getTimezoneOffset() * 60)
  const localMs = now + (zoneOffsetSeconds * 1000)
  const todayISO = new Date(localMs).toISOString().slice(0, 10)

  if (!MOBILE) {
    // On Web / desktop: sync available athlete state metrics (e.g. weigh-in, steps)
    if (opts && (opts.weightKg != null || opts.steps != null || opts.activeCalories != null)) {
      const dailySummaries = [
        {
          date: todayISO,
          zoneOffsetSeconds,
          steps: opts.steps != null ? Math.round(Number(opts.steps)) : 0,
          activeCalories: opts.activeCalories != null ? Math.round(Number(opts.activeCalories)) : 0,
          weightKg: opts.weightKg != null ? Number(opts.weightKg) : undefined,
          bodyFatPercent: opts.bodyFatPercent != null ? Number(opts.bodyFatPercent) : undefined
        }
      ]
      return await syncHealthTelemetry({ dailySummaries, source: 'OpenGym Web' })
    }
    return { ok: true, reason: 'web_noop' }
  }

  const p = await plugin()
  if (!p) return { ok: false, reason: 'unsupported' }

  const status = await healthStatus()
  if (status.status !== 'available' || !(status.readGranted ?? status.granted) || !(await loadHealth()).on) {
    return { ok: false, reason: 'not_granted' }
  }

  const sevenDaysAgo = now - 7 * 86400000

  try {
    const [vitals, aggregates] = await Promise.all([
      readHealthVitals({ startTime: sevenDaysAgo, endTime: now }),
      readHealthAggregates(healthDayRange())
    ])

    const deviceOffset = aggregates.zoneOffsetSeconds != null
      ? aggregates.zoneOffsetSeconds
      : zoneOffsetSeconds
    const deviceLocalMs = now + (deviceOffset * 1000)
    const deviceDateISO = new Date(deviceLocalMs).toISOString().slice(0, 10)

    const temperatures = byMeasurementTime(vitals.skinTemperature).filter(record => record.delta != null)
    const dailySummaries = [
      {
        date: deviceDateISO,
        zoneOffsetSeconds: deviceOffset,
        steps: aggregates.steps,
        activeCalories: aggregates.activeCalories,
        totalCalories: aggregates.totalCalories,
        distanceMeters: aggregates.distanceMeters || undefined,
        activeMinutes: aggregates.activeMinutes || undefined,
        weightKg: opts.weightKg,
        bodyFatPercent: opts.bodyFatPercent,
        oxygenSaturation: aggregates.spo2
      }
    ]
    const days = new Map([[deviceDateISO, dailySummaries[0]]])
    for (const [samples, fields] of [
      [vitals.restingHeartRate, { restingHeartRate: 'bpm' }],
      [vitals.hrv, { hrvRmssd: 'rmssd' }],
      [vitals.weight, { weightKg: 'kg' }],
      [vitals.bodyFat, { bodyFatPercent: 'percentage' }],
      [vitals.oxygenSaturation, { oxygenSaturation: 'percentage' }],
      [vitals.bloodPressure, { bloodPressureSystolic: 'systolic', bloodPressureDiastolic: 'diastolic' }],
      [temperatures, { skinTemperature: 'delta' }],
      [vitals.vo2Max, { vo2Max: 'vo2' }],
      [vitals.respiratoryRate, { respiratoryRate: 'rate' }],
      [vitals.bloodGlucose, { bloodGlucose: 'mgDl' }],
    ]) {
      for (const record of byMeasurementTime(samples)) {
        const date = healthRecordDate(recordTime(record), record.zoneOffsetSeconds)
        if (!date) continue
        const values = Object.fromEntries(Object.entries(fields)
          .filter(([, field]) => Number.isFinite(record[field]))
          .map(([key, field]) => [key, record[field]]))
        if (Object.keys(values).length) days.set(date, Object.assign(days.get(date) || { date }, values))
      }
    }

    const sleepSessions = byMeasurementTime(vitals.sleep).map(sleepSessionMetrics).filter(Boolean)
      .map(session => ({ ...session, id: session.id || `sleep_${session.start}` }))
    const latestSession = sleepDays(vitals.sleep).find(day => day.date === deviceDateISO)
    if (latestSession) {
      dailySummaries[0].sleepMinutes = latestSession.durationMinutes
      dailySummaries[0].deepSleepMinutes = latestSession.deepMinutes
      dailySummaries[0].remSleepMinutes = latestSession.remMinutes
      dailySummaries[0].lightSleepMinutes = latestSession.lightMinutes
      dailySummaries[0].awakeMinutes = latestSession.awakeMinutes
      dailySummaries[0].sleepEfficiency = latestSession.sleepEfficiency
    }
    const heartRateSamples = downsampleHeartRate(vitals.heartRate || [], 1)

    const records = {}
    if (vitals.weight?.length) records.weight = vitals.weight
    if (Array.isArray(vitals.bloodPressure) && vitals.bloodPressure.length > 0) {
      records.blood_pressure = vitals.bloodPressure
    }
    if (Array.isArray(vitals.oxygenSaturation) && vitals.oxygenSaturation.length > 0) {
      records.oxygen_saturation = vitals.oxygenSaturation
    }
    if (temperatures.length) records.skin_temperature = temperatures
    if (Array.isArray(vitals.vo2Max) && vitals.vo2Max.length > 0) {
      records.vo2_max = vitals.vo2Max
    }
    if (Array.isArray(vitals.bloodGlucose) && vitals.bloodGlucose.length > 0) {
      records.blood_glucose = vitals.bloodGlucose
    }
    if (Array.isArray(vitals.respiratoryRate) && vitals.respiratoryRate.length > 0) {
      records.respiratory_rate = vitals.respiratoryRate
    }

    const batch = {
      dailySummaries: [...days.values()],
      sleepSessions,
      heartRateSamples,
      records,
      source: 'Google Health Connect'
    }

    return await syncHealthTelemetry(batch)
  } catch (err) {
    console.error('[health-sync] sync to backend failed:', err)
    return { ok: false, error: err.message }
  }
}

/**
 * Gets a fresh changes token from Health Connect for incremental delta sync.
 */
export async function getHealthChangesToken() {
  const p = await plugin()
  if (!p) return null
  try {
    const res = await p.HC.getChangesToken()
    return res?.token || null
  } catch (err) {
    console.warn('[health-sync] getChangesToken failed:', err.message)
    return null
  }
}

/**
 * Reads differential changes (upsertions and deletions) since the last changes token.
 */
export async function getHealthChanges(token) {
  const p = await plugin()
  if (!p || !token) return null
  try {
    return await p.HC.getChanges({ token })
  } catch (err) {
    console.warn('[health-sync] getChanges failed:', err.message)
    return null
  }
}

/**
 * Intelligent delta sync: retrieves changes since last saved changes token,
 * or falls back to full sync and establishes a new token.
 */
export async function syncHealthDelta() {
  const h = await loadHealth()
  let token = h.changesToken

  if (!token) {
    // First time: run full sync and establish initial token
    const syncRes = await syncHealthVitalsToBackend()
    const newToken = await getHealthChangesToken()
    if (newToken) {
      await saveHealth({ ...h, changesToken: newToken, lastDeltaSyncAt: Date.now() })
    }
    return syncRes
  }

  const changes = await getHealthChanges(token)
  if (!changes || changes.tokenExpired) {
    // Token expired or invalid: re-initialize
    const syncRes = await syncHealthVitalsToBackend()
    const newToken = await getHealthChangesToken()
    if (newToken) {
      await saveHealth({ ...h, changesToken: newToken, lastDeltaSyncAt: Date.now() })
    }
    return syncRes
  }

  // Update token to nextChangesToken
  if (changes.nextChangesToken) {
    await saveHealth({
      ...h,
      changesToken: changes.nextChangesToken,
      lastDeltaSyncAt: Date.now(),
      at: Date.now(),
    })
  }

  return {
    ok: true,
    delta: true,
    upsertedCount: changes.upsertions?.length || 0,
    deletedCount: changes.deletions?.length || 0,
    hasMore: changes.hasMore,
  }
}

/**
 * Reads the latest background-synced vitals cached by WorkManager.
 */
export async function getCachedMorningVitals() {
  const p = await plugin()
  if (!p) return null
  try {
    const res = await p.HC.getCachedMorningVitals()
    return res?.cached || null
  } catch (err) {
    console.warn('[health-sync] getCachedMorningVitals failed:', err.message)
    return null
  }
}

/**
 * Ensures the WorkManager periodic morning sync task is active.
 */
export async function scheduleBackgroundSync() {
  const p = await plugin()
  if (!p) return false
  try {
    const res = await p.HC.scheduleBackgroundSync()
    return !!res?.scheduled
  } catch {
    return false
  }
}

/**
 * Reads wearable biometrics (sleep, resting HR, HRV) from Health Connect
 * and updates the active application store (S.sleep and S.readiness).
 */
export async function syncBiometricsToStore(update) {
  if (typeof update !== 'function') return { ok: false, reason: 'no_update_fn' }
  const now = Date.now()
  const sevenDaysAgo = now - 7 * 86400000

  try {
    const vitals = await readHealthVitals({ startTime: sevenDaysAgo, endTime: now })
    const sleepList = sleepDays(vitals?.sleep)
    const rhrList = byMeasurementTime(vitals?.restingHeartRate)
    const hrvList = byMeasurementTime(vitals?.hrv)

    let updatedCount = 0

    update(s => {
      let nextSleep = { ...(s.sleep || {}) }
      let nextReadiness = { ...(s.readiness || {}) }

      // 1. Process sleep sessions
      for (const session of sleepList) {
        const mapped = mapSleepRecordToDomain(session)
        if (mapped?.iso && mapped?.entry) {
          nextSleep[mapped.iso] = {
            ...(nextSleep[mapped.iso] || {}),
            ...mapped.entry,
            _ts: now,
          }
          updatedCount++
        }
      }

      // 2. Process latest vitals (Resting HR & HRV) for today
      const zoneOffsetSeconds = -new Date().getTimezoneOffset() * 60
      const localMs = now + zoneOffsetSeconds * 1000
      const todayIso = new Date(localMs).toISOString().slice(0, 10)

      const latestRhr = rhrList.length > 0 ? (rhrList.at(-1)?.bpm || rhrList.at(-1)?.value) : null
      const latestHrv = hrvList.length > 0 ? (hrvList.at(-1)?.rmssd || hrvList.at(-1)?.value) : null

      if (latestRhr != null || latestHrv != null) {
        const currentReadiness = nextReadiness[todayIso] || {}
        nextReadiness[todayIso] = {
          ...currentReadiness,
          ...(latestRhr != null ? { restingHeartRate: Math.round(Number(latestRhr)) } : {}),
          ...(latestHrv != null ? { hrvRmssd: Math.round(Number(latestHrv)) } : {}),
          source: 'health_connect',
          _ts: now,
        }
        updatedCount++
      }

      return {
        ...s,
        sleep: nextSleep,
        readiness: nextReadiness,
      }
    }, true)

    return { ok: true, updatedCount }
  } catch (err) {
    return { ok: false, error: err?.message || 'sync_failed' }
  }
}

