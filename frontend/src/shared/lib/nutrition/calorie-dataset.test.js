import { describe, it, expect } from 'vitest'
import {
  createDefaultCalorieState,
  purgeDummyCalorieData,
} from './calorie-dataset.js'
import { calculateDayTotals } from '@domains/nutrition/features/calories/calorie-model.js'
import { populateDayWithRegimen, DEFAULT_DIET_PLAN } from '@domains/nutrition/lib/diet/diet-service.js'

describe('Calorie Dataset & State initialization', () => {
  it('creates clean empty default state for first login', () => {
    const state = createDefaultCalorieState()
    expect(state.days).toEqual({})
    expect(state.waterGlassesByDate).toEqual({})
    expect(state.goals.targetKcal).toBe(2000)
    expect(state.syncWithRegimen).toBe(true)
  })

  it('calculates 0 kcal eaten for initial empty days', () => {
    const totals = calculateDayTotals({})
    expect(totals.kcal).toBe(0)
    expect(totals.protein).toBe(0)
    expect(totals.carbs).toBe(0)
    expect(totals.fat).toBe(0)
  })

  it('populates regimen meals with consumed: false, keeping eaten kcal at 0', () => {
    const dayRegimen = DEFAULT_DIET_PLAN.weeklyDays[0]
    const populated = populateDayWithRegimen({}, dayRegimen)

    // Meals should be populated
    expect(populated.breakfast.length).toBeGreaterThan(0)
    expect(populated.lunch.length).toBeGreaterThan(0)

    // All populated items must have consumed: false
    for (const slot of ['breakfast', 'lunch', 'dinner', 'snack']) {
      for (const item of populated[slot]) {
        expect(item.consumed).toBe(false)
      }
    }

    // Since consumed is false, calculateDayTotals should still be 0!
    const totals = calculateDayTotals(populated)
    expect(totals.kcal).toBe(0)
    expect(totals.protein).toBe(0)
    expect(totals.carbs).toBe(0)
    expect(totals.fat).toBe(0)
  })

  it('purges dummy mock food items from legacy stored state', () => {
    const legacyState = {
      days: {
        '2026-10-17': {
          breakfast: [
            { id: 'log_b_1', foodId: 'bread_sangak', kcal: 234 },
            { id: 'real_custom_1', nameFa: 'تخم مرغ آبپز', kcal: 150 },
          ],
          lunch: [
            { id: 'log_l_1', foodId: 'chelo_koobideh', kcal: 602 },
          ],
        },
      },
      waterGlassesByDate: {
        '2026-10-17': 5,
      },
    }

    const cleaned = purgeDummyCalorieData(legacyState)
    // log_b_1 removed, real item kept
    expect(cleaned.days['2026-10-17'].breakfast).toEqual([
      { id: 'real_custom_1', nameFa: 'تخم مرغ آبپز', kcal: 150 },
    ])
    // lunch only had log_l_1, so it should be empty
    expect(cleaned.days['2026-10-17'].lunch).toEqual([])
  })

  it('completely cleans days if all items were dummy mock items', () => {
    const legacyState = {
      days: {
        '2026-10-17': {
          breakfast: [{ id: 'log_b_1', kcal: 234 }],
          lunch: [{ id: 'log_l_1', kcal: 602 }],
        },
      },
      waterGlassesByDate: {
        '2026-10-17': 5,
      },
    }

    const cleaned = purgeDummyCalorieData(legacyState)
    expect(cleaned.days).toEqual({})
    expect(cleaned.waterGlassesByDate).toEqual({})
  })

  it('correctly calculates full nutrients and micronutrients for salad_fasl', async () => {
    const { FOOD_DATABASE } = await import('./calorie-dataset.js')
    const { computeFoodNutrients } = await import('@domains/nutrition/features/calories/calorie-model.js')
    const salad = FOOD_DATABASE.find(f => f.id === 'salad_fasl')

    expect(salad).toBeDefined()
    expect(salad.nameFa).toBe('سالاد فصل')
    expect(salad.kcalPer100g).toBe(25)

    // Compute for 100 grams
    const nut100 = computeFoodNutrients(salad, 100, 'grams')
    expect(nut100.grams).toBe(100)
    expect(nut100.kcal).toBe(25)
    expect(nut100.protein).toBe(1.0)
    expect(nut100.carbs).toBe(5.0)
    expect(nut100.fat).toBe(0.2)
    expect(nut100.fiber).toBe(1.5)
    expect(nut100.sugar).toBe(2.5)
    expect(nut100.sodium).toBe(120)
    expect(nut100.cholesterol).toBe(0.0)

    // Micronutrients
    expect(nut100.micronutrients.gi).toBe(15)
    expect(nut100.micronutrients.gl).toBe(1)
    expect(nut100.micronutrients.gi_level).toBe('very_low')
    expect(nut100.micronutrients.calcium).toBe(30)
    expect(nut100.micronutrients.potassium).toBe(180)
  })

  it('has unique food ids across FOOD_DATABASE so React list reconciliation never orphans items', async () => {
    const { FOOD_DATABASE } = await import('./calorie-dataset.js')
    const ids = FOOD_DATABASE.map(f => f.id)
    expect(ids.every(Boolean)).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
