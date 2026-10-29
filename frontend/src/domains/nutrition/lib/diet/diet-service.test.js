import { describe, it, expect } from 'vitest'
import {
  getPersianDayIndex,
  getActiveDietPlan,
  getDayRegimen,
  getTodayRegimen,
  calculateRegimenDayTotals,
  syncRegimenToGoals,
  logRegimenMealsToCalories,
  duplicateDayRegimen,
  DEFAULT_DIET_PLAN,
} from './diet-service.js'

describe('Diet Service', () => {
  it('correctly maps Persian day index (Saturday=0, Friday=6)', () => {
    // 2026-10-17 is Saturday in 2026
    const sat = new Date('2026-10-17T12:00:00')
    expect(getPersianDayIndex(sat)).toBe(0)

    // 2026-10-18 is Sunday
    const sun = new Date('2026-10-18T12:00:00')
    expect(getPersianDayIndex(sun)).toBe(1)

    // 2026-10-23 is Friday
    const fri = new Date('2026-10-23T12:00:00')
    expect(getPersianDayIndex(fri)).toBe(6)
  })

  it('returns active plan from store or default fallback', () => {
    expect(getActiveDietPlan(null)).toEqual(DEFAULT_DIET_PLAN)

    const customPlan = { id: 'p2', title: 'رژیم شخصی', weeklyDays: {} }
    const store = {
      dietPlan: {
        activePlanId: 'p2',
        plans: [customPlan],
      },
    }
    expect(getActiveDietPlan(store)).toEqual(customPlan)
  })

  it('calculates planned nutrients for a day', () => {
    const day0 = DEFAULT_DIET_PLAN.weeklyDays[0]
    const totals = calculateRegimenDayTotals(day0)
    expect(totals.kcal).toBeGreaterThan(1500)
    expect(totals.protein).toBeGreaterThan(100)
    expect(totals.mealCounts.total).toBe(8)
    expect(totals.mealCounts.breakfast).toBe(2)
  })

  it('syncs regimen goals into calorie goals object', () => {
    const day = {
      targetKcal: 2800,
      proteinGrams: 190,
      carbsGrams: 310,
      fatGrams: 70,
    }
    const store = { calories: { goals: { bmr: 1600 } } }
    const synced = syncRegimenToGoals(store, day)

    expect(synced.targetKcal).toBe(2800)
    expect(synced.proteinGrams).toBe(190)
    expect(synced.carbsGrams).toBe(310)
    expect(synced.fatGrams).toBe(70)
    expect(synced.source).toBe('diet_regimen')
    expect(synced.bmr).toBe(1600)
  })

  it('logs planned meals into calories day slot items', () => {
    const currentLogs = {
      breakfast: [{ id: 'old1', name: 'نان', kcal: 100 }],
      lunch: [],
      dinner: [],
      snack: [],
    }
    const day = DEFAULT_DIET_PLAN.weeklyDays[0]
    const { updatedLogs, loggedCount } = logRegimenMealsToCalories(currentLogs, day, ['breakfast', 'lunch'])

    expect(loggedCount).toBe(4) // 2 breakfast + 2 lunch
    expect(updatedLogs.breakfast.length).toBe(3) // 1 old + 2 new
    expect(updatedLogs.lunch.length).toBe(2)
    expect(updatedLogs.lunch[0].fromRegimen).toBe(true)
  })

  it('duplicates a day regimen to another day', () => {
    const updated = duplicateDayRegimen(DEFAULT_DIET_PLAN, 0, 3)
    expect(updated.weeklyDays[3].targetKcal).toBe(DEFAULT_DIET_PLAN.weeklyDays[0].targetKcal)
    expect(updated.weeklyDays[3].dayName).toBe('سه‌شنبه')
  })

  it('correctly handles direct coach prescribed diet plan', () => {
    const coachPrescribed = {
      id: 'coach_plan_1',
      title: 'رژیم اختصاصی مربی شایان',
      isCoachPrescribed: true,
      coachName: 'استاد شایان',
      coachId: 'c_1',
      weeklyDays: {
        0: {
          dayName: 'شنبه',
          targetKcal: 2500,
          proteinGrams: 170,
          carbsGrams: 270,
          fatGrams: 65,
          meals: { breakfast: [], lunch: [], dinner: [], snack: [] },
        },
      },
    }
    const store = { dietPlan: coachPrescribed }
    const active = getActiveDietPlan(store)
    expect(active.id).toBe('coach_plan_1')
    expect(active.isCoachPrescribed).toBe(true)

    const todayInfo = getTodayRegimen(store, '2026-10-17')
    expect(todayInfo.isCoachPrescribed).toBe(true)
    expect(todayInfo.coachName).toBe('استاد شایان')
  })
})
