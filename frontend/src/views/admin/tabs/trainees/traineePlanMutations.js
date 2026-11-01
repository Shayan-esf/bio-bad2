// Data transforms behind the admin trainees tab actions. Each helper returns a new trainee
// object (or the same one) and mutates a store draft in place, so the tab's handlers stay
// thin. No React, no API, no toasts.
import { sessionQuotaOf } from './traineeListFilters.js'

export function applySavedPlanToTrainee(trainee, traineeId, newPlanData, changeNotes) {
  if (trainee.id !== traineeId) return trainee
  const history = Array.isArray(trainee.planHistory) ? [...trainee.planHistory] : []
  history.unshift({
    version: history.length + 1,
    savedAt: new Date().toISOString(),
    savedBy: 'مدیریت سیستم',
    planName: trainee.currentPlanName || 'نسخه پیشین',
    split: trainee.split,
    workoutDays: trainee.workoutDays || [],
    nutrition: trainee.nutrition || null,
    changeNotes,
  })

  return {
    ...trainee,
    ...newPlanData,
    planStatus: 'active',
    planHistory: history,
    lastUpdated: new Date().toISOString(),
  }
}

export function applyExtendedPlanToTrainee(trainee, traineeId) {
  if (trainee.id !== traineeId) return trainee
  const q = sessionQuotaOf(trainee)
  return {
    ...trainee,
    planStatus: 'active',
    planExpiryDays: (trainee.planExpiryDays || 0) + 28,
    churnRiskLevel: 'low',
    sessionQuota: {
      ...q,
      totalPackageSessions: q.totalPackageSessions + 12,
      remainingSessions: q.remainingSessions + 12,
    },
  }
}

export function applyPunchedSessionToTrainee(trainee) {
  const q = sessionQuotaOf(trainee)
  return {
    ...trainee,
    sessionQuota: {
      ...q,
      completedSessions: q.completedSessions + 1,
      remainingSessions: Math.max(0, q.remainingSessions - 1),
      attendedInGymCount: (q.attendedInGymCount || 0) + 1,
    },
    daysSinceLastSession: 0,
    churnRiskLevel: 'low',
  }
}

export function applyReassignedCoachToTrainee(trainee, traineeId, coachId, coachName) {
  return trainee.id === traineeId ? { ...trainee, coachId, coachName } : trainee
}

export function extendTraineeInDraft(draft, traineeId) {
  const tr = draft.trainer.trainees.find(t => t.id === traineeId)
  if (!tr) return
  tr.planStatus = 'active'
  tr.planExpiryDays = (tr.planExpiryDays || 0) + 28
  tr.churnRiskLevel = 'low'
  if (!tr.sessionQuota) tr.sessionQuota = { totalPackageSessions: 12, completedSessions: 0, remainingSessions: 12 }
  tr.sessionQuota.totalPackageSessions += 12
  tr.sessionQuota.remainingSessions += 12
}

export function punchSessionInDraft(draft, traineeId) {
  const tr = draft.trainer.trainees.find(t => t.id === traineeId)
  if (!tr || !tr.sessionQuota) return
  tr.sessionQuota.completedSessions += 1
  tr.sessionQuota.remainingSessions = Math.max(0, tr.sessionQuota.remainingSessions - 1)
  tr.sessionQuota.attendedInGymCount = (tr.sessionQuota.attendedInGymCount || 0) + 1
  tr.daysSinceLastSession = 0
  tr.churnRiskLevel = 'low'
}

export function reassignCoachInDraft(draft, traineeId, coachId, coachName) {
  const tr = draft.trainer.trainees.find(t => t.id === traineeId)
  if (!tr) return
  tr.coachId = coachId
  tr.coachName = coachName
}
