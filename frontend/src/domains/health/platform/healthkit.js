/**
 * Apple HealthKit integration for iOS (#BioPad Apple Health).
 * Implements native communication via Capacitor HealthKit plugin and maps
 * HealthKit samples/workouts into BioPad's unified biometric telemetry store.
 */

import { MOBILE, isIOS, readJsonFile, writeJsonFile } from '@app/lib/mobile.js'
import {
  sessionType,
  downsampleHeartRate,
  mergeOverlappingSleep
} from './health-connect.js'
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
      granted: !!res.granted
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
    const res = await p.HK.requestPermissions({
      read: [
        'stepCount',
        'activeEnergyBurned',
        'basalEnergyBurned',
        'distanceWalkingRunning',
        'heartRate',
        'restingHeartRate',
        'heartRateVariabilitySDNN',
        'sleepAnalysis',
        'oxygenSaturation',
        'bloodPressureSystolic',
        'bloodPressureDiastolic',
        'bodyMass',
        'bodyFatPercentage',
        'height',
        'dateOfBirth',
        'biologicalSex'
      ],
      write: [
        'workout',
        'bodyMass'
      ]
    })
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
  const todayISO = new Date().toISOString().slice(0, 10)
  const zoneOffsetSeconds = -new Date().getTimezoneOffset() * 60

  const summary = {
    date: raw.date || todayISO,
    zoneOffsetSeconds,
    steps: Math.round(Number(raw.steps || 0)),
    activeCalories: Math.round(Number(raw.activeCalories || 0)),
    totalCalories: Math.round(Number(raw.totalCalories || raw.activeCalories || 0)),
    distanceMeters: raw.distanceMeters != null ? Math.round(Number(raw.distanceMeters)) : undefined,
    restingHeartRate: raw.restingHeartRate != null ? Math.round(Number(raw.restingHeartRate)) : undefined,
    hrvRmssd: raw.hrvRmssd != null ? Number(Number(raw.hrvRmssd).toFixed(2)) : undefined,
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
export async function readHealthKitAggregates({ startTime, endTime } = {}) {
  const p = await plugin()
  if (!p) return {}
  try {
    return await p.HK.readDailyAggregates({
      startDate: new Date(startTime).toISOString(),
      endDate: new Date(endTime).toISOString()
    })
  } catch (err) {
    console.warn('[healthkit] readDailyAggregates failed:', err)
    return {}
  }
}

/**
 * Queries vitals (heart rate, HRV, SpO2, blood pressure) from Apple Health.
 */
export async function readHealthKitVitals({ startTime, endTime } = {}) {
  const p = await plugin()
  if (!p) return {}
  try {
    const raw = await p.HK.readVitals({
      startDate: new Date(startTime).toISOString(),
      endDate: new Date(endTime).toISOString()
    })
    return {
      restingHeartRate: raw.restingHeartRate != null ? [raw.restingHeartRate] : undefined,
      hrv: raw.hrvRmssd != null ? [raw.hrvRmssd] : undefined,
      hrvRmssd: raw.hrvRmssd,
      oxygenSaturation: raw.oxygenSaturation != null ? [raw.oxygenSaturation] : undefined,
      weightKg: raw.weightKg,
      bodyFatPercent: raw.bodyFatPercent,
      bloodPressure: (raw.systolic != null || raw.diastolic != null)
        ? [{ systolic: raw.systolic, diastolic: raw.diastolic }]
        : undefined,
      skinTemperature: raw.skinTemperature != null ? raw.skinTemperature : undefined,
      vo2Max: raw.vo2Max != null ? raw.vo2Max : undefined,
      respiratoryRate: raw.respiratoryRate != null ? raw.respiratoryRate : undefined,
      bloodGlucose: raw.bloodGlucose != null ? raw.bloodGlucose : undefined
    }
  } catch (err) {
    console.warn('[healthkit] readVitals failed:', err)
    return {}
  }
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
    await p.HK.writeWorkout(record)
    return { ok: true, id: record.id }
  } catch (err) {
    console.warn('[healthkit] writeWorkout failed:', err)
    return { ok: false, error: err.message }
  }
}

/**
 * Full telemetry sync pipeline from Apple HealthKit to BioPad backend.
 */
