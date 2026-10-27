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
  avatarId: 'gym_titan',
  photoUrl: '', // Base64 data-URL or custom image URL

  // Onboarding intake questionnaire («پرسش‌نامه شناخت و تخصص کاربر»):
  onboardingDone: false,
  onboardingSkipped: false,
  onboardingCompletedAt: null,
  specialty: '', // 'gym_coach' | 'personal_trainer' | 'nutritionist' | 'physiotherapist' | 'physician' | 'chiropractor' | 'corrective_exercise' | 'athlete' | 'other'
  specialtyOther: '',
  sports: [], // array of selected sports strings
  experienceYears: null, // number of years
  country: 'ایران',
  city: '',
  firstName: '',
  lastName: '',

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

  // Comprehensive 18-step Analysis («آنالیز جامع فیزیولوژی و تمرین»):
  biggestChallenge: '', // 'motivation' | 'cost' | 'time' | 'equipment' | 'coach' | 'consistency' | 'other'
  trainingExperienceRange: '', // 'under_1y' | '1_to_2y' | '2_to_4y' | 'over_4y'
  dailyActivityIntensity: '', // 'sedentary' | 'light' | 'moderate' | 'heavy' | 'extreme'
  targetWeightKg: null,
  bodyMeasurements: {}, // { neck, chest, waist, hips, armLeft, armRight, thighLeft, thighRight, calf }
  workoutLocation: '', // 'commercial_gym' | 'home_gym' | 'private_gym' | 'home' | 'outdoor'
  accessibleEquipment: [], // ['barbell', 'dumbbell', 'machines', 'cable', 'kettlebell', 'pullup_bar', 'resistance_bands', 'bodyweight']
  sessionDurationMinutes: 60, // 30, 45, 60, 90
  focusMuscles: [], // ['shoulders', 'chest', 'biceps', 'abs', 'quads', 'back', 'triceps', 'glutes', 'hamstrings', 'calves']
  hasInjuries: false,
  injuryZones: [], // ['neck', 'ankle', 'wrist', 'hip', 'spine', 'shoulder', 'elbow', 'knee', 'other']
  fullAnalysisDone: false,

  // Modular questionnaire answers:
  workoutEnvironment: '', // '' | 'gym' | 'home' | 'calisthenics' | 'outdoor'
  cardioPreference: '', // '' | 'hiit' | 'liss' | 'sports' | 'none'
  sleepQuality: '', // '' | 'great' | 'trouble_falling' | 'frequent_waking' | 'low_energy'
  dailyActivityLevel: '', // '' | 'sedentary' | 'moderate' | 'active'
  waterIntakeGoal: '', // '' | 'low' | 'moderate' | 'high' | 'very_high'
  dietaryStyle: '', // '' | 'standard' | 'high_protein' | 'keto' | 'vegetarian' | 'fasting'
  mealFrequency: '', // '' | '2' | '3' | '4_plus'
  medicalConditions: [], // 'none' | 'bp' | 'asthma' | 'diabetes' | 'cardiac'
  cycleAdaptation: '', // '' | 'yes' | 'no'
  completedSections: [], // ['goals', 'training', 'circadian', 'nutrition', 'injuries', 'female']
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

export const SPECIALTY_OPTIONS = [
  { id: 'gym_coach', labelFa: 'مربی باشگاه', icon: 'dumbbell', descFa: 'مدیریت و مربیگری سالن، تجهیزات و اعضا' },
  { id: 'personal_trainer', labelFa: 'مربی خصوصی', icon: 'person', descFa: 'برنامه‌ریزی، آنالیز و هدایت اختصاصی شاگردان' },
  { id: 'nutritionist', labelFa: 'متخصص تغذیه', icon: 'apple', descFa: 'رژیم‌های بالینی، کالری، درشت‌مغذی‌ها و مکمل‌ها' },
  { id: 'physiotherapist', labelFa: 'فیزیوتراپیست', icon: 'heart', descFa: 'توانبخشی، مدیریت آسیب‌های ورزشی و بازتوانی' },
  { id: 'physician', labelFa: 'پزشک', icon: 'cross', descFa: 'پایش سلامت بالینی و شاخص‌های پزشکی' },
  { id: 'chiropractor', labelFa: 'کایروپراکتور', icon: 'figureStrength', descFa: 'تعدیل ستون فقرات و سلامت اسکلتی-عضلانی' },
  { id: 'corrective_exercise', labelFa: 'متخصص حرکات اصلاحی', icon: 'refresh', descFa: 'اصلاح پاسچر، ارزیابی گودی کمر و کینزیولوژی' },
  { id: 'athlete', labelFa: 'ورزشکار / علاقه‌مند به ورزش', icon: 'figureRun', descFa: 'تمرین مداوم، ارتقای رکورد و تناسب اندام' },
  { id: 'other', labelFa: 'سایر', icon: 'sparkles', descFa: 'سایر تخصص‌ها و علاقه‌مندی‌های ورزشی' },
]

