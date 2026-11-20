export function isAtRisk(trainee) {
  if (!trainee) return false
  return (
    trainee.churnRiskLevel === 'critical' ||
    trainee.churnRiskLevel === 'high' ||
    (trainee.daysSinceLastSession || 0) >= 5
  )
}

export function hasPendingCheckin(trainee) {
  return Boolean(trainee?.hasPendingCheckin)
}

export function isExpiringPlan(trainee) {
  if (!trainee) return false
  const remaining = trainee.sessionQuota?.remainingSessions
  return (
    trainee.planStatus === 'needs_renewal' ||
    (trainee.planExpiryDays !== undefined && trainee.planExpiryDays <= 4) ||
    (typeof remaining === 'number' && remaining <= 2)
  )
}

export function sessionsRemaining(trainee) {
  const quota = trainee?.sessionQuota
  if (!quota) return 0
  if (typeof quota.remainingSessions === 'number') return quota.remainingSessions
  const total = Number(quota.totalPackageSessions) || 0
  const done = Number(quota.completedSessions) || 0
  return Math.max(total - done, 0)
}

function riskRank(trainee) {
  if (trainee.churnRiskLevel === 'critical') return 0
  if (isAtRisk(trainee)) return 1
  if (hasPendingCheckin(trainee)) return 2
  return 3
}

function byPriority(a, b) {
  return (
    riskRank(a) - riskRank(b) ||
    (b.daysSinceLastSession || 0) - (a.daysSinceLastSession || 0)
  )
}

function byExpiry(a, b) {
  return (
    (a.planExpiryDays ?? 999) - (b.planExpiryDays ?? 999) ||
    sessionsRemaining(a) - sessionsRemaining(b)
  )
}

function classRemaining(cls) {
  const total = Number(cls?.totalPlannedSessions) || 0
  const done = Number(cls?.completedSessions) || 0
  return Math.max(total - done, 0)
}

// The Today door reads the same priorities as the panel dashboard, but only the headline of each:
// one line per trainee, most pressing kind first, so a coach sees WHO needs them before opening.
export function coachEntryAlerts(lists = {}, pendingRequestsCount = 0) {
  const { atRisk = [], pendingCheckins = [], expiringPlans = [] } = lists
  const seen = new Set()
  const alerts = []
  const push = (trainee, kind, detail) => {
    if (!trainee?.id || seen.has(trainee.id)) return
    seen.add(trainee.id)
    alerts.push({ id: `${kind}:${trainee.id}`, kind, name: trainee.name || '', ...detail })
  }
  for (const t of atRisk) push(t, 'risk', { days: Number(t.daysSinceLastSession) || 0 })
  for (const t of pendingCheckins) push(t, 'checkin', {})
  for (const t of expiringPlans) {
    push(t, 'expiry', {
      days: t.planExpiryDays,
      renewal: t.planStatus === 'needs_renewal',
      lowSessions: sessionsRemaining(t) <= 2,
    })
  }
  const requests = Number(pendingRequestsCount) || 0
  if (requests > 0) alerts.push({ id: 'requests', kind: 'requests', count: requests })
  return alerts
}

export function summarizeCoachOverview({
  trainees = [],
  classes = [],
  pendingRequestsCount = 0,
} = {}) {
  const list = Array.isArray(trainees) ? trainees : []
  const classList = Array.isArray(classes) ? classes : []

  const atRisk = list.filter(isAtRisk).sort(byPriority)
  const pendingCheckins = list.filter(hasPendingCheckin)
  const expiringPlans = list.filter(isExpiringPlan).sort(byExpiry)

  const urgentIds = new Set([
    ...atRisk.map(t => t.id),
    ...pendingCheckins.map(t => t.id),
    ...expiringPlans.map(t => t.id),
  ])

  const traineesByPriority = [...list].sort(byPriority)

  const classesByRemaining = classList
    .map(cls => ({ ...cls, remainingSessions: classRemaining(cls) }))
    .sort(
      (a, b) =>
        a.remainingSessions - b.remainingSessions ||
        (Number(b.booked) || 0) / (Number(b.capacity) || 1) -
          (Number(a.booked) || 0) / (Number(a.capacity) || 1)
    )

  return {
    counts: {
      activeTrainees: list.length,
      privateTrainees: list.filter(t => t.membershipTier === 'private').length,
      semiPrivateTrainees: list.filter(t => t.membershipTier !== 'private').length,
      atRisk: atRisk.length,
      pendingCheckins: pendingCheckins.length,
      expiringPlans: expiringPlans.length,
      classes: classList.length,
      pendingRequests: Number(pendingRequestsCount) || 0,
      urgent: urgentIds.size,
      totalSessionsRemaining: list.reduce((sum, t) => sum + sessionsRemaining(t), 0),
    },
    lists: {
      atRisk,
      pendingCheckins,
      expiringPlans,
      traineesByPriority,
      classesByRemaining,
    },
  }
}
