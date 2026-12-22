import { describe, it, expect } from 'vitest'
import {
  calculateDots,
  calculateWilks,
  ageAdjustmentFactor,
  classifyStrengthTier,
  estimateLiftPercentile,
  summarizePowerliftingTotal,
  computeDotsTrend,
  buildStrengthStandardsShareCard,
} from './strength-standards.js'

describe('strength-standards', () => {
  it('computes accurate DOTS and Wilks scores for male and female lifters', () => {
    const maleDots = calculateDots(500, 80, 'male')
    const femaleDots = calculateDots(350, 60, 'female')
    const maleWilks = calculateWilks(500, 80, 'male')

    expect(maleDots).toBeGreaterThan(330)
    expect(maleDots).toBeLessThan(360)
    expect(femaleDots).toBeGreaterThan(380)
    expect(femaleDots).toBeLessThan(410)
    expect(maleWilks).toBeGreaterThan(330)
    expect(maleWilks).toBeLessThan(360)

    expect(calculateDots(0, 80, 'male')).toBeNull()
    expect(calculateDots(500, 0, 'male')).toBeNull()
  })

  it('adjusts strength expectations across age brackets', () => {
    expect(ageAdjustmentFactor(28)).toBe(1)
    expect(ageAdjustmentFactor(16)).toBeLessThan(1)
    expect(ageAdjustmentFactor(55)).toBeLessThan(1)
  })

  it('estimates lift percentiles and tiers accurately', () => {
    const avgBench = estimateLiftPercentile({
      liftId: 'bench_press',
      oneRmKg: 80,
      bodyweightKg: 80,
      sex: 'male',
      age: 28,
    })
    expect(avgBench.percentile).toBe(50)
    expect(avgBench.tier.id).toBe('novice')

    const strongDeadlift = estimateLiftPercentile({
      liftId: 'deadlift',
      oneRmKg: 190,
      bodyweightKg: 80,
      sex: 'male',
      age: 28,
    })
    expect(strongDeadlift.percentile).toBeGreaterThanOrEqual(88)
    expect(strongDeadlift.tier.id).toBe('advanced')

    expect(estimateLiftPercentile({ liftId: 'unknown', oneRmKg: 100, bodyweightKg: 80 })).toBeNull()
  })

  it('summarizes 3-lift total with DOTS and Wilks', () => {
    const summary = summarizePowerliftingTotal({
      squatKg: 140,
      benchKg: 100,
      deadliftKg: 180,
      bodyweightKg: 80,
      sex: 'male',
    })
    expect(summary.totalKg).toBe(420)
    expect(summary.liftsCount).toBe(3)
    expect(summary.dots).toBeGreaterThan(270)
    expect(summary.wilks).toBeGreaterThan(270)
  })

  it('classifies tiers by percentile thresholds', () => {
    expect(classifyStrengthTier(97).id).toBe('elite')
    expect(classifyStrengthTier(85).id).toBe('advanced')
    expect(classifyStrengthTier(60).id).toBe('intermediate')
    expect(classifyStrengthTier(30).id).toBe('novice')
    expect(classifyStrengthTier(10).id).toBe('beginner')
  })

  it('computes monthly cumulative DOTS trend from workouts', () => {
    const workouts = [
      { d: '2026-09-10', exercises: [{ id: '0043', sets: [{ w: 100, r: 5 }] }, { id: '0025', sets: [{ w: 70, r: 5 }] }] },
      { d: '2026-10-12', exercises: [{ id: '0043', sets: [{ w: 120, r: 5 }] }, { id: '0032', sets: [{ w: 140, r: 5 }] }] },
    ]
    const trend = computeDotsTrend(workouts, { bodyweightKg: 80, sex: 'male', months: 6 })
    expect(trend).toHaveLength(2)
    expect(trend[1].totalKg).toBeGreaterThan(trend[0].totalKg)
    expect(trend[1].dots).toBeGreaterThan(trend[0].dots)
  })

  it('builds a valid ShareCardStudio payload', () => {
    const powerSummary = summarizePowerliftingTotal({ squatKg: 140, benchKg: 100, deadliftKg: 180, bodyweightKg: 80, sex: 'male' })
    const lift = estimateLiftPercentile({ liftId: 'deadlift', oneRmKg: 180, bodyweightKg: 80, sex: 'male' })
    const card = buildStrengthStandardsShareCard({
      powerSummary,
      lifts: [{ id: 'deadlift', oneRmKg: 180, standard: lift }],
      isFa: true,
      unit: 'kg',
    })
    expect(card.hero.value).toBe('420')
    expect(card.stats.length).toBeGreaterThanOrEqual(2)
  })
})
