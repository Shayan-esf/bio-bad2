import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { syncProfileFields } from '@shared/lib/profile/profile-sync.js'
import { profileOf } from '@shared/lib/profile/profile-model.js'
import { readHealthProfile, readWorkoutHistory } from '@domains/health/platform/health-provider.js'
import { useCompanionStore } from '@domains/companion/index.js'

// Bridges the wizard to the persisted profile: seeds untouched answers from the athlete profile
// and platform health data, keeps the tab bar hidden while the flow is open, and writes the
// finished answers back before leaving for settings.
export function useOnboardingBridge(companion) {
  const navigate = useNavigate()
  const {
    weight,
    height,
    gender,
    age,
    goal,
    occupation,
    fitnessLevel,
    workoutDays,
    setWeight,
    setHeight,
    setGender,
    setAge,
    setGoal,
    setOccupation,
    setFitnessLevel,
    setWorkoutDays,
    completeOnboarding,
  } = companion

  useEffect(() => {
    try {
      const sProfile = profileOf(useStore.getState().S, useStore.getState().user)
      if (sProfile.weightKg && !weight) setWeight(Number(sProfile.weightKg))
      if (sProfile.heightCm && !height) setHeight(Number(sProfile.heightCm))
      if (sProfile.gender && !gender) setGender(sProfile.gender)
      if (sProfile.age && !age) setAge(Number(sProfile.age))
      if (sProfile.goal && !goal) setGoal(sProfile.goal)
      if (sProfile.occupation && !occupation) setOccupation(sProfile.occupation)
    } catch {}
  }, [])

  useEffect(() => {
    readHealthProfile()
      .then(data => {
        if (!data) return
        if (data.age && !age) setAge(data.age)
        if (data.biologicalSex && !gender && (data.biologicalSex === 'male' || data.biologicalSex === 'female')) {
          setGender(data.biologicalSex)
        }
      })
      .catch(() => {})

    readWorkoutHistory()
      .then(history => {
        if (!history) return
        if (history.inferredFitnessLevel && !fitnessLevel) setFitnessLevel(history.inferredFitnessLevel)
        if (history.inferredWorkoutDaysPerWeek && !workoutDays) setWorkoutDays(history.inferredWorkoutDaysPerWeek)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    document.body.classList.add('hide-tabbar', 'no-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar', 'no-tabbar')
    }
  }, [])

  const handleFinishOnboarding = () => {
    completeOnboarding()
    try {
      const c = useCompanionStore.getState()
      const update = useStore.getState().update
      syncProfileFields(
        {
          mascotName: c.name,
          mascotColor: c.colorKey,
          gender: c.gender,
          age: c.age,
          heightCm: c.height,
          weightKg: c.weight,
          waistCm: c.waist,
          wristCm: c.wrist,
          targetWeightKg: c.targetWeight,
          weightLossPace: c.weightLossPace,
          goal: c.goal,
          occupation: c.occupation,
          dailyActivityLevel: c.dailyActivityLevel,
          workoutDaysPerWeek: c.workoutDays,
          workoutLocation: c.workoutLocation,
          equipment: c.availableEquipment,
          sessionDurationMinutes: c.workoutDuration,
          fitnessLevel: c.fitnessLevel,
          previousJourney: c.previousJourney,
          workoutIntensity: c.workoutIntensity,
          injuries: c.injuries,
          focusMuscles: c.targetMuscles,
          dietaryStyle: c.dietPreference,
          allergies: c.allergies,
          dailyMeals: c.dailyMeals,
        },
        update,
      )
    } catch (err) {
      console.error('Failed syncing onboarding data to profile', err)
    }
    navigate('/settings')
  }

  return { handleFinishOnboarding }
}
