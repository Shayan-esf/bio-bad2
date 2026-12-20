import { t } from '@shared/lib/i18n/i18n.js'
import { buildTailoredTrialPlan, applyTrialPlanToStore } from '../../../workout/lib/trial-plan.js'
import { grantProfileBonus } from '../../../subscription/lib/subscription.js'

// The final press of the analysis: mark the profile complete, top up the welcome bonus once, and
// seed a fitted trial plan for someone who has no routines yet.
export function completeBodyAnalysis({ update, sync, draft, currentProfile, isFa, toast, close, onComplete, quickOnly = false }) {
  sync(quickOnly ? { quickAnalysisDone: true } : { quickAnalysisDone: true, fullAnalysisDone: true, deepProfileDone: true })

  const {
    occupation, occupations, preferredMachines, fullName, gender, mascotName, mascotColor, avatarId,
    birthDate, bloodType, biggestChallenge, biggestChallenges, trainingExperience, dailyActivity,
    goal, goals, heightCm, weightKg, targetWeightKg, measurements, wakeTime, sleepTime, dietaryStyle,
    workoutLocation, equipment, workoutDays, sessionDuration, focusMuscles, hasInjuries, injuryZones,
    supplements,
  } = draft

  let bonusResult = null

  update(s => {
    // Grant +20 days bonus if not claimed yet (total 30 days)
    if (!quickOnly) {
      if (!s.subscription) s.subscription = {}
      bonusResult = grantProfileBonus(s.subscription)
      if (bonusResult?.granted && bonusResult.sub) s.subscription = bonusResult.sub
    }

    // Auto load fitting trial plan if user has no routines
    if (!Array.isArray(s.routines) || s.routines.length === 0) {
      const trialPlan = buildTailoredTrialPlan({
        occupation,
        occupations,
        preferredMachines,
        sports: currentProfile.sports || ['بدنسازی'],
        fullName: String(fullName || '').trim() || currentProfile.fullName,
        gender,
        mascotName,
        mascotColor,
        avatarId,
        birthDate: String(birthDate || '').trim(),
        bloodType: bloodType || currentProfile.bloodType,
        biggestChallenge,
        biggestChallenges,
        trainingExperienceRange: trainingExperience,
        dailyActivityIntensity: dailyActivity,
        goal,
        goals,
        heightCm: Number(heightCm) || null,
        weightKg: Number(weightKg) || null,
        targetWeightKg: Number(targetWeightKg) || null,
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
      }, s)
      if (trialPlan) {
        applyTrialPlanToStore(
          fn => { fn(s) },
          trialPlan,
          null,
          isFa
        )
      }
    }
  })

  if (toast) {
    if (quickOnly) {
      toast(t('Your quick profile was saved. You can complete it later.'))
    } else if (bonusResult?.granted) {
      toast(t('Profile completed! 20 bonus trial days added (total 30 days).'))
    } else {
      toast(t('Your full profile was saved.'))
    }
  }
  if (onComplete) onComplete()
  if (close) close()
}
