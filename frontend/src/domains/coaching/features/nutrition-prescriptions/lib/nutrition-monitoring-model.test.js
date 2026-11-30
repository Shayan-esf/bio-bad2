import { describe, expect, it } from 'vitest'
import {
  calculateRecipeTotals,
  computeDailyMealExecution,
  computeWeeklyNutritionAdherence,
  buildUTurnRecoveryPlan,
  CRAVING_SMART_SWAPS,
  DEFAULT_HEALTHY_RECIPES,
  MOTIVATION_NUDGE_TEMPLATES,
} from './nutrition-monitoring-model.js'

describe('nutrition-monitoring-model', () => {
  describe('calculateRecipeTotals', () => {
    it('returns zeroes for empty or null ingredients', () => {
      expect(calculateRecipeTotals([])).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 })
      expect(calculateRecipeTotals(null)).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 })
    })

    it('sums ingredients accurately with numeric conversions', () => {
      const ingredients = [
        { name: 'تخم مرغ', kcal: '140', protein: 12, carbs: 1, fat: '10' },
        { name: 'نان تست سبوس‌دار', kcal: 160, protein: 6, carbs: 30, fat: 2 },
      ]
      const totals = calculateRecipeTotals(ingredients)
      expect(totals).toEqual({
        kcal: 300,
        protein: 18,
        carbs: 31,
        fat: 12,
      })
    })
  })

  describe('computeDailyMealExecution', () => {
    it('handles empty day logs gracefully', () => {
      const prescribedDay = {
        targetKcal: 2400,
        meals: {
          breakfast: [{ name: 'جو دوسر' }],
          lunch: [{ name: 'سینه مرغ' }],
          dinner: [{ name: 'ماهی' }],
          snack: [],
        },
      }
      const execution = computeDailyMealExecution(null, prescribedDay)
      expect(execution.logged).toBe(false)
      expect(execution.completionScore).toBe(0)
      expect(execution.status).toBe('unlogged')
    })

    it('computes meal execution flags and surplus status', () => {
      const prescribedDay = {
        targetKcal: 2000,
        proteinGrams: 150,
        carbsGrams: 200,
        fatGrams: 60,
        meals: {
          breakfast: [{ name: 'صبحانه' }],
          lunch: [{ name: 'ناهار' }],
          dinner: [{ name: 'شام' }],
          snack: [{ name: 'میان‌وعده' }],
        },
      }

      const dayLogs = {
        isLogged: true,
        consumedKcal: 2500,
        consumedProtein: 140,
        consumedCarbs: 280,
        consumedFat: 75,
        mealsCompleted: {
          breakfast: true,
          lunch: true,
          dinner: true,
          snack: false,
        },
      }

      const execution = computeDailyMealExecution(dayLogs, prescribedDay)
      expect(execution.logged).toBe(true)
      expect(execution.completionScore).toBe(75) // 3 out of 4 meals
      expect(execution.kcalDelta).toBe(500) // 2500 - 2000
      expect(execution.isSurplus).toBe(true)
      expect(execution.status).toBe('surplus')
    })
  })

  describe('computeWeeklyNutritionAdherence', () => {
    it('returns empty fallback for trainee with no logs', () => {
      const res = computeWeeklyNutritionAdherence({}, null)
      expect(res.overallScore).toBeNull()
      expect(res.rating).toBe('ثبت نشده')
      expect(res.colorTone).toBe('neutral')
    })

    it('calculates aggregate adherence score and ratings for logged trainee', () => {
      const traineeLogs = {
        proteinAvg: 150,
        kcalAvg: 2200,
        loggedDaysCount: 6,
      }
      const prescribed = {
        targetKcal: 2200,
        proteinGrams: 160,
      }
      const res = computeWeeklyNutritionAdherence(traineeLogs, prescribed)
      expect(res.pRatio).toBe(94) // 150 / 160 * 100
      expect(res.kRatio).toBe(100) // 2200 / 2200 * 100
      expect(res.overallScore).toBe(96)
      expect(res.rating).toBe('عالی و پیوسته')
      expect(res.colorTone).toBe('emerald')
    })
  })

  describe('buildUTurnRecoveryPlan', () => {
    it('builds comprehensive recovery protocol steps', () => {
      const plan = buildUTurnRecoveryPlan({ surplusKcal: 600, missedMeals: ['breakfast'] })
      expect(plan.steps.length).toBeGreaterThan(2)
      expect(plan.waterRecommendationLiters).toBeGreaterThanOrEqual(3)
      expect(plan.caloricOffsetAdvice).toContain('کسر ملایم')
      expect(plan.motivationalNudge).toBeTruthy()
    })
  })

  describe('catalogues and templates', () => {
    it('CRAVING_SMART_SWAPS has valid categories', () => {
      expect(CRAVING_SMART_SWAPS.length).toBeGreaterThan(3)
      const first = CRAVING_SMART_SWAPS[0]
      expect(first).toHaveProperty('title')
      expect(first).toHaveProperty('craving')
      expect(first).toHaveProperty('healthySwap')
      expect(first).toHaveProperty('savedKcal')
    })

    it('DEFAULT_HEALTHY_RECIPES contains complete recipes', () => {
      expect(DEFAULT_HEALTHY_RECIPES.length).toBeGreaterThan(2)
      const recipe = DEFAULT_HEALTHY_RECIPES[0]
      expect(recipe).toHaveProperty('id')
      expect(recipe).toHaveProperty('title')
      expect(recipe).toHaveProperty('kcal')
      expect(recipe).toHaveProperty('protein')
      expect(recipe).toHaveProperty('ingredients')
      expect(recipe).toHaveProperty('instructions')
    })

    it('MOTIVATION_NUDGE_TEMPLATES has motivational templates', () => {
      expect(MOTIVATION_NUDGE_TEMPLATES.length).toBeGreaterThan(2)
      expect(MOTIVATION_NUDGE_TEMPLATES[0]).toHaveProperty('category')
      expect(MOTIVATION_NUDGE_TEMPLATES[0]).toHaveProperty('text')
    })
  })
})
