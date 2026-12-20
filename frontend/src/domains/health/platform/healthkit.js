/**
 * Apple HealthKit integration for iOS (#BioPad Apple Health).
 * Implements native communication via Capacitor HealthKit plugin and maps
 * HealthKit samples/workouts into BioPad's unified biometric telemetry store.
 */

import { MOBILE, isIOS, readJsonFile, writeJsonFile } from '@app/lib/mobile.js'
import { sessionType } from './health-connect.js'
import { byMeasurementTime, healthDayRange, healthRecordDate, recordTime, sleepDays } from '../model/provider-records.js'
import { workoutText } from '@domains/workout/lib/workout-text.js'
import { syncHealthTelemetry } from './health-api.js'

export const HEALTHKIT_FILE = 'opengym-healthkit.json'
const OFF = { on: false, written: {}, at: 0, error: null }

/**
 * HealthKit workout activity type mappings.
 * Corresponds to Apple HKWorkoutActivityType constants.
 */
export const HK_WORKOUT_TYPES = {
  strength_training: 'traditionalStrengthTraining',
  biking_stationary: 'cycling',
  biking: 'cycling',
  running: 'running',
  walking: 'walking',
  stair_climbing_machine: 'stairClimbing',
  elliptical: 'elliptical',
  swimming_pool: 'swimming',
  swimming_open_water: 'swimming',
  rowing_machine: 'rowing',
  hiit: 'highIntensityIntervalTraining',
  yoga: 'yoga',
  pilates: 'pilates',
  stretching: 'flexibility',
  other_workout: 'other'
}

/**
 * HKCategoryValueSleepAnalysis mapping to domain stages.
 * 0: inBed, 1: asleepUnspecified, 2: awake, 3: asleepCore, 4: asleepDeep, 5: asleepREM
 */
export const HK_SLEEP_STAGES = {
  0: 'in_bed',
  1: 'sleeping',
  2: 'awake',
  3: 'light',
  4: 'deep',
  5: 'rem'
}

// Lazy proxy for Capacitor HealthKit plugin
let pluginP = null
export const plugin = () => pluginP || (pluginP = (async () => {
  if (!(await isIOS())) return null
  const { registerPlugin } = await import('@capacitor/core')
  return { HK: registerPlugin('HealthKit') }
})().catch(() => null))

let cached = null
export async function loadHealthKit() {
  if (cached) return cached
  const f = await readJsonFile(HEALTHKIT_FILE)
  cached = f && typeof f === 'object'
    ? { ...OFF, ...f, written: f.written && typeof f.written === 'object' ? f.written : {} }
    : { ...OFF }
  return cached
}

export const saveHealthKit = h => {
  cached = h
  return writeJsonFile(HEALTHKIT_FILE, h)
}

/**
 * Checks Apple Health availability and authorization state.
 * Returns { status: 'available' | 'unsupported', granted: boolean }
 */
export async function healthKitStatus() {
  if (!MOBILE) return { status: 'unsupported', granted: false }
  try {
    const p = await plugin()
    if (!p) return { status: 'unsupported', granted: false }
    const res = await p.HK.status()
    return {
      status: res.available ? 'available' : 'unsupported',
      granted: !!res.granted,
      // HealthKit does not reveal whether read access was granted for individual types.
      readGranted: !!res.available && (await loadHealthKit()).on,
      skinTemperatureSupported: res.skinTemperatureSupported
    }
  } catch {
    return { status: 'unsupported', granted: false }
  }
}

/**
 * Requests HealthKit permissions for all required biometrics and workouts.
 */
export async function requestHealthKitPermissions() {
  const p = await plugin()
  if (!p) return { granted: false }
  try {
    const res = await p.HK.requestPermissions()
    const granted = !!(res && res.granted)
    const h = await loadHealthKit()
    await saveHealthKit({ ...h, on: granted, at: Date.now() })
    return { granted }
  } catch (err) {
    console.warn('[healthkit] requestPermissions failed:', err)
    return { granted: false, error: err.message }
  }
}

/**
 * Opens iOS Health settings or system app.
 */
export async function openHealthKitSettings() {
  const p = await plugin()
  if (p && p.HK.openSettings) {
    try {
      await p.HK.openSettings()
    } catch {}
  }
}