export async function syncHealthKitVitalsToBackend(opts = {}) {
  const status = await healthKitStatus()
  if (status.status !== 'available' || !status.granted) {
    return { ok: false, reason: 'not_granted' }
  }

  const now = Date.now()
  const twentyFourHoursAgo = now - 24 * 3600 * 1000

  try {
    const [aggregates, vitals, sleepSamples] = await Promise.all([
      readHealthKitAggregates({ startTime: twentyFourHoursAgo, endTime: now }),
      readHealthKitVitals({ startTime: twentyFourHoursAgo, endTime: now }),
      readHealthKitSleep({ startTime: twentyFourHoursAgo, endTime: now })
    ])

    const bp = Array.isArray(vitals.bloodPressure) && vitals.bloodPressure.length > 0 ? vitals.bloodPressure[0] : null
    const latestSpo2 = Array.isArray(vitals.oxygenSaturation) && vitals.oxygenSaturation.length > 0
      ? (vitals.oxygenSaturation[0]?.percentage || vitals.oxygenSaturation[0])
      : undefined
    const rhr = Array.isArray(vitals.restingHeartRate) && vitals.restingHeartRate.length > 0
      ? (vitals.restingHeartRate[0]?.bpm || vitals.restingHeartRate[0])
      : undefined

    const mergedData = {
      steps: aggregates.steps || 0,
      activeCalories: aggregates.activeCalories || 0,
      totalCalories: aggregates.totalCalories || aggregates.activeCalories || 0,
      distanceMeters: aggregates.distanceMeters,
      restingHeartRate: rhr,
      hrvRmssd: vitals.hrvRmssd,
      oxygenSaturation: latestSpo2,
      bloodPressureSystolic: bp?.systolic,
      bloodPressureDiastolic: bp?.diastolic,
      skinTemperature: vitals.skinTemperature,
      vo2Max: vitals.vo2Max,
      respiratoryRate: vitals.respiratoryRate,
      bloodGlucose: vitals.bloodGlucose,
      weightKg: vitals.weightKg != null ? vitals.weightKg : opts.weightKg,
      bodyFatPercent: vitals.bodyFatPercent != null ? vitals.bodyFatPercent : opts.bodyFatPercent,
      records: {}
    }

    if (bp?.systolic && bp?.diastolic) {
      mergedData.records.blood_pressure = [{ time: now, systolic: bp.systolic, diastolic: bp.diastolic }]
    }
    if (latestSpo2 != null) {
      mergedData.records.oxygen_saturation = [{ time: now, percentage: latestSpo2 }]
    }
    if (mergedData.weightKg != null) {
      mergedData.records.weight = [{ time: now, kg: mergedData.weightKg, fat: mergedData.bodyFatPercent }]
    }
    if (vitals.skinTemperature != null) {
      mergedData.records.skin_temperature = [{ time: now, delta: vitals.skinTemperature }]
    }
    if (vitals.vo2Max != null) {
      mergedData.records.vo2_max = [{ time: now, vo2Max: vitals.vo2Max }]
    }
    if (vitals.bloodGlucose != null) {
      mergedData.records.blood_glucose = [{ time: now, glucose: vitals.bloodGlucose }]
    }

    const payload = mapHealthKitVitalsToDomain(mergedData)

    if (sleepSamples.length > 0) {
      const sleepDomain = mapHealthKitSleepToDomain(sleepSamples)
      if (sleepDomain) {
        const entry = sleepDomain.entry || {}
        payload.sleepSessions = [
          {
            id: `apple_sleep_${entry.start || Date.now()}`,
            date: sleepDomain.iso,
            start: entry.start,
            end: entry.end,
            startTime: entry.start ? new Date(entry.start).toISOString() : undefined,
            endTime: entry.end ? new Date(entry.end).toISOString() : undefined,
            durationMinutes: entry.time,
            deepMinutes: entry.deepMinutes,
            remMinutes: entry.remMinutes,
            lightMinutes: entry.lightMinutes,
            awakeMinutes: entry.awakeMinutes,
            stages: entry.stages || []
          }
        ]

        if (Array.isArray(payload.dailySummaries) && payload.dailySummaries.length > 0) {
          payload.dailySummaries[0].sleepMinutes = entry.time
          payload.dailySummaries[0].deepSleepMinutes = entry.deepMinutes
          payload.dailySummaries[0].remSleepMinutes = entry.remMinutes
          payload.dailySummaries[0].lightSleepMinutes = entry.lightMinutes
          payload.dailySummaries[0].awakeMinutes = entry.awakeMinutes
        }
      }
    }

    const res = await syncHealthTelemetry(payload)
    return res
  } catch (err) {
    console.warn('[healthkit] syncHealthKitVitalsToBackend failed:', err)
    return { ok: false, error: err.message }
  }
}

/**
 * Synchronizes workout history from store S to Apple Health.
 */
export async function syncHealthKit(S) {
  if (!S || !Array.isArray(S.workouts)) return { ok: false }
  const status = await healthKitStatus()
  if (!status.granted) return { ok: false, reason: 'not_granted' }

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

  await saveHealthKit({ ...h, written, at: Date.now() })
  return { ok: true, synced: count }
}
