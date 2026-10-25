import { describe, it, expect } from 'vitest'
import {
  readinessOf,
  withReadinessLogged,
  evaluateSleepPillar,
  evaluateStressMoodPillar,
  evaluateActivityStrainPillar,
  evaluateBiometricsPillar,
  calculateComprehensiveReadiness,
  calculateWeeklyReadinessHistory,
  calculateRecoveryTimeState,
  STRESS_LEVELS,
  MOOD_LEVELS,
} from './readiness-model.js'

describe('Readiness & Recovery Model', () => {
  it('reads default readiness correctly when empty', () => {
    const S = {}
    const r = readinessOf(S, '2026-10-16')
    expect(r.stress).toBe(2)
    expect(r.energy).toBe(4)
    expect(r.mood).toBe(4)
    expect(r.soreness).toBe('none')
    expect(r.recorded).toBe(false)
  })

  it('records subjective readiness and immutably syncs to dayNotes', () => {
    const S = { dayNotes: {} }
    const updated = withReadinessLogged(S, '2026-10-16', {
      stress: 4,
      mood: 5,
      energy: 5,
      soreness: 'mild',
    })

    expect(updated.readiness['2026-10-16'].stress).toBe(4)
    expect(updated.readiness['2026-10-16'].mood).toBe(5)
    expect(updated.readiness['2026-10-16'].energy).toBe(5)
    expect(updated.readiness['2026-10-16'].soreness).toBe('mild')
    expect(updated.readiness['2026-10-16'].recorded).toBe(true)

    // Day notes synced
    expect(updated.dayNotes['2026-10-16'].energy).toBe(5)
    expect(updated.dayNotes['2026-10-16'].mood).toBe(5)
    expect(updated.dayNotes['2026-10-16'].sorenessLevel).toBe('mild')
    expect(updated.dayNotes['2026-10-16'].contextTags).toContain('high_stress')
  })

  it('evaluates sleep pillar accurately with and without logged sleep', () => {
    const S1 = { sleep: {} }
    const p1 = evaluateSleepPillar(S1, '2026-10-16')
    expect(p1.recorded).toBe(false)
    expect(p1.score).toBe(75)

    const S2 = {
      sleep: {
        '2026-10-16': {
          totalMinutes: 480,
          mainMinutes: 480,
          napMinutes: 0,
          quality: 'deep',
          recorded: true,
        },
      },
    }
    const p2 = evaluateSleepPillar(S2, '2026-10-16')
    expect(p2.recorded).toBe(true)
    expect(p2.score).toBeGreaterThanOrEqual(90)
  })

  it('evaluates stress and mood pillar reflecting ratings', () => {
    const highStress = {
      readiness: {
        '2026-10-16': { stress: 5, mood: 1, energy: 1, soreness: 'severe', recorded: true },
      },
    }
    const pLow = evaluateStressMoodPillar(highStress, '2026-10-16')
    expect(pLow.score).toBeLessThan(45)

    const relaxed = {
      readiness: {
        '2026-10-16': { stress: 1, mood: 5, energy: 5, soreness: 'none', recorded: true },
      },
    }
    const pHigh = evaluateStressMoodPillar(relaxed, '2026-10-16')
    expect(pHigh.score).toBeGreaterThanOrEqual(95)
  })

  it('deducts muscular strain for heavy consecutive workout days', () => {
    const S = {
      workouts: [
        { d: '2026-10-15', vol: 18000, ex: [{ sets: [{}, {}, {}, {}] }] },
        { d: '2026-10-14', vol: 15000, ex: [{ sets: [{}, {}, {}, {}] }] },
        { d: '2026-10-13', vol: 12000, ex: [{ sets: [{}, {}, {}, {}] }] },
      ],
    }
    const strain = evaluateActivityStrainPillar(S, '2026-10-16')
    expect(strain.consecutiveDays).toBe(3)
    expect(strain.score).toBeLessThan(75)
  })

  it('calculates comprehensive readiness with battery score', () => {
    const S = {
      sleep: {
        '2026-10-16': {
          totalMinutes: 480,
          mainMinutes: 480,
          napMinutes: 0,
          quality: 'deep',
          recorded: true,
        },
      },
      readiness: {
        '2026-10-16': { stress: 1, mood: 5, energy: 5, soreness: 'none', recorded: true },
      },
      workouts: [],
    }

    const r = calculateComprehensiveReadiness(S, '2026-10-16')
    expect(r.score).toBeGreaterThanOrEqual(90)
    expect(r.batteryState).toBe('peak')
    expect(r.tone).toBe('#10B981')
    expect(r.pillars.sleep.recorded).toBe(true)
    expect(r.pillars.stressMood.recorded).toBe(true)
  })

  it('returns active workout or completed workout overrides correctly', () => {
    const SCompleted = {
      workouts: [{ d: '2026-10-16', vol: 5000 }],
    }
    const r1 = calculateComprehensiveReadiness(SCompleted, '2026-10-16')
    expect(r1.score).toBe(100)
    expect(r1.batteryState).toBe('charged')

    const SActive = {
      active: { workout: { d: '2026-10-16' } },
      workouts: [],
    }
    const r2 = calculateComprehensiveReadiness(SActive, '2026-10-16')
    expect(r2.score).toBe(98)
    expect(r2.batteryState).toBe('active')
  })

  it('generates 7-day battery history correctly', () => {
    const S = { workouts: [], sleep: {} }
    const history = calculateWeeklyReadinessHistory(S, '2026-10-16', 7)
    expect(history.length).toBe(7)
    expect(history[6].dateIso).toBe('2026-10-16')
  })

  it('evaluates biometric pillar with HRV and resting heart rate', () => {
    const SWithBiometrics = {
      readiness: {
        '2026-10-16': { hrvRmssd: 78, restingHeartRate: 52, recorded: true },
      },
    }
    const pillar = evaluateBiometricsPillar(SWithBiometrics, '2026-10-16')
    expect(pillar.recorded).toBe(true)
    expect(pillar.score).toBeGreaterThanOrEqual(95)
    expect(pillar.hrv).toBe(78)
    expect(pillar.rhr).toBe(52)
    expect(pillar.weight).toBe(0.25)

    const SLowHrv = {
      readiness: {
        '2026-10-16': { hrvRmssd: 30, restingHeartRate: 88, recorded: true },
      },
    }
    const lowPillar = evaluateBiometricsPillar(SLowHrv, '2026-10-16')
    expect(lowPillar.score).toBeLessThanOrEqual(40)
  })

  it('integrates biometric pillar into 4-pillar comprehensive readiness', () => {
    const S = {
      sleep: {
        '2026-10-16': { totalMinutes: 480, recorded: true, quality: 'deep' },
      },
      readiness: {
        '2026-10-16': { stress: 2, mood: 4, energy: 4, soreness: 'none', hrvRmssd: 82, restingHeartRate: 54, recorded: true },
      },
      workouts: [],
    }
    const res = calculateComprehensiveReadiness(S, '2026-10-16')
    expect(res.hasBiometrics).toBe(true)
    expect(res.pillars.biometrics.recorded).toBe(true)
    expect(res.pillars.biometrics.weight).toBe(0.25)
    expect(res.pillars.sleep.weight).toBe(0.35)
    expect(res.score).toBeGreaterThanOrEqual(90)
  })

  it('calculates biological recovery time state and tracks sensor estimation status', () => {
    // 1. Without workouts
    const SEmpty = { workouts: [] }
    const stateEmpty = calculateRecoveryTimeState(SEmpty, Date.now())
    expect(stateEmpty.isFullyRecovered).toBe(true)
    expect(stateEmpty.hoursRemaining).toBe(0)
    expect(stateEmpty.hasBiometrics).toBe(false)
    expect(stateEmpty.isEstimated).toBe(true)

    // 2. With recent workout but without biometric tracker (Estimated)
    const now = new Date('2026-10-24T18:00:00').getTime()
    const SWorkout = {
      workouts: [
        {
          id: 'w1',
          d: '2026-10-24',
          start: now - 3 * 60 * 60 * 1000,
          end: now - 2 * 60 * 60 * 1000,
          entries: [
            {
              id: 'squat',
              sets: [
                { done: true, reps: 8, weight: 120 },
                { done: true, reps: 8, weight: 120 },
                { done: true, reps: 8, weight: 120 },
                { done: true, reps: 8, weight: 120 },
              ],
            },
          ],
        },
      ],
      readiness: {},
    }
    const stateWorkout = calculateRecoveryTimeState(SWorkout, now)
    expect(stateWorkout.isEstimated).toBe(true)
    expect(stateWorkout.hasBiometrics).toBe(false)
    expect(stateWorkout.hoursRemaining).toBeGreaterThan(0)
    expect(stateWorkout.isFullyRecovered).toBe(false)

    // 3. With connected biometric sensor (HRV & Resting HR)
    const SWithBiometrics = {
      ...SWorkout,
      readiness: {
        '2026-10-24': {
          hrvRmssd: 75,
          restingHeartRate: 54,
          recorded: true,
        },
      },
    }
    const stateBiometrics = calculateRecoveryTimeState(SWithBiometrics, now)
    expect(stateBiometrics.hasBiometrics).toBe(true)
    expect(stateBiometrics.isEstimated).toBe(false)
  })
})
