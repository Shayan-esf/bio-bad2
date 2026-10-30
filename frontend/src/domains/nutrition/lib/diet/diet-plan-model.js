// Store-free helpers for the weekly diet plan view: weekly aggregates, the writable
// active-plan accessor used by every mutation, calorie-ceiling clamping, and the
// blank/preset plan builders.

import { DEFAULT_DIET_PLAN, getDayRegimen } from './diet-service.js'

export const KCAL_CEILING_MIN = 800
export const KCAL_CEILING_MAX = 8000

export function dietWeeklyStats(plan) {
  if (!plan) return { avgKcal: 0, avgProtein: 0, workoutDays: 0, restDays: 0 }
  let totalKcal = 0
  let totalProtein = 0
  let workoutDays = 0
  let restDays = 0

  for (let i = 0; i < 7; i++) {
    const d = getDayRegimen(plan, i)
    totalKcal += d?.targetKcal || 0
    totalProtein += d?.proteinGrams || 0
    if (d?.isRestDay) restDays++
    else workoutDays++
  }

  return {
    avgKcal: Math.round(totalKcal / 7),
    avgProtein: Math.round(totalProtein / 7),
    workoutDays,
    restDays,
  }
}

// Returns the plan every write goes through, creating the default plan when the
// user has none yet. Mutates the draft in place.
export function ensureActiveDietPlan(draft) {
  if (!draft.dietPlan) draft.dietPlan = { plans: [DEFAULT_DIET_PLAN], activePlanId: DEFAULT_DIET_PLAN.id }
  if (!draft.dietPlan.plans) draft.dietPlan.plans = [DEFAULT_DIET_PLAN]

  const activeId = draft.dietPlan.activePlanId || DEFAULT_DIET_PLAN.id
  let targetPlan = draft.dietPlan.plans.find(p => p.id === activeId)
  if (!targetPlan) {
    targetPlan = JSON.parse(JSON.stringify(DEFAULT_DIET_PLAN))
    draft.dietPlan.plans.push(targetPlan)
  }
  return targetPlan
}

export function clampCalorieCeiling(value) {
  return Math.max(KCAL_CEILING_MIN, Math.min(KCAL_CEILING_MAX, Number(value) || 2000))
}

export function buildBlankDietPlan(isFa, todayISO) {
  return {
    id: `plan_${Date.now()}`,
    title: isFa ? 'برنامه رژیم اختصاصی من' : 'My Custom Diet Plan',
    author: isFa ? 'ورزشکار' : 'Self',
    authorRole: 'user',
    createdAt: todayISO,
    updatedAt: todayISO,
    notes: '',
    weeklyDays: {
      0: { dayName: 'شنبه', isRestDay: false, targetKcal: 2000, proteinGrams: 130, carbsGrams: 220, fatGrams: 55, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
      1: { dayName: 'یکشنبه', isRestDay: false, targetKcal: 2000, proteinGrams: 130, carbsGrams: 220, fatGrams: 55, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
      2: { dayName: 'دوشنبه', isRestDay: false, targetKcal: 2000, proteinGrams: 130, carbsGrams: 220, fatGrams: 55, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
      3: { dayName: 'سه‌شنبه', isRestDay: true, targetKcal: 1800, proteinGrams: 110, carbsGrams: 180, fatGrams: 50, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
      4: { dayName: 'چهارشنبه', isRestDay: false, targetKcal: 2000, proteinGrams: 130, carbsGrams: 220, fatGrams: 55, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
      5: { dayName: 'پنج‌شنبه', isRestDay: false, targetKcal: 2000, proteinGrams: 130, carbsGrams: 220, fatGrams: 55, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
      6: { dayName: 'جمعه', isRestDay: true, targetKcal: 1800, proteinGrams: 110, carbsGrams: 180, fatGrams: 50, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
    },
  }
}

export function buildUserPresetPlan(presetPlan, { authorName, isFa, todayISO }) {
  return {
    ...presetPlan,
    id: `plan_${Date.now()}`,
    author: authorName || (isFa ? 'ورزشکار' : 'Self'),
    authorRole: 'user',
    createdAt: todayISO,
    updatedAt: todayISO,
  }
}