export const CHALLENGE_OPTIONS = [
  { id: 'motivation', labelFa: 'عدم انگیزه و هدف مشخص' },
  { id: 'cost', labelFa: 'هزینه تمرین' },
  { id: 'time', labelFa: 'عدم وجود زمان کافی' },
  { id: 'equipment', labelFa: 'عدم وجود تجهیزات' },
  { id: 'coach', labelFa: 'عدم وجود مربی آگاه' },
  { id: 'consistency', labelFa: 'عدم ثبات در تمرین' },
  { id: 'other', labelFa: 'دلایل دیگر...' },
]

export const EXPERIENCE_YEARS_OPTIONS = [
  { id: 'under_1y', labelFa: 'کمتر از ۱ سال' },
  { id: '1_to_2y', labelFa: '۱ تا ۲ سال' },
  { id: '2_to_4y', labelFa: '۲ تا ۴ سال' },
  { id: 'over_4y', labelFa: 'بیشتر از ۴ سال' },
]

export const DAILY_ACTIVITY_INTENSITY_OPTIONS = [
  { id: 'sedentary', labelFa: 'فعالیت بسیار کم، فقط کارهای روزمره سبک', mult: 1.2 },
  { id: 'light', labelFa: 'ورزش سبک ۱-۳ روز در هفته', mult: 1.375 },
  { id: 'moderate', labelFa: 'ورزش متوسط ۳-۵ روز در هفته', mult: 1.55 },
  { id: 'heavy', labelFa: 'ورزش سنگین ۶-۷ روز در هفته', mult: 1.725 },
  { id: 'extreme', labelFa: 'ورزش شدید + کار فیزیکی سنگین روزانه', mult: 1.9 },
]

export const DIETARY_STYLE_OPTIONS = [
  { id: 'keto', labelFa: 'کتوژنیک' },
  { id: 'fasting', labelFa: 'فستینگ' },
  { id: 'vegetarian', labelFa: 'گیاه‌خواری' },
  { id: 'vegan', labelFa: 'وگان' },
  { id: 'none', labelFa: 'بدون رژیم' },
  { id: 'other', labelFa: 'سایر' },
]

export const WORKOUT_LOCATION_OPTIONS = [
  { id: 'commercial_gym', labelFa: 'باشگاه بزرگ' },
  { id: 'home_gym', labelFa: 'باشگاه خانگی' },
  { id: 'private_gym', labelFa: 'باشگاه شخصی' },
  { id: 'home', labelFa: 'در خانه' },
  { id: 'outdoor', labelFa: 'فضای باز' },
]

export const ACCESSIBLE_EQUIPMENT_OPTIONS = [
  { id: 'barbell', labelFa: 'هالتر و صفحه وزنه‌ها' },
  { id: 'dumbbell', labelFa: 'دمبل‌های متغیر یا ثابت' },
  { id: 'machines', labelFa: 'دستگاه‌های سیم‌کش و اهرمی' },
  { id: 'kettlebell', labelFa: 'کتل‌بل' },
  { id: 'pullup_bar', labelFa: 'میله بارفیکس یا پارالل' },
  { id: 'resistance_bands', labelFa: 'کش‌های مقاومتی پیلاتس/لوپ' },
  { id: 'bodyweight_only', labelFa: 'فقط وزن بدن (بدون وسیله)' },
]

