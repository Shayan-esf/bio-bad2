import { describe, it, expect } from 'vitest'
import {
  calculateCaloricPace,
  calculateGoalETA,
  getStrength1RMRating,
  getBfpClassification,
  calculateWHtR,
  MILESTONE_PHASES,
} from './sports-science.js'

describe('sports-science tests', () => {
  it('calculates caloric pace accurately', () => {
    const pace05 = calculateCaloricPace(0.5, true)
    expect(pace05.dailyKcal).toBe(550)
    expect(pace05.weeklyKcal).toBe(3850)
    expect(pace05.safetyTone).toBe('emerald')

    const pace025 = calculateCaloricPace(0.25, false)
    expect(pace025.dailyKcal).toBe(275)
    expect(pace025.safetyTone).toBe('blue')

    const pace075 = calculateCaloricPace(0.75, true)
    expect(pace075.dailyKcal).toBe(825)
    expect(pace075.safetyTone).toBe('amber')
  })

  it('calculates goal ETA and week span', () => {
    const eta = calculateGoalETA(85, 80, 0.5)
    expect(eta.deltaKg).toBe(5)
    expect(eta.weeks).toBe(10)
    expect(eta.days).toBe(70)
    expect(typeof eta.targetDateFa).toBe('string')
  })

  it('calculates 1RM strength rating and relative ratio', () => {
    // 100kg bench at 75kg bodyweight = 1.33x BW -> advanced
    const bench = getStrength1RMRating('bench_press', 100, 75, 'male')
    expect(bench.ratio).toBe(1.33)
    expect(bench.tier).toBe('advanced')

    // 180kg deadlift at 80kg bodyweight = 2.25x BW -> advanced
    const deadlift = getStrength1RMRating('deadlift', 180, 80, 'male')
    expect(deadlift.ratio).toBe(2.25)
    expect(deadlift.tier).toBe('advanced')

    // 0kg -> unranked
    const unranked = getStrength1RMRating('squat', 0, 75, 'male')
    expect(unranked.tier).toBe('unranked')

    // extended lifts: barbell_row, leg_press, custom fallback
    const row = getStrength1RMRating('barbell_row', 90, 75, 'male')
    expect(row.ratio).toBe(1.2)
    expect(row.tier).toBe('advanced')

    const custom = getStrength1RMRating('custom_curl', 50, 75, 'male')
    expect(custom.ratio).toBe(0.67)
    expect(custom.tier).toBe('beginner')
  })

  it('classifies body fat percentage according to ACSM norms', () => {
    const maleAthletic = getBfpClassification(10, 'male')
    expect(maleAthletic.tier).toBe('athlete')

    const maleFitness = getBfpClassification(15, 'male')
    expect(maleFitness.tier).toBe('fitness')

    const femaleFitness = getBfpClassification(22, 'female')
    expect(femaleFitness.tier).toBe('fitness')
  })

  it('calculates waist to height ratio (WHtR)', () => {
    // 75cm waist / 175cm height = 0.43 (ideal)
    const whtr = calculateWHtR(75, 175)
    expect(whtr.ratio).toBe(0.43)
    expect(whtr.tone).toBe('emerald')

    // 95cm waist / 170cm height = 0.56 (elevated)
    const elevated = calculateWHtR(95, 170)
    expect(elevated.ratio).toBe(0.56)
    expect(elevated.tone).toBe('amber')
  })

  it('verifies 4 milestone physiological phases', () => {
    expect(MILESTONE_PHASES).toHaveLength(4)
    expect(MILESTONE_PHASES[0].pct).toBe(25)
    expect(MILESTONE_PHASES[3].pct).toBe(100)
  })
})
