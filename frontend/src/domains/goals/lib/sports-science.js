// Sports Science & Anthropometric Intelligence Engine for BioPad Goals
import { toPersianDigits, toJalaliDate } from '@shared/lib/i18n/persian-date.js'

/**
 * 1 kg adipose tissue ≈ 7,700 kcal
 * Calculates daily caloric deficit / surplus from weekly pace
 */
export function calculateCaloricPace(weeklyPaceKg = 0.5, isLoss = true) {
  const pace = Number(weeklyPaceKg) || 0.5
  const weeklyKcal = Math.round(pace * 7700)
  const dailyKcal = Math.round(weeklyKcal / 7)

  // Physiological metabolic safety rating
  let safety = 'optimal' // 'conservative' | 'optimal' | 'aggressive' | 'extreme'
  let safetyLabel = 'ایده‌آل و حافظ توده عضلانی'
  let safetyTone = 'emerald'

  if (pace <= 0.25) {
    safety = 'conservative'
    safetyLabel = 'آرام، پایدار و بدون افت هورمونی'
    safetyTone = 'blue'
  } else if (pace <= 0.5) {
    safety = 'optimal'
    safetyLabel = 'نرخ استاندارد طلایی ACSM'
    safetyTone = 'emerald'
  } else if (pace <= 0.75) {
    safety = 'aggressive'
    safetyLabel = 'تهاجمی (نیازمند پروتئین بالا)'
    safetyTone = 'amber'
  } else {
    safety = 'extreme'
    safetyLabel = 'ریسک تحلیل عضلانی و افت متابولیسم'
    safetyTone = 'rose'
  }

  return {
    pace,
    dailyKcal,
    weeklyKcal,
    label: isLoss
      ? `کسری روزانه حدود ${toPersianDigits(dailyKcal)} کیلوکالری`
      : `مازاد روزانه حدود ${toPersianDigits(dailyKcal)} کیلوکالری`,
    safety,
    safetyLabel,
    safetyTone,
  }
}

/**
 * Target completion ETA and calendar calculation
 */
export function calculateGoalETA(startKg, targetKg, weeklyPaceKg = 0.5) {
  const s = Number(startKg) || 0
  const t = Number(targetKg) || 0
  const pace = Number(weeklyPaceKg) || 0.5
  const delta = Math.round(Math.abs(s - t) * 10) / 10

  if (!delta || pace <= 0) {
    return { weeks: 0, days: 0, targetDateFa: 'مشخص نشده' }
  }

  const weeks = Math.ceil(delta / pace)
  const days = weeks * 7
  const targetDateObj = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
  const isoStr = targetDateObj.toISOString().split('T')[0]
  const targetDateFa = toJalaliDate(isoStr)

  return {
    deltaKg: delta,
    weeks,
    days,
    targetDateFa,
  }
}

/**
 * Strength to Weight Ratio & NSCA Classification (1RM / BW)
 */
export function getStrength1RMRating(exerciseKey, target1RMKg, bodyweightKg, gender = 'male') {
  const target = Number(target1RMKg) || 0
  const bw = Number(bodyweightKg) || 75

  if (!target || target <= 0 || !bw || bw <= 0) {
    return { ratio: 0, tier: 'unranked', labelFa: 'تنظیم نشده', tone: 'slate' }
  }

  const ratio = Math.round((target / bw) * 100) / 100
  const isFemale = gender === 'female'

  // Standard multi-tier thresholds for 1RM / BW
  const thresholds = {
    bench_press: isFemale ? [0.5, 0.75, 1.0, 1.3] : [0.75, 1.0, 1.3, 1.7],
    squat: isFemale ? [0.8, 1.1, 1.4, 1.8] : [1.1, 1.4, 1.8, 2.3],
    deadlift: isFemale ? [1.0, 1.3, 1.7, 2.2] : [1.3, 1.7, 2.2, 2.8],
    overhead_press: isFemale ? [0.35, 0.5, 0.7, 0.9] : [0.5, 0.7, 0.9, 1.2],
    barbell_row: isFemale ? [0.45, 0.65, 0.9, 1.15] : [0.65, 0.85, 1.15, 1.45],
    pull_up: isFemale ? [0.1, 0.25, 0.45, 0.7] : [0.2, 0.4, 0.65, 0.95],
    leg_press: isFemale ? [1.5, 2.2, 3.0, 4.0] : [2.0, 2.8, 3.8, 5.0],
    hip_thrust: isFemale ? [1.2, 1.8, 2.4, 3.2] : [1.4, 2.0, 2.7, 3.5],
    bicep_curl: isFemale ? [0.2, 0.32, 0.45, 0.6] : [0.3, 0.45, 0.65, 0.85],
    dips: isFemale ? [0.1, 0.25, 0.45, 0.65] : [0.2, 0.4, 0.65, 0.95],
  }

  const t = thresholds[exerciseKey] || [0.8, 1.1, 1.4, 1.8]

  let tier = 'novice'
  let labelFa = 'مبتدی (Novice)'
  let tone = 'slate'

  if (ratio >= t[3]) {
    tier = 'elite'
    labelFa = 'ورزشکار حرفه‌ای (Elite)'
    tone = 'purple'
  } else if (ratio >= t[2]) {
    tier = 'advanced'
    labelFa = 'پیشرفته (Advanced)'
    tone = 'amber'
  } else if (ratio >= t[1]) {
    tier = 'intermediate'
    labelFa = 'متوسط (Intermediate)'
    tone = 'blue'
  } else if (ratio >= t[0]) {
    tier = 'novice'
    labelFa = 'پایه و مبتدی'
    tone = 'mint'
  } else {
    tier = 'beginner'
    labelFa = 'شروع مسیر تمرینی'
    tone = 'slate'
  }

  return {
    ratio,
    ratioFa: `${toPersianDigits(ratio)}x وزن بدن`,
    tier,
    labelFa,
    tone,
  }
}

