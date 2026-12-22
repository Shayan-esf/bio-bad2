import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  DEFAULT_AVATAR_ID,
  profileOf,
  withProfileUpdated,
  calculateProfileCompletion,
  getQuestionnaireStats,
} from '@shared/lib/profile/profile-model.js'
import { syncProfileFields } from '@shared/lib/profile/profile-sync.js'

export function useAccountProfileState({ S, user, update }) {
  const currentProfile = profileOf(S, user)

  // 1. Identity & Companion
  const [fullName, setFullName] = useState(currentProfile.fullName || '')
  const [phone, setPhone] = useState(currentProfile.phone || '')
  const [email, setEmail] = useState(currentProfile.email || '')
  const [birthDate, setBirthDate] = useState(currentProfile.birthDate || '')
  const [gender, setGender] = useState(currentProfile.gender || 'male')
  const [country, setCountry] = useState(currentProfile.country || 'ایران')
  const [city, setCity] = useState(currentProfile.city || '')
  const [avatarId, setAvatarId] = useState(currentProfile.avatarId || DEFAULT_AVATAR_ID)
  const [photoUrl, setPhotoUrl] = useState(currentProfile.photoUrl || '')
  const [mascotName, setMascotName] = useState(currentProfile.mascotName || 'فندق')
  const [mascotColor, setMascotColor] = useState(currentProfile.mascotColor || 'blue')

  // 2. Physical Metrics & Measurements
  const [heightCm, setHeightCm] = useState(currentProfile.heightCm || '')
  const [weightKg, setWeightKg] = useState(currentProfile.weightKg || '')
  const [targetWeightKg, setTargetWeightKg] = useState(currentProfile.targetWeightKg || '')
  const [bloodType, setBloodType] = useState(currentProfile.bloodType || '')
  const [measurements, setMeasurements] = useState(currentProfile.bodyMeasurements || {})

  // 3. Specialty & Sports
  const [specialty, setSpecialty] = useState(currentProfile.specialty || '')
  const [specialtyOther, setSpecialtyOther] = useState(currentProfile.specialtyOther || '')
  const [experienceYears, setExperienceYears] = useState(
    currentProfile.experienceYears !== null && currentProfile.experienceYears !== undefined
      ? String(currentProfile.experienceYears)
      : ''
  )
  const [sports, setSports] = useState(Array.isArray(currentProfile.sports) ? currentProfile.sports : [])

  // 4. Questionnaire & Lifestyle
  const [occupation, setOccupation] = useState(currentProfile.occupation || '')
  const [occupations, setOccupations] = useState(currentProfile.occupations || [])
  const [dailyActivityIntensity, setDailyActivityIntensity] = useState(currentProfile.dailyActivityIntensity || '')
  const [goal, setGoal] = useState(currentProfile.goal || '')
  const [goals, setGoals] = useState(currentProfile.goals || [])
  const [biggestChallenge, setBiggestChallenge] = useState(currentProfile.biggestChallenge || '')
  const [biggestChallenges, setBiggestChallenges] = useState(currentProfile.biggestChallenges || [])
  const [trainingExperienceRange, setTrainingExperienceRange] = useState(currentProfile.trainingExperienceRange || '')
  const [wakeTime, setWakeTime] = useState(currentProfile.wakeTime || '07:00')
  const [sleepTime, setSleepTime] = useState(currentProfile.sleepTime || '23:00')
  const [dietaryStyle, setDietaryStyle] = useState(currentProfile.dietaryStyle || '')
  const [workoutLocation, setWorkoutLocation] = useState(currentProfile.workoutLocation || '')
  const [accessibleEquipment, setAccessibleEquipment] = useState(currentProfile.accessibleEquipment || [])
  const [preferredMachines, setPreferredMachines] = useState(currentProfile.preferredMachines || [])
  const [workoutDaysPerWeek, setWorkoutDaysPerWeek] = useState(currentProfile.workoutDaysPerWeek || 3)
  const [sessionDurationMinutes, setSessionDurationMinutes] = useState(currentProfile.sessionDurationMinutes || 60)
  const [focusMuscles, setFocusMuscles] = useState(currentProfile.focusMuscles || [])
  const [hasInjuries, setHasInjuries] = useState(Boolean(currentProfile.hasInjuries))
  const [injuryZones, setInjuryZones] = useState(currentProfile.injuryZones || [])
  const [supplements, setSupplements] = useState(currentProfile.supplements || [])

  // Two-way synchronization: If underlying store changes from any other view/sheet, update local state
  useEffect(() => {
    const p = profileOf(S, user)
    setFullName(p.fullName || '')
    setPhone(p.phone || '')
    setEmail(p.email || '')
    setBirthDate(p.birthDate || '')
    setGender(p.gender || 'male')
    setCountry(p.country || 'ایران')
    setCity(p.city || '')
    setAvatarId(p.avatarId || DEFAULT_AVATAR_ID)
    setPhotoUrl(p.photoUrl || '')
    setMascotName(p.mascotName || 'فندق')
    setMascotColor(p.mascotColor || 'blue')
    setHeightCm(p.heightCm || '')
    setWeightKg(p.weightKg || '')
    setTargetWeightKg(p.targetWeightKg || '')
    setBloodType(p.bloodType || '')
    setMeasurements(p.bodyMeasurements || {})
    setSpecialty(p.specialty || '')
    setSpecialtyOther(p.specialtyOther || '')
    setExperienceYears(p.experienceYears != null ? String(p.experienceYears) : '')
    setSports(Array.isArray(p.sports) ? p.sports : [])
    setOccupation(p.occupation || '')
    setOccupations(p.occupations || [])
    setDailyActivityIntensity(p.dailyActivityIntensity || '')
    setGoal(p.goal || '')
    setGoals(p.goals || [])
    setBiggestChallenge(p.biggestChallenge || '')
    setBiggestChallenges(p.biggestChallenges || [])
    setTrainingExperienceRange(p.trainingExperienceRange || '')
    setWakeTime(p.wakeTime || '07:00')
    setSleepTime(p.sleepTime || '23:00')
    setDietaryStyle(p.dietaryStyle || '')
    setWorkoutLocation(p.workoutLocation || '')
    setAccessibleEquipment(p.accessibleEquipment || [])
    setPreferredMachines(p.preferredMachines || [])
    setWorkoutDaysPerWeek(p.workoutDaysPerWeek || 3)
    setSessionDurationMinutes(p.sessionDurationMinutes || 60)
    setFocusMuscles(p.focusMuscles || [])
    setHasInjuries(Boolean(p.hasInjuries))
    setInjuryZones(p.injuryZones || [])
    setSupplements(p.supplements || [])
  }, [S?.profile, S?.bodyweight, user])

  // Live unified profile object
  const activeProfile = useMemo(() => ({
    ...currentProfile,
    fullName,
    phone,
    email,
    birthDate,
    gender,
    country,
    city,
    avatarId,
    photoUrl,
    mascotName,
    mascotColor,
    heightCm: Number(heightCm) || null,
    weightKg: Number(weightKg) || null,
    targetWeightKg: Number(targetWeightKg) || null,
    bloodType,
    bodyMeasurements: measurements,
    specialty,
    specialtyOther,
    experienceYears: Number(experienceYears) || 0,
    sports,
    occupation,
    occupations: occupations.length ? occupations : (occupation ? [occupation] : []),
    dailyActivityIntensity,
    goal,
    goals: goals.length ? goals : (goal ? [goal] : []),
    biggestChallenge,
    biggestChallenges: biggestChallenges.length ? biggestChallenges : (biggestChallenge ? [biggestChallenge] : []),
    trainingExperienceRange,
    wakeTime,
    sleepTime,
    dietaryStyle,
    workoutLocation,
    accessibleEquipment,
    preferredMachines,
    workoutDaysPerWeek: Number(workoutDaysPerWeek) || 3,
    sessionDurationMinutes: Number(sessionDurationMinutes) || 60,
    focusMuscles,
    hasInjuries,
    injuryZones,
    supplements,
  }), [
    currentProfile, fullName, phone, email, birthDate, gender, country, city, avatarId, photoUrl,
    mascotName, mascotColor, heightCm, weightKg, targetWeightKg, bloodType, measurements,
    specialty, specialtyOther, experienceYears, sports, occupation, occupations, dailyActivityIntensity,
    goal, goals, biggestChallenge, biggestChallenges, trainingExperienceRange, wakeTime, sleepTime,
    dietaryStyle, workoutLocation, accessibleEquipment, preferredMachines, workoutDaysPerWeek,
    sessionDurationMinutes, focusMuscles, hasInjuries, injuryZones, supplements,
  ])

  const completionPercent = calculateProfileCompletion(activeProfile)
  const questionnaireStats = getQuestionnaireStats(activeProfile)
  const isQuestionnaireComplete = Boolean(
    activeProfile.fullAnalysisDone || activeProfile.deepProfileDone || questionnaireStats.isComplete
  )

  // Real-time field sync: updates state + syncs immediately to store
  const handleFieldChange = useCallback((fieldKey, value) => {
    const setters = {
      fullName: setFullName, phone: setPhone, email: setEmail, birthDate: setBirthDate, gender: setGender,
      country: setCountry, city: setCity, avatarId: setAvatarId, photoUrl: setPhotoUrl, mascotName: setMascotName,
      mascotColor: setMascotColor, heightCm: setHeightCm, weightKg: setWeightKg, targetWeightKg: setTargetWeightKg,
      bloodType: setBloodType, bodyMeasurements: setMeasurements, specialty: setSpecialty,
      specialtyOther: setSpecialtyOther, experienceYears: setExperienceYears, sports: setSports,
      occupation: v => { setOccupation(v); setOccupations(v ? [v] : []) },
      dailyActivityIntensity: setDailyActivityIntensity, goal: v => { setGoal(v); setGoals(v ? [v] : []) },
      biggestChallenge: v => { setBiggestChallenge(v); setBiggestChallenges(v ? [v] : []) },
      trainingExperienceRange: setTrainingExperienceRange, wakeTime: setWakeTime, sleepTime: setSleepTime,
      dietaryStyle: setDietaryStyle, workoutLocation: setWorkoutLocation, accessibleEquipment: setAccessibleEquipment,
      preferredMachines: setPreferredMachines, workoutDaysPerWeek: setWorkoutDaysPerWeek,
      sessionDurationMinutes: setSessionDurationMinutes, focusMuscles: setFocusMuscles,
      hasInjuries: setHasInjuries, injuryZones: setInjuryZones, supplements: setSupplements,
    }
    if (setters[fieldKey]) setters[fieldKey](value)

    if (update) {
      update(s => {
        const next = withProfileUpdated(s, { [fieldKey]: value })
        Object.assign(s, next)
      })
      try { syncProfileFields({ [fieldKey]: value }, update) } catch {}
    }
  }, [update])

  return {
    state: {
      fullName, setFullName, phone, setPhone, email, setEmail, birthDate, setBirthDate, gender, setGender,
      country, setCountry, city, setCity, avatarId, setAvatarId, photoUrl, setPhotoUrl, mascotName, setMascotName,
      mascotColor, setMascotColor, heightCm, setHeightCm, weightKg, setWeightKg, targetWeightKg, setTargetWeightKg,
      bloodType, setBloodType, measurements, setMeasurements, specialty, setSpecialty, specialtyOther, setSpecialtyOther,
      experienceYears, setExperienceYears, sports, setSports,
    },
    activeProfile,
    completionPercent,
    questionnaireStats,
    isQuestionnaireComplete,
    handleFieldChange,
  }
}
