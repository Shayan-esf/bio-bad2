// BioPad User Profile Model & Physiological Data Alignment
// Modeled after Delband Profile Architecture (lib/features/profile/profile_store.dart)

import { choiceList, hasChoice } from './profile-options.js'
export {
  MEDICAL_CONDITION_OPTIONS,
  MEDICATION_OPTIONS,
  FOOD_ALLERGY_OPTIONS,
  DRUG_ALLERGY_OPTIONS,
  formatConditionsSummary,
  formatMedicationsSummary,
  formatFoodAllergiesSummary,
  formatDrugAllergiesSummary,
} from './health-options.js'

export const DEFAULT_AVATAR_ID = 'lion_beast'

export const DEFAULT_PROFILE = {
  fullName: '',
  phone: '',
  email: '',
  birthDate: '',
  gender: '', // '' | 'male' | 'female' | 'other'
  heightCm: null,
  weightKg: null,
  bloodType: '',
  goal: '', // first of `goals` — kept as a single value for the plan/energy consumers
  goals: [], // several goals may be picked, never all of them
  motivationLevel: 5, // 0 - 10 readiness / motivation scale
  avatarId: DEFAULT_AVATAR_ID,
  photoUrl: '', // Base64 data-URL or custom image URL
  handle: '',
  bio: '',
  badge: 'blue', // 'gold' | 'blue' | 'green' | ''
  bannerUrl: '',
  hideWeightOnProfile: false,
  pinnedMedals: [],
  seenMedals: [],
  socialMoments: [], // [{ id, url, createdAt }]

  // Onboarding intake questionnaire («پرسش‌نامه شناخت و تخصص کاربر»):
  onboardingDone: false,
  onboardingSkipped: false,
  onboardingCompletedAt: null,
  occupation: '', // first of `occupations`
  occupations: [],
  specialty: '', // first of `specialties`
  specialties: [],
  specialtyOther: '',
  sports: [], // array of selected sports strings
  experienceYears: null, // number of years
  country: 'ایران',
  city: '',
  firstName: '',
  lastName: '',

  // Deeper understanding questionnaire («بهتر بشناسیمت»):
  deepProfileDone: false,
  quickAnalysisDone: false,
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
  medicalConditions: [], // ['none' | 'diabetes' | 'hypertension' | ... | 'other']
  medicalConditionsOther: '',
  medications: [], // ['none' | 'tirzepatide' | 'metformin' | ... | 'other']
  medicationsOther: '',
  foodAllergies: [], // ['none' | 'gluten' | 'lactose' | 'peanuts' | ... | 'other']
  foodAllergiesOther: '',
  foodAllergySeverity: {}, // { [allergyId]: 'intolerance' | 'allergy' | 'severe' }
  drugAllergies: [], // ['none' | 'penicillin' | 'nsaid_aspirin' | ... | 'other']
  drugAllergiesOther: '',

  // Comprehensive 18-step Analysis («آنالیز جامع فیزیولوژی و تمرین»):
  biggestChallenge: '', // first of `biggestChallenges`
  biggestChallenges: [],
  trainingExperienceRange: '', // 'under_1y' | '1_to_2y' | '2_to_4y' | 'over_4y'
  dailyActivityIntensity: '', // 'sedentary' | 'light' | 'moderate' | 'heavy' | 'extreme'
  targetWeightKg: null,
  bodyMeasurements: {}, // { neck, chest, waist, hips, armLeft, armRight, thighLeft, thighRight, calf }
  workoutLocation: '', // 'commercial_gym' | 'home_gym' | 'private_gym' | 'home' | 'outdoor'
  accessibleEquipment: [], // ['barbell', 'dumbbell', 'machines', 'cable', 'kettlebell', 'pullup_bar', 'resistance_bands', 'bodyweight']
  preferredMachines: [],
  mascotName: 'فندق',
  mascotColor: 'blue',
  sessionDurationMinutes: null, // 30, 45, 60, 90
  focusMuscles: [], // ['shoulders', 'chest', 'biceps', 'abs', 'quads', 'back', 'triceps', 'glutes', 'hamstrings', 'calves']
  hasInjuries: null,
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
  cycleAdaptation: '', // '' | 'yes' | 'no'
  completedSections: [], // ['goals', 'training', 'circadian', 'nutrition', 'injuries', 'female']
  eatingAssessment: null, // { pattern: {}, safety: {}, wellbeing: {}, completedAt: string }
  _ts: 0,
}

export const TOTAL_QUESTIONNAIRE_QUESTIONS = 16

/**
 * 17-step Comprehensive Body & Fitness Analysis Step Definitions
 */
