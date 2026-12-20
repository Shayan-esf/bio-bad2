import { syncProfileFields } from '@shared/lib/profile/profile-sync.js'

import { withProfileUpdated } from '@shared/lib/profile/profile-model.js'

export function syncBodyAnalysisToStore({ update, currentProfile, draft, overrides = {} }) {
  if (!update) return
  const {
    occupation, occupations, preferredMachines, fullName, gender, mascotName, mascotColor, avatarId,
    birthDate, bloodType, biggestChallenge, biggestChallenges, trainingExperience, dailyActivity, workActivityType,
    goal, goals, heightCm, weightKg, targetWeightKg, measurements, wakeTime, sleepTime, dietaryStyle,
    workoutLocation, equipment, workoutDays, sessionDuration, focusMuscles, hasInjuries, injuryZones,
    supplements, medicalConditions, medicalConditionsOther, medications, medicationsOther,
  } = draft
  const fName = String(fullName || '').trim() || currentProfile.fullName || ''
  const updates = {
    occupation,
    occupations,
    preferredMachines,
    sports: currentProfile.sports || ['بدنسازی'],
    fullName: fName,
    gender,
    mascotName,
    mascotColor,
    avatarId,
    birthDate: String(birthDate || '').trim(),
    bloodType: bloodType || currentProfile.bloodType || '',
    biggestChallenge,
    biggestChallenges,
    trainingExperienceRange: trainingExperience,
    dailyActivityIntensity: dailyActivity,
    workActivityType,
    goal,
    goals,
    heightCm: Number(heightCm) > 0 ? Number(heightCm) : null,
    weightKg: Number(weightKg) > 0 ? Number(weightKg) : null,
    targetWeightKg: Number(targetWeightKg) > 0 ? Number(targetWeightKg) : null,
    bodyMeasurements: measurements,
    wakeTime,
    sleepTime,
    dietaryStyle,
    workoutLocation,
    accessibleEquipment: equipment,
    workoutDaysPerWeek: Number(workoutDays) || 3,
    sessionDurationMinutes: Number(sessionDuration) || 60,
    sessionDuration: Number(sessionDuration) || 60,
    focusMuscles,
    hasInjuries,
    injuryZones: hasInjuries ? injuryZones : [],
    supplements,
    medicalConditions: Array.isArray(medicalConditions) ? medicalConditions : [],
    medicalConditionsOther: medicalConditionsOther || '',
    medications: Array.isArray(medications) ? medications : [],
    medicationsOther: medicationsOther || '',
    ...overrides,
  }

  try {
    syncProfileFields({
      mascotName,
      mascotColor,
      gender,
      age: Number(updates.age) || undefined,
      occupation,
      dailyActivityLevel: dailyActivity,
      goal,
      heightCm: Number(heightCm) > 0 ? Number(heightCm) : undefined,
      weightKg: Number(weightKg) > 0 ? Number(weightKg) : undefined,
      targetWeightKg: Number(targetWeightKg) > 0 ? Number(targetWeightKg) : undefined,
      workoutDaysPerWeek: Number(workoutDays) || 3,
      workoutLocation,
      sessionDurationMinutes: Number(sessionDuration) || 60,
      focusMuscles,
      injuries: hasInjuries ? injuryZones : [],
      dietaryStyle,
      waistCm: measurements?.waist,
      wristCm: measurements?.wrist,
    }, update)
  } catch {}

  update(s => {
    const next = withProfileUpdated(s, updates)
    Object.assign(s, next)

    // Auto-activate equipment profile and filtering
    if (Array.isArray(equipment) && equipment.length > 0) {
      const activeId = s.activeEquipId || 'default'
      const profiles = Array.isArray(s.equipProfiles) ? [...s.equipProfiles] : []
      const pIdx = profiles.findIndex(p => p.id === activeId)
      if (pIdx >= 0) {
        profiles[pIdx] = {
          ...profiles[pIdx],
          equipment: [...equipment],
          accV: 1,
        }
      } else {
        profiles.unshift({
          id: activeId,
          name: 'تجهیزات من',
          equipment: [...equipment],
          accV: 1,
        })
      }
      s.equipProfiles = profiles
      s.activeEquipId = activeId
      s.equipFilterOn = true
    }
  })
}
