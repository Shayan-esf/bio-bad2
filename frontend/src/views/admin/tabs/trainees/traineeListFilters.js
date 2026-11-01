// Pure derivations for the admin trainees tab: the default session quota, plan-expiry
// flags and the toolbar filter predicate. No React, no store, no side effects.

const DEFAULT_SESSION_QUOTA = {
  totalPackageSessions: 12,
  completedSessions: 0,
  remainingSessions: 12,
}

// A fresh default each call, so callers never mutate shared state.
export function sessionQuotaOf(trainee) {
  return trainee.sessionQuota || { ...DEFAULT_SESSION_QUOTA }
}

export function isPlanExpiring(trainee) {
  return trainee.planExpiryDays != null && trainee.planExpiryDays <= 7
}

export function isPlanExpired(trainee) {
  return trainee.planExpiryDays != null && trainee.planExpiryDays <= 0
}

function matchesStatus(t, statusFilter) {
  if (statusFilter === 'needs_renewal') {
    const isExpiring = isPlanExpiring(t)
    if (t.planStatus !== 'needs_renewal' && !isExpiring) return false
  } else if (statusFilter === 'active') {
    if (t.planStatus !== 'active') return false
  } else if (statusFilter === 'expired') {
    if (t.planStatus !== 'expired' && (t.planExpiryDays != null && t.planExpiryDays > 0)) return false
  } else if (statusFilter === 'pending_checkin') {
    if (!t.hasPendingCheckin) return false
  } else if (statusFilter === 'at_risk') {
    const isAtRisk = t.churnRiskLevel === 'critical' || t.churnRiskLevel === 'moderate' || (t.daysSinceLastSession && t.daysSinceLastSession >= 7)
    if (!isAtRisk) return false
  }
  return true
}

function matchesSearch(t, search) {
  if (!search.trim()) return true
  const q = search.trim().toLowerCase()
  const matchName = (t.name || '').toLowerCase().includes(q)
  const matchPhone = (t.phone || '').includes(q)
  const matchPlan = (t.currentPlanName || '').toLowerCase().includes(q)
  const matchGoal = (t.goal || '').toLowerCase().includes(q)
  return matchName || matchPhone || matchPlan || matchGoal
}

function matchesCoach(t, coachFilter) {
  if (coachFilter === 'all') return true
  if (coachFilter === 'independent') return !t.coachId
  return t.coachId === coachFilter
}

export function filterTrainees(trainees, { search, statusFilter, coachFilter, tierFilter }) {
  return trainees.filter(t => {
    if (!matchesSearch(t, search)) return false
    if (!matchesStatus(t, statusFilter)) return false
    if (!matchesCoach(t, coachFilter)) return false
    if (tierFilter !== 'all' && t.membershipTier !== tierFilter) return false
    return true
  })
}
