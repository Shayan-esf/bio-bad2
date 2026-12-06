/**
 * Persian Food Database, Hourly Curves, Badges & Sample Data
 * Sourced from Delband Calorie Counter
 */

import highProteinFoods from '@domains/nutrition/features/calories/high_protein_foods.json'
import { PERSIAN_DISH_FOODS } from './calorie-foods-dishes.js'
import { LEAN_AND_QUICK_FOODS } from './calorie-foods-lean.js'

const dedupeById = (items) => {
  const seen = new Set()
  return items.filter(item => {
    if (!item?.id || seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
}

const BASE_FOOD_DATABASE = dedupeById([
  ...PERSIAN_DISH_FOODS,
  ...LEAN_AND_QUICK_FOODS,
])

export const FOOD_DATABASE = dedupeById([
  ...BASE_FOOD_DATABASE,
  ...highProteinFoods,
])

/**
 * Expected cumulative share of calories by hour of the day (0-23).
 * Used for the pacing status (روی برنامه، عقب، جلو).
 */
export const EXPECTED_SHARE_BY_HOUR = [
  0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.02, 0.10, 0.22, 0.26, 0.28, 0.32, 0.42, 0.60, 0.68,
  0.70, 0.73, 0.76, 0.82, 0.92, 0.98, 1.0, 1.0, 1.0,
]

/**
 * Nutrition Badges
 */
export const NUTRITION_BADGES = [
  {
    id: 'protein_hero',
    titleFa: 'قهرمان پروتئین',
    descFa: 'تامین بیش از ۱۰۰٪ پروتئین هدف روزانه',
    icon: 'dumbbell',
    color: '#41B0F1',
  },
  {
    id: 'clean_streak_7',
    titleFa: '۷ روز ثبت پیوسته',
    descFa: 'ثبت تمام وعده‌ها در یک هفته اخیر',
    icon: 'flame',
    color: '#FF9F43',
  },
  {
    id: 'macro_master',
    titleFa: 'تعادل درشت‌مغذی‌ها',
    descFa: 'خطای زیر ۵٪ در تمام ماکروها',
    icon: 'award',
    color: '#56C95F',
  },
  {
    id: 'water_champion',
    titleFa: 'هیدراتاسیون کامل',
    descFa: 'مصرف ۸ لیوان آب در طول روز',
    icon: 'droplets',
    color: '#38BDF8',
  },
]

/**
 * Sample calorie days for demo/reference purposes
 */
export const SAMPLE_CALORIE_DAYS = {
  breakfast: [
    {
      id: 'log_b_1',
      foodId: 'bread_sangak',
      nameFa: 'نان سنگک کنجدی تازه',
      amount: 3,
      unit: 'palm',
      grams: 90,
      kcal: 234,
      protein: 8.1,
      carbs: 46.8,
      fat: 1.6,
    },
    {
      id: 'log_b_2',
      foodId: 'cheese_tabriz',
      nameFa: 'پنیر لیقوان تبریز',
      amount: 1.5,
      unit: 'matchbox',
      grams: 45,
      kcal: 124,
      protein: 7.4,
      carbs: 0.7,
      fat: 10.4,
    },
    {
      id: 'log_b_3',
      foodId: 'walnuts',
      nameFa: 'مغز گردوی تازه ایرانی',
      amount: 3,
      unit: 'piece',
      grams: 15,
      kcal: 98,
      protein: 2.3,
      carbs: 2.1,
      fat: 9.8,
    },
  ],
  lunch: [
    {
      id: 'log_l_1',
      foodId: 'chelo_koobideh',
      nameFa: 'چلو کباب کوبیده (یک سیخ + کته)',
      amount: 4,
      unit: 'skimmer',
      grams: 280,
      kcal: 602,
      protein: 35.0,
      carbs: 67.2,
      fat: 23.8,
    },
    {
      id: 'log_l_2',
      foodId: 'salad_shirazi',
      nameFa: 'سالاد شیرازی با آبغوره و نعناع',
      amount: 1,
      unit: 'bowl',
      grams: 200,
      kcal: 64,
      protein: 2.2,
      carbs: 12.4,
      fat: 0.8,
    },
    {
      id: 'log_l_3',
      foodId: 'doogh',
      nameFa: 'دوغ سنتی نعناع و گل‌محمدی',
      amount: 1,
      unit: 'glass',
      grams: 240,
      kcal: 84,
      protein: 4.3,
      carbs: 6.0,
      fat: 4.3,
    },
  ],
  dinner: [],
  snack: [
    {
      id: 'log_s_1',
      foodId: 'apple',
      nameFa: 'سیب سرخ دماوند',
      amount: 1,
      unit: 'piece',
      grams: 150,
      kcal: 78,
      protein: 0.5,
      carbs: 20.7,
      fat: 0.3,
    },
    {
      id: 'log_s_2',
      foodId: 'dates_bam',
      nameFa: 'خرما رطب مضافتی بم',
      amount: 2,
      unit: 'piece',
      grams: 24,
      kcal: 67,
      protein: 0.5,
      carbs: 17.3,
      fat: 0.1,
    },
  ],
}

const DUMMY_CALORIE_IDS = new Set([
  'log_b_1', 'log_b_2', 'log_b_3',
  'log_l_1', 'log_l_2', 'log_l_3',
  'log_s_1', 'log_s_2',
])

/**
 * Purge dummy mock food items from state loaded from storage
 */
export function purgeDummyCalorieData(calories) {
  if (!calories || !calories.days) return calories
  let hasDummy = false
  const cleanedDays = {}

  for (const [date, slots] of Object.entries(calories.days)) {
    if (!slots || typeof slots !== 'object') continue
    const cleanedSlots = {}
    let dayHasItems = false

    for (const [slotKey, items] of Object.entries(slots)) {
      if (!Array.isArray(items)) {
        cleanedSlots[slotKey] = items
        continue
      }
      const filtered = items.filter(it => !DUMMY_CALORIE_IDS.has(it?.id))
      if (filtered.length !== items.length) {
        hasDummy = true
      }
      cleanedSlots[slotKey] = filtered
      if (filtered.length > 0) dayHasItems = true
    }

    if (dayHasItems) {
      cleanedDays[date] = cleanedSlots
    } else if (Object.keys(slots).length > 0) {
      hasDummy = true
    }
  }

  let cleanedWater = calories.waterGlassesByDate
  if (hasDummy && cleanedWater && Object.keys(cleanedDays).length === 0) {
    cleanedWater = {}
  }

  if (!hasDummy) return calories
  return {
    ...calories,
    waterGlassesByDate: cleanedWater || {},
    days: cleanedDays,
  }
}

/**
 * Initial empty log for fresh user state
 */
export function createDefaultCalorieState() {
  return {
    goals: {
      bmr: 1680,
      tdee: 2350,
      targetKcal: 2000,
      carbsGrams: 250,
      proteinGrams: 100,
      fatGrams: 67,
      goalType: 'loseSlow',
      macroSplit: 'balanced',
    },
    profile: {
      sex: '',
      age: null,
      heightCm: null,
      weightKg: null,
      activityLevel: 'moderate',
    },
    syncWithRegimen: true,
    waterGlassesByDate: {},
    days: {},
  }
}
