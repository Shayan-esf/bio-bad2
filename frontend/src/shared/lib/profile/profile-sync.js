// BioPad Unified Profile Synchronization Engine
// Two-way synchronization between useStore, useCompanionStore, S.goals, S.nutrition, and Onboarding

export { profileOf, withProfileUpdated, calculateBMI, calculateBMR, calculateIdealWeightRange, FITNESS_GOALS } from './profile-model.js'
import { DEFAULT_AVATAR_ID, profileOf, withProfileUpdated, calculateBMI, calculateBMR, calculateIdealWeightRange, FITNESS_GOALS } from './profile-model.js'
import { useCompanionStore } from '@domains/companion/store/companion-store.js'
import { useStore } from '@store/core/useStore.js'
import { applyWorkoutLocationEquipment } from './location-equipment.js'

/**
 * Activity multiplier mapped to numeric factor
 */
export const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  heavy: 1.725,
  extreme: 1.9,
  desk_job: 1.2,
  standing: 1.375,
  physical_job: 1.725,
  heavy_labor: 1.9,
}

/**
 * Calculate recommended daily nutrition and hydration targets based on body metrics and goal
 */
export function calculateAdaptiveTargets(weightKg, heightCm, gender = 'male', age = 28, activity = 'moderate', goal = 'fat_loss', paceGrams = 500) {
  const w = Number(weightKg) || 75
  const h = Number(heightCm) || 175
  const bmr = calculateBMR(h, w, gender, age)
  const mult = ACTIVITY_MULTIPLIERS[activity] || 1.55
  const tdee = Math.round(bmr * mult)

  // Calorie adjustments based on goal and pace
  // 500g fat loss per week ≈ -500 kcal/day deficit
  const deficitFromPace = Math.round((Number(paceGrams) || 500) * 1.1)
  let targetCalories = tdee
  if (goal === 'fat_loss') {
    targetCalories = Math.max(1200, tdee - deficitFromPace)
  } else if (goal === 'hypertrophy') {
    targetCalories = tdee + 300
  } else if (goal === 'strength') {
    targetCalories = tdee + 150
  } else {
    targetCalories = tdee
  }

  // Recommended hydration: ~35ml per kg of bodyweight (+ extra for workouts)
  const targetWaterMl = Math.round(w * 35) + 500

  // Standard Athletic Macro Split: 40% Carbs, 30% Protein, 30% Fat
  let proteinRatio = 0.30
  let carbsRatio = 0.40
  let fatRatio = 0.30
  if (goal === 'fat_loss') {
    proteinRatio = 0.35
    carbsRatio = 0.35
    fatRatio = 0.30
  } else if (goal === 'hypertrophy') {
    proteinRatio = 0.30
    carbsRatio = 0.45
    fatRatio = 0.25
  }

  const proteinCalories = targetCalories * proteinRatio
  const carbsCalories = targetCalories * carbsRatio
  const fatCalories = targetCalories * fatRatio

  const proteinG = Math.round(proteinCalories / 4)
  const carbsG = Math.round(carbsCalories / 4)
  const fatG = Math.round(fatCalories / 9)

  return {
    bmr,
    tdee,
    targetCalories,
    targetWaterMl,
    macros: {
      carbsPercent: Math.round(carbsRatio * 100),
      proteinPercent: Math.round(proteinRatio * 100),
      fatPercent: Math.round(fatRatio * 100),
      carbsG,
      proteinG,
      fatG,
    },
  }
}

/**
 * Normalizes and extracts merged profile from all stores
 */
