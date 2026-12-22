import { useState, useMemo, useEffect } from 'react'
import { GYM_MACHINES_OPTIONS, calculateBMI, calculateBMR } from '@shared/lib/profile/profile-model.js'
import { ADDON_STATUS, isAddonActive } from '@domains/addons/lib/addon-store.js'
import { addonById } from '@domains/addons/lib/addons-data.js'
import { FOCUS_TO_BODYMAP_SLUGS } from './maps.js'
import { syncBodyAnalysisToStore } from './profile-sync.js'
import { ONBOARDING_ADDONS } from './OnboardingAddonsStep.jsx'

// Every answer the analysis collects, the few values derived from them, and the live
// write-through to the store. Kept out of the sheet so the sheet can stay a layout.
export function useAnalysisForm({ S, currentProfile, update }) {
  // 1. Occupation & Lifestyle (کارت چیه؟) — several answers allowed, never all of them
  const [occupations, setOccupations] = useState(
    Array.isArray(currentProfile.occupations) && currentProfile.occupations.length
      ? currentProfile.occupations
      : currentProfile.occupation ? [currentProfile.occupation] : []
  )
  const occupation = occupations[0] || ''

  // 2. Identity & Solar Birth Date
  const [fullName, setFullName] = useState(currentProfile.fullName || '')
  const [gender, setGender] = useState(currentProfile.gender || 'male')
  const [mascotName, setMascotName] = useState(currentProfile.mascotName || 'فندق')
  const [mascotColor, setMascotColor] = useState(currentProfile.mascotColor || 'blue')
  const [avatarId, setAvatarId] = useState(currentProfile.avatarId || 'lion_beast')
  const [birthDate, setBirthDate] = useState(currentProfile.birthDate || '1375/01/01')
  const [bloodType, setBloodType] = useState(currentProfile.bloodType || '')

  // 3. Biggest Challenge — several answers allowed, never all of them
  const [biggestChallenges, setBiggestChallenges] = useState(
    Array.isArray(currentProfile.biggestChallenges) && currentProfile.biggestChallenges.length
      ? currentProfile.biggestChallenges
      : []
  )
  const biggestChallenge = biggestChallenges[0] || ''

  // 4. Training Experience
  const [trainingExperience, setTrainingExperience] = useState(currentProfile.trainingExperienceRange || '1_to_2y')

  // 5. Weekly Workout Days (1 to 7) & Derived Daily Activity
  const [workoutDays, setWorkoutDays] = useState(currentProfile.workoutDaysPerWeek || 4)
  const [dailyActivity, setDailyActivity] = useState(currentProfile.dailyActivityIntensity || currentProfile.dailyActivityLevel || '')
  const [workActivityType, setWorkActivityType] = useState(currentProfile.workActivityType || ({ sedentary: 'sitting', light: 'mixed', moderate: 'standing', heavy: 'heavy_labor' }[currentProfile.dailyActivityIntensity] || ''))

  // 6. Fitness Goal — several answers allowed, never all of them
  const [goals, setGoals] = useState(
    Array.isArray(currentProfile.goals) && currentProfile.goals.length
      ? currentProfile.goals
      : []
  )
  const goal = goals[0] || ''

  // 7. Height & Body Frame
  const [heightUnit, setHeightUnit] = useState('metric') // 'metric' | 'imperial'
  const [heightCm, setHeightCm] = useState(currentProfile.heightCm || 178)

  // 8. Weight, Target Weight, Blood Type & BMI
  const [weightKg, setWeightKg] = useState(currentProfile.weightKg || 76)
  const [targetWeightKg, setTargetWeightKg] = useState(currentProfile.targetWeightKg || currentProfile.weightKg || 78)

  // 9. Body Measurements (Optional)
  const [measurements, setMeasurements] = useState(currentProfile.bodyMeasurements || {})
  const [activeMeasurementKey, setActiveMeasurementKey] = useState('chest')

  // 10. Circadian Rhythm & Sleep
  const [wakeTime, setWakeTime] = useState(currentProfile.wakeTime || '07:00')
  const [sleepTime, setSleepTime] = useState(currentProfile.sleepTime || '23:00')
  const [openTimePicker, setOpenTimePicker] = useState(null) // 'wake' | 'sleep' | null

  // 11. Dietary Style
  const [dietaryStyle, setDietaryStyle] = useState(currentProfile.dietaryStyle || 'none')

  // 12. Workout Location
  const [workoutLocation, setWorkoutLocation] = useState(currentProfile.workoutLocation || 'commercial_gym')

  // 13. Preferred Gym Machines & Accessible Equipment
  const [preferredMachines, setPreferredMachines] = useState(
    Array.isArray(currentProfile.preferredMachines) && currentProfile.preferredMachines.length
      ? currentProfile.preferredMachines
      : ['barbell_racks', 'dumbbells', 'cables']
  )
  const [equipment, setEquipment] = useState(
    Array.isArray(currentProfile.accessibleEquipment) && currentProfile.accessibleEquipment.length
      ? currentProfile.accessibleEquipment
      : ['barbell', 'dumbbell', 'machines']
  )

  // 14. Workout Duration per Session
  const [sessionDuration, setSessionDuration] = useState(currentProfile.sessionDurationMinutes || currentProfile.sessionDuration || 60)

  // 16. Target Muscle Focus (Front & Back View + Interactive SVG BodyMap)
  const [muscleTab, setMuscleTab] = useState('map') // 'map' | 'list'
  const [muscleView, setMuscleView] = useState('front') // 'front' | 'back'
  const [focusMuscles, setFocusMuscles] = useState(
    Array.isArray(currentProfile.focusMuscles) && currentProfile.focusMuscles.length
      ? currentProfile.focusMuscles
      : ['chest', 'shoulders']
  )

  // Dynamic Heatmap load mapping for BodyMap SVG
  const bodyMapLoad = useMemo(() => {
    const load = {}
    focusMuscles.forEach(id => {
      const slugs = FOCUS_TO_BODYMAP_SLUGS[id] || [id]
      slugs.forEach(s => {
        load[s] = 12
      })
    })
    return load
  }, [focusMuscles])

  // 17. Injuries & Limitations (Yes/No + Image Cards)
  const [hasInjuries, setHasInjuries] = useState(currentProfile.hasInjuries || false)
  const [injuryZones, setInjuryZones] = useState(
    Array.isArray(currentProfile.injuryZones) ? currentProfile.injuryZones : []
  )

  // 17b. Medical conditions
  const [medicalConditions, setMedicalConditions] = useState(
    Array.isArray(currentProfile.medicalConditions) ? currentProfile.medicalConditions : []
  )
  const [medicalConditionsOther, setMedicalConditionsOther] = useState(
    currentProfile.medicalConditionsOther || ''
  )

  // 18. Supplements & Medications
  const [supplements, setSupplements] = useState(
    Array.isArray(currentProfile.supplements) && currentProfile.supplements.length
      ? currentProfile.supplements
      : ['whey', 'creatine']
  )
  const [medications, setMedications] = useState(
    Array.isArray(currentProfile.medications) ? currentProfile.medications : []
  )
  const [medicationsOther, setMedicationsOther] = useState(
    currentProfile.medicationsOther || ''
  )

  // 19. Non-health Add-ons selection (synced directly to S.addons on toggle)
  const [selectedAddons, setSelectedAddons] = useState(() =>
    ONBOARDING_ADDONS.filter(addon => isAddonActive(S, addon.id)).map(addon => addon.id)
  )

  const toggleOnboardingAddon = (addonId) => {
    const meta = addonById(addonId)
    const nextActive = !selectedAddons.includes(addonId)
    setSelectedAddons(prev =>
      nextActive
        ? (prev.includes(addonId) ? prev : [...prev, addonId])
        : prev.filter(id => id !== addonId)
    )
    if (update) {
      update(s => {
        if (!s.addons || typeof s.addons !== 'object') s.addons = {}
        s.addons[addonId] = nextActive
          ? ADDON_STATUS.active
          : (meta?.enabled ? ADDON_STATUS.disabled : ADDON_STATUS.removed)
      }, false)
    }
  }

  // Calculations
  const bmiInfo = useMemo(() => calculateBMI(Number(heightCm), Number(weightKg)), [heightCm, weightKg])
  const bmrValue = useMemo(() => calculateBMR(Number(heightCm), Number(weightKg), gender, birthDate), [heightCm, weightKg, gender, birthDate])

  const toggleMultiItem = (list, setList, id) => {
    setList(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  const toggleSupplement = (id) => {
    setSupplements(prev => {
      if (id === 'none') {
        return prev.includes('none') ? [] : ['none']
      }
      const filtered = prev.filter(x => x !== 'none')
      return filtered.includes(id) ? filtered.filter(x => x !== id) : [...filtered, id]
    })
  }

  const toggleMachine = (machineId) => {
    const isSelected = preferredMachines.includes(machineId)
    const nextMachines = isSelected
      ? preferredMachines.filter(x => x !== machineId)
      : [...preferredMachines, machineId]
    setPreferredMachines(nextMachines)

    const opt = (GYM_MACHINES_OPTIONS || []).find(m => m.id === machineId)
    if (!isSelected && opt?.equipment?.length) {
      setEquipment(prev => {
        const nextSet = new Set(prev)
        opt.equipment.forEach(eq => nextSet.add(eq))
        return Array.from(nextSet)
      })
    }
  }

  const draft = {
    occupation, occupations, preferredMachines, fullName, gender, mascotName, mascotColor, avatarId,
    birthDate, bloodType, biggestChallenge, biggestChallenges, trainingExperience, dailyActivity, workActivityType,
    goal, goals, heightCm, weightKg, targetWeightKg, measurements, wakeTime, sleepTime, dietaryStyle,
    workoutLocation, equipment, workoutDays, sessionDuration, focusMuscles, hasInjuries, injuryZones,
    supplements, medicalConditions, medicalConditionsOther, medications, medicationsOther,
  }

  // Synchronize filled data to store immediately so settings and biometrics reflect changes in real-time
  const syncCurrentDataToStore = (overrides = {}) => syncBodyAnalysisToStore({
    update,
    currentProfile,
    overrides,
    draft,
  })

  // Auto-sync whenever user leaves or component unmounts
  useEffect(() => {
    return () => {
      syncCurrentDataToStore()
    }
  }, [
    occupations, preferredMachines, fullName, gender, mascotName, mascotColor, avatarId, birthDate, bloodType, biggestChallenges,
    trainingExperience, dailyActivity, workActivityType, goals, heightCm, weightKg, targetWeightKg,
    measurements, wakeTime, sleepTime, dietaryStyle, workoutLocation, equipment,
    workoutDays, sessionDuration, focusMuscles, hasInjuries, injuryZones, supplements,
    medicalConditions, medicalConditionsOther, medications, medicationsOther
  ])

  const fields = {
    occupations, setOccupations, occupation,
    fullName, setFullName, gender, setGender, mascotName, setMascotName, mascotColor, setMascotColor,
    avatarId, setAvatarId, birthDate, setBirthDate, bloodType, setBloodType,
    biggestChallenges, setBiggestChallenges, biggestChallenge,
    trainingExperience, setTrainingExperience,
    workoutDays, setWorkoutDays, dailyActivity, setDailyActivity, workActivityType, setWorkActivityType,
    goals, setGoals, goal,
    heightUnit, setHeightUnit, heightCm, setHeightCm,
    weightKg, setWeightKg, targetWeightKg, setTargetWeightKg,
    measurements, setMeasurements, activeMeasurementKey, setActiveMeasurementKey,
    wakeTime, setWakeTime, sleepTime, setSleepTime, openTimePicker, setOpenTimePicker,
    dietaryStyle, setDietaryStyle,
    workoutLocation, setWorkoutLocation,
    preferredMachines, setPreferredMachines, equipment, setEquipment,
    sessionDuration, setSessionDuration,
    muscleTab, setMuscleTab, muscleView, setMuscleView, focusMuscles, setFocusMuscles,
    bodyMapLoad,
    hasInjuries, setHasInjuries, injuryZones, setInjuryZones,
    medicalConditions, setMedicalConditions, medicalConditionsOther, setMedicalConditionsOther,
    supplements, setSupplements,
    medications, setMedications, medicationsOther, setMedicationsOther,
    selectedAddons, toggleOnboardingAddon,
    bmiInfo, bmrValue,
    toggleMultiItem, toggleSupplement, toggleMachine,
  }

  return { fields, draft, syncCurrentDataToStore }
}
