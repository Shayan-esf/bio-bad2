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

  it('calculates daily habits progress correctly', () => {
    const today = '2026-10-26'
    const mockState = {
      goals: {
        ...DEFAULT_GOALS,
        habits: {
          workoutDaysPerWeek: 4,
          dailyWaterMl: 2500,
          dailyCalories: 2000,
          dailySleepHours: 8,
        },
      },
      workouts: [{ d: today, name: 'Chest Day' }],
      calories: {
        days: {
          [today]: {
            waterMl: 2600,
            totalCalories: 1950,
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
    expect(res.doneCount).toBe(4)
    expect(res.totalScorePct).toBe(100)
    expect(res.allCompleted).toBe(true)
  })
})