/**
 * Converts a workout from S.workouts into an Apple Health HKWorkout descriptor.
 */
export function mapSessionToHealthKitWorkout(w, { unit = 'kg', nameOf, speedUnit } = {}) {
  const start = Number(w?.start)
  const end = Number(w?.end)
  if (!w?.id || !(start > 0) || !(end > start)) return null

  const sType = sessionType(w)
  const activityType = HK_WORKOUT_TYPES[sType] || 'other'
  const durationSec = Math.round((end - start) / 1000)

  let notes = ''
  if (typeof workoutText === 'function') {
    try {
      const blocks = workoutText(w, { unit, nameOf, speedUnit }).split('\n\n').slice(1)
      notes = blocks.join('\n\n').slice(0, 1000)
    } catch {}
  }

  return {
    id: 'biopad-w-' + w.id,
    startDate: new Date(start).toISOString(),
    endDate: new Date(end).toISOString(),
    durationSeconds: durationSec,
    activityType,
    title: String(w.name || '').trim() || 'Workout',
    notes,
    source: 'BioPad'
  }
}

/**
 * Maps raw HealthKit sleep samples to OpenGym domain sleep format.
 */
export function mapHealthKitSleepToDomain(samples = []) {
  if (!Array.isArray(samples) || !samples.length) return null

  // Sort chronologically
  const sorted = [...samples].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
  const first = sorted[0]
  const last = sorted[sorted.length - 1]

  const startTime = new Date(first.startDate).getTime()
  const endTime = new Date(last.endDate).getTime()
  if (endTime <= startTime) return null

  const endDate = new Date(endTime)
  const iso = endDate.toISOString().slice(0, 10)

  const diffMs = endTime - startTime
  const totalMinutes = Math.max(0, Math.round(diffMs / 60000))

  let deepMinutes = 0
  let remMinutes = 0
  let lightMinutes = 0
  let awakeMinutes = 0

  const stages = []
  for (const s of sorted) {
    const sStart = new Date(s.startDate).getTime()
    const sEnd = new Date(s.endDate).getTime()
    const durMin = Math.max(0, Math.round((sEnd - sStart) / 60000))
    const stageType = HK_SLEEP_STAGES[s.value] || 'sleeping'

    if (stageType === 'deep') deepMinutes += durMin
    else if (stageType === 'rem') remMinutes += durMin
    else if (stageType === 'light' || stageType === 'sleeping') lightMinutes += durMin
    else if (stageType === 'awake') awakeMinutes += durMin

    stages.push({
      stage: stageType,
      startTime: sStart,
      endTime: sEnd
    })
  }

  return {
    iso,
    entry: {
      time: totalMinutes,
      asleepMinutes: deepMinutes + remMinutes + lightMinutes,
      deepMinutes: deepMinutes || undefined,
      remMinutes: remMinutes || undefined,
      lightMinutes: lightMinutes || undefined,
      awakeMinutes: awakeMinutes || undefined,
      start: startTime,
      end: endTime,
      stages: stages.length ? stages : undefined,
      source: 'apple_health'
    }
  }
}

/**
 * Normalizes raw HealthKit vitals into unified schema for /api/health-metrics/sync.
 */