export function getMergedProfile(S, user = null) {
  const p = profileOf(S, user)
  const cStore = useCompanionStore.getState()
  const goals = S?.goals || {}
  const habits = goals.habits || {}
  const nutrition = S?.nutrition?.targets || {}

  const effectiveWeight = p.weightKg || cStore.weight || 75
  const effectiveHeight = p.heightCm || cStore.height || 175
  const effectiveGender = p.gender || cStore.gender || 'male'
  const effectiveAge = p.age || cStore.age || 26
  const effectiveGoal = p.goal || cStore.goal || goals.type || 'fat_loss'
  const effectiveTargetWeight = p.targetWeightKg || cStore.targetWeight || goals.targetWeightKg || 70
  const effectivePace = cStore.weightLossPace || (goals.weeklyPaceKg ? goals.weeklyPaceKg * 1000 : 500)

  const adaptive = calculateAdaptiveTargets(
    effectiveWeight,
    effectiveHeight,
    effectiveGender,
    effectiveAge,
    p.dailyActivityIntensity || cStore.dailyActivityLevel || 'moderate',
    effectiveGoal,
    effectivePace
  )

  const bodyMeasurements = p.bodyMeasurements || {}

  return {
    // 0. Base Identity & Extras from State Profile
    ...p,
    avatarId: p.avatarId || DEFAULT_AVATAR_ID,
    photoUrl: p.photoUrl || '',
    fullName: p.fullName || (user?.name && user.name !== 'Guest' ? user.name : ''),
    phone: p.phone || '',
    email: p.email || '',

    // 1. My Body
    gender: effectiveGender,
    age: effectiveAge,
    birthDate: p.birthDate || '',
    heightCm: effectiveHeight,
    weightKg: effectiveWeight,
    waistCm: bodyMeasurements.waist || cStore.waist || null,
    wristCm: bodyMeasurements.wrist || cStore.wrist || null,
    bodyMeasurements,
    bmi: calculateBMI(effectiveHeight, effectiveWeight),

    // 2. My Journey
    goal: effectiveGoal,
    targetWeightKg: effectiveTargetWeight,
    weightLossPace: effectivePace, // in grams / week
    motivationLevel: p.motivationLevel !== undefined ? Number(p.motivationLevel) : (cStore.motivationLevel ?? 5),

    // 3. Targets
    dailyCalories: habits.dailyCalories || nutrition.calories || adaptive.targetCalories,
    dailyWaterMl: habits.dailyWaterMl || nutrition.water || adaptive.targetWaterMl,
    dailySteps: habits.dailySteps || 8500,
    macros: {
      carbsPercent: nutrition.carbsPercent || adaptive.macros.carbsPercent,
      proteinPercent: nutrition.proteinPercent || adaptive.macros.proteinPercent,
      fatPercent: nutrition.fatPercent || adaptive.macros.fatPercent,
    },

    // 4. Lifestyle
    occupation: p.occupation || cStore.occupation || 'student',
    dailyActivityLevel: p.dailyActivityIntensity || cStore.dailyActivityLevel || 'moderate',

    // 5. Workout
    workoutDaysPerWeek: p.workoutDaysPerWeek || cStore.workoutDays || habits.workoutDaysPerWeek || 4,
    workoutLocation: p.workoutLocation || 'commercial_gym',
    fitnessLevel: p.trainingLevel || cStore.fitnessLevel || 'intermediate',
    sessionDurationMinutes: p.sessionDurationMinutes || cStore.workoutDuration || 60,
    focusMuscles: Array.isArray(p.focusMuscles) && p.focusMuscles.length ? p.focusMuscles : (cStore.targetMuscles || ['all']),
    previousJourney: cStore.previousJourney || 'reached_lost',
    workoutIntensity: cStore.workoutIntensity || 'challenging',
    injuries: Array.isArray(p.injuryZones) && p.injuryZones.length ? p.injuryZones : (cStore.injuries || []),
    hasInjuries: Boolean(p.hasInjuries || (cStore.injuries && cStore.injuries.length > 0)),
    inWorkoutCues: p.inWorkoutCues || { sound: true, vibrate: true, count: true },

    // 6. Nutrition & Health Allergies
    dietaryStyle: p.dietaryStyle || cStore.dietPreference || 'regular',
    allergies: Array.isArray(p.allergies) && p.allergies.length ? p.allergies : (Array.isArray(cStore.allergies) ? cStore.allergies : []),
    foodAllergies: Array.isArray(p.foodAllergies) ? p.foodAllergies : [],
    foodAllergiesOther: p.foodAllergiesOther || '',
    foodAllergySeverity: p.foodAllergySeverity && typeof p.foodAllergySeverity === 'object' ? p.foodAllergySeverity : {},
    drugAllergies: Array.isArray(p.drugAllergies) ? p.drugAllergies : [],
    drugAllergiesOther: p.drugAllergiesOther || '',
    medicalConditions: Array.isArray(p.medicalConditions) ? p.medicalConditions : [],
    medicalConditionsOther: p.medicalConditionsOther || '',
    medications: Array.isArray(p.medications) ? p.medications : [],
    medicationsOther: p.medicationsOther || '',
    dailyMeals: cStore.dailyMeals || p.mealFrequency || '3',
    fastingHours: p.fastingHours || 14,
    cookingPreference: p.cookingPreference || 'moderate',
    mealVariety: p.mealVariety || 'balanced',
    dislikedFoods: p.dislikedFoods || [],
    householdSize: p.householdSize || 2,
    eatingAssessment: p.eatingAssessment || null,

    // 7. Health & Device
    healthSyncEnabled: Boolean(p.healthSyncEnabled),
    mascotName: cStore.name || p.mascotName || 'فندق',
    mascotColor: cStore.colorKey || p.mascotColor || 'blue',

    // 8. Notifications
    notificationsEnabled: Boolean(S?.reminder?.on),
    reminderTime: S?.reminder?.time || '20:00',
    nudgeTone: S?.reminder?.tone || 'friendly',
  }
}