export const MUSCLE_ZONES_FRONT = [
  { id: 'shoulders', labelFa: 'سرشانه', x: 26, y: 38 },
  { id: 'chest', labelFa: 'سینه', x: 42, y: 44 },
  { id: 'biceps', labelFa: 'جلو بازو', x: 23, y: 48 },
  { id: 'abs', labelFa: 'شکم و پهلو', x: 50, y: 53 },
  { id: 'quads', labelFa: 'چهار سر ران', x: 42, y: 68 },
  { id: 'calves', labelFa: 'ساق پا', x: 42, y: 84 },
]

export const MUSCLE_ZONES_BACK = [
  { id: 'traps', labelFa: 'کول و بالای پشت', x: 50, y: 36 },
  { id: 'lats', labelFa: 'زیربغل و لاتیسموس', x: 50, y: 46 },
  { id: 'triceps', labelFa: 'پشت بازو', x: 22, y: 48 },
  { id: 'lower_back', labelFa: 'فیله کمر', x: 50, y: 54 },
  { id: 'glutes', labelFa: 'باسن (گلوت)', x: 50, y: 62 },
  { id: 'hamstrings', labelFa: 'پشت پا (همسترینگ)', x: 42, y: 72 },
  { id: 'calves_back', labelFa: 'پشت ساق', x: 42, y: 84 },
]

export const INJURY_BODY_CARDS = [
  { id: 'neck', labelFa: 'گردن', icon: 'figureStrength' },
  { id: 'ankle', labelFa: 'مچ پا', icon: 'figureRun' },
  { id: 'wrist', labelFa: 'مچ دست', icon: 'bolt' },
  { id: 'hip', labelFa: 'لگن', icon: 'figureStrength' },
  { id: 'spine', labelFa: 'ستون فقرات', icon: 'heart' },
  { id: 'shoulder', labelFa: 'شانه', icon: 'figureStrength' },
  { id: 'elbow', labelFa: 'آرنج', icon: 'bolt' },
  { id: 'knee', labelFa: 'زانو', icon: 'figureRun' },
  { id: 'other', labelFa: 'سایر', icon: 'sparkles' },
]