export function mapHealthKitVitalsToDomain(raw = {}) {
  const todayISO = healthRecordDate(Date.now())
  const zoneOffsetSeconds = -new Date().getTimezoneOffset() * 60

  const summary = {
    date: raw.date || todayISO,
    zoneOffsetSeconds,
    steps: raw.steps != null ? Math.round(raw.steps) : undefined,
    activeCalories: raw.activeCalories != null ? Math.round(raw.activeCalories) : undefined,
    totalCalories: raw.totalCalories != null ? Math.round(raw.totalCalories) : undefined,
    distanceMeters: raw.distanceMeters != null ? Math.round(Number(raw.distanceMeters)) : undefined,
    restingHeartRate: raw.restingHeartRate != null ? Math.round(Number(raw.restingHeartRate)) : undefined,
    hrvRmssd: raw.hrvRmssd != null ? Number(Number(raw.hrvRmssd).toFixed(2)) : undefined,
    hrvSdnn: raw.hrvSdnn != null ? Number(Number(raw.hrvSdnn).toFixed(2)) : undefined,
    sleepMinutes: raw.sleepMinutes != null ? Math.round(Number(raw.sleepMinutes)) : undefined,
    sleepScore: raw.sleepScore != null ? Math.round(Number(raw.sleepScore)) : undefined,
    deepSleepMinutes: raw.deepSleepMinutes != null ? Math.round(Number(raw.deepSleepMinutes)) : undefined,
    remSleepMinutes: raw.remSleepMinutes != null ? Math.round(Number(raw.remSleepMinutes)) : undefined,
    lightSleepMinutes: raw.lightSleepMinutes != null ? Math.round(Number(raw.lightSleepMinutes)) : undefined,
    awakeMinutes: raw.awakeMinutes != null ? Math.round(Number(raw.awakeMinutes)) : undefined,
    weightKg: raw.weightKg != null ? Number(Number(raw.weightKg).toFixed(2)) : undefined,
    bodyFatPercent: raw.bodyFatPercent != null ? Number(Number(raw.bodyFatPercent).toFixed(2)) : undefined,
    oxygenSaturation: raw.oxygenSaturation != null ? Number(Number(raw.oxygenSaturation).toFixed(2)) : undefined,
    bloodPressureSystolic: raw.bloodPressureSystolic != null ? Math.round(Number(raw.bloodPressureSystolic)) : undefined,
    bloodPressureDiastolic: raw.bloodPressureDiastolic != null ? Math.round(Number(raw.bloodPressureDiastolic)) : undefined,
    skinTemperature: raw.skinTemperature != null ? Number(Number(raw.skinTemperature).toFixed(2)) : undefined,
    vo2Max: raw.vo2Max != null ? Number(Number(raw.vo2Max).toFixed(1)) : undefined,
    respiratoryRate: raw.respiratoryRate != null ? Number(Number(raw.respiratoryRate).toFixed(1)) : undefined,
    bloodGlucose: raw.bloodGlucose != null ? Math.round(Number(raw.bloodGlucose)) : undefined
  }

  const payload = {
    dailySummaries: [summary],
    source: 'Apple Health (iOS)'
  }

  if (raw.records && typeof raw.records === 'object') {
    payload.records = raw.records
  }

  return payload
}

/**
 * Queries daily aggregates from Apple Health.
 */
export async function readHealthKitAggregates({ startTime = healthDayRange().startTime, endTime = Date.now(), includeHourlySteps, strict } = {}) {
  const p = await plugin()
  if (!p) return {}
  try {
    const result = await p.HK.readDailyAggregates({
      startDate: new Date(startTime).toISOString(),
      endDate: new Date(endTime).toISOString(),
      includeHourlySteps: !!includeHourlySteps,
    })
    return {
      ...result,
      originName: 'Apple Health',
      hourlySteps: result.hourlySteps?.map(sample => ({ ...sample, originName: 'Apple Health' })),
    }
  } catch (err) {
    if (strict) throw err
    console.warn('[healthkit] readDailyAggregates failed:', err)
    return {}
  }
}

/**
 * Queries vitals (heart rate, HRV, SpO2, blood pressure) from Apple Health.
 */
export async function readHealthKitVitals({ startTime, endTime = Date.now(), fields, strict } = {}) {
  const p = await plugin()
  if (!p) return {}
  try {
    const range = {
      startDate: new Date(startTime ?? healthDayRange().startTime).toISOString(),
      endDate: new Date(endTime).toISOString(),
    }
    const requested = fields?.filter(field => field !== 'sleep')
    const [vitals, sleep] = await Promise.all([
      requested?.length === 0 ? {} : p.HK.readVitals({ ...range, fields: requested }),
      !fields || fields.includes('sleep')
        ? p.HK.readSleep({
          ...range,
          startDate: startTime == null
            ? new Date(healthDayRange().startTime - 36 * 3600000).toISOString()
            : range.startDate,
        }).then(result => healthKitSleepRecords(result?.samples))
          .catch(() => null)
        : undefined,
    ])
    return {
      ...vitals,
      ...(sleep ? { sleep } : {}),
      readErrors: sleep === null ? ['sleep'] : [],
    }
  } catch (err) {
    if (strict) throw err
    console.warn('[healthkit] readVitals failed:', err)
    return {}
  }
}