/**
 * Universal Synchronizer: pushes updates to useStore, useCompanionStore, goals, and nutrition
 */
export function syncProfileFields(rawUpdates = {}, updateFn = null) {
  if (!rawUpdates || typeof rawUpdates !== 'object') return

  // Normalize aliases so field keys from sheets/components always map to canonical keys
  const updates = { ...rawUpdates }
  if (updates.height !== undefined && updates.heightCm === undefined) updates.heightCm = updates.height
  if (updates.weight !== undefined && updates.weightKg === undefined) updates.weightKg = updates.weight
  if (updates.targetWeight !== undefined && updates.targetWeightKg === undefined) updates.targetWeightKg = updates.targetWeight
  if (updates.pace !== undefined && updates.weightLossPace === undefined) updates.weightLossPace = updates.pace
  if (updates.calories !== undefined && updates.dailyCalories === undefined) updates.dailyCalories = updates.calories
  if (updates.water !== undefined && updates.dailyWaterMl === undefined) updates.dailyWaterMl = updates.water
  if (updates.steps !== undefined && updates.dailySteps === undefined) updates.dailySteps = updates.steps
  if (updates.dailyActivity !== undefined && updates.dailyActivityLevel === undefined) updates.dailyActivityLevel = updates.dailyActivity
  if (updates.workoutDays !== undefined && updates.workoutDaysPerWeek === undefined) updates.workoutDaysPerWeek = updates.workoutDays
  if (updates.duration !== undefined && updates.sessionDurationMinutes === undefined) updates.sessionDurationMinutes = updates.duration
  if (updates.intensity !== undefined && updates.workoutIntensity === undefined) updates.workoutIntensity = updates.intensity
  if (updates.cooking !== undefined && updates.cookingPreference === undefined) updates.cookingPreference = updates.cooking
  if (updates.variety !== undefined && updates.mealVariety === undefined) updates.mealVariety = updates.variety
  if (updates.waist !== undefined && updates.waistCm === undefined) updates.waistCm = updates.waist
  if (updates.wrist !== undefined && updates.wristCm === undefined) updates.wristCm = updates.wrist

  const store = useStore.getState()
  const update = updateFn || store.update
  const cStore = useCompanionStore.getState()

  // 1. Sync to Companion Store
  try {
    if (updates.mascotName && cStore.setName) cStore.setName(updates.mascotName)
    if (updates.mascotColor && cStore.setColorKey) cStore.setColorKey(updates.mascotColor)
    if (updates.gender && cStore.setGender) cStore.setGender(updates.gender)
    if (updates.age && cStore.setAge) cStore.setAge(Number(updates.age))
    if (updates.heightCm && cStore.setHeight) cStore.setHeight(Number(updates.heightCm))
    if (updates.weightKg && cStore.setWeight) cStore.setWeight(Number(updates.weightKg))
    if (updates.targetWeightKg && cStore.setTargetWeight) cStore.setTargetWeight(Number(updates.targetWeightKg))
    if (updates.weightLossPace && cStore.setWeightLossPace) cStore.setWeightLossPace(Number(updates.weightLossPace))
    if (updates.goal && cStore.setGoal) cStore.setGoal(updates.goal)
    if (updates.occupation && cStore.setOccupation) cStore.setOccupation(updates.occupation)
    if (updates.dailyActivityLevel && cStore.setDailyActivityLevel) cStore.setDailyActivityLevel(updates.dailyActivityLevel)
    if (updates.workoutDaysPerWeek && cStore.setWorkoutDays) cStore.setWorkoutDays(Number(updates.workoutDaysPerWeek))
    if (updates.sessionDurationMinutes && cStore.setWorkoutDuration) cStore.setWorkoutDuration(Number(updates.sessionDurationMinutes))
    if (updates.fitnessLevel && cStore.setFitnessLevel) cStore.setFitnessLevel(updates.fitnessLevel)
    if (updates.previousJourney && cStore.setPreviousJourney) cStore.setPreviousJourney(updates.previousJourney)
    if (updates.workoutIntensity && cStore.setWorkoutIntensity) cStore.setWorkoutIntensity(updates.workoutIntensity)
    if (updates.injuries && cStore.setInjuries) cStore.setInjuries(updates.injuries)
    if (updates.focusMuscles && cStore.setTargetMuscles) cStore.setTargetMuscles(updates.focusMuscles)
    if (updates.dietaryStyle && cStore.setDietPreference) cStore.setDietPreference(updates.dietaryStyle)
    if (updates.allergies && cStore.setAllergies) cStore.setAllergies(updates.allergies)
    if (updates.dailyMeals && cStore.setDailyMeals) cStore.setDailyMeals(String(updates.dailyMeals))
    if (updates.waistCm !== undefined && cStore.setWaist) cStore.setWaist(updates.waistCm)
    if (updates.wristCm !== undefined && cStore.setWrist) cStore.setWrist(updates.wristCm)
  } catch (err) {
    console.error('Failed syncing to companion store', err)
  }

  // 2. Sync to Main useStore
  if (typeof update === 'function') {
    update(s => {
      const curProfile = profileOf(s)
      const curGoals = s.goals || {}
      const curHabits = curGoals.habits || {}

      // Prepare profile payload
      const profileUpdates = {
        ...(updates.fullName ? { fullName: updates.fullName } : {}),
        ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
        ...(updates.email !== undefined ? { email: updates.email } : {}),
        ...(updates.gender ? { gender: updates.gender } : {}),
        ...(updates.age ? { age: Number(updates.age) } : {}),
        ...(updates.birthDate ? { birthDate: updates.birthDate } : {}),
        ...(updates.heightCm ? { heightCm: Number(updates.heightCm) } : {}),
        ...(updates.weightKg ? { weightKg: Number(updates.weightKg) } : {}),
        ...(updates.targetWeightKg ? { targetWeightKg: Number(updates.targetWeightKg) } : {}),
        ...(updates.goal ? { goal: updates.goal } : {}),
        ...(updates.motivationLevel !== undefined ? { motivationLevel: Number(updates.motivationLevel) } : {}),
        ...(updates.occupation ? { occupation: updates.occupation } : {}),
        ...(updates.dailyActivityLevel ? { dailyActivityIntensity: updates.dailyActivityLevel, dailyActivityLevel: updates.dailyActivityLevel } : {}),
        ...(updates.workoutDaysPerWeek ? { workoutDaysPerWeek: Number(updates.workoutDaysPerWeek) } : {}),
        ...(updates.workoutLocation ? { workoutLocation: updates.workoutLocation } : {}),
        ...(updates.fitnessLevel ? { trainingLevel: updates.fitnessLevel } : {}),
        ...(updates.sessionDurationMinutes ? { sessionDurationMinutes: Number(updates.sessionDurationMinutes), sessionDuration: Number(updates.sessionDurationMinutes) } : {}),
        ...(updates.focusMuscles ? { focusMuscles: updates.focusMuscles } : {}),
        ...(updates.previousJourney ? { previousJourney: updates.previousJourney } : {}),
        ...(updates.workoutIntensity ? { workoutIntensity: updates.workoutIntensity } : {}),
        ...(updates.injuries ? { injuryZones: updates.injuries, hasInjuries: updates.injuries.length > 0 } : {}),
        ...(updates.dietaryStyle ? { dietaryStyle: updates.dietaryStyle } : {}),
        ...(updates.allergies ? { allergies: updates.allergies } : {}),
        ...(updates.medicalConditions !== undefined ? { medicalConditions: updates.medicalConditions } : {}),
        ...(updates.medicalConditionsOther !== undefined ? { medicalConditionsOther: updates.medicalConditionsOther } : {}),
        ...(updates.medications !== undefined ? { medications: updates.medications } : {}),
        ...(updates.medicationsOther !== undefined ? { medicationsOther: updates.medicationsOther } : {}),
        ...(updates.foodAllergies !== undefined ? { foodAllergies: updates.foodAllergies } : {}),
        ...(updates.foodAllergiesOther !== undefined ? { foodAllergiesOther: updates.foodAllergiesOther } : {}),
        ...(updates.foodAllergySeverity !== undefined ? { foodAllergySeverity: updates.foodAllergySeverity } : {}),
        ...(updates.drugAllergies !== undefined ? { drugAllergies: updates.drugAllergies } : {}),
        ...(updates.drugAllergiesOther !== undefined ? { drugAllergiesOther: updates.drugAllergiesOther } : {}),
        ...(updates.dailyMeals ? { mealFrequency: String(updates.dailyMeals) } : {}),
        ...(updates.fastingHours ? { fastingHours: Number(updates.fastingHours) } : {}),
        ...(updates.cookingPreference ? { cookingPreference: updates.cookingPreference } : {}),
        ...(updates.mealVariety ? { mealVariety: updates.mealVariety } : {}),
        ...(updates.dislikedFoods ? { dislikedFoods: updates.dislikedFoods } : {}),
        ...(updates.householdSize ? { householdSize: Number(updates.householdSize) } : {}),
        ...(updates.inWorkoutCues ? { inWorkoutCues: updates.inWorkoutCues } : {}),
        ...(updates.healthSyncEnabled !== undefined ? { healthSyncEnabled: Boolean(updates.healthSyncEnabled) } : {}),
        ...(updates.avatarId ? { avatarId: updates.avatarId } : {}),
        ...(updates.photoUrl !== undefined ? { photoUrl: updates.photoUrl } : {}),
        ...(updates.handle !== undefined ? { handle: updates.handle } : {}),
        ...(updates.bio !== undefined ? { bio: updates.bio } : {}),
        ...(updates.badge !== undefined ? { badge: updates.badge } : {}),
        ...(updates.bannerUrl !== undefined ? { bannerUrl: updates.bannerUrl } : {}),
        ...(updates.hideWeightOnProfile !== undefined ? { hideWeightOnProfile: Boolean(updates.hideWeightOnProfile) } : {}),
        ...(updates.pinnedMedals !== undefined ? { pinnedMedals: updates.pinnedMedals } : {}),
        ...(updates.seenMedals !== undefined ? { seenMedals: updates.seenMedals } : {}),
        ...(updates.socialMoments !== undefined ? { socialMoments: updates.socialMoments } : {}),
        ...(updates.mascotName ? { mascotName: updates.mascotName } : {}),
        ...(updates.mascotColor ? { mascotColor: updates.mascotColor } : {}),
        ...(updates.eatingAssessment !== undefined ? { eatingAssessment: updates.eatingAssessment } : {}),
        ...(updates.waistCm !== undefined || updates.wristCm !== undefined ? {
          bodyMeasurements: {
            ...(curProfile.bodyMeasurements || {}),
            ...(updates.waistCm !== undefined ? { waist: Number(updates.waistCm) || null } : {}),
            ...(updates.wristCm !== undefined ? { wrist: Number(updates.wristCm) || null } : {}),
          }
        } : {}),
      }

      const nextS = withProfileUpdated(s, profileUpdates)
      Object.assign(s, nextS)

      if ((updates.workoutLocation || updates.equipment) && updates.skipAutoEquip !== true) {
        applyWorkoutLocationEquipment(
          s,
          updates.workoutLocation || curProfile.workoutLocation || 'commercial_gym',
          updates.equipment || null,
        )
      }

      // Also record latest weigh-in into bodyweight history
      if (updates.weightKg && Array.isArray(s.bodyweight)) {
        const iso = new Date().toISOString().slice(0, 10)
        const wVal = Number(updates.weightKg)
        const ex = s.bodyweight.find(b => b.d === iso)
        if (ex) {
          ex.w = wVal
          ex.t = Date.now()
        } else {
          s.bodyweight.push({ d: iso, w: wVal, t: Date.now() })
        }
        s.bodyweight.sort((a, b) => (a.d < b.d ? -1 : 1))
      }

      // Sync S.goals
      s.goals = {
        ...curGoals,
        ...(updates.goal ? { type: updates.goal } : {}),
        ...(updates.targetWeightKg ? { targetWeightKg: Number(updates.targetWeightKg) } : {}),
        ...(updates.weightLossPace ? { weeklyPaceKg: Number(updates.weightLossPace) / 1000 } : {}),
        habits: {
          ...curHabits,
          ...(updates.workoutDaysPerWeek ? { workoutDaysPerWeek: Number(updates.workoutDaysPerWeek) } : {}),
          ...(updates.dailyCalories ? { dailyCalories: Number(updates.dailyCalories) } : {}),
          ...(updates.dailyWaterMl ? { dailyWaterMl: Number(updates.dailyWaterMl) } : {}),
          ...(updates.dailySteps ? { dailySteps: Number(updates.dailySteps) } : {}),
        },
      }

      // Sync S.nutrition targets
      if (!s.nutrition) s.nutrition = {}
      if (!s.nutrition.targets) s.nutrition.targets = {}
      if (updates.dailyCalories) s.nutrition.targets.calories = Number(updates.dailyCalories)
      if (updates.dailyWaterMl) s.nutrition.targets.water = Number(updates.dailyWaterMl)
      if (updates.macros) {
        s.nutrition.targets.carbsPercent = updates.macros.carbsPercent
        s.nutrition.targets.proteinPercent = updates.macros.proteinPercent
        s.nutrition.targets.fatPercent = updates.macros.fatPercent
      }

      // Sync Notifications
      if (updates.notificationsEnabled !== undefined) {
        if (!s.reminder) s.reminder = {}
        s.reminder.on = Boolean(updates.notificationsEnabled)
      }
      if (updates.reminderTime) {
        if (!s.reminder) s.reminder = {}
        s.reminder.time = updates.reminderTime
      }
      if (updates.nudgeTone) {
        if (!s.reminder) s.reminder = {}
        s.reminder.tone = updates.nudgeTone
      }
    })
  }
}
