import { describe, it, expect } from 'vitest'
import {
  TEMPTATION_ITEMS,
  DAILY_MAX_SCORE,
  POINTS_PER_RESISTANCE,
  getTodayTemptationLogs,
  calcTodayScore,
  calcTotalCounts,
  createTemptationLog,
  calcSavedCalories,
  calcResistanceStreak,
  buildWeeklyTemptationTrend,
  calcTemptationInsights,
} from './temptations-model.js'

describe('temptations-model', () => {
  it('defines 8 specific temptation items with proper labels and points', () => {
    expect(TEMPTATION_ITEMS).toHaveLength(8)
    const ids = TEMPTATION_ITEMS.map(i => i.id)
    expect(ids).toEqual([
      'fast_food',
      'greasy_food',
      'sweets',
      'snacks',
      'salty_food',
      'smoking',
      'overeating',
      'no_refusal',
    ])

    const fastFood = TEMPTATION_ITEMS.find(i => i.id === 'fast_food')
    expect(fastFood.label).toBe('فست‌فود یا پیتزا')
    expect(fastFood.points).toBe(15)

    const noRefusal = TEMPTATION_ITEMS.find(i => i.id === 'no_refusal')
    expect(noRefusal.label).toBe('امروز به چیزی «نه» نگفتم')
    expect(noRefusal.points).toBe(0)
  })

  it('filters today logs correctly', () => {
    const logs = [
      { id: '1', date: '2026-11-29', itemId: 'fast_food' },
      { id: '2', date: '2026-11-30', itemId: 'sweets' },
      { id: '3', date: '2026-11-30', itemId: 'smoking' },
    ]
    const todayLogs = getTodayTemptationLogs(logs, '2026-11-30')
    expect(todayLogs).toHaveLength(2)
    expect(todayLogs.map(l => l.id)).toEqual(['2', '3'])
  })

  it('calculates today score correctly and caps at DAILY_MAX_SCORE (60)', () => {
    expect(calcTodayScore([])).toBe(0)

    const oneLog = [{ itemId: 'fast_food', points: 15 }]
    expect(calcTodayScore(oneLog)).toBe(15)

    const threeLogs = [
      { itemId: 'fast_food', points: 15 },
      { itemId: 'sweets', points: 15 },
      { itemId: 'snacks', points: 15 },
    ]
    expect(calcTodayScore(threeLogs)).toBe(45)

    const fourLogs = [
      { itemId: 'fast_food', points: 15 },
      { itemId: 'sweets', points: 15 },
      { itemId: 'snacks', points: 15 },
      { itemId: 'smoking', points: 15 },
    ]
    expect(calcTodayScore(fourLogs)).toBe(60)

    // Capping at 60 points when 5 items logged
    const fiveLogs = [
      ...fourLogs,
      { itemId: 'greasy_food', points: 15 },
    ]
    expect(calcTodayScore(fiveLogs)).toBe(60)

    // no_refusal gives 0 points
    const noRefusalLogs = [{ itemId: 'no_refusal', points: 0 }]
    expect(calcTodayScore(noRefusalLogs)).toBe(0)
  })

  it('calculates total counts per category and grand total', () => {
    const logs = [
      { itemId: 'fast_food' },
      { itemId: 'fast_food' },
      { itemId: 'sweets' },
      { itemId: 'no_refusal' },
    ]
    const counts = calcTotalCounts(logs)
    expect(counts.totalCount).toBe(4)
    expect(counts.fast_food).toBe(2)
    expect(counts.sweets).toBe(1)
    expect(counts.no_refusal).toBe(1)
    expect(counts.greasy_food).toBe(0)
  })

  it('creates temptation log with valid structure', () => {
    const log = createTemptationLog('fast_food', '2026-11-30', 1732958400000, { triggerId: 'stress' })
    expect(log.id).toBeDefined()
    expect(log.date).toBe('2026-11-30')
    expect(log.itemId).toBe('fast_food')
    expect(log.points).toBe(15)
    expect(log.calories).toBe(420)
    expect(log.triggerId).toBe('stress')
    expect(typeof log.time).toBe('string')
  })

  it('calculates saved calories, streak, weekly trend, and pattern insights', () => {
    const logs = [
      { id: '1', date: '2026-12-03', time: '22:15', itemId: 'sweets', points: 15, calories: 280, triggerId: 'stress' },
      { id: '2', date: '2026-12-04', time: '21:40', itemId: 'sweets', points: 15, calories: 280, triggerId: 'stress' },
      { id: '3', date: '2026-12-05', time: '23:05', itemId: 'fast_food', points: 15, calories: 420, triggerId: 'fatigue' },
      { id: '4', date: '2026-12-05', time: '14:00', itemId: 'no_refusal', points: 0, calories: 0 },
    ]

    expect(calcSavedCalories(logs)).toBe(980)

    const streak = calcResistanceStreak(logs, '2026-12-05')
    expect(streak.currentStreak).toBe(3)
    expect(streak.hasToday).toBe(true)

    const trend = buildWeeklyTemptationTrend(logs, '2026-12-05')
    expect(trend).toHaveLength(7)
    expect(trend[6].date).toBe('2026-12-05')
    expect(trend[6].score).toBe(15)

    const insights = calcTemptationInsights(logs)
    expect(insights.totalResistedCount).toBe(3)
    expect(insights.totalSavedKcal).toBe(980)
    expect(insights.topItem.id).toBe('sweets')
    expect(insights.topTrigger.id).toBe('stress')
    expect(insights.peakWindowLabel).toBe('شب (۲۱ تا ۵)')
  })
})