export function healthKitSleepRecords(samples = []) {
  if (!Array.isArray(samples)) return []
  const priority = { awake: 2, deep: 2, rem: 2, light: 2, sleeping: 1 }
  const stages = samples.map(sample => ({
    start: Date.parse(sample.startDate),
    end: Date.parse(sample.endDate),
    stage: HK_SLEEP_STAGES[sample.value],
    originName: sample.originName || 'Apple Health',
  })).filter(stage => stage.end > stage.start && priority[stage.stage])
  const cuts = [...new Set(stages.flatMap(stage => [stage.start, stage.end]))].sort((a, b) => a - b)
  const records = []
  for (let i = 1; i < cuts.length; i++) {
    const start = cuts[i - 1]
    const end = cuts[i]
    const covering = stages.reduce((best, stage) =>
      stage.start <= start && stage.end >= end && priority[stage.stage] > (priority[best?.stage] ?? 0)
        ? stage : best, null)
    if (!covering) continue
    const previous = records.at(-1)
    if (previous?.end === start && previous.stages[0].stage === covering.stage && previous.originName === covering.originName) {
      previous.end = end
      previous.stages[0].end = end
    } else {
      records.push({ start, end, stages: [{ start, end, stage: covering.stage }], source: 'apple_health', originName: covering.originName })
    }
  }
  return records
}

/**
 * Queries sleep analysis records from Apple Health.
 */
export async function readHealthKitSleep({ startTime, endTime } = {}) {
  const p = await plugin()
  if (!p) return []
  try {
    const res = await p.HK.readSleep({
      startDate: new Date(startTime).toISOString(),
      endDate: new Date(endTime).toISOString()
    })
    return res?.samples || []
  } catch (err) {
    console.warn('[healthkit] readSleep failed:', err)
    return []
  }
}

/**
 * Reads demographic and biometric profile data (age, birthDate, biologicalSex, heightCm, weightKg) from Apple HealthKit.
 * @returns {Promise<{ age?: number, birthDate?: string, biologicalSex?: 'male'|'female'|'other', heightCm?: number, weightKg?: number } | null>}
 */
export async function readHealthKitProfile() {
  const p = await plugin()
  if (!p || !p.HK?.readProfile) return null
  try {
    return await p.HK.readProfile()
  } catch (err) {
    console.warn('[healthkit] readProfile failed:', err)
    return null
  }
}

/**
 * Queries past workout metadata from Apple Health to infer training consistency,
 * experience years, and weekly frequency.
 * @returns {Promise<{ totalWorkouts?: number, recentWorkouts30Days?: number, earliestWorkoutDate?: string, experienceYearsRange?: string, inferredFitnessLevel?: string, inferredWorkoutDaysPerWeek?: number } | null>}
 */
export async function readHealthKitWorkoutHistory() {
  const p = await plugin()
  if (!p || !p.HK?.readWorkoutHistory) return null
  try {
    return await p.HK.readWorkoutHistory()
  } catch (err) {
    console.warn('[healthkit] readWorkoutHistory failed:', err)
    return null
  }
}

/**
 * Saves a completed workout into Apple Health.
 */
export async function writeHealthKitWorkout(w, opts = {}) {
  const p = await plugin()
  if (!p) return { ok: false, reason: 'unsupported' }
  const record = mapSessionToHealthKitWorkout(w, opts)
  if (!record) return { ok: false, reason: 'invalid_workout' }

  try {
    const result = await p.HK.writeWorkout(record)
    return { ok: !!result?.ok, id: record.id }
  } catch (err) {
    console.warn('[healthkit] writeWorkout failed:', err)
    return { ok: false, error: err.message }
  }
}

/**
 * Full telemetry sync pipeline from Apple HealthKit to BioPad backend.
 */
