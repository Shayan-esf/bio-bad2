import { afterEach, beforeEach, describe, it, expect } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'

beforeEach(() => { _setLangState('fa', null, null, null) })
afterEach(() => { _setLangState('en', null, null, null) })
import { DEFAULT_DIET_PLAN } from './diet-service.js'
import {
  extractRegimenFoods,
  computeFoodNutrition,
  findFoodSwaps,
  deriveAgeFromBirthDate,
  calculateTdeeAndMacros,
  buildPrepTasksFromPlan,
  createSatietyLog,
  computeSatietySummary,
  computeTodayActualNutrition,
  isMealSlotLogged,
  logSingleMealSlotToCalories,
  buildGroceryListFromPlan,
  formatGroceryListText,
  calculateCalorieBanking,
} from './diet-tools-model.js'

describe('diet-tools-model', () => {
  describe('Smart Food Swap', () => {
    it('extracts meals from a day regimen', () => {
      const foods = extractRegimenFoods(DEFAULT_DIET_PLAN.weeklyDays[0])
      expect(foods.length).toBeGreaterThan(4)
      expect(foods[0]).toMatchObject({
        mealKey: 'breakfast',
        mealLabelFa: 'صبحانه',
      })
    })

    it('finds iso-protein swaps from FOOD_DATABASE for 150g chicken-like source', () => {
      const source = {
        id: 'chicken_breast_grilled',
        name: 'سینه مرغ گریل شده',
        kcal: 248,
        protein: 46.5,
        carbs: 0,
        fat: 5.4,
      }
      const swaps = findFoodSwaps(source, FOOD_DATABASE, { mode: 'protein', limit: 5 })
      expect(swaps.length).toBeGreaterThan(0)
      expect(swaps.length).toBeLessThanOrEqual(5)
      for (const swap of swaps) {
        expect(swap.id).not.toBe(source.id)
        expect(swap.equivGrams).toBeGreaterThanOrEqual(20)
        expect(swap.equivGrams).toBeLessThanOrEqual(600)
        // Iso-protein should match target protein within ~2g (due to rounding grams)
        expect(Math.abs(swap.protein - source.protein)).toBeLessThanOrEqual(3)
      }
    })

    it('finds iso-calorie swaps when mode is kcal', () => {
      const source = { name: 'برنج کته', kcal: 260, protein: 6, carbs: 56, fat: 2 }
      const swaps = findFoodSwaps(source, FOOD_DATABASE, { mode: 'kcal', limit: 4 })
      expect(swaps.length).toBeGreaterThan(0)
      for (const swap of swaps) {
        expect(Math.abs(swap.kcal - source.kcal)).toBeLessThanOrEqual(15)
      }
    })

    it('computes nutrition for a database food at custom grams', () => {
      const food = { id: 'f1', nameFa: 'تست', kcalPer100g: 200, proteinPer100g: 20, carbsPer100g: 10, fatPer100g: 5 }
      const n = computeFoodNutrition(food, 150)
      expect(n.kcal).toBe(300)
      expect(n.protein).toBe(30)
      expect(n.carbs).toBe(15)
      expect(n.fat).toBe(7.5)
    })
  })

  describe('TDEE & Macro Calculator', () => {
    it('derives age from Gregorian and Jalali birth dates', () => {
      expect(deriveAgeFromBirthDate('1996-05-10', 2026)).toBe(30)
      expect(deriveAgeFromBirthDate('1375-02-15', 2026)).toBe(30)
      expect(deriveAgeFromBirthDate('', 2026)).toBe(28)
    })

    it('calculates Mifflin-St Jeor BMR, TDEE, and macros across goals', () => {
      const cut = calculateTdeeAndMacros({ weightKg: 80, heightCm: 180, age: 30, gender: 'male', activity: 'moderate', goal: 'cut' })
      const maintain = calculateTdeeAndMacros({ weightKg: 80, heightCm: 180, age: 30, gender: 'male', activity: 'moderate', goal: 'maintain' })
      const bulk = calculateTdeeAndMacros({ weightKg: 80, heightCm: 180, age: 30, gender: 'male', activity: 'moderate', goal: 'bulk' })

      expect(maintain.bmr).toBe(1780)
      expect(maintain.tdee).toBe(Math.round(1780 * 1.55))
      expect(cut.targetKcal).toBeLessThan(maintain.targetKcal)
      expect(bulk.targetKcal).toBeGreaterThan(maintain.targetKcal)
      expect(cut.proteinGrams).toBeGreaterThanOrEqual(140)
      expect(cut.carbsGrams).toBeGreaterThanOrEqual(40)
      expect(cut.fatGrams).toBeGreaterThanOrEqual(35)
    })
  })

  describe('Meal Prep & Timing', () => {
    it('builds deduplicated prep tasks from upcoming plan days', () => {
      const tasks = buildPrepTasksFromPlan(DEFAULT_DIET_PLAN, 0, 3)
      expect(tasks.length).toBeGreaterThan(0)
      expect(tasks.length).toBeLessThanOrEqual(8)
      expect(tasks.every(t => t.done === false && typeof t.text === 'string')).toBe(true)
    })
  })

  describe('Satiety & Digestion Log', () => {
    it('creates clamped logs and computes sustainability insights', () => {
      const logs = [
        createSatietyLog({ date: '2026-12-05', hunger: 5, energy: 2, digestion: 4 }),
        createSatietyLog({ date: '2026-12-04', hunger: 4, energy: 2, digestion: 4 }),
      ]
      const summary = computeSatietySummary(logs)
      expect(summary.count).toBe(2)
      expect(summary.avgHunger).toBe(4.5)
      expect(summary.avgEnergy).toBe(2)
      expect(summary.status).toBe('adjust')
    })

    it('returns empty status when there are no logs', () => {
      expect(computeSatietySummary([]).status).toBe('empty')
    })
  })

  describe('Single-Meal Logging & Actuals', () => {
    it('logs a single slot without duplicating already-logged items and sums actuals', () => {
      const breakfastItems = DEFAULT_DIET_PLAN.weeklyDays[0].meals.breakfast
      const initial = { breakfast: [], lunch: [], dinner: [], snack: [] }

      expect(isMealSlotLogged(initial, 'breakfast', breakfastItems)).toBe(false)

      const first = logSingleMealSlotToCalories(initial, 'breakfast', breakfastItems)
      expect(first.loggedCount).toBe(breakfastItems.length)
      expect(isMealSlotLogged(first.updatedLogs, 'breakfast', breakfastItems)).toBe(true)

      const second = logSingleMealSlotToCalories(first.updatedLogs, 'breakfast', breakfastItems)
      expect(second.loggedCount).toBe(0)

      const actual = computeTodayActualNutrition(first.updatedLogs)
      expect(actual.kcal).toBe(breakfastItems.reduce((s, i) => s + i.kcal, 0))
      expect(actual.protein).toBe(breakfastItems.reduce((s, i) => s + i.protein, 0))
    })
  })

  describe('Smart Grocery List', () => {
    it('aggregates and categorizes items from the diet plan and formats text', () => {
      const groups = buildGroceryListFromPlan(DEFAULT_DIET_PLAN, { startDayIdx: 0, daysCount: 7 })
      expect(groups.length).toBeGreaterThan(0)
      expect(groups.some(g => g.id === 'protein')).toBe(true)

      const text = formatGroceryListText(groups, { isFa: true, checkedIds: [] })
      expect(text).toContain('لیست خرید')
    })
  })

  describe('Weekly Calorie Banking', () => {
    it('preserves weekly calorie total while shifting calories to the event day', () => {
      const res = calculateCalorieBanking(DEFAULT_DIET_PLAN, { eventDayIdx: 6, extraKcal: 600 })
      expect(res.days).toHaveLength(7)
      const eventDay = res.days.find(d => d.idx === 6)
      expect(eventDay.delta).toBe(res.actualExtra)
      expect(res.weeklyAfter).toBe(res.weeklyBefore)
    })
  })
})