export const QUESTIONNAIRE_STEPS = [
  { index: 0, key: 'occupation', titleFa: 'فعالیت روزانه', check: p => Boolean(p.workActivityType || p.dailyActivityIntensity || (p.occupation || p.specialty) && String(p.occupation || p.specialty).trim()) || hasChoice(p, 'occupations', 'occupation') },
  { index: 1, key: 'identity', titleFa: 'مشخصات هویتی و کاراکتر سه‌بعدی', check: p => Boolean(p.fullName && String(p.fullName).trim()) },
  { index: 2, key: 'challenge', titleFa: 'بزرگ‌ترین چالش', check: p => hasChoice(p, 'biggestChallenges', 'biggestChallenge') },
  { index: 3, key: 'experience', titleFa: 'سابقه تمرین', check: p => Boolean(p.trainingExperienceRange || p.trainingExperience || p.experienceYears != null) },
  { index: 4, key: 'goal', titleFa: 'هدف اصلی فیتنس', check: p => hasChoice(p, 'goals', 'goal') },
  { index: 5, key: 'height', titleFa: 'قد و استایل بدنی', check: p => Boolean(p.heightCm && Number(p.heightCm) > 0) },
  { index: 6, key: 'weight', titleFa: 'وزن، هدف وزنی و BMI', check: p => Boolean(p.weightKg && Number(p.weightKg) > 0) },
  { index: 8, key: 'circadian', titleFa: 'ریتم خواب و بیداری', check: p => Boolean(p.wakeTime && p.sleepTime) },
  { index: 9, key: 'diet', titleFa: 'سبک و الگوی تغذیه', check: p => Boolean(p.dietaryStyle && String(p.dietaryStyle).trim()) },
  { index: 10, key: 'location', titleFa: 'محل تمرین', check: p => Boolean(p.workoutLocation || p.workoutEnvironment) },
  { index: 11, key: 'machines', titleFa: 'دستگاه‌ها و تجهیزات تمرینی', check: p => Boolean((Array.isArray(p.preferredMachines) && p.preferredMachines.length > 0) || (Array.isArray(p.accessibleEquipment) && p.accessibleEquipment.length > 0)) },
  { index: 12, key: 'workoutDays', titleFa: 'روزهای تمرین در هفته', check: p => Boolean(p.workoutDaysPerWeek != null && Number(p.workoutDaysPerWeek) > 0) },
  { index: 13, key: 'duration', titleFa: 'مدت هر جلسه تمرینی', check: p => Boolean(p.sessionDurationMinutes || p.sessionDuration) },
  { index: 14, key: 'muscles', titleFa: 'عضلات هدف و تمرکز', check: p => Boolean(Array.isArray(p.focusMuscles) && p.focusMuscles.length > 0) },
  { index: 15, key: 'injuries', titleFa: 'سابقه آسیب‌دیدگی', check: p => Boolean(p.hasInjuries !== undefined && p.hasInjuries !== null) },
  { index: 16, key: 'supplements', titleFa: 'مکمل‌های مصرفی', check: p => Boolean(Array.isArray(p.supplements) && p.supplements.length > 0) },
]

/**
 * Returns the 0-indexed step number of the first incomplete profile field.
 */