export async function syncHealthKitVitalsToBackend() {
  const status = await healthKitStatus()
  if (status.status !== 'available' || !status.readGranted) return { ok: false, reason: 'not_granted' }

  try {
    const [aggregates, recent, history] = await Promise.all([
      readHealthKitAggregates({ strict: true }),
      readHealthKitVitals({ strict: true }),
      readHealthKitVitals({ startTime: Date.now() - 29 * 86400000, fields: ['hrv', 'restingHeartRate'] }).catch(() => ({})),
    ])
    const vitals = { ...recent, ...Object.fromEntries(['hrv', 'restingHeartRate'].filter(field => history?.[field]?.length).map(field => [field, history[field]])) }
    const today = healthRecordDate(Date.now())
    const sleep = sleepDays(vitals.sleep).findLast(day => day.date === today)
    const records = Object.fromEntries([
      ['heart_rate', vitals.heartRate], ['oxygen_saturation', vitals.oxygenSaturation],
      ['blood_pressure', vitals.bloodPressure], ['weight', vitals.weight],
      ['vo2_max', vitals.vo2Max], ['blood_glucose', vitals.bloodGlucose],
    ].filter(([, values]) => values?.length))

    const payload = mapHealthKitVitalsToDomain({ ...aggregates, records })
    const byDate = new Map([[today, payload.dailySummaries[0]]])
    // HealthKit HRV is SDNN, not RMSSD. Date each reading using its own timestamp.
    for (const [type, fields] of [
      ['restingHeartRate', { restingHeartRate: 'bpm' }],
      ['hrv', { hrvSdnn: 'sdnn' }],
      ['oxygenSaturation', { oxygenSaturation: 'percentage' }],
      ['bloodPressure', { bloodPressureSystolic: 'systolic', bloodPressureDiastolic: 'diastolic' }],
      ['vo2Max', { vo2Max: 'vo2' }], ['respiratoryRate', { respiratoryRate: 'rate' }],
      ['bloodGlucose', { bloodGlucose: 'glucose' }], ['weight', { weightKg: 'kg' }],
      ['bodyFat', { bodyFatPercent: 'percentage' }],
      ['skinTemperature', { skinTemperature: 'delta' }],
    ]) {
      for (const rec of byMeasurementTime(vitals[type])) {
        const date = healthRecordDate(recordTime(rec), rec.zoneOffsetSeconds)
        if (!date) continue
        const values = Object.fromEntries(Object.entries(fields).filter(([, field]) => Number.isFinite(rec[field])).map(([key, field]) => [key, rec[field]]))
        if (Object.keys(values).length) byDate.set(date, { ...byDate.get(date), date, ...values })
      }
    }
    for (const day of sleepDays(vitals.sleep)) {
      if (!day.date) continue
      byDate.set(day.date, { ...byDate.get(day.date), date: day.date, sleepMinutes: day.durationMinutes,
        deepSleepMinutes: day.deepMinutes, remSleepMinutes: day.remMinutes, lightSleepMinutes: day.lightMinutes, awakeMinutes: day.awakeMinutes })
    }
    payload.dailySummaries = [...byDate.values()]
    if (sleep) payload.sleepSessions = [{ ...sleep, id: 'apple_sleep_' + sleep.start }]
    const hasSummaryData = payload.dailySummaries.some(({ date, zoneOffsetSeconds, ...metrics }) => Object.values(metrics).some(Number.isFinite))
    if (!Object.keys(records).length && !sleep && !hasSummaryData) {
      return { ok: false, reason: 'no_data' }
    }
    return await syncHealthTelemetry(payload)
  } catch (err) {
    console.warn('[healthkit] syncHealthKitVitalsToBackend failed:', err)
    return { ok: false, error: err.message }
  }
}

/**
 * Synchronizes workout history from store S to Apple Health.
 */
let workoutSync = Promise.resolve()

export function syncHealthKit(S) {
  const request = workoutSync.then(() => syncHealthKitWorkouts(S))
  workoutSync = request.catch(() => {})
  return request
}

async function syncHealthKitWorkouts(S) {
  if (!S || !Array.isArray(S.workouts)) return { ok: false }
  const status = await healthKitStatus()
  if (!status.granted || !(await loadHealthKit()).on) return { ok: false, reason: 'not_granted' }

  const h = await loadHealthKit()
  const written = { ...(h.written || {}) }
  let count = 0

  for (const w of S.workouts) {
    if (!w || !w.id || written[w.id]) continue
    const res = await writeHealthKitWorkout(w, { unit: S.unit })
    if (res.ok) {
      written[w.id] = Date.now()
      count++
    }
  }

  if (count) await saveHealthKit({ ...(await loadHealthKit()), written, at: Date.now() })
  return { ok: true, synced: count }
}
