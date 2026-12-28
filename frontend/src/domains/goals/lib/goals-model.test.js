import { describe, it, expect } from 'vitest'
import {
  DEFAULT_GOALS,
  generateMilestones,
  calculateGoalProgress,
  calculateDailyHabitsProgress,
  calculate1RMProgress,
  calculateMeasurementProgress,
  buildSyncedGoals,
} from './goals-model.js'

describe('goals-model tests', () => {
  it('generates 4 milestones for weight loss', () => {
    const milestones = generateMilestones(90, 80, 'fat_loss')
    expect(milestones).toHaveLength(4)
    expect(milestones[0].pct).toBe(25)
    expect(milestones[0].targetKg).toBe(87.5)
    expect(milestones[1].targetKg).toBe(85)
    expect(milestones[2].targetKg).toBe(82.5)
    expect(milestones[3].targetKg).toBe(80)
  })

  it('generates 4 milestones for muscle gain (hypertrophy)', () => {
    const milestones = generateMilestones(70, 78, 'hypertrophy')
    expect(milestones).toHaveLength(4)
    expect(milestones[0].targetKg).toBe(72)
    expect(milestones[1].targetKg).toBe(74)
    expect(milestones[2].targetKg).toBe(76)
    expect(milestones[3].targetKg).toBe(78)
  })

  it('handles empty or identical start and target weights', () => {
    expect(generateMilestones(80, 80)).toHaveLength(0)
    expect(generateMilestones(0, 80)).toHaveLength(0)
  })

  it('calculates macro goal progress correctly', () => {
    const mockState = {
      bodyweight: [
        { d: '2026-10-01', w: 85 },
        { d: '2026-10-15', w: 82.5 },
      ],
      goals: {
        ...DEFAULT_GOALS,
        startWeightKg: 85,
        targetWeightKg: 75,
        weeklyPaceKg: 0.5,
      },
    }

    const res = calculateGoalProgress(mockState)
    expect(res.hasGoal).toBe(true)
    expect(res.isLoss).toBe(true)
    expect(res.curW).toBe(82.5)
    expect(res.targetW).toBe(75)
    expect(res.deltaToTarget).toBe(7.5)
    // 2.5 kg lost out of 10 kg = 25%
    expect(res.progressPct).toBe(25)
    expect(res.estimatedWeeks).toBe(15) // 7.5 / 0.5 = 15
    expect(res.milestones).toHaveLength(4)
    expect(res.milestones[0].reached).toBe(true)
    expect(res.milestones[1].reached).toBe(false)
  })

  it('calculates 1RM performance progress accurately', () => {
    // Current 80kg bench press, target 100kg
    const res = calculate1RMProgress(80, 100)
    expect(res.hasTarget).toBe(true)
    expect(res.curKg).toBe(80)
    expect(res.targetKg).toBe(100)
    expect(res.pct).toBe(80)
    expect(res.deltaKg).toBe(20)
    expect(res.achieved).toBe(false)

    // Target achieved
    const achievedRes = calculate1RMProgress(105, 100)
    expect(achievedRes.achieved).toBe(true)
    expect(achievedRes.pct).toBe(100)
    expect(achievedRes.deltaKg).toBe(0)
  })

  it('calculates body measurement progress accurately', () => {
    // Target waist reduction: current 86cm, target 80cm
    const waistRes = calculateMeasurementProgress(86, 80, true)
    expect(waistRes.hasTarget).toBe(true)
    expect(waistRes.deltaCm).toBe(6)
    expect(waistRes.achieved).toBe(false)

    // Target achieved
    const reachedRes = calculateMeasurementProgress(79.5, 80, true)
    expect(reachedRes.achieved).toBe(true)
  })

  it('calculates daily missions from the athlete goals (session, protein, calories, water, sleep)', () => {
    const today = '2026-10-26'
    const mockState = {
      bodyweight: [{ d: '2026-10-01', w: 60 }],
      goals: {
        ...DEFAULT_GOALS,
        habits: {
          workoutDaysPerWeek: 4,
          dailyWaterMl: 2500,
          dailyCalories: 2000,
          dailyProteinG: 120,
          dailySleepHours: 8,
        },
      },
      workouts: [{ d: today, name: 'Chest Day' }],
      hydration: { [today]: { total: 2600 } },
      calories: {
        days: {
          [today]: {
            lunch: [{ id: '1', kcal: 1950, protein: 120, carbs: 180, fat: 55 }],
          },
        },
      },
      sleep: {
        [today]: {
          totalMinutes: 450, // 7.5 hrs >= (8 - 1) * 60 = 420
        },
      },
    }

    const res = calculateDailyHabitsProgress(mockState, today)
    expect(res.pillars.map(p => p.id)).toEqual(['workout', 'protein', 'calories', 'water', 'sleep'])
    expect(res.doneCount).toBe(5)
    expect(res.totalScorePct).toBe(100)
    expect(res.allCompleted).toBe(true)
  })

  it('reads water and calories from the real app stores (hydration totals + meal slots)', () => {
    const today = '2026-10-26'
    const mockState = {
      goals: {
        ...DEFAULT_GOALS,
        habits: { workoutDaysPerWeek: 4, dailyWaterMl: 2500, dailyCalories: 2000, dailySleepHours: 8 },
      },
      workouts: [{ d: today, name: 'Chest Day' }],
      hydration: { [today]: { total: 2750 } },
      calories: {
        days: {
          [today]: {
            breakfast: [{ id: '1', kcal: 600, protein: 30, carbs: 60, fat: 20 }],
            lunch: [{ id: '2', kcal: 800, protein: 50, carbs: 80, fat: 25 }],
            dinner: [{ id: '3', kcal: 550, protein: 40, carbs: 50, fat: 18 }],
            snack: [],
          },
        },
      },
      sleep: { [today]: { totalMinutes: 450 } },
    }

    const res = calculateDailyHabitsProgress(mockState, today)
    expect(res.pillars.find(p => p.id === 'water').done).toBe(true)
    expect(res.pillars.find(p => p.id === 'calories').done).toBe(true)
    expect(res.pillars.find(p => p.id === 'protein')).toBeUndefined() // no protein target set
    expect(res.doneCount).toBe(4) // session + calories + water + sleep
  })

  it('supports dynamic water target and smart rest-day auto completion', () => {
    const today = '2026-10-26'
    const mockRestState = {
      bodyweight: [{ d: '2026-10-20', w: 80 }],
      routines: [{ id: 'r1', name: 'Push' }],
      week: { 0: 'r1' }, // Day 0 is Sunday, today is Monday (Day 1) -> Rest day
      hydration: { [today]: { total: 2900 } },
      goals: {
        ...DEFAULT_GOALS,
        habits: {
          custom: [
            { id: 'supps', labelFa: 'مصرف مکمل', doneDates: [today] },
          ],
        },
      },
    }

    const res = calculateDailyHabitsProgress(mockRestState, today)
    expect(res.isRestDay).toBe(true)
    expect(res.workoutDone).toBe(true)
    expect(res.targetWaterMl).toBeGreaterThanOrEqual(2500)
    expect(res.pillars.find(p => p.id === 'workout').statusText).toBe('روز ریکاوری')
    expect(res.pillars.find(p => p.id === 'supps').done).toBe(true)
    expect(res.pillars.find(p => p.id === 'sleep').done).toBe(false)
    expect(res.doneCount).toBe(3) // workout (rest auto-done) + water + supps; sleep remains pending until logged
    expect(res.totalCount).toBe(4)
    expect(res.allCompleted).toBe(false)
  })

  it('falls back to the glasses mirror when hydration store has no entry', () => {
    const today = '2026-10-26'
    const mockState = {
      goals: { ...DEFAULT_GOALS, habits: { dailyWaterMl: 2000 } },
      calories: { waterGlassesByDate: { [today]: 9 } }, // 9 * 250 = 2250ml
    }
    const res = calculateDailyHabitsProgress(mockState, today)
    const water = res.pillars.find(p => p.id === 'water')
    expect(water.done).toBe(true)
    expect(water.pct).toBe(100)
  })
})

describe('buildSyncedGoals 1RM list', () => {
  const state = {
    bodyweight: [],
    goals: {
      ...DEFAULT_GOALS,
      performance: {
        ...DEFAULT_GOALS.performance,
        target1RM: {
          bench_press: { labelFa: 'پرس سینه هالتر', targetKg: 100 },
          pull_up: { labelFa: 'بارفیکس', targetKg: 20 },
        },
      },
    },
  }

  it('replaces the stored list when the editor sends the complete list', () => {
    const merged = buildSyncedGoals(state, {
      performance: { target1RM: { squat: { labelFa: 'اسکوات پا', targetKg: 140 } } },
    })

    // A lift the user removed must not come back on save.
    expect(Object.keys(merged.performance.target1RM)).toEqual(['squat'])
  })

  it('keeps the stored list when no 1RM list is sent', () => {
    const merged = buildSyncedGoals(state, { performance: {} })
    expect(merged.performance.target1RM.pull_up.targetKg).toBe(20)
  })
})
