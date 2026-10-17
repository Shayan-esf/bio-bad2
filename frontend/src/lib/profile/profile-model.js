// BioPad User Profile Model & Physiological Data Alignment
// Modeled after Delband Profile Architecture (lib/features/profile/profile_store.dart)

import { toPersianDigits } from '../i18n/persian-date.js'

export const DEFAULT_PROFILE = {
  fullName: '',
  phone: '',
  email: '',
  birthDate: '',
  gender: '', // '' | 'male' | 'female' | 'other'
  heightCm: null,
  weightKg: null,
  bloodType: '',
  goal: '', // '' | 'hypertrophy' | 'fat_loss' | 'strength' | 'fitness' | 'recovery'

  // Deeper understanding questionnaire («بهتر بشناسیمت»):
  deepProfileDone: false,
  workoutDaysPerWeek: null, // 2, 3, 4, 5, 6
  trainingLevel: '', // '' | 'beginner' | 'intermediate' | 'advanced'
  wakeTime: '', // HH:mm for caffeine window & circadian rhythm
  sleepTime: '', // HH:mm for sleep architecture & hydration cutoff
  caffeineSensitivity: '', // '' | 'sensitive' | 'normal' | 'tolerant'
  wellnessGoals: [],
  injuries: [], // 'none' | 'knee' | 'lower_back' | 'shoulder' | 'wrist' | 'heart'
  supplements: [],
  pregnancyStatus: '',
  cycleRegularity: '',
  medicationNote: '',
  _ts: 0,
}

export const FITNESS_GOALS = [
  { id: 'hypertrophy', labelFa: 'هایپرتروفی و عضله‌سازی', labelEn: 'Muscle Hypertrophy', desc: 'افزایش توده خالص عضلانی با تمرکز بر حجم و شدت بهینه', icon: 'figureStrength' },
  { id: 'fat_loss', labelFa: 'چربی‌سوزی و کات بدنی', labelEn: 'Fat Loss & Definition', desc: 'کاهش درصد چربی و حفظ بافت عضلانی با کسری کالری هوشمند', icon: 'flame' },
  { id: 'strength', labelFa: 'افزایش قدرت و رکورد', labelEn: 'Strength & Power', desc: 'ارتقای توان سیستم عصبی و رکوردهای پایه‌ای ۱RM', icon: 'bolt' },
  { id: 'fitness', labelFa: 'تناسب اندام و سلامت عمومی', labelEn: 'General Fitness', desc: 'بهبود توان قلبی-عروقی، استقامت و سلامت متابولیک', icon: 'heart' },
  { id: 'recovery', labelFa: 'بهبود خواب و ریکاوری', labelEn: 'Sleep & CNS Recovery', desc: 'بهینه‌سازی امواج خواب، کاهش کورتیزول و ریکاوری عصبی', icon: 'moon' },
]

export const TRAINING_LEVELS = [
  { id: 'beginner', labelFa: 'مبتدی (کمتر از ۶ ماه)', labelEn: 'Beginner (<6m)', desc: 'آشنایی با فرم صحیح حرکات و پایه‌ریزی روتین تمرینی' },
  { id: 'intermediate', labelFa: 'متوسط (۱ تا ۳ سال)', labelEn: 'Intermediate (1-3y)', desc: 'تسلط بر الگوهای حرکتی و نیاز به بارافزایی تدریجی ساختارمند' },
  { id: 'advanced', labelFa: 'پیشرفته (بیش از ۳ سال)', labelEn: 'Advanced (3y+)', desc: 'برنامه‌ریزی دوره‌ای پیشرفته، تکنیک‌های شدت و تفکیک عضلانی' },
]

