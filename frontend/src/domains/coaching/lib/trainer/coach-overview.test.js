import { describe, expect, it } from 'vitest'
import {
  isAtRisk,
  hasPendingCheckin,
  isExpiringPlan,
  sessionsRemaining,
  summarizeCoachOverview,
} from './coach-overview.js'

const critical = {
  id: 't1',
  churnRiskLevel: 'critical',
  daysSinceLastSession: 9,
  hasPendingCheckin: false,
  planStatus: 'active',
  planExpiryDays: 14,
  membershipTier: 'private',
  sessionQuota: { totalPackageSessions: 12, completedSessions: 11, remainingSessions: 1 },
}

const checkin = {
  id: 't2',
  churnRiskLevel: 'low',
  daysSinceLastSession: 1,
  hasPendingCheckin: true,
  planStatus: 'active',
  planExpiryDays: 20,
  membershipTier: 'semi_private',
  sessionQuota: { totalPackageSessions: 24, completedSessions: 10, remainingSessions: 14 },
}

const steady = {
  id: 't3',
  churnRiskLevel: 'low',
  daysSinceLastSession: 0,
  hasPendingCheckin: false,
  planStatus: 'active',
  planExpiryDays: 30,
  membershipTier: 'semi_private',
  sessionQuota: { totalPackageSessions: 20, completedSessions: 5, remainingSessions: 15 },
}

const quiet = {
  id: 't4',
  churnRiskLevel: 'low',
  daysSinceLastSession: 6,
  hasPendingCheckin: false,
  planStatus: 'active',
  planExpiryDays: 30,
  membershipTier: 'private',
  sessionQuota: { totalPackageSessions: 8, completedSessions: 4, remainingSessions: 4 },
}

describe('coach overview predicates', () => {
  it('flags churn risk from level or a long absence', () => {
    expect(isAtRisk(critical)).toBe(true)
    expect(isAtRisk(quiet)).toBe(true)
    expect(isAtRisk(steady)).toBe(false)
    expect(isAtRisk(null)).toBe(false)
  })

  it('reads the pending check-in flag', () => {
    expect(hasPendingCheckin(checkin)).toBe(true)
    expect(hasPendingCheckin(steady)).toBe(false)
  })

  it('flags a plan that is expiring by status, days or remaining sessions', () => {
    expect(isExpiringPlan(critical)).toBe(true)
    expect(isExpiringPlan({ ...steady, planStatus: 'needs_renewal' })).toBe(true)
    expect(isExpiringPlan({ ...steady, planExpiryDays: 3 })).toBe(true)
    expect(isExpiringPlan(steady)).toBe(false)
  })

  it('falls back to total minus completed when remaining is missing', () => {
    expect(sessionsRemaining({ sessionQuota: { totalPackageSessions: 12, completedSessions: 5 } })).toBe(7)
    expect(sessionsRemaining({})).toBe(0)
  })
})

describe('summarizeCoachOverview', () => {
  it('counts every bucket and keeps urgent trainees unique', () => {
    const { counts, lists } = summarizeCoachOverview({
      trainees: [critical, checkin, steady, quiet],
      classes: [
        { id: 'c1', totalPlannedSessions: 12, completedSessions: 10, capacity: 10, booked: 8 },
        { id: 'c2', totalPlannedSessions: 12, completedSessions: 4, capacity: 20, booked: 4 },
      ],
      pendingRequestsCount: 4,
    })

    expect(counts).toMatchObject({
      activeTrainees: 4,
      privateTrainees: 2,
      semiPrivateTrainees: 2,
      atRisk: 2,
      pendingCheckins: 1,
      expiringPlans: 1,
      classes: 2,
      pendingRequests: 4,
      urgent: 3,
    })
    expect(counts.totalSessionsRemaining).toBe(1 + 14 + 15 + 4)
    expect(lists.classesByRemaining.map(c => c.id)).toEqual(['c1', 'c2'])
  })

  it('sorts highlights by risk first, then days since the last session', () => {
    const { lists } = summarizeCoachOverview({ trainees: [steady, quiet, critical, checkin] })
    expect(lists.traineesByPriority.map(t => t.id)).toEqual(['t1', 't4', 't2', 't3'])
    expect(lists.atRisk.map(t => t.id)).toEqual(['t1', 't4'])
  })

  it('is safe on empty input and never returns NaN', () => {
    const { counts, lists } = summarizeCoachOverview()

    expect(counts).toMatchObject({
      activeTrainees: 0,
      atRisk: 0,
      pendingCheckins: 0,
      expiringPlans: 0,
      classes: 0,
      pendingRequests: 0,
      urgent: 0,
      totalSessionsRemaining: 0,
    })
    expect(Object.values(counts).every(value => Number.isFinite(value))).toBe(true)
    expect(lists.atRisk).toEqual([])
    expect(lists.classesByRemaining).toEqual([])
  })
})
