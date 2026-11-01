// The physiological arithmetic of the profile.
//
// BMI classification, Mifflin-St Jeor BMR, the Devine/Lorentz ideal-weight band, the circadian
// window and the progressive-profiling tiers that decide which questions come when. Functions of
// numbers and dates only — no store, no React — which is why both the questionnaire and the
// analytics views call these instead of repeating the formulas.

/**
 * Calculate BMI with medical classification
 */
export function calculateBMI(heightCm, weightKg) {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) {
    return { bmi: 0, labelFa: '–', labelEn: '–', category: 'unknown', color: 'var(--label-3)' }
  }
  const heightM = heightCm / 100
  const rawBmi = weightKg / (heightM * heightM)
  const bmi = Math.round(rawBmi * 10) / 10

  if (bmi < 18.5) {
    return { bmi, labelFa: 'کمتر از محدوده‌ی معمول (کم‌وزن)', labelEn: 'Underweight', category: 'underweight', color: '#0EA5E9' }
  }
  if (bmi < 25) {
    return { bmi, labelFa: 'در محدوده‌ی متناسب و سالم', labelEn: 'Normal weight', category: 'normal', color: '#10B981' }
  }
  if (bmi < 30) {
    return { bmi, labelFa: 'کمی بالاتر از معمول (اضافه وزن)', labelEn: 'Overweight', category: 'overweight', color: '#F59E0B' }
  }
  return { bmi, labelFa: 'بالاتر از محدوده‌ی معمول', labelEn: 'Obese', category: 'obese', color: '#EF4444' }
}

/**
 * Calculate Basal Metabolic Rate (BMR) using Mifflin-St Jeor equation
 * kcal burned at complete physiological rest
 */
export function calculateBMR(heightCm, weightKg, gender = 'male', birthDateOrAge = null) {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) return 0

  let age = 28
  if (typeof birthDateOrAge === 'number' && birthDateOrAge > 0 && birthDateOrAge < 120) {
    age = birthDateOrAge
  } else if (typeof birthDateOrAge === 'string' && birthDateOrAge.length >= 4) {
    const yearMatch = birthDateOrAge.match(/\d{4}/)
    if (yearMatch) {
      const year = parseInt(yearMatch[0], 10)
      if (year > 1300 && year < 1450) {
        // Solar Hijri year (e.g. 1375) -> current approx 1403
        age = Math.max(12, Math.min(90, 1403 - year))
      } else if (year > 1920 && year < 2025) {
        // Gregorian year
        age = Math.max(12, Math.min(90, 2025 - year))
      }
    }
  }

  // Mifflin-St Jeor formula
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age
  const bmr = gender === 'female' ? base - 161 : base + 5
  return Math.round(Math.max(800, bmr))
}

/**
 * Ideal weight range based on gender and anthropometric formulas (Devine & Lorentz)
 */
export function calculateIdealWeightRange(heightCm, gender = 'male') {
  if (!heightCm || heightCm <= 0) return { min: 60, max: 75, mid: 68, labelFa: '–' }
  const baseH = Math.max(120, Math.min(230, Number(heightCm)))
  const inchesOver5ft = (baseH - 152.4) / 2.54
  const devineBase = gender === 'female' ? 45.5 + 2.3 * inchesOver5ft : 50.0 + 2.3 * inchesOver5ft
  const mid = Math.round(Math.max(40, Math.min(130, devineBase)))
  const min = Math.round(mid * 0.93)
  const max = Math.round(mid * 1.07)
  return { min, max, mid, labelFa: `${min} تا ${max} کیلوگرم` }
}

/**
 * Circadian Sleep & Metabolic Timing Metrics
 */
export function calculateCircadianMetrics(wakeTime = '07:00', sleepTime = '23:00') {
  const [wH, wM] = String(wakeTime || '07:00').split(':').map(n => parseInt(n, 10) || 0)
  const [sH, sM] = String(sleepTime || '23:00').split(':').map(n => parseInt(n, 10) || 0)

  const wakeMinutes = wH * 60 + wM
  const sleepMinutes = sH * 60 + sM

  let diffMin = wakeMinutes - sleepMinutes
  if (diffMin <= 0) diffMin += 24 * 60

  const sleepHours = Math.floor(diffMin / 60)
  const sleepRemainingMin = diffMin % 60
  const sleepDecimal = Math.round((diffMin / 60) * 10) / 10

  let status = 'optimal'
  let labelFa = 'پنجره طلایی ریکاوری و هورمون رشد'
  let color = '#10B981'

  if (sleepDecimal < 6.5) {
    status = 'insufficient'
    labelFa = 'خواب ناکافی - ریسک افت انرژی و استپ وزنی'
    color = '#EF4444'
  } else if (sleepDecimal > 9.2) {
    status = 'long'
    labelFa = 'خواب طولانی - ریکاوری کامل'
    color = '#0284C7'
  }

  const caffeineH = (wH + 9) % 24
  const caffeineCutoff = `${String(caffeineH).padStart(2, '0')}:${String(wM).padStart(2, '0')}`
  const peakWorkoutStartH = (wH + 9) % 24
  const peakWorkout = `${String(peakWorkoutStartH).padStart(2, '0')}:00`

  return {
    sleepHours,
    sleepMinutes: sleepRemainingMin,
    sleepDecimal,
    durationTextFa: sleepRemainingMin > 0 ? `${sleepHours} ساعت و ${sleepRemainingMin} دقیقه` : `${sleepHours} ساعت`,
    status,
    labelFa,
    color,
    caffeineCutoff,
    peakWorkout,
  }
}

/**
 * Progressive Profiling Tiers Configuration
 */
export const PROGRESSIVE_TIERS = {
  quick: {
    id: 'quick',
    totalSteps: 7,
    labelFa: 'پرونده سریع روز اول',
    stepKeys: ['occupation', 'identity', 'challenge', 'goal', 'height', 'weight', 'machines'],
  },
  circadian: {
    id: 'circadian',
    totalSteps: 3,
    labelFa: 'پایش ریتم بیولوژیک و خواب (روز ۳)',
    stepKeys: ['circadian', 'workoutDays', 'duration'],
  },
  measurements: {
    id: 'measurements',
    totalSteps: 1,
    labelFa: 'آنالیز ابعاد و سایز بدنی (هفته ۱)',
    stepKeys: ['measurements'],
  },
  advanced: {
    id: 'advanced',
    totalSteps: 7,
    labelFa: 'تنظیمات پیشرفته بیومتریک (هفته ۳)',
    stepKeys: ['muscles', 'injuries', 'supplements', 'diet', 'activity', 'experience', 'location'],
  },
}
