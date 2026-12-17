import { describe, it, expect } from 'vitest'
import {
  resolveActiveDietaryRestrictions,
  checkFoodConflicts,
  extractSupplementNutritionInputs,
  extractMedicationMealHints,
  extractCaffeineNutritionInputs,
  extractHydrationSync,
  resolveGlp1Guardrails,
  calculateWeeklyBanking,
  calculateProteinPacing,
} from './calorie-cross-sync.js'
import { calculateDayTotals } from './calorie-model.js'

describe('calorie-cross-sync', () => {
  it('resolves dietary restrictions from diet plan and companion allergies and detects food conflicts', () => {
    const S = {
      dietPlan: {
        activePlanId: 'p1',
        plans: [{ id: 'p1', restrictions: ['keto', 'lactose'] }],
      },
      companion: { allergies: ['seafood'] },
    }

    const restrictions = resolveActiveDietaryRestrictions(S)
    const ids = restrictions.map(r => r.id)
    expect(ids).toContain('keto')
    expect(ids).toContain('lactose')
    expect(ids).toContain('seafood')

    const riceConflicts = checkFoodConflicts({ nameFa: 'برنج سفید و ماست' }, restrictions)
    expect(riceConflicts.map(c => c.restrictionId)).toEqual(expect.arrayContaining(['keto', 'lactose']))

    const chickenConflicts = checkFoodConflicts({ nameFa: 'سینه مرغ گریل' }, restrictions)
    expect(chickenConflicts).toHaveLength(0)
  })

  it('extracts supplement protein & calories and deduplicates against already logged meals', () => {
    const intake = [
      { id: 'r1', name: 'پروتئین وی ایزوله', kind: 'supplement', dose: { amount: 1, unit: 'scoop' } },
      { id: 'r2', name: 'کراتین مونوهیدرات', kind: 'supplement', dose: { amount: 1, unit: 'scoop' } },
      { id: 'r3', name: 'امگا ۳', kind: 'supplement' },
    ]
    const currentDayLogs = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: [{ nameFa: 'پروتئین وی ایزوله' }],
    }

    const { items, totalCreatineGrams } = extractSupplementNutritionInputs('2026-12-05', {}, currentDayLogs, intake)
    expect(totalCreatineGrams).toBe(5)
    expect(items).toHaveLength(2)

    const whey = items.find(i => i.nameFa.includes('وی'))
    expect(whey.protein).toBe(27)
    expect(whey.isDuplicate).toBe(true)

    const omega = items.find(i => i.nameFa.includes('امگا'))
    expect(omega.kcal).toBe(15)
    expect(omega.isDuplicate).toBe(false)
  })

  it('extracts hidden calories from caffeine logs', () => {
    const S = {
      caffeine: {
        logs: {
          '2026-12-05': {
            entries: [
              { id: 'c1', drinkId: 'latte', name: 'لاته', kind: 'coffee', mg: 60 },
              { id: 'c2', drinkId: 'espresso', name: 'اسپرسو', kind: 'coffee', mg: 60 },
              { id: 'c3', drinkId: 'energy', name: 'انرژی‌زا', kind: 'energy', mg: 80 },
            ],
          },
        },
      },
    }

    const { items, totalCaffeineMg } = extractCaffeineNutritionInputs(S, '2026-12-05')
    expect(totalCaffeineMg).toBe(200)
    expect(items).toHaveLength(2)
    expect(items[0].kcal).toBe(120)
    expect(items[0].protein).toBe(6)
    expect(items[1].kcal).toBe(112)
  })

  it('extracts hydration BCAA input and computes reverse extra water recommendation', () => {
    const S = {
      hydration: {
        '2026-12-05': { total: 2000, supplements: ['bcaa_eaa'] },
      },
    }
    const res = extractHydrationSync(
      S,
      '2026-12-05',
      { protein: 160, sodium: 2500 },
      { totalCreatineGrams: 5, totalCaffeineMg: 300 }
    )
    expect(res.items).toHaveLength(1)
    expect(res.items[0].protein).toBe(6)
    expect(res.extraWaterMl).toBe(1250)
    expect(res.reasons.length).toBe(4)

    // With METs workout burn summary, adds smart sweat-replacement water bonus
    const resWithWorkout = extractHydrationSync(
      S,
      '2026-12-05',
      { protein: 160, sodium: 2500 },
      {
        totalCreatineGrams: 5,
        totalCaffeineMg: 300,
        workoutBurnSummary: { netActiveKcal: 400, effectiveAvgMet: 5.2 },
      }
    )
    expect(resWithWorkout.workoutExtraWaterMl).toBeGreaterThanOrEqual(600)
    expect(resWithWorkout.extraWaterMl).toBe(1250 + resWithWorkout.workoutExtraWaterMl)
    expect(resWithWorkout.reasons.some(r => r.includes('METs'))).toBe(true)
  })

  it('computes GLP-1 guardrails and medication meal hints', () => {
    const S = { glp1: { protocol: { enabled: true, drugId: 'semaglutide', dailyProteinGoalG: 120 } } }
    const guard = resolveGlp1Guardrails(S, { kcal: 950, protein: 70 }, { sex: 'male', weightKg: 80 })
    expect(guard.active).toBe(true)
    expect(guard.isUnderEating).toBe(true)
    expect(guard.proteinGapG).toBe(50)

    const hints = extractMedicationMealHints([
      { id: 'm1', name: 'ویتامین D3', active: true },
      { id: 'm2', name: 'قرص آهن', active: true },
    ])
    expect(hints).toHaveLength(2)
  })

  it('computes weekly calorie banking, protein pacing, and real micros', () => {
    const days = {
      '2026-12-05': {
        breakfast: [{ kcal: 500, protein: 32, carbs: 50, fat: 15, fiber: 8, sugar: 12, sodium: 400 }],
        lunch: [{ kcal: 700, protein: 40, carbs: 70, fat: 20, fiber: 10, sugar: 8, sodium: 900 }],
        dinner: [{ kcal: 600, protein: 35, carbs: 55, fat: 18, fiber: 7, sugar: 5, sodium: 700 }],
        snack: [],
      },
    }

    const totals = calculateDayTotals(days['2026-12-05'])
    expect(totals.fiber).toBe(25)
    expect(totals.sugar).toBe(25)
    expect(totals.sodium).toBe(2000)

    const banking = calculateWeeklyBanking(days, 2000, '2026-12-05')
    expect(banking.weeklyBudget).toBe(14000)
    expect(banking.consumedThisWeek).toBe(1800)

    const bankingWithBurn = calculateWeeklyBanking(days, 2000, '2026-12-05', {
      '2026-12-05': { netActiveKcal: 450 },
    })
    expect(bankingWithBurn.burnedThisWeek).toBe(450)
    expect(bankingWithBurn.weeklyBudget).toBe(14450)
    expect(bankingWithBurn.deltaSoFar).toBe(banking.deltaSoFar - 450)

    const pacing = calculateProteinPacing(totals.bySlot, totals.protein)
    expect(pacing.status).toBe('optimal')
    expect(pacing.score).toBeGreaterThanOrEqual(75)
  })
})
