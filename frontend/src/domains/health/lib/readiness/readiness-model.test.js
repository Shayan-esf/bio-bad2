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
    expect(p1.score).toBeNull()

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
        { d: '2026-10-15', entries: [{ id: '0025', sets: Array.from({ length: 10 }, () => ({ done: true, w: 100, r: 10 })) }] },
        { d: '2026-10-14', vol: 15000, ex: [{ sets: [{}, {}, {}, {}] }] },
        { d: '2026-10-13', vol: 12000, ex: [{ sets: [{}, {}, {}, {}] }] },
      ],
    }
    const strain = evaluateActivityStrainPillar(S, '2026-10-16')
    expect(strain.consecutiveDays).toBe(3)
    expect(strain.score).toBeLessThan(100)
    expect(strain.score).toBeGreaterThan(evaluateActivityStrainPillar(S, '2026-10-15').score)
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
    expect(r.batteryState).toBe('optimal')
    expect(r.coverage).toBe(50)
    expect(r.tone).toBe('#10B981')
    expect(r.pillars.sleep.recorded).toBe(true)
    expect(r.pillars.stressMood.recorded).toBe(true)
  })

  it('never fabricates 100 or 98 for workout status', () => {
    const SCompleted = {
      workouts: [{ d: '2026-10-16', vol: 5000 }],
    }
    const r1 = calculateComprehensiveReadiness(SCompleted, '2026-10-16')
    expect(r1.score).toBeNull()
    expect(r1.batteryState).toBe('baseline')

    const SActive = {
      active: { workout: { d: '2026-10-16' } },
      workouts: [],
    }
    const r2 = calculateComprehensiveReadiness(SActive, '2026-10-16', new Date('2026-10-16T18:00:00').getTime())
    expect(r2.score).toBeNull()
    expect(r2.batteryState).toBe('active')
  })

  it('generates 7-day battery history correctly', () => {
    const S = { workouts: [], sleep: {} }
    const history = calculateWeeklyReadinessHistory(S, '2026-10-16', 7)
    expect(history.length).toBe(7)
    expect(history[6].dateIso).toBe('2026-10-16')
    expect(history.every(d => d.score === null)).toBe(true)
  })

  it('calibrates HRV and resting HR to each user instead of fixed population limits', () => {
    const history = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [
      '2026-10-' + String(i + 1).padStart(2, '0'), { hrvRmssd: 35, restingHeartRate: 72 },
    ]))
    const current = { hrvRmssd: 35, restingHeartRate: 72 }
    const empty = evaluateBiometricsPillar({ readiness: { '2026-10-16': current } }, '2026-10-16')
    expect(empty.hasData).toBe(true)
    expect(empty.score).toBeNull()
    const S = { readiness: { ...history, '2026-10-16': current } }
    const pillar = evaluateBiometricsPillar(S, '2026-10-16')
    expect(pillar.score).toBe(90)
    expect(pillar.hrvInfo.baseline).toBe(35)
    expect(pillar.rhrInfo.days).toBe(10)
    const low = evaluateBiometricsPillar({ readiness: { ...history, '2026-10-16': { hrvRmssd: 20, restingHeartRate: 90 } } }, '2026-10-16')
    expect(low.score).toBeLessThan(pillar.score)
  })

  it('uses only recorded subjective answers and never counts a biometric-only sync as check-in', () => {
    const biometrics = { readiness: { '2026-10-16': { hrvRmssd: 60, restingHeartRate: 52 } } }
    expect(evaluateStressMoodPillar(biometrics, '2026-10-16').score).toBeNull()
    const logged = withReadinessLogged({}, '2026-10-16', { soreness: 'severe' })
    const pillar = evaluateStressMoodPillar(logged, '2026-10-16')
    expect(pillar.score).toBe(40)
    expect(pillar.coverage).toBe(0.15)
    expect(calculateComprehensiveReadiness(logged, '2026-10-16').score).toBeNull()
  })

  it('penalizes same-day training instead of forcing full recovery and keeps future history out', () => {
    const iso = '2026-10-16'
    const now = new Date(iso + 'T18:00:00').getTime()
    const S = { sleep: { [iso]: { totalMinutes: 480 } }, readiness: { [iso]: { stress: 1, mood: 5, energy: 5, soreness: 'none' } } }
    const before = calculateComprehensiveReadiness(S, iso, now)
    const workout = { d: iso, start: now - 3600000, end: now, entries: [{ id: '0025', sets: Array.from({ length: 10 }, () => ({ done: true, w: 80, r: 8, rir: 0 })) }] }
    const after = calculateComprehensiveReadiness({ ...S, workouts: [workout] }, iso, now)
    expect(after.score).toBeLessThan(before.score)
    const future = calculateComprehensiveReadiness({ ...S, workouts: [{ ...workout, start: now + 1, end: now + 2 }] }, iso, now)
    expect(future.score).toBe(before.score)
  })

  it('calculates biological recovery time state and tracks sensor estimation status', () => {
    // 1. Without workouts
    const SEmpty = { workouts: [] }
    const stateEmpty = calculateRecoveryTimeState(SEmpty, Date.now())
    expect(stateEmpty.status).toBe('unknown')
    expect(stateEmpty.hoursRemaining).toBeNull()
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
              id: '0025',
              sets: [
                { done: true, r: 8, w: 120, rir: 0 },
                { done: true, r: 8, w: 120, rir: 0 },
                { done: true, r: 8, w: 120, rir: 0 },
                { done: true, r: 8, w: 120, rir: 0 },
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
    expect(stateWorkout.status).toBe('recovering')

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
    expect(stateBiometrics.isEstimated).toBe(true)
    expect(stateBiometrics.hoursRemaining).toBe(stateWorkout.hoursRemaining)
  })
})