export function getFirstIncompleteStep(profile = {}) {
  const p = profile || {}
  if (!p.workActivityType && !p.dailyActivityIntensity && !p.occupation && (!p.specialty || !String(p.specialty).trim()) && !hasChoice(p, 'occupations', 'occupation')) return 0
  if (!p.fullName || !String(p.fullName).trim()) return 1
  if (!hasChoice(p, 'biggestChallenges', 'biggestChallenge')) return 2
  if (!p.trainingExperienceRange && !p.trainingExperience && p.experienceYears == null) return 3
  if (!hasChoice(p, 'goals', 'goal')) return 4
  if (!p.heightCm || Number(p.heightCm) <= 0) return 5
  if (!p.weightKg || Number(p.weightKg) <= 0) return 6
  if (!p.wakeTime || !p.sleepTime) return 8
  if (!p.dietaryStyle || !String(p.dietaryStyle).trim()) return 9
  if (!p.workoutLocation && !p.workoutEnvironment) return 10
  if ((!Array.isArray(p.preferredMachines) || p.preferredMachines.length === 0) &&
      (!Array.isArray(p.accessibleEquipment) || p.accessibleEquipment.length === 0)) return 11
  if (p.workoutDaysPerWeek == null || Number(p.workoutDaysPerWeek) <= 0) return 12
  if (!p.sessionDurationMinutes && !p.sessionDuration) return 13
  if (!Array.isArray(p.focusMuscles) || p.focusMuscles.length === 0) return 14
  if (p.hasInjuries === undefined || p.hasInjuries === null) return 15
  if (!Array.isArray(p.supplements) || p.supplements.length === 0) return 16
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

  // Full analysis or completed 18-step questionnaire guarantees 100% completion
  if (p.fullAnalysisDone) return 100
  const qStats = getQuestionnaireStats(p)
  if (qStats.isComplete) return 100

  const baseFields = [
    Boolean(p.fullName && String(p.fullName).trim().length > 0),
    Boolean(p.phone && String(p.phone).trim().length > 0),
    Boolean(p.email && String(p.email).trim().length > 0),
    Boolean(p.birthDate && String(p.birthDate).trim().length > 0),
    Boolean(p.gender),
    Boolean(p.bloodType),
    Boolean(p.goal || (Array.isArray(p.goals) && p.goals.length > 0)),
    Boolean(p.heightCm && p.weightKg && Number(p.heightCm) > 0 && Number(p.weightKg) > 0),
  ]
  const completedBaseCount = baseFields.filter(Boolean).length
  const baseScore = Math.round((completedBaseCount / 8) * 70)

  let deepScore = 0
  if (p.deepProfileDone) {
    deepScore = completedBaseCount >= 4 ? (100 - baseScore) : 30
  } else {
    // 15 deep questionnaire fields beyond base fields
    const deepFields = [
      Boolean((p.occupation || p.specialty) && String(p.occupation || p.specialty).trim()) || hasChoice(p, 'occupations', 'occupation'),
      Boolean(Array.isArray(p.sports) && p.sports.length > 0),
      hasChoice(p, 'biggestChallenges', 'biggestChallenge'),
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

  // Questionnaire progression lifts score dynamically
  const qBonus = Math.round((qStats.completedCount / qStats.total) * 100)
  return Math.min(100, Math.max(0, baseScore + deepScore, qBonus))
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
    occupations: choiceList(p.occupations, p.occupation),
    biggestChallenges: choiceList(p.biggestChallenges, p.biggestChallenge),
    goals: choiceList(p.goals, p.goal),
    specialties: Array.isArray(p.specialties) ? p.specialties.filter(Boolean) : [],
    medicalConditions: Array.isArray(p.medicalConditions) ? p.medicalConditions.filter(Boolean) : [],
    medicalConditionsOther: p.medicalConditionsOther || '',
    medications: Array.isArray(p.medications) ? p.medications.filter(Boolean) : [],
    medicationsOther: p.medicationsOther || '',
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

  // A question answered with several picks keeps the first one mirrored in the old single-value
  // field, and a single value handed in alone becomes a one-item list.
  const pairs = [
    ['occupations', 'occupation'],
    ['biggestChallenges', 'biggestChallenge'],
    ['goals', 'goal'],
    ['specialties', 'specialty'],
  ]
  for (const [plural, singular] of pairs) {
    if (updates[plural] !== undefined) {
      const list = Array.isArray(updates[plural]) ? updates[plural].filter(Boolean) : []
      nextProfile[plural] = list
      nextProfile[singular] = list[0] || ''
    } else if (updates[singular] !== undefined) {
      const value = updates[singular] ? String(updates[singular]) : ''
      nextProfile[singular] = value
      nextProfile[plural] = value ? [value] : []
    }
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

/**
 * Ensures imported backup or profile payload has a fully hydrated, completed profile
 * so that the user is not prompted with onboarding or intake questionnaires again.
 */
export function ensureHydratedProfileOnImport(state, user = null) {
  if (!state || typeof state !== 'object') return state
  const rawProfile = state.profile || (state.fullName || state.heightCm || state.weightKg ? state : {})
  const baseProfile = profileOf({ ...state, profile: rawProfile }, user)

  const hasWorkouts = Array.isArray(state.workouts) && state.workouts.length > 0
  const hasRoutines = Array.isArray(state.routines) && state.routines.length > 0
  const hasWeightLogs = Array.isArray(state.bodyweight) && state.bodyweight.length > 0
  const lastWeight = hasWeightLogs ? state.bodyweight[state.bodyweight.length - 1]?.w : null

  const resolvedWeight = (baseProfile.weightKg && Number(baseProfile.weightKg) > 0)
    ? Number(baseProfile.weightKg)
    : (lastWeight && Number(lastWeight) > 0 ? Number(lastWeight) : null)

  const resolvedFullName = baseProfile.fullName || (user?.name && user.name !== 'Guest' ? user.name : '')
  const nameParts = resolvedFullName ? resolvedFullName.trim().split(/\s+/) : []
  const resolvedFirstName = baseProfile.firstName || (nameParts[0] || '')
  const resolvedLastName = baseProfile.lastName || (nameParts.slice(1).join(' ') || '')

  const resolvedSports = Array.isArray(baseProfile.sports) && baseProfile.sports.length > 0
    ? baseProfile.sports
    : ['بدنسازی']

  const resolvedDays = baseProfile.workoutDaysPerWeek || (hasRoutines ? Math.min(6, Math.max(2, state.routines.length)) : 3)
  const resolvedExpYears = baseProfile.experienceYears != null
    ? baseProfile.experienceYears
    : (hasWorkouts ? 2 : 1)

  const resolvedSpecialties = baseProfile.specialties.length ? baseProfile.specialties : ['athlete']
  const resolvedGoals = baseProfile.goals.length ? baseProfile.goals : ['fitness']
  const resolvedChallenges = baseProfile.biggestChallenges.length ? baseProfile.biggestChallenges : ['consistency']

  const hydratedProfile = {
    ...DEFAULT_PROFILE,
    ...baseProfile,
    onboardingDone: true,
    onboardingSkipped: false,
    onboardingCompletedAt: baseProfile.onboardingCompletedAt || Date.now(),
    specialty: resolvedSpecialties[0],
    specialties: resolvedSpecialties,
    sports: resolvedSports,
    fullName: resolvedFullName,
    firstName: resolvedFirstName,
    lastName: resolvedLastName,
    avatarId: baseProfile.avatarId || DEFAULT_AVATAR_ID,
    weightKg: resolvedWeight,
    workoutDaysPerWeek: resolvedDays,
    experienceYears: resolvedExpYears,
    trainingExperienceRange: baseProfile.trainingExperienceRange || (resolvedExpYears >= 2 ? '2_to_4y' : '1_to_2y'),
    goal: resolvedGoals[0],
    goals: resolvedGoals,
    dailyActivityIntensity: baseProfile.dailyActivityIntensity || baseProfile.dailyActivityLevel || 'moderate',
    sessionDurationMinutes: baseProfile.sessionDurationMinutes || 60,
    dietaryStyle: baseProfile.dietaryStyle || 'standard',
    biggestChallenge: resolvedChallenges[0],
    biggestChallenges: resolvedChallenges,
    _ts: Date.now(),
  }

  // If already deep profile or all 18 steps check out, ensure deepProfileDone is true
  const stats = getQuestionnaireStats(hydratedProfile)
  if (baseProfile.deepProfileDone || baseProfile.fullAnalysisDone || stats.isComplete) {
    hydratedProfile.deepProfileDone = true
    hydratedProfile.fullAnalysisDone = true
  }

  state.profile = hydratedProfile
  state.trialPlanAdopted = true
  state.trialPlanDismissed = true

  return state
}

export { ACCESSIBLE_EQUIPMENT_OPTIONS } from './profile-options.js'
export { BLOOD_TYPES } from './profile-options.js'
export { CAFFEINE_SENSITIVITIES } from './profile-options.js'
export { CHALLENGE_OPTIONS } from './profile-options.js'
export { DAILY_ACTIVITY_INTENSITY_OPTIONS } from './profile-options.js'
export { DIETARY_STYLE_OPTIONS } from './profile-options.js'
export { EXPERIENCE_YEARS_OPTIONS } from './profile-options.js'
export { FITNESS_GOALS } from './profile-options.js'
export { FOCUS_MUSCLE_OPTIONS } from './profile-options.js'
export { GYM_MACHINES_OPTIONS } from './profile-options.js'
export { INJURY_BODY_CARDS } from './profile-options.js'
export { INJURY_OPTIONS } from './profile-options.js'
export { MUSCLE_ZONES_BACK } from './profile-options.js'
export { MUSCLE_ZONES_FRONT } from './profile-options.js'
export { OCCUPATION_OPTIONS } from './profile-options.js'
export { SPECIALTY_OPTIONS } from './profile-options.js'
export { SPECIALTY_SPORTS } from './profile-options.js'
export { SUPPLEMENT_OPTIONS } from './profile-options.js'
export { TRAINING_LEVELS } from './profile-options.js'
export { WORKOUT_LOCATION_OPTIONS } from './profile-options.js'
export { hasChoice } from './profile-options.js'
export { isChoiceLocked } from './profile-options.js'
export { toggleCappedChoice } from './profile-options.js'

export { PROGRESSIVE_TIERS } from './profile-metrics.js'
export { calculateBMI } from './profile-metrics.js'
export { calculateBMR } from './profile-metrics.js'
export { calculateCircadianMetrics } from './profile-metrics.js'
export { calculateIdealWeightRange } from './profile-metrics.js'
