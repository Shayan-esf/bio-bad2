import { describe, it, expect } from 'vitest'
import { computeFoodNutrients, computeDailyMicronutrientSummary } from '@domains/nutrition/features/calories/calorie-model.js'

describe('computeFoodNutrients — micronutrients & null vs 0', () => {
  const verifiedFood = {
    id: 'f_2040',
    nameFa: 'توت فرنگی',
    kcalPer100g: 33,
    proteinPer100g: 0.7,
    carbsPer100g: 8.0,
    fatPer100g: 0.3,
    fiberPer100g: 2.0,
    sugarPer100g: 4.9,
    sodiumPer100g: 1,
    cholesterolPer100g: 0,
    units: [
      { id: 'grams', labelFa: 'گرم', multiplier: 0.01, gramEquivalent: 1 },
      { id: 'cup', labelFa: 'پیمانه', multiplier: 1.5, gramEquivalent: 150 },
    ],
    micronutrients: {
      gi: null,
      gl: null,
      gi_level: null,
      iron: 0.41,
      zinc: 0.14,
      calcium: 16,
      magnesium: 13,
      potassium: 153,
      vitamin_a: 1,
      vitamin_c: 58.8,
      vitamin_k: 2.2,
      vitamin_b6: 0.05,
      vitamin_d: 0,
      vitamin_b12: 0,
      folate: 24,
    },
  }

  it('scales all 12 micronutrients accurately for a real serving (150g / 1 cup)', () => {
    const res = computeFoodNutrients(verifiedFood, 1, 'cup')
    expect(res.grams).toBe(150)
    expect(res.cholesterol).toBe(0)
    expect(res.micronutrients.iron).toBe(0.61)
    expect(res.micronutrients.zinc).toBe(0.21)
    expect(res.micronutrients.calcium).toBe(24)
    expect(res.micronutrients.magnesium).toBe(20)
    expect(res.micronutrients.potassium).toBe(230)
    expect(res.micronutrients.vitamin_a).toBe(2)
    expect(res.micronutrients.vitamin_c).toBe(88.2)
    expect(res.micronutrients.vitamin_k).toBe(3.3)
    expect(res.micronutrients.vitamin_b6).toBe(0.08)
    expect(res.micronutrients.vitamin_d).toBe(0)
    expect(res.micronutrients.vitamin_b12).toBe(0)
    expect(res.micronutrients.folate).toBe(36)
    expect(res.micronutrients.gi).toBeNull()
    expect(res.micronutrients.gl).toBeNull()
  })

  it('scales vitamin_d, vitamin_b12, folate, and cholesterol for animal foods (200g)', () => {
    const eggBoiled = {
      id: 'f_2901',
      nameFa: 'تخم مرغ پخته',
      kcalPer100g: 155,
      proteinPer100g: 12.6,
      carbsPer100g: 1.1,
      fatPer100g: 10.6,
      cholesterolPer100g: 373,
      micronutrients: {
        vitamin_d: 2.2,
        vitamin_b12: 1.11,
        folate: 44,
        iron: 1.19,
      },
    }
    const res = computeFoodNutrients(eggBoiled, 200, 'grams')
    expect(res.grams).toBe(200)
    expect(res.cholesterol).toBe(746)
    expect(res.micronutrients.vitamin_d).toBe(4.4)
    expect(res.micronutrients.vitamin_b12).toBe(2.22)
    expect(res.micronutrients.folate).toBe(88)
    expect(res.micronutrients.iron).toBe(2.38)
  })

  it('preserves null (unknown) distinctly from 0 for unverified foods', () => {
    const unverifiedFood = {
      id: 'f_2035',
      nameFa: 'دلمه کلم برگ',
      kcalPer100g: 150,
      proteinPer100g: 9,
      carbsPer100g: 17,
      fatPer100g: 4.5,
      cholesterolPer100g: null,
      micronutrients: {
        iron: null,
        vitamin_d: null,
        vitamin_b12: null,
        folate: null,
      },
    }
    const res = computeFoodNutrients(unverifiedFood, 150, 'grams')
    expect(res.cholesterol).toBeNull()
    expect(res.micronutrients.iron).toBeNull()
    expect(res.micronutrients.vitamin_d).toBeNull()
    expect(res.micronutrients.vitamin_b12).toBeNull()
    expect(res.micronutrients.folate).toBeNull()
  })

  it('computes GL dynamically for the real selected serving using available carbs (carbs - fiber)', () => {
    const strawberryWithGi = {
      ...verifiedFood,
      micronutrients: {
        ...verifiedFood.micronutrients,
        gi: 40,
        gl: null,
        gi_level: 'low',
      },
    }
    // 150g serving: available carbs = (8.0 - 2.0) * 1.5 = 9.0g -> GL = (40 * 9.0) / 100 = 3.6
    const res150 = computeFoodNutrients(strawberryWithGi, 1, 'cup')
    expect(res150.micronutrients.gi).toBe(40)
    expect(res150.micronutrients.gl).toBe(3.6)

    // 300g serving (2 cups): available carbs = 18.0g -> GL = 7.2
    const res300 = computeFoodNutrients(strawberryWithGi, 2, 'cup')
    expect(res300.micronutrients.gl).toBe(7.2)
  })
})

describe('computeDailyMicronutrientSummary — aggregation & coverage transparency', () => {
  it('tracks coveredItems vs totalItems and preserves null for missing nutrients', () => {
    const dayLogs = {
      breakfast: [
        {
          id: 'log_1',
          nameFa: 'توت فرنگی',
          micronutrients: { iron: 0.61, calcium: 24, vitamin_c: 88.2, vitamin_d: 0, vitamin_b12: 0, folate: 36 },
        },
      ],
      lunch: [
        {
          id: 'log_2',
          nameFa: 'دلمه کلم برگ',
          micronutrients: { iron: null, calcium: null, vitamin_c: null, vitamin_d: null, vitamin_b12: null, folate: null },
        },
      ],
    }

    const summary = computeDailyMicronutrientSummary(dayLogs)
    expect(summary.totalItems).toBe(2)
    expect(summary.coveredItems).toBe(1)

    const vitC = summary.nutrients.find(n => n.key === 'vitamin_c')
    expect(vitC.total).toBe(88.2)
    expect(vitC.coveredCount).toBe(1)

    const vitD = summary.nutrients.find(n => n.key === 'vitamin_d')
    expect(vitD.total).toBe(0) // real 0 from verified plant food

    const zinc = summary.nutrients.find(n => n.key === 'zinc')
    expect(zinc.total).toBeNull() // not provided by any item -> stays null
  })
})
