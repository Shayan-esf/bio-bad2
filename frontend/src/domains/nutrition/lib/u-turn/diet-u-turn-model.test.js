import { describe, it, expect } from 'vitest'
import {
  computeTodayUTurnStats,
  createUTurnLog,
  generateCompensatoryAdvice,
  formatTimeFa,
} from './diet-u-turn-model.js'

describe('diet-u-turn-model', () => {
  it('creates a valid u-turn log object with defaults', () => {
    const log = createUTurnLog({
      foodName: 'پیتزا پپرونی',
      caloriesPerUnit: 280,
      units: 2,
      isManual: false,
    })

    expect(log).toHaveProperty('id')
    expect(log.foodName).toBe('پیتزا پپرونی')
    expect(log.caloriesPerUnit).toBe(280)
    expect(log.units).toBe(2)
    expect(log.totalCalories).toBe(560)
    expect(log.isManual).toBe(false)
    expect(log.status).toBe('scheduled_8am')
    expect(typeof log.timestamp).toBe('number')
  })

  it('handles fractional units and safe calorie calculation without NaN', () => {
    const log = createUTurnLog({
      foodName: 'چیپس سرکه نمکی',
      caloriesPerUnit: 520,
      units: 1.5,
      isManual: true,
    })

    expect(log.totalCalories).toBe(780)
    expect(log.units).toBe(1.5)
  })

  it('computes today stats accurately and filters other dates', () => {
    const todayStr = new Date().toISOString().split('T')[0]
    const yesterdayStr = '2026-05-01'

    const sampleLogs = [
      {
        id: '1',
        foodName: 'بستنی شکلاتی',
        totalCalories: 300,
        units: 1,
        date: todayStr,
      },
      {
        id: '2',
        foodName: 'پیتزا',
        totalCalories: 600,
        units: 2,
        date: todayStr,
      },
      {
        id: '3',
        foodName: 'شیرینی دانمارکی',
        totalCalories: 400,
        units: 1,
        date: yesterdayStr,
      },
    ]

    const stats = computeTodayUTurnStats(sampleLogs, todayStr)
    expect(stats.count).toBe(2)
    expect(stats.totalCalories).toBe(900)
    expect(stats.todayLogs.length).toBe(2)
    expect(stats.todayLogs[0].foodName).toBe('بستنی شکلاتی')
  })

  it('handles null, undefined, or empty logs cleanly', () => {
    const stats = computeTodayUTurnStats(null)
    expect(stats.count).toBe(0)
    expect(stats.totalCalories).toBe(0)
    expect(stats.todayLogs).toEqual([])
  })

  it('generates meaningful compensatory advice string', () => {
    const advice = generateCompensatoryAdvice({
      foodName: 'پیتزا مخصوص',
      totalCalories: 800,
      units: 2,
    })
    expect(advice).toContain('۸:۰۰ صبح')
    expect(typeof advice).toBe('string')
  })
})
