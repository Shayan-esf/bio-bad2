// BioPad Comprehensive Body & Physiology Analysis Engine
// Calculations for BMI, BFP, LBM, BMR, TDEE, TCI, Macros, Hydration & Goal Forecast

import { calculateBMI, calculateBMR, DAILY_ACTIVITY_INTENSITY_OPTIONS } from '@shared/lib/profile/profile-model.js'

/**
 * Standard BMI Classifications
 */
export const BMI_CATEGORIES = [
  { id: 'severe_underweight', labelFa: 'کمبود وزن شدید', min: 0, max: 12, color: '#38BDF8' },
  { id: 'underweight', labelFa: 'کم‌وزن', min: 12, max: 18.5, color: '#0EA5E9' },
  { id: 'normal', labelFa: 'وزن سالم', min: 18.5, max: 25, color: '#10B981' },
  { id: 'overweight', labelFa: 'اضافه‌وزن', min: 25, max: 30, color: '#F59E0B' },
  { id: 'obese_1', labelFa: 'چاقی درجه ۱', min: 30, max: 35, color: '#F97316' },
  { id: 'obese_2', labelFa: 'چاقی درجه ۲', min: 35, max: 40, color: '#EF4444' },
  { id: 'obese_severe', labelFa: 'چاقی شدید', min: 40, max: 100, color: '#B91C1C' },
]

/**
 * Standard Body Fat Percentage (BFP) Reference Tables for Men & Women
 */
export const BFP_CATEGORIES_MALE = [
  { id: 'essential', labelFa: 'ضروری برای بقا', rangeFa: '۲٪ - ۵٪', min: 2, max: 6, color: '#EF4444' },
  { id: 'athlete', labelFa: 'ورزشکار', rangeFa: '۶٪ - ۱۳٪', min: 6, max: 14, color: '#0284C7' },
  { id: 'fit', labelFa: 'فیت و سالم', rangeFa: '۱۴٪ - ۱۷٪', min: 14, max: 18, color: '#10B981' },
  { id: 'average', labelFa: 'متوسط', rangeFa: '۱۸٪ - ۲۴٪', min: 18, max: 25, color: '#F59E0B' },
  { id: 'high', labelFa: 'بالا (اضافه وزن/چاق)', rangeFa: '۲۵٪ و بالاتر', min: 25, max: 100, color: '#EF4444' },
]

export const BFP_CATEGORIES_FEMALE = [
  { id: 'essential', labelFa: 'ضروری برای بقا', rangeFa: '۱۰٪ - ۱۳٪', min: 10, max: 14, color: '#EF4444' },
  { id: 'athlete', labelFa: 'ورزشکار', rangeFa: '۱۴٪ - ۲۰٪', min: 14, max: 21, color: '#0284C7' },
  { id: 'fit', labelFa: 'فیت و سالم', rangeFa: '۲۱٪ - ۲۴٪', min: 21, max: 25, color: '#10B981' },
  { id: 'average', labelFa: 'متوسط', rangeFa: '۲۵٪ - ۳۱٪', min: 25, max: 32, color: '#F59E0B' },
  { id: 'high', labelFa: 'بالا (اضافه وزن/چاق)', rangeFa: '۳۲٪ و بالاتر', min: 32, max: 100, color: '#EF4444' },
]

/**
 * Extract age from solar Hijri or Gregorian birth date, or default
 */
export function extractAge(birthDateOrAge) {
  if (typeof birthDateOrAge === 'number' && birthDateOrAge > 0 && birthDateOrAge < 120) {
    return birthDateOrAge
  }
  if (typeof birthDateOrAge === 'string' && birthDateOrAge.length >= 4) {
    const yearMatch = birthDateOrAge.match(/\d{4}/)
    if (yearMatch) {
      const year = parseInt(yearMatch[0], 10)
      if (year > 1300 && year < 1450) {
        // Solar Hijri year
        return Math.max(12, Math.min(90, 1403 - year))
      }
      if (year > 1920 && year < 2026) {
        return Math.max(12, Math.min(90, 2026 - year))
      }
    }
  }
  return 24 // Reasonable athletic adult default
}

