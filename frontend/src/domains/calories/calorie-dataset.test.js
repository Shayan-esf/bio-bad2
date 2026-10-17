import { describe, it, expect } from 'vitest'
import {
  createDefaultCalorieState,
  purgeDummyCalorieData,
} from './calorie-dataset.js'
import { calculateDayTotals } from './calorie-model.js'
import { populateDayWithRegimen, DEFAULT_DIET_PLAN } from '../../lib/diet/diet-service.js'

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
})
