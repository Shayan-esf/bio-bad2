import { describe, it, expect } from 'vitest'
import {
  DEFAULT_WATER_GOAL_ML,
  calculateDailyWaterGoal,
  hydrationOf,
  withWaterLogged,
  withWaterUndo,
  withWaterEntryRemoved,
  withElectrolyteToggled,
  calculateMonthlyHydrationCalendar,
  calculateWeeklyHydrationTrend,
  calculateHydrationStreak,
  calculateHydrationPacing,
  formatWaterVolume,
  intraWorkoutWaterTotal,
} from './hydration-model.js'

describe('hydration-model', () => {
  it('calculates water goal dynamically based on bodyweight and workout status', () => {
    // 70kg athlete: 70 * 35 = 2450 -> rounded to 2500
    const S = {
      bodyweight: [{ d: '2026-10-10', w: 70 }],
      workouts: [],
    }
    expect(calculateDailyWaterGoal(S, '2026-10-15')).toBe(2500)

    // With workout: +500ml
    const SWorkout = {
      ...S,
      workouts: [{ d: '2026-10-15', id: 'w1' }],
    }
    expect(calculateDailyWaterGoal(SWorkout, '2026-10-15')).toBe(3000)

    // With custom ratio: 45ml/kg (70 * 45 = 3150 -> 3200)
    const SIntense = {
      ...S,
      hydrationRatio: 45,
    }
    expect(calculateDailyWaterGoal(SIntense, '2026-10-15')).toBe(3200)

    // Manual mode overrides smart calculation
    const SManual = {
      hydrationGoalMode: 'manual',
      hydrationGoal: 4200,
      bodyweight: [{ d: '2026-10-10', w: 70 }],
    }
    expect(calculateDailyWaterGoal(SManual, '2026-10-15')).toBe(4200)

    // With creatine bonus: +400ml
    const SCreatine = {
      ...S,
      hydrationCreatineAdd: true,
    }
    expect(calculateDailyWaterGoal(SCreatine, '2026-10-15')).toBe(2900) // 2500 + 400

    // With hot weather bonus: +350ml
    const SHot = {
      ...S,
      hydrationHotWeather: true,
    }
    expect(calculateDailyWaterGoal(SHot, '2026-10-15')).toBe(2850) // 2500 + 350

    // With intense detailed workout (METs): scales above flat 500ml
    const SHeavyWorkout = {
      ...S,
      workouts: [
        {
          d: '2026-10-15',
          id: 'w2',
          durationMin: 60,
          entries: [
            { n: 'Running Treadmill', bp: 'cardio', sets: [{ minutes: 45, done: true }] },
          ],
        },
      ],
    }
    expect(calculateDailyWaterGoal(SHeavyWorkout, '2026-10-15')).toBeGreaterThan(3000)
  })

  it('logs water and accumulates total volume immutably', () => {
    let S = {}
    S = withWaterLogged(S, '2026-10-15', 250, 'glass')
    S = withWaterLogged(S, '2026-10-15', 500, 'bottle')
    S = withWaterLogged(S, '2026-10-15', 150, 'intra_workout')

    const hyd = hydrationOf(S, '2026-10-15')
    expect(hyd.total).toBe(900)
    expect(hyd.logs).toHaveLength(3)
    expect(intraWorkoutWaterTotal(S, '2026-10-15')).toBe(150)
  })

  it('undoes last logged water entry correctly', () => {
    let S = {}
    S = withWaterLogged(S, '2026-10-15', 250, 'glass')
    S = withWaterLogged(S, '2026-10-15', 500, 'bottle')
    S = withWaterUndo(S, '2026-10-15')

    const hyd = hydrationOf(S, '2026-10-15')
    expect(hyd.total).toBe(250)
    expect(hyd.logs).toHaveLength(1)
  })

  it('syncs logged water to calories.waterGlassesByDate when calories state exists', () => {
    let S = { calories: { waterGlassesByDate: {} } }
    S = withWaterLogged(S, '2026-10-15', 500, 'bottle')
    expect(S.calories.waterGlassesByDate['2026-10-15']).toBe(2)

    S = withWaterUndo(S, '2026-10-15')
    expect(S.calories.waterGlassesByDate['2026-10-15']).toBe(0)
  })

  it('toggles smart electrolyte items for the day', () => {
    let S = {}
    S = withElectrolyteToggled(S, '2026-10-15', 'magnesium')
    expect(hydrationOf(S, '2026-10-15').electrolytes).toContain('magnesium')

    S = withElectrolyteToggled(S, '2026-10-15', 'magnesium')
    expect(hydrationOf(S, '2026-10-15').electrolytes).not.toContain('magnesium')
  })

  it('calculates monthly hydration calendar with deficit days categorization', () => {
    const S = {
      hydrationGoal: 2000,
      hydration: {
        '2026-10-01': { total: 2200, target: 2000 }, // met
        '2026-10-02': { total: 800, target: 2000 },  // deficit (< 70%)
        '2026-10-03': { total: 1600, target: 2000 }, // partial (>= 70% but not met)
      },
    }

    const cal = calculateMonthlyHydrationCalendar(S, '2026-10')
    expect(cal.loggedDaysCount).toBe(3)
    expect(cal.metDaysCount).toBe(1)
    expect(cal.deficitDaysCount).toBe(1)
    expect(cal.avgDailyMl).toBe(Math.round((2200 + 800 + 1600) / 3))
  })

  it('formats water volume in ml and liters in Persian and English', () => {
    expect(formatWaterVolume(500, true)).toContain('۵۰۰ میلی‌لیتر')
    expect(formatWaterVolume(2500, true)).toContain('۲٫۵ لیتر')
    expect(formatWaterVolume(2500, false)).toBe('2.5 L')
  })

  it('removes a specific water entry by id', () => {
    let S = {}
    S = withWaterLogged(S, '2026-10-15', 250, 'glass')
    S = withWaterLogged(S, '2026-10-15', 500, 'bottle')
    const firstId = hydrationOf(S, '2026-10-15').logs[1].id
    S = withWaterEntryRemoved(S, '2026-10-15', firstId)

    const hyd = hydrationOf(S, '2026-10-15')
    expect(hyd.total).toBe(500)
    expect(hyd.logs).toHaveLength(1)
  })

  it('computes hydration streak, weekly trend, and time-of-day pacing', () => {
    const S = {
      hydrationGoal: 2000,
      hydrationGoalMode: 'manual',
      hydration: {
        '2026-10-13': { total: 2000, target: 2000 },
        '2026-10-14': { total: 2500, target: 2000 },
        '2026-10-15': { total: 1000, target: 2000 },
      },
    }
    expect(calculateHydrationStreak(S, '2026-10-15')).toBe(2)

    const week = calculateWeeklyHydrationTrend(S, '2026-10-15', 7)
    expect(week.days).toHaveLength(7)
    expect(week.metDaysCount).toBe(2)
    expect(week.loggedDaysCount).toBe(3)

    const pacingAfternoon = calculateHydrationPacing(
      hydrationOf(S, '2026-10-15'),
      new Date('2026-10-15T18:00:00')
    )
    expect(pacingAfternoon.status).toBe('behind')
    expect(pacingAfternoon.glassesLeft).toBe(4)
  })
})