export const SPECIALTY_SPORTS = [
  'تمرینات فانکشنال',
  'فیتنس',
  'تی‌آر‌ایکس',
  'بدنسازی',
  'تمرینات قدرتی',
  'کراس‌فیت',
  'کالیستنیکس',
  'بادی پامپ',
  'فیتنس گروهی',
  'زومبا',
  'اسپینینگ',
  'پیلاتس',
  'یوگا',
  'بوکس',
  'کیک‌بوکسینگ',
  'موای‌تای',
  'ام‌ام‌ای',
  'تکواندو',
  'کاراته',
  'جودو',
  'کشتی',
  'پاورلیفتینگ',
  'وزنه‌برداری',
  'دویدن',
  'دوچرخه‌سواری',
  'شنا',
  'فوتبال',
  'بسکتبال',
  'والیبال',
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

export const TOTAL_QUESTIONNAIRE_QUESTIONS = 18

/**
 * 18-step Comprehensive Body & Fitness Analysis Step Definitions
 */
export const QUESTIONNAIRE_STEPS = [
  { index: 0, key: 'specialty', titleFa: 'نقش و تخصص ورزشی', check: p => Boolean(p.specialty && String(p.specialty).trim()) },
  { index: 1, key: 'sports', titleFa: 'رشته‌های ورزشی', check: p => Boolean(Array.isArray(p.sports) && p.sports.length > 0) },
  { index: 2, key: 'identity', titleFa: 'مشخصات هویتی و آواتار', check: p => Boolean(p.fullName && String(p.fullName).trim()) },
  { index: 3, key: 'challenge', titleFa: 'بزرگ‌ترین چالش', check: p => Boolean(p.biggestChallenge && String(p.biggestChallenge).trim()) },
  { index: 4, key: 'experience', titleFa: 'سابقه تمرین', check: p => Boolean(p.trainingExperienceRange || p.trainingExperience || p.experienceYears != null) },
  { index: 5, key: 'activity', titleFa: 'سطح فعالیت روزمره', check: p => Boolean(p.dailyActivityIntensity || p.dailyActivityLevel || p.dailyActivity) },
  { index: 6, key: 'goal', titleFa: 'هدف اصلی فیتنس', check: p => Boolean(p.goal && String(p.goal).trim()) },
  { index: 7, key: 'bodyMetrics', titleFa: 'قد و وزن و هدف وزنی', check: p => Boolean(p.heightCm && p.weightKg && Number(p.heightCm) > 0 && Number(p.weightKg) > 0) },
  { index: 8, key: 'measurements', titleFa: 'اندازه‌گیری ابعاد بدن', check: p => Boolean(p.bodyMeasurements && Object.keys(p.bodyMeasurements).length > 0) },
  { index: 9, key: 'circadian', titleFa: 'ریتم خواب و بیداری', check: p => Boolean(p.wakeTime && p.sleepTime) },
  { index: 10, key: 'diet', titleFa: 'سبک و الگوی تغذیه', check: p => Boolean(p.dietaryStyle && String(p.dietaryStyle).trim()) },
  { index: 11, key: 'location', titleFa: 'محل تمرین', check: p => Boolean(p.workoutLocation || p.workoutEnvironment) },
  { index: 12, key: 'equipment', titleFa: 'تجهیزات در دسترس', check: p => Boolean(Array.isArray(p.accessibleEquipment) && p.accessibleEquipment.length > 0) },
  { index: 13, key: 'workoutDays', titleFa: 'روزهای تمرین در هفته', check: p => Boolean(p.workoutDaysPerWeek != null && Number(p.workoutDaysPerWeek) > 0) },
  { index: 14, key: 'duration', titleFa: 'مدت هر جلسه تمرینی', check: p => Boolean(p.sessionDurationMinutes || p.sessionDuration) },
  { index: 15, key: 'muscles', titleFa: 'عضلات هدف و تمرکز', check: p => Boolean(Array.isArray(p.focusMuscles) && p.focusMuscles.length > 0) },
  { index: 16, key: 'injuries', titleFa: 'سابقه آسیب‌دیدگی', check: p => Boolean(p.hasInjuries !== undefined && p.hasInjuries !== null) },
  { index: 17, key: 'supplements', titleFa: 'مکمل‌های مصرفی', check: p => Boolean(Array.isArray(p.supplements) && p.supplements.length > 0) },
]

/**
 * Returns the 0-indexed step number of the first incomplete profile field.
 */
export function getFirstIncompleteStep(profile = {}) {
  const p = profile || {}
  if (!p.specialty || !String(p.specialty).trim()) return 0
  if (!Array.isArray(p.sports) || p.sports.length === 0) return 1
  if (!p.fullName || !String(p.fullName).trim()) return 2
  if (!p.biggestChallenge || !String(p.biggestChallenge).trim()) return 3
  if (!p.trainingExperienceRange && !p.trainingExperience && p.experienceYears == null) return 4
  if (!p.dailyActivityIntensity && !p.dailyActivityLevel && !p.dailyActivity) return 5
  if (!p.goal || !String(p.goal).trim()) return 6
  if (!p.heightCm || !p.weightKg || Number(p.heightCm) <= 0 || Number(p.weightKg) <= 0) return 7
  if (!p.wakeTime || !p.sleepTime) return 9
  if (!p.dietaryStyle || !String(p.dietaryStyle).trim()) return 10
  if (!p.workoutLocation && !p.workoutEnvironment) return 11
  if (!Array.isArray(p.accessibleEquipment) || p.accessibleEquipment.length === 0) return 12
  if (p.workoutDaysPerWeek == null || Number(p.workoutDaysPerWeek) <= 0) return 13
  if (!p.sessionDurationMinutes && !p.sessionDuration) return 14
  if (!Array.isArray(p.focusMuscles) || p.focusMuscles.length === 0) return 15
  if (p.hasInjuries === undefined || p.hasInjuries === null) return 16
  if (!Array.isArray(p.supplements) || p.supplements.length === 0) return 17
  if (!p.bodyMeasurements || Object.keys(p.bodyMeasurements).length === 0) return 8
  return 0
}

/**
 * Returns detailed progress statistics for the 18-step questionnaire
 */
export function getQuestionnaireStats(profile = {}) {
  const p = profile || {}
  const total = TOTAL_QUESTIONNAIRE_QUESTIONS
  if (p.fullAnalysisDone || p.deepProfileDone) {
    return {
      total,
      completedCount: total,
      remainingCount: 0,
      percent: 100,
      isComplete: true,
      firstIncompleteStep: 0,
    }
  }

  let completedCount = 0
  for (const step of QUESTIONNAIRE_STEPS) {
    if (step.check(p)) {
      completedCount++
    }
  }

  const isComplete = completedCount === total
  const remainingCount = Math.max(0, total - completedCount)
  const percent = Math.round((completedCount / total) * 100)
  const firstIncompleteStep = isComplete ? 0 : getFirstIncompleteStep(p)

  return {
    total,
    completedCount,
    remainingCount,
    percent,
    isComplete,
    firstIncompleteStep,
  }
}

/**
 * Calculates Profile Completion Percentage (0 to 100)
 * Modeled after Delband two-tier scoring:
 * - 8 base identity fields give up to 70 points
 * - Deep questionnaire («بهتر بشناسیمت» و آنالیز ۱۸ مرحله‌ای) completes the remaining 30 points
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
  let deepScore = 0
  if (p.fullAnalysisDone || p.deepProfileDone) {
    deepScore = 30
  } else {
    // 15 deep questionnaire fields beyond base fields
    const deepFields = [
      Boolean(p.specialty && String(p.specialty).trim()),
      Boolean(Array.isArray(p.sports) && p.sports.length > 0),
      Boolean(p.biggestChallenge && String(p.biggestChallenge).trim()),
      Boolean(p.trainingExperienceRange || p.trainingExperience || p.experienceYears != null),
      Boolean(p.dailyActivityIntensity || p.dailyActivityLevel || p.dailyActivity),
      Boolean(p.wakeTime && p.sleepTime),
      Boolean(p.dietaryStyle && String(p.dietaryStyle).trim()),
      Boolean(p.workoutLocation || p.workoutEnvironment),
      Boolean(Array.isArray(p.accessibleEquipment) && p.accessibleEquipment.length > 0),
      Boolean(p.workoutDaysPerWeek != null && Number(p.workoutDaysPerWeek) > 0),
      Boolean(p.sessionDurationMinutes || p.sessionDuration),
      Boolean(Array.isArray(p.focusMuscles) && p.focusMuscles.length > 0),
      Boolean(p.hasInjuries !== undefined && p.hasInjuries !== null),
      Boolean(Array.isArray(p.supplements) && p.supplements.length > 0),
      Boolean(p.bodyMeasurements && Object.keys(p.bodyMeasurements).length > 0),
    ]
    const completedDeepCount = deepFields.filter(Boolean).length
    if (completedDeepCount > 0) {
      deepScore = Math.round((completedDeepCount / deepFields.length) * 30)
    } else if (Array.isArray(p.completedSections) && p.completedSections.length > 0) {
      const totalSections = p.gender === 'female' ? 6 : 5
      deepScore = Math.round((Math.min(totalSections, p.completedSections.length) / totalSections) * 30)
    }
  }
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
  const lastBwVal = S?.bodyweight?.length ? S.bodyweight[S.bodyweight.length - 1]?.w : null
  const effectiveWeight = (p.weightKg && Number(p.weightKg) > 0) ? Number(p.weightKg) : (lastBwVal || null)

  return {
    ...DEFAULT_PROFILE,
    ...p,
    fullName: fallbackName,
    weightKg: effectiveWeight,
    sports: Array.isArray(p.sports) ? p.sports : (p.sports ? [p.sports] : []),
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
  if (updates.weightKg && Number(updates.weightKg) > 0) {
    const today = new Date().toISOString().slice(0, 10)
    const wNum = Math.round(Number(updates.weightKg) * 10) / 10
    const existing = Array.isArray(nextState.bodyweight) ? [...nextState.bodyweight] : []
    const idx = existing.findIndex(b => b.d === today)
    if (idx >= 0) {
      existing[idx] = { ...existing[idx], w: wNum }
    } else {
      existing.push({ d: today, w: wNum })
    }
    nextState.bodyweight = existing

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

  if (updates.targetWeightKg && Number(updates.targetWeightKg) > 0) {
    nextState.targetWeight = Number(updates.targetWeightKg)
  }

  return nextState
}