export const BLOOD_TYPES = ['O+', 'O−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'نمی‌دانم']

export const CAFFEINE_SENSITIVITIES = [
  { id: 'normal', labelFa: 'عادی', labelEn: 'Normal', desc: 'تاثیر مثبت بر تمرکز بدون عوارض جانبی شدید' },
  { id: 'sensitive', labelFa: 'حساس', labelEn: 'Sensitive', desc: 'تپش قلب، اضطراب یا اختلال خواب در دوزهای متوسط' },
  { id: 'tolerant', labelFa: 'مقاوم (تحمل بالا)', labelEn: 'Tolerant', desc: 'نیاز به دوزهای بالاتر برای دریافت پاسخ ارگوژنیک' },
]

export const INJURY_OPTIONS = [
  { id: 'none', labelFa: 'مشکلی ندارم (سالم)', labelEn: 'No limitations', exclusive: true },
  { id: 'knee', labelFa: 'مفصل زانو (رباط یا مینیسک)', labelEn: 'Knee joint' },
  { id: 'lower_back', labelFa: 'کمر و ستون فقرات (دیسک/اسپاسم)', labelEn: 'Lower back / Spine' },
  { id: 'shoulder', labelFa: 'شانه و روتاتور کاف', labelEn: 'Shoulder / Rotator cuff' },
  { id: 'wrist', labelFa: 'مچ دست یا آرنج', labelEn: 'Wrist / Elbow' },
  { id: 'heart', labelFa: 'فشار خون یا بیماری قلبی', labelEn: 'Cardiovascular / Blood pressure' },
]

export const SUPPLEMENT_OPTIONS = [
  { id: 'whey', labelFa: 'پروتئین وی (Whey)', labelEn: 'Whey Protein', icon: 'flame' },
  { id: 'creatine', labelFa: 'کراتین منوهیدرات', labelEn: 'Creatine Monohydrate', icon: 'bolt' },
  { id: 'vitamin_c', labelFa: 'قرص جوشان ویتامین C', labelEn: 'Effervescent Vitamin C', icon: 'sun' },
  { id: 'magnesium', labelFa: 'منیزیم / بیزگلیسینات', labelEn: 'Magnesium Bisglycinate', icon: 'moon' },
  { id: 'electrolytes', labelFa: 'پودر یا جوشان الکترولیت ورزشی', labelEn: 'Hydration Electrolytes', icon: 'drop' },
  { id: 'multivitamin', labelFa: 'مولتی‌ویتامین ورزشی', labelEn: 'Sport Multivitamin', icon: 'sparkles' },
  { id: 'omega3', labelFa: 'امگا ۳ روغن ماهی', labelEn: 'Omega-3', icon: 'heart' },
  { id: 'none', labelFa: 'هیچ دارویی یا مکملی مصرف نمی‌کنم', labelEn: 'None', exclusive: true },
]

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
 * Calculates Profile Completion Percentage (0 to 100)
 * Modeled after Delband two-tier scoring:
 * - 8 base identity fields give up to 70 points
 * - Deep questionnaire («بهتر بشناسیمت») completes the remaining 30 points
 */
export function calculateProfileCompletion(profile) {
  if (!profile) return 0
  const p = profile

  const baseFields = [
    Boolean(p.fullName && String(p.fullName).trim().length > 0),
    Boolean(p.phone && String(p.phone).trim().length > 0),
    Boolean(p.email && String(p.email).trim().length > 0),
    Boolean(p.birthDate && String(p.birthDate).trim().length > 0),
    Boolean(p.gender),
    Boolean(p.bloodType),
    Boolean(p.goal),
    Boolean(p.heightCm && p.weightKg && Number(p.heightCm) > 0 && Number(p.weightKg) > 0),
  ]
  const completedBaseCount = baseFields.filter(Boolean).length
  const baseScore = Math.round((completedBaseCount / 8) * 70)
  const deepScore = p.deepProfileDone ? 30 : 0
  return Math.min(100, Math.max(0, baseScore + deepScore))
}

/**
 * Normalizes and extracts profile from state
 */
export function profileOf(S, user = null) {
  const raw = S?.profile || {}
  // Sanitize legacy mock profile artifact if it was set from older hardcoded defaults
  const isMock = raw.email === 'admin@biopod.local' && raw.phone === '۰۹۱۲۳۴۵۶۷۸۹' && (!user || !user.admin)
  const p = isMock ? {
    ...raw,
    fullName: user?.name && user.name !== 'Guest' ? user.name : '',
    phone: '',
    email: '',
    birthDate: '',
    heightCm: null,
    weightKg: null,
    bloodType: '',
    goal: '',
    deepProfileDone: false,
    wellnessGoals: [],
    supplements: [],
  } : raw

  const fallbackName = p.fullName || (user?.name && user.name !== 'Guest' ? user.name : '')
  return {
    ...DEFAULT_PROFILE,
    ...p,
    fullName: fallbackName,
  }
}

/**
 * Returns state updated with profile changes and synchronized physiology
 */
export function withProfileUpdated(S, updates) {
  const cur = profileOf(S)
  const nextProfile = {
    ...cur,
    ...updates,
    _ts: Date.now(),
  }

  const nextState = {
    ...S,
    profile: nextProfile,
  }

  // Synchronize Caffeine window if wake/sleep changed
  if (updates.wakeTime || updates.sleepTime) {
    const parseTime = str => {
      if (!str || !str.includes(':')) return null
      const [h, m] = str.split(':').map(Number)
      return (h || 0) * 60 + (m || 0)
    }
    const wakeMinutes = parseTime(nextProfile.wakeTime)
    const bedMinutes = parseTime(nextProfile.sleepTime)

    if (nextState.caffeine?.settings) {
      nextState.caffeine = {
        ...nextState.caffeine,
        settings: {
          ...nextState.caffeine.settings,
          ...(wakeMinutes != null ? { wakeTime: wakeMinutes } : {}),
          ...(bedMinutes != null ? { bedtime: bedMinutes } : {}),
        },
      }
    }
  }

  // Synchronize target weight or nutrition if weight changed
  if (updates.weightKg && updates.weightKg > 0) {
    if (nextState.nutrition?.targets?.mode === 'smart') {
      const gPerKg = nextState.nutrition.targets.proteinPerKg || 2.0
      nextState.nutrition = {
        ...nextState.nutrition,
        targets: {
          ...nextState.nutrition.targets,
          manualProtein: Math.round(nextProfile.weightKg * gPerKg),
        },
      }
    }
  }

  return nextState
}
