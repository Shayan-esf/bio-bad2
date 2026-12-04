import { describe, expect, it, vi, beforeEach } from 'vitest'
import { sleepDays } from '../model/provider-records.js'
import {
  mapSessionToHealthKitWorkout,
  mapHealthKitSleepToDomain,
  healthKitSleepRecords,
  mapHealthKitVitalsToDomain,
  HK_WORKOUT_TYPES,
  HK_SLEEP_STAGES,
  healthKitStatus,
  requestHealthKitPermissions,
  writeHealthKitWorkout,
  readHealthKitProfile,
  readHealthKitWorkoutHistory
} from './healthkit.js'

describe('HealthKit Session Mapping', () => {
  const at = (h, m = 0) => new Date(2026, 8, 17, h, m).getTime()
  const strengthEntry = { id: '0025', target: { mode: 'reps' }, sets: [{ w: 60, r: 8, done: true }] }
  const cardioEntry = { id: '3666', target: { mode: 'cardio' }, sets: [{ min: 20, speed: 5, done: true }] }
  const bikeEntry = { id: '2138', target: { mode: 'cardio' }, sets: [{ min: 15, speed: 20, done: true }] }

  it('maps strength workout to traditionalStrengthTraining', () => {
    const workout = { id: 'w1', start: at(18, 0), end: at(19, 0), name: 'Upper Body', entries: [strengthEntry] }
    const mapped = mapSessionToHealthKitWorkout(workout)
    expect(mapped).not.toBeNull()
    expect(mapped.id).toBe('biopad-w-w1')
    expect(mapped.activityType).toBe('traditionalStrengthTraining')
    expect(mapped.durationSeconds).toBe(3600)
    expect(mapped.title).toBe('Upper Body')
  })

  it('maps treadmill workout to walking or running activity type', () => {
    const workout = { id: 'w2', start: at(10, 0), end: at(10, 30), name: 'Incline Walk', entries: [cardioEntry] }
    const mapped = mapSessionToHealthKitWorkout(workout)
    expect(mapped.activityType).toBe('walking')
    expect(mapped.durationSeconds).toBe(1800)
  })

  it('maps stationary bike workout to cycling activity type', () => {
    const workout = { id: 'w3', start: at(8, 0), end: at(8, 45), name: 'Morning Spin', entries: [bikeEntry] }
    const mapped = mapSessionToHealthKitWorkout(workout)
    expect(mapped.activityType).toBe('cycling')
    expect(mapped.durationSeconds).toBe(2700)
  })

  it('returns null if start or end timestamp is invalid or missing', () => {
    expect(mapSessionToHealthKitWorkout({ id: 'bad1', start: undefined, end: 1000 })).toBeNull()
    expect(mapSessionToHealthKitWorkout({ id: 'bad2', start: 2000, end: 1000 })).toBeNull()
    expect(mapSessionToHealthKitWorkout(null)).toBeNull()
  })
})

describe('HealthKit Sleep Mapping', () => {
  it('counts overlapping Apple samples once, excluding time in bed and gaps', () => {
    const time = hour => new Date(2026, 9, 27, hour).toISOString()
    const sample = (start, end, value) => ({ startDate: time(start), endDate: time(end), value })
    const [sleep] = sleepDays(healthKitSleepRecords([
      sample(0, 9, 0), sample(1, 4, 1), sample(1, 3, 4),
      sample(5, 6, 2), sample(6, 8, 5), sample(6, 8, 5),
    ]))
    expect(sleep).toMatchObject({ durationMinutes: 300, deepMinutes: 120, remMinutes: 120, awakeMinutes: 60 })
    expect(sleep.stages.some(stage => stage.inferred)).toBe(false)
  })

  it('maps category samples to sleep domain stages and minutes', () => {
    const samples = [
      { startDate: '2026-10-27T00:00:00Z', endDate: '2026-10-27T01:30:00Z', value: 3 }, // Core/Light (90 min)
      { startDate: '2026-10-27T01:30:00Z', endDate: '2026-10-27T02:30:00Z', value: 4 }, // Deep (60 min)
      { startDate: '2026-10-27T02:30:00Z', endDate: '2026-10-27T03:30:00Z', value: 5 }, // REM (60 min)
      { startDate: '2026-10-27T03:30:00Z', endDate: '2026-10-27T03:45:00Z', value: 2 }, // Awake (15 min)
      { startDate: '2026-10-27T03:45:00Z', endDate: '2026-10-27T06:00:00Z', value: 3 }  // Core/Light (135 min)
    ]

    const domain = mapHealthKitSleepToDomain(samples)
    expect(domain).not.toBeNull()
    expect(domain.iso).toBe('2026-10-27')
    expect(domain.entry.time).toBe(360) // 6 hours total = 360 min
    expect(domain.entry.deepMinutes).toBe(60)
    expect(domain.entry.remMinutes).toBe(60)
    expect(domain.entry.lightMinutes).toBe(225)
    expect(domain.entry.awakeMinutes).toBe(15)
    expect(domain.entry.asleepMinutes).toBe(345) // 60 + 60 + 225
    expect(domain.entry.source).toBe('apple_health')
  })

  it('returns null for empty or invalid samples', () => {
    expect(mapHealthKitSleepToDomain([])).toBeNull()
    expect(mapHealthKitSleepToDomain(null)).toBeNull()
  })
})

describe('HealthKit Vitals Mapping', () => {
  it('normalizes daily summaries and metrics for backend sync', () => {
    const raw = {
      date: '2026-10-27',
      steps: 8450,
      activeCalories: 450,
      totalCalories: 2100,
      distanceMeters: 6200,
      restingHeartRate: 58,
      hrvRmssd: 64.5,
      weightKg: 78.4,
      bodyFatPercent: 14.8,
      oxygenSaturation: 98.5
    }

    const payload = mapHealthKitVitalsToDomain(raw)
    expect(payload.source).toContain('Apple Health')
    expect(payload.dailySummaries).toHaveLength(1)

    const s = payload.dailySummaries[0]
    expect(s.date).toBe('2026-10-27')
    expect(s.steps).toBe(8450)
    expect(s.activeCalories).toBe(450)
    expect(s.restingHeartRate).toBe(58)
    expect(s.hrvRmssd).toBe(64.5)
    expect(s.weightKg).toBe(78.4)
    expect(s.oxygenSaturation).toBe(98.5)
  })
})

describe('HealthKit Profile Reading', () => {
  it('returns null on unsupported or non-mobile environments', async () => {
    const profile = await readHealthKitProfile()
    expect(profile).toBeNull()
  })

  it('returns null for workout history on unsupported environments', async () => {
    const history = await readHealthKitWorkoutHistory()
    expect(history).toBeNull()
  })
})
