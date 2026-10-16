/**
 * Calorie Counter Domain Data & Mathematical Models
 * Ported from Delband Flutter Mifflin-St Jeor Engine
 */

export const MEAL_SLOTS = {
  breakfast: {
    id: 'breakfast',
    labelFa: 'صبحانه',
    labelEn: 'Breakfast',
    icon: 'coffee',
    color: '#FF9F43',
    suggestedRatio: 0.25,
  },
  lunch: {
    id: 'lunch',
    labelFa: 'ناهار',
    labelEn: 'Lunch',
    icon: 'sun',
    color: '#56C95F',
    suggestedRatio: 0.35,
  },
  dinner: {
    id: 'dinner',
    labelFa: 'شام',
    labelEn: 'Dinner',
    icon: 'moon',
    color: '#41B0F1',
    suggestedRatio: 0.25,
  },
  snack: {
    id: 'snack',
    labelFa: 'میان‌وعده',
    labelEn: 'Snack',
    icon: 'cookie',
    color: '#A98BF5',
    suggestedRatio: 0.15,
  },
}

export const MACRO_COLORS = {
  protein: '#41B0F1',
  carbs: '#FFB71B',
  fat: '#A98BF5',
  calories: '#56C95F',
}

export const FOOD_UNITS = {
  grams: { id: 'grams', labelFa: 'گرم', gramEquivalent: 1 },
  piece: { id: 'piece', labelFa: 'عدد', gramEquivalent: 50 },
  slice: { id: 'slice', labelFa: 'تکه', gramEquivalent: 40 },
  palm: { id: 'palm', labelFa: 'کف دست', gramEquivalent: 30 },
  matchbox: { id: 'matchbox', labelFa: 'قوطی کبریت', gramEquivalent: 30 },
  tbsp: { id: 'tbsp', labelFa: 'قاشق غذاخوری', gramEquivalent: 15 },
  ladle: { id: 'ladle', labelFa: 'ملاقه', gramEquivalent: 180 },
  skimmer: { id: 'skimmer', labelFa: 'کفگیر', gramEquivalent: 70 },
  bowl: { id: 'bowl', labelFa: 'کاسه', gramEquivalent: 250 },
  glass: { id: 'glass', labelFa: 'لیوان', gramEquivalent: 240 },
  fist: { id: 'fist', labelFa: 'مشت', gramEquivalent: 80 },
}

export const ACTIVITY_LEVELS = {
  sedentary: { id: 'sedentary', labelFa: 'کم‌تحرک (پشت‌میزنشین)', multiplier: 1.2 },
  light: { id: 'light', labelFa: 'فعالیت سبک (۱ تا ۳ روز ورزش)', multiplier: 1.375 },
  moderate: { id: 'moderate', labelFa: 'فعالیت متوسط (۳ تا ۵ روز ورزش)', multiplier: 1.55 },
  veryActive: { id: 'veryActive', labelFa: 'بسیار فعال (۶ تا ۷ روز ورزش)', multiplier: 1.725 },
  athlete: { id: 'athlete', labelFa: 'ورزشکار حرفه‌ای / کار بدنی سخت', multiplier: 1.9 },
}

export const GOAL_TYPES = {
  loseFast: { id: 'loseFast', labelFa: 'کاهش وزن سریع', kcalOffset: -750 },
  loseSlow: { id: 'loseSlow', labelFa: 'کاهش وزن ملایم و پایدار', kcalOffset: -350 },
  maintain: { id: 'maintain', labelFa: 'تثبیت وزن', kcalOffset: 0 },
  gain: { id: 'gain', labelFa: 'افزایش وزن و حجم عضله', kcalOffset: 400 },
}

export const MACRO_SPLITS = {
  balanced: {
    id: 'balanced',
    labelFa: 'متعادل (پیشنهاد عمومی)',
    carbsPct: 50,
    proteinPct: 20,
    fatPct: 30,
  },
  highProtein: {
    id: 'highProtein',
    labelFa: 'پروتئین بالا (عضله‌سازی و چربی‌سوزی)',
    carbsPct: 40,
    proteinPct: 35,
    fatPct: 25,
  },
  lowCarb: {
    id: 'lowCarb',
    labelFa: 'کم‌کربوهیدرات (کتو/لوکارب)',
    carbsPct: 20,
    proteinPct: 35,
    fatPct: 45,
  },
  mediterranean: {
    id: 'mediterranean',
    labelFa: 'مدیترانه‌ای (چربی سالم و سلامت قلب)',
    carbsPct: 45,
    proteinPct: 20,
    fatPct: 35,
  },
}

/**
 * Persian number formatter
 */
export function toFaNum(val) {
  if (val === null || val === undefined) return ''
  const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
  return String(val).replace(/[0-9]/g, d => faDigits[+d])
}

export function formatKcal(val) {
  return `${toFaNum(Math.round(val || 0))} کیلوکالری`
}

export function formatGrams(val) {
  return `${toFaNum(Math.round(val || 0))} گرم`
}

/**
 * Mifflin-St Jeor BMR & TDEE calculation
 */
export function calculateMifflinStJeor({ sex = 'male', age = 28, heightCm = 178, weightKg = 76, activityLevel = 'moderate', goalType = 'maintain', macroSplit = 'balanced' }) {
  const isMale = sex === 'male'
  const bmr = isMale
    ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
    : 10 * weightKg + 6.25 * heightCm - 5 * age - 161

  const act = ACTIVITY_LEVELS[activityLevel] || ACTIVITY_LEVELS.moderate
  const tdee = Math.round(bmr * act.multiplier)

  const goal = GOAL_TYPES[goalType] || GOAL_TYPES.maintain
  const targetKcal = Math.max(1200, Math.round(tdee + goal.kcalOffset))

  const split = MACRO_SPLITS[macroSplit] || MACRO_SPLITS.balanced
  // 1g Protein = 4 kcal, 1g Carb = 4 kcal, 1g Fat = 9 kcal
  const carbsGrams = Math.round((targetKcal * (split.carbsPct / 100)) / 4)
  const proteinGrams = Math.round((targetKcal * (split.proteinPct / 100)) / 4)
  const fatGrams = Math.round((targetKcal * (split.fatPct / 100)) / 9)

  const weeklyChangeKg = Number(((goal.kcalOffset * 7) / 7700).toFixed(2))

  return {
    bmr: Math.round(bmr),
    tdee,
    targetKcal,
    carbsGrams,
    proteinGrams,
    fatGrams,
    split,
    goal,
    weeklyChangeKg,
  }
}