/**
 * Calculate Body Fat Percentage (BFP) using Deurenberg Formula
 * BFP = 1.20 * BMI + 0.23 * Age - 10.8 * Gender - 5.4 (Gender = 1 for male, 0 for female)
 */
export function calculateBFP(bmi, age, gender = 'male') {
  if (!bmi || bmi <= 0) return { bfp: 0, categoryFa: '–', color: 'var(--label-3)' }

  const genderVal = gender === 'female' ? 0 : 1
  const rawBfp = 1.20 * bmi + 0.23 * age - 10.8 * genderVal - 5.4
  const bfp = Math.round(Math.max(3, Math.min(65, rawBfp)) * 10) / 10

  const table = gender === 'female' ? BFP_CATEGORIES_FEMALE : BFP_CATEGORIES_MALE
  const match = table.find(c => bfp >= c.min && bfp < c.max) || table[table.length - 1]

  return {
    bfp,
    categoryFa: match.labelFa,
    color: match.color,
  }
}

/**
 * Calculate Lean Body Mass (LBM) and Fat Mass in Kilograms
 */
export function calculateBodyComposition(weightKg, bfp) {
  if (!weightKg || weightKg <= 0 || !bfp || bfp <= 0) {
    return { lbmKg: 0, fatKg: 0, lbmPct: 0, fatPct: 0 }
  }
  const fatKg = Math.round(weightKg * (bfp / 100) * 10) / 10
  const lbmKg = Math.round((weightKg - fatKg) * 10) / 10
  const lbmPct = Math.round((100 - bfp) * 10) / 10

  return {
    lbmKg,
    fatKg,
    lbmPct,
    fatPct: bfp,
  }
}

/**
 * Calculate Total Daily Energy Expenditure (TDEE) and Target Caloric Intake (TCI)
 */
export function calculateEnergyMetabolism(bmr, activityIntensity = 'moderate', goal = 'fitness', weightKg = 70, targetWeightKg = null) {
  if (!bmr || bmr <= 0) return { bmr: 0, tdee: 0, tci: 0, diffCalories: 0, goalTextFa: 'حفظ وزن' }

  // Activity multiplier
  const intensityObj = DAILY_ACTIVITY_INTENSITY_OPTIONS.find(o => o.id === activityIntensity)
  const multiplier = intensityObj?.mult || 1.55
  const tdee = Math.round(bmr * multiplier)

  let tci = tdee
  let diffCalories = 0
  let goalTextFa = 'حفظ کالری برای نگهداری وزن'

  const targetW = Number(targetWeightKg) || weightKg
  const weightDelta = targetW - weightKg

  if (goal === 'fat_loss' || weightDelta < -0.5) {
    // Deficit for fat loss
    diffCalories = -450
    tci = Math.round(Math.max(1200, tdee + diffCalories))
    goalTextFa = 'کسری کالری هوشمند برای کاهش چربی'
  } else if (goal === 'hypertrophy' || goal === 'strength' || weightDelta > 0.5) {
    // Surplus for hypertrophy/muscle gain
    diffCalories = +300
    tci = Math.round(tdee + diffCalories)
    goalTextFa = 'مازاد کالری بهینه برای عضله‌سازی'
  } else {
    // Maintenance
    diffCalories = 0
    tci = tdee
    goalTextFa = 'حفظ کالری برای نگهداری وزن و تثبیت'
  }

  return {
    bmr,
    tdee,
    tci,
    diffCalories,
    goalTextFa,
  }
}

/**
 * Macro Breakdown Calculation (Standard 30% Protein, 25% Fat, 40% Carbs, 5% Fiber)
 */
export function calculateMacros(tci) {
  if (!tci || tci <= 0) {
    return {
      protein: { pct: 30, g: 0, kcal: 0 },
      fat: { pct: 25, g: 0, kcal: 0 },
      carbs: { pct: 40, g: 0, kcal: 0 },
      fiber: { pct: 5, g: 0, kcal: 0 },
    }
  }

  // 1g Protein = 4 kcal, 1g Fat = 9 kcal, 1g Carb = 4 kcal, 1g Fiber = 2 kcal
  const proteinKcal = Math.round(tci * 0.30)
  const fatKcal = Math.round(tci * 0.25)
  const carbsKcal = Math.round(tci * 0.40)
  const fiberKcal = Math.round(tci * 0.05)

  return {
    protein: { pct: 30, g: Math.round(proteinKcal / 4), kcal: proteinKcal },
    fat: { pct: 25, g: Math.round(fatKcal / 9), kcal: fatKcal },
    carbs: { pct: 40, g: Math.round(carbsKcal / 4), kcal: carbsKcal },
    fiber: { pct: 5, g: Math.round(fiberKcal / 2), kcal: fiberKcal },
  }
}

