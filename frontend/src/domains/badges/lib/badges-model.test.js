import { describe, it, expect } from 'vitest'
import {
  evaluateWeightBadges,
  evaluateHydrationBadges,
  evaluateNutritionBadges,
  evaluateReadinessBadges,
  evaluateSleepBadges,
  evaluateWorkoutPrBadges,
  evaluateCaffeineBadges,
  evaluateCalorieBadges,
} from './badges-model.js'

describe('badges-model evaluations', () => {
  it('evaluates weight badges accurately', () => {
    const mockStore = {
      targetW: 80,
      bodyweight: [
        { d: '2026-10-01', w: 85 },
        { d: '2026-10-02', w: 84.5 },
        { d: '2026-10-03', w: 84 },
        { d: '2026-10-04', w: 83.5 },
        { d: '2026-10-05', w: 83 },
        { d: '2026-10-06', w: 82.5 },
        { d: '2026-10-07', w: 82 },
      ],
    }

    const scopes = evaluateWeightBadges(mockStore)
    expect(scopes.length).toBe(2)
    const currentScope = scopes[0]
    expect(currentScope.badges[0].id).toBe('weight_log_7')
    expect(currentScope.badges[0].earned).toBe(true)

    const milestones = scopes[1]
    expect(milestones.badges[0].id).toBe('weight_drop_1kg')
    expect(milestones.badges[0].earned).toBe(true) // dropped 3kg
    expect(milestones.badges[1].id).toBe('weight_drop_3kg')
    expect(milestones.badges[1].earned).toBe(true)
  })

  it('evaluates hydration badges', () => {
    const mockStore = {
      hydration: {
        dailyTargetMl: 2500,
        logs: {
          '2026-10-16': {
            entries: [
              { amountMl: 1000, type: 'glass' },
              { amountMl: 1500, type: 'bottle' },
              { amountMl: 600, type: 'intra_workout' },
            ],
            electrolyte: true,
          },
        },
      },
    }

    const scopes = evaluateHydrationBadges(mockStore, '2026-10-16')
    const todayBadges = scopes[0].badges
    expect(todayBadges.find(b => b.id === 'water_target_100')?.earned).toBe(true)
    expect(todayBadges.find(b => b.id === 'water_intra_workout')?.earned).toBe(true)
    expect(todayBadges.find(b => b.id === 'water_electrolytes')?.earned).toBe(true)
  })

  it('evaluates nutrition badges', () => {
    const mockStore = {
      nutrition: {
        targets: { proteinTarget: 150, creatineTarget: 5 },
        logs: {
          '2026-10-16': {
            proteinTotal: 160,
            creatineTotal: 5,
            vitamins: { vit_d3: true, zinc: true, omega3: true },
          },
        },
      },
    }

    const scopes = evaluateNutritionBadges(mockStore, '2026-10-16')
    const todayBadges = scopes[0].badges
    expect(todayBadges.find(b => b.id === 'protein_target_hit')?.earned).toBe(true)
    expect(todayBadges.find(b => b.id === 'creatine_logged')?.earned).toBe(true)
    expect(todayBadges.find(b => b.id === 'vitamins_taken')?.earned).toBe(true)
  })

  it('evaluates PR and strength records', () => {
    const mockStore = {
      workouts: [
        {
          d: '2026-10-01',
          vol: 5000,
          entries: [
            { id: 'barbell-bench-press', sets: [{ w: 105, r: 5, done: true }] },
          ],
        },
        {
          d: '2026-10-05',
          vol: 6000,
          entries: [
            { id: 'barbell-squat', sets: [{ w: 145, r: 5, done: true }] },
          ],
        },
      ],
      exWeights: {
        'barbell-bench-press': { w: 105 },
        'barbell-squat': { w: 145 },
      },
    }

    const scopes = evaluateWorkoutPrBadges(mockStore)
    const eliteBadges = scopes[1].badges
    expect(eliteBadges.find(b => b.id === 'club_bench_100')?.earned).toBe(true)
    expect(eliteBadges.find(b => b.id === 'club_squat_140')?.earned).toBe(true)
  })

  it('evaluates caffeine badges and exact count of 12 (6 per scope)', () => {
    const mockStore = {
      caffeine: {
        settings: { dailyGoal: 200, bedtime: 23 * 60 + 30, bufferHours: 8 },
        logs: {
          '2026-10-16': {
            entries: [
              { id: '1', name: 'Espresso', mg: 60, at: '2026-10-16T09:00:00Z', kind: 'coffee' },
              { id: '2', name: 'Pre-Workout', mg: 200, at: '2026-10-16T11:00:00Z', kind: 'pre_workout' },
            ],
            confirmed: true,
          },
        },
      },
    }

    const scopes = evaluateCaffeineBadges(mockStore, '2026-10-16')
    expect(scopes.length).toBe(2)
    expect(scopes[0].badges.length).toBe(6)
    expect(scopes[1].badges.length).toBe(6)
    const totalBadges = scopes[0].badges.length + scopes[1].badges.length
    expect(totalBadges).toBe(12)
    expect(scopes[0].badges.find(b => b.id === 'caff_ergogenic_boost')?.earned).toBe(true)
  })

  it('verifies all badge domains have exactly 12 badges (6 per scope: weekly & daily)', () => {
    const mockStore = {}
    const w = evaluateWeightBadges(mockStore)
    const h = evaluateHydrationBadges(mockStore)
    const n = evaluateNutritionBadges(mockStore)
    const r = evaluateReadinessBadges(mockStore)
    const s = evaluateSleepBadges(mockStore)
    const pr = evaluateWorkoutPrBadges(mockStore)
    const c = evaluateCaffeineBadges(mockStore)
    const cal = evaluateCalorieBadges(mockStore)

    for (const domain of [w, h, n, r, s, pr, c, cal]) {
      expect(domain.length).toBe(2)
      expect(domain[0].badges.length).toBe(6)
      expect(domain[1].badges.length).toBe(6)
      expect(domain[0].badges.length + domain[1].badges.length).toBe(12)
    }
  })
})
