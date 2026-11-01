export function calculateBMR({
  weightKg = 80,
  heightCm = 178,
  age = 30,
  gender = 'male',
  lbmKg = null,
  formula = 'mifflin',
} = {}) {
  const w = Number(weightKg) || 80
  const h = Number(heightCm) || 178
  const a = Number(age) || 30

  if (formula === 'katch' && lbmKg && lbmKg > 0) {
    return Math.round(370 + 21.6 * lbmKg)
  }

  if (gender === 'male') {
    return Math.round(10 * w + 6.25 * h - 5 * a + 5)
  }
  return Math.round(10 * w + 6.25 * h - 5 * a - 161)
}

export const ACTIVITY_LEVELS = [
  { id: 'sedentary', name: 'کم‌تحرک / اداری (Sedentary)', mult: 1.2 },
  { id: 'light', name: 'فعالیت سبک (۱ تا ۳ روز تمرین)', mult: 1.375 },
  { id: 'moderate', name: 'فعالیت متوسط (۳ تا ۵ روز تمرین)', mult: 1.55 },
  { id: 'heavy', name: 'تمرین سنگین (۶ تا ۷ روز تمرین)', mult: 1.725 },
  { id: 'athlete', name: 'ورزشکار حرفه‌ای / ۲ بار در روز', mult: 1.9 },
]

export const CALORIE_GOALS = [
  { id: 'deficit_aggressive', name: 'کات سریع (-۵۰۰ kcal)', diff: -500 },
  { id: 'deficit_moderate', name: 'کات ملایم / حفظ عضله (-۳۰۰ kcal)', diff: -300 },
  { id: 'maintenance', name: 'تثبیت وزن و ریکامپ (Maintenance)', diff: 0 },
  { id: 'surplus_lean', name: 'حجم تمیز عضلانی (+۳۰۰ kcal)', diff: 300 },
  { id: 'surplus_aggressive', name: 'افزایش وزن و حجم سریع (+۵۰۰ kcal)', diff: 500 },
]

export const MACRO_SPLIT_PRESETS = [
  {
    id: 'hypertrophy',
    name: 'هایپرتروفی و عضله‌سازی (P: 40% | C: 40% | F: 20%)',
    pPct: 40,
    cPct: 40,
    fPct: 20,
  },
  {
    id: 'cut_lean',
    name: 'کات عضلانی و چربی‌سوزی (P: 45% | C: 30% | F: 25%)',
    pPct: 45,
    cPct: 30,
    fPct: 25,
  },
  {
    id: 'bulk_power',
    name: 'افزایش حجم و وزن بالک (P: 30% | C: 50% | F: 20%)',
    pPct: 30,
    cPct: 50,
    fPct: 20,
  },
  {
    id: 'recomp',
    name: 'ریکامپ و تثبیت (P: 35% | C: 40% | F: 25%)',
    pPct: 35,
    cPct: 40,
    fPct: 25,
  },
  {
    id: 'keto',
    name: 'کتوژنیک و لوکارب شدید (P: 25% | C: 5% | F: 70%)',
    pPct: 25,
    cPct: 5,
    fPct: 70,
  },
]

export const STANDARD_UNITS = [
  { id: 'grams', name: 'گرم', gramFactor: 1 },
  { id: 'piece', name: 'عدد / تکه', gramFactor: 50 },
  { id: 'palm', name: 'کف دست نان', gramFactor: 30 },
  { id: 'skimmer', name: 'کفگیر برنج', gramFactor: 70 },
  { id: 'ladle', name: 'ملاقه خورش', gramFactor: 100 },
  { id: 'bowl', name: 'کاسه / پیاله', gramFactor: 200 },
  { id: 'glass', name: 'لیوان', gramFactor: 240 },
  { id: 'slice', name: 'برش / اسلایس', gramFactor: 80 },
  { id: 'tbsp', name: 'قاشق غذاخوری', gramFactor: 20 },
  { id: 'matchbox', name: 'قوطی کبریت پنیر', gramFactor: 30 },
]

export const MEAL_CATEGORIES = [
  { key: 'breakfast', label: 'صبحانه', icon: 'sun', color: 'text-amber-500' },
  { key: 'lunch', label: 'ناهار', icon: 'activity', color: 'text-emerald-500' },
  { key: 'dinner', label: 'شام', icon: 'moon', color: 'text-blue-500' },
  { key: 'snack', label: 'میان‌وعده / قبل و بعد تمرین', icon: 'sparkles', color: 'text-purple-500' },
]