/**
 * Body Fat Percentage (BFP) Standards based on ACSM norms
 */
export function getBfpClassification(bfp, gender = 'male') {
  const val = Number(bfp)
  if (!val || val <= 0) return null

  const isFemale = gender === 'female'

  if (isFemale) {
    if (val < 13) return { tier: 'essential', labelFa: 'چربی ضروری (بسیار پایین)', tone: 'rose' }
    if (val <= 19) return { tier: 'athlete', labelFa: 'کات و استیج مسابقه‌ای', tone: 'purple' }
    if (val <= 24) return { tier: 'fitness', labelFa: 'فیتنس و تفکیک عالی', tone: 'emerald' }
    if (val <= 31) return { tier: 'acceptable', labelFa: 'محدوده سالم و نرمال', tone: 'blue' }
    return { tier: 'high', labelFa: 'بالاتر از نرمال', tone: 'amber' }
  }

  // Male
  if (val < 6) return { tier: 'essential', labelFa: 'چربی ضروری (بسیار پایین)', tone: 'rose' }
  if (val <= 12) return { tier: 'athlete', labelFa: 'کات مسابقه‌ای و تفکیک سیکس‌پک', tone: 'purple' }
  if (val <= 17) return { tier: 'fitness', labelFa: 'فیتنس عضلانی ایده‌آل', tone: 'emerald' }
  if (val <= 24) return { tier: 'acceptable', labelFa: 'محدوده سالم و نرمال', tone: 'blue' }
  return { tier: 'high', labelFa: 'بالاتر از نرمال', tone: 'amber' }
}

/**
 * Waist-to-Height Ratio (WHtR) - Cardiometabolic Health Standard
 */
export function calculateWHtR(waistCm, heightCm = 175) {
  const w = Number(waistCm)
  const h = Number(heightCm)
  if (!w || !h || h <= 0) return null

  const ratio = Math.round((w / h) * 100) / 100

  if (ratio < 0.4) {
    return { ratio, labelFa: 'لاغر / افت وزن', tone: 'blue' }
  }
  if (ratio <= 0.49) {
    return { ratio, labelFa: 'سلامت عروقی ایده‌آل (کمتر از ۰.۵)', tone: 'emerald' }
  }
  if (ratio <= 0.59) {
    return { ratio, labelFa: 'افزایش چربی شکمی و احشایی', tone: 'amber' }
  }
  return { ratio, labelFa: 'چاقی احشایی پرخطر', tone: 'rose' }
}

/**
 * 4 Milestone Scientific Adaptation Phases
 */
export const MILESTONE_PHASES = [
  {
    step: 1,
    pct: 25,
    titleFa: 'ایستگاه اول: سازگاری عصبی-متابولیک',
    descFa: 'خروج آب اضافه، تخلیه ذخایر متورم گلیکوژن و تثبیت ریتم اشتها',
    badge: 'تطبیق اولیه',
    tone: 'blue',
  },
  {
    step: 2,
    pct: 50,
    titleFa: 'نیمه راه: چربی‌سوزی و تفکیک فعال',
    descFa: 'ورود عمیق به اکسیداسیون چربی و نمایان شدن خطوط تقارن عضلانی',
    badge: 'نیمه مسیر',
    tone: 'mint',
  },
  {
    step: 3,
    pct: 75,
    titleFa: 'ایستگاه طلایی: شکستن فلات و فرم‌گیری',
    descFa: 'تثبیت انقباض و تراکم عضلانی، بهبود محسوس شاخص‌های قلبی-عروقی',
    badge: 'فاز طلایی',
    tone: 'amber',
  },
  {
    step: 4,
    pct: 100,
    titleFa: 'خط پایان: فتح قله و بازتنظیم هموستاز',
    descFa: 'دستیابی به فرم ایده‌آل بدنی و شروع دوره تثبیت بلندمدت متابولیک',
    badge: 'فتح هدف',
    tone: 'purple',
  },
]
