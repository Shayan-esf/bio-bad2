import { describe, it, expect } from 'vitest'
import {
  resolveAgeGroup,
  getSleepRecoveryNorms,
  evaluateSleepDuration,
  evaluateSleepEfficiency,
  evaluateRestingHeartRate,
  evaluateHrvRmssd,
  buildRecoveryPeerSummary,
} from './sleep-recovery-norms.js'

describe('sleep-recovery-norms', () => {
  it('resolves age brackets across teens, adults, and older adults', () => {
    expect(resolveAgeGroup(16).id).toBe('14-17')
    expect(resolveAgeGroup(22).id).toBe('18-25')
    expect(resolveAgeGroup(32).id).toBe('26-39')
    expect(resolveAgeGroup(48).id).toBe('40-54')
    expect(resolveAgeGroup(60).id).toBe('55-64')
    expect(resolveAgeGroup(70).id).toBe('65+')
  })

  it('evaluates sleep duration against age-specific NSF guidelines', () => {
    expect(evaluateSleepDuration(8.0, { age: 28 }).status).toBe('optimal')
    expect(evaluateSleepDuration(7.2, { age: 16 }).status).toBe('acceptable')
    expect(evaluateSleepDuration(5.0, { age: 28 }).status).toBe('outside')
  })

  it('evaluates sleep efficiency bands', () => {
    expect(evaluateSleepEfficiency(89).status).toBe('optimal')
    expect(evaluateSleepEfficiency(80).status).toBe('acceptable')
    expect(evaluateSleepEfficiency(68).status).toBe('low')
  })

  it('evaluates resting heart rate and HRV percentiles by age and sex', () => {
    expect(evaluateRestingHeartRate(52, { age: 28, sex: 'male' }).status).toBe('athlete')
    expect(evaluateRestingHeartRate(69, { age: 28, sex: 'female' }).status).toBe('average')

    const hrvMed = evaluateHrvRmssd(54, { age: 30, sex: 'male' })
    expect(hrvMed.percentile).toBe(50)

    const hrvHigh = evaluateHrvRmssd(80, { age: 30, sex: 'male' })
    expect(hrvHigh.percentile).toBeGreaterThan(75)
  })

  it('builds a complete peer recovery summary', () => {
    const summary = buildRecoveryPeerSummary({
      age: 30,
      sex: 'male',
      sleepHours: 7.8,
      sleepEfficiencyPct: 88,
      rhrBpm: 58,
      hrvMs: 62,
    })
    expect(summary.ageGroup.id).toBe('26-39')
    expect(summary.sleepDuration.status).toBe('optimal')
    expect(summary.sleepEfficiency.status).toBe('optimal')
    expect(summary.rhr.status).toBe('good')
    expect(summary.hrv.percentile).toBeGreaterThan(50)
    expect(getSleepRecoveryNorms({ age: 30, sex: 'female' }).rhr.p50).toBe(70)
  })
})
