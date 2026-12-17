import { describe, expect, it } from 'vitest'
import {
  resolveUserMetProfile,
  estimateWorkoutBurnLocal,
  estimateRoutineBurn,
  buildDailyWorkoutBurnMap,
} from './mets-burn.js'

describe('mets-burn client engine', () => {
  it('resolves user weight in kg even when store unit is lb', () => {
    const profile = resolveUserMetProfile({
      unit: 'lb',
      bodyweight: [{ d: '2026-12-01', w: 176.4 }],
      calories: { profile: { heightCm: 180, age: 30, sex: 'male' } },
    })
    expect(profile.weightKg).toBeCloseTo(80, 0)
    expect(profile.heightCm).toBe(180)
    expect(profile.age).toBe(30)
    expect(profile.sex).toBe('male')
  })

  it('estimates gross and net active burn separating work and rest', () => {
    const workout = {
      id: 'w1',
      d: '2026-12-17',
      start: 1700000000000,
      end: 1700003600000, // 60 min
      entries: [
        {
          id: 'barbell_squat',
          n: 'Barbell Squat',
          bp: 'upper legs',
          sets: [
            { r: 8, w: 100, done: true, rpe: 8.5 },
            { r: 8, w: 100, done: true, rpe: 9 },
            { r: 8, w: 100, done: true, rpe: 9 },
          ],
        },
      ],
    }
    const burn = estimateWorkoutBurnLocal(workout, { weightKg: 80, heightCm: 180, age: 28, sex: 'male' })
    expect(burn).not.toBeNull()
    expect(burn.grossKcal).toBeGreaterThan(burn.netActiveKcal)
    expect(burn.netActiveKcal).toBeGreaterThan(0)
    expect(burn.formula).toBe('corrected_met')
    expect(burn.effectiveAvgMet).toBeGreaterThan(1.5)
    expect(burn.breakdown.length).toBeGreaterThanOrEqual(2)
  })

  it('estimates pre-workout routine burn range', () => {
    const routine = {
      id: 'r1',
      name: 'Leg Day',
      ex: [
        { id: 'squat', name: 'Barbell Squat', bodyPart: 'upper legs', sets: 4, reps: '8-10', restSec: 120 },
        { id: 'lunge', name: 'Walking Lunge', bodyPart: 'upper legs', sets: 3, reps: 12, restSec: 90 },
      ],
    }
    const est = estimateRoutineBurn(routine, { unit: 'kg', bodyweight: [{ w: 75 }] })
    expect(est).not.toBeNull()
    expect(est.estimatedMinutes).toBeGreaterThan(10)
    expect(est.lowKcal).toBeGreaterThan(0)
    expect(est.highKcal).toBeGreaterThan(est.lowKcal)
  })

  it('aggregates multiple workouts per ISO day in buildDailyWorkoutBurnMap', () => {
    const workouts = [
      { id: 'a', d: '2026-12-17', durationMin: 40, entries: [{ n: 'Bench Press', bp: 'chest', sets: [{ r: 10, done: true }] }] },
      { id: 'b', d: '2026-12-17', durationMin: 20, entries: [{ n: 'Running Treadmill', bp: 'cardio', sets: [{ minutes: 20, done: true }] }] },
    ]
    const map = buildDailyWorkoutBurnMap(workouts, { unit: 'kg', bodyweight: [{ w: 75 }] })
    expect(map['2026-12-17']).toBeDefined()
    expect(map['2026-12-17'].sessions).toBe(2)
    expect(map['2026-12-17'].netActiveKcal).toBeGreaterThan(150)
    expect(map['2026-12-17'].effectiveAvgMet).toBeGreaterThan(2)
  })
})