/**
 * Calculate Daily Water Intake (35 ml per kg of body weight)
 */
export function calculateWaterRequirement(weightKg) {
  const w = Number(weightKg) || 70
  const ml = Math.round(w * 35)
  const glasses = Math.round(ml / 250)
  return {
    ml,
    glasses,
    ruleFa: '۳۵ میلی‌لیتر به ازای هر کیلو وزن',
  }
}

/**
 * Estimate weeks to reach target weight
 */
export function estimateWeeksToGoal(currentWeightKg, targetWeightKg, goal = 'fitness') {
  const cur = Number(currentWeightKg) || 0
  const tgt = Number(targetWeightKg) || cur

  if (!cur || !tgt || Math.abs(cur - tgt) < 0.2) {
    return {
      weeks: 0,
      reached: true,
      deltaKg: 0,
      labelFa: 'به هدف خود رسیدید!',
    }
  }

  const deltaKg = Math.round(Math.abs(cur - tgt) * 10) / 10
  const isLoss = cur > tgt

  // Safe sustainable rate: 0.5 kg/week for loss, 0.35 kg/week for muscle gain
  const rate = isLoss ? 0.5 : 0.35
  const weeks = Math.max(1, Math.ceil(deltaKg / rate))

  return {
    weeks,
    reached: false,
    deltaKg,
    isLoss,
    labelFa: `${weeks} هفته`,
  }
}

/**
 * Full Aggregated Body Analysis Builder
 */
export function buildComprehensiveAnalysis(profile, currentWeightFallback = null) {
  const p = profile || {}
  const hasUserWeight = Boolean(Number(p.weightKg) || Number(currentWeightFallback))
  const hasUserHeight = Boolean(Number(p.heightCm))
  const hasBiometrics = hasUserWeight && hasUserHeight

  const weightKg = Number(p.weightKg) || Number(currentWeightFallback) || 70
  const heightCm = Number(p.heightCm) || 175
  const targetWeightKg = Number(p.targetWeightKg) || weightKg
  const gender = p.gender || 'male'
  const age = extractAge(p.birthDate || 24)

  const bmiInfo = calculateBMI(heightCm, weightKg)
  const bfpInfo = calculateBFP(bmiInfo.bmi, age, gender)
  const comp = calculateBodyComposition(weightKg, bfpInfo.bfp)
  const bmr = calculateBMR(heightCm, weightKg, gender, age)
  const energy = calculateEnergyMetabolism(bmr, p.dailyActivityIntensity || 'moderate', p.goal || 'fitness', weightKg, targetWeightKg)
  const macros = calculateMacros(energy.tci)
  const water = calculateWaterRequirement(weightKg)
  const goalForecast = estimateWeeksToGoal(weightKg, targetWeightKg, p.goal)

  // 3-week analysis renewal cycle
  const lastAnalyzedAt = p.onboardingCompletedAt || p._ts || Date.now()
  const THREE_WEEKS_MS = 21 * 24 * 60 * 60 * 1000
  const nextRenewalDate = new Date(lastAnalyzedAt + THREE_WEEKS_MS)

  return {
    hasBiometrics,
    age,
    gender,
    genderFa: gender === 'female' ? 'زن' : 'مرد',
    heightCm,
    weightKg,
    targetWeightKg,
    goal: p.goal || 'fitness',
    focusMuscles: Array.isArray(p.focusMuscles) ? p.focusMuscles : ['chest', 'shoulders'],
    bmiInfo,
    bfpInfo,
    comp,
    energy,
    macros,
    water,
    goalForecast,
    lastAnalyzedAt,
    nextRenewalDate,
    cycleWeeks: 3,
  }
}
