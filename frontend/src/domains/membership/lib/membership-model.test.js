import { describe, it, expect } from 'vitest'
import {
  membershipOf,
  getAttendedWorkouts,
  calculateMembershipStats,
  generateWeeklyAttendance,
  formatCurrencyToman,
  calculateAllTimeMembershipStats,
  calculateMembershipBadges,
  DEFAULT_MEMBERSHIP,
} from './membership-model.js'

describe('membership-model', () => {
  it('returns default membership when state is empty', () => {
    const mem = membershipOf({})
    expect(mem.gymName).toBe(DEFAULT_MEMBERSHIP.gymName)
    expect(mem.totalSessions).toBe(12)
    expect(mem.cardCode).toBe(DEFAULT_MEMBERSHIP.cardCode)
  })

  it('inherits first card from S.gymCards if cardCode not set', () => {
    const S = {
      gymCards: [{ id: 'c1', value: 'QR-PASS-99', fmt: 'qrcode' }],
    }
    const mem = membershipOf(S)
    expect(mem.cardCode).toBe('QR-PASS-99')
  })

  it('filters attended workouts inside start and end date', () => {
    const S = {
      workouts: [
        { d: '2026-09-25' },
        { d: '2026-10-02' },
        { d: '2026-10-10' },
        { d: '2026-10-20' },
        { d: '2026-11-05' },
      ],
    }
    const attended = getAttendedWorkouts(S, '2026-10-01', '2026-10-31')
    expect(attended).toHaveLength(3)
    expect(attended.map(w => w.d)).toEqual(['2026-10-02', '2026-10-10', '2026-10-20'])
  })

  it('calculates stats correctly for active membership', () => {
    const S = {
      workouts: [
        { d: '2026-10-05' },
        { d: '2026-10-08' },
        { d: '2026-10-12' },
      ],
    }
    const membership = {
      startDate: '2026-10-01',
      endDate: '2026-10-31',
      totalSessions: 12,
      feeAmount: 1500000,
    }
    const stats = calculateMembershipStats(S, membership, '2026-10-15')

    expect(stats.attendedCount).toBe(3)
    expect(stats.remainingSessions).toBe(9)
    expect(stats.totalSessions).toBe(12)
    expect(stats.isExpired).toBe(false)
    expect(stats.daysRemaining).toBe(16)
  })

  it('flags membership as expired when date passes or sessions hit 0', () => {
    const S = {
      workouts: Array.from({ length: 12 }, (_, i) => ({ d: `2026-10-${String(i + 1).padStart(2, '0')}` })),
    }
    const membership = {
      startDate: '2026-10-01',
      endDate: '2026-10-31',
      totalSessions: 12,
    }
    const stats = calculateMembershipStats(S, membership, '2026-10-15')
    expect(stats.attendedCount).toBe(12)
    expect(stats.remainingSessions).toBe(0)
    expect(stats.isExpired).toBe(true)
    expect(stats.status).toBe('expired')
  })

  it('formats currency in Tomans with Persian digits', () => {
    expect(formatCurrencyToman(1800000, true)).toContain('۱٬۸۰۰٬۰۰۰ تومان')
    expect(formatCurrencyToman(1800000, false)).toContain('1,800,000 Tomans')
  })

  it('generates weekly attendance with attached workouts list and ordinal labels', () => {
    const S = {
      workouts: [
        { id: 'w1', d: '2026-10-02', name: 'تمرین سینه' },
        { id: 'w2', d: '2026-10-04', name: 'تمرین پا' },
        { id: 'w3', d: '2026-10-10', name: 'تمرین زیربغل' },
      ],
    }
    const weeks = generateWeeklyAttendance(S, '2026-10-01', '2026-10-31')
    expect(weeks).toHaveLength(4)
    expect(weeks[0].ordinalLabel).toBe('هفته اول')
    expect(weeks[0].count).toBe(2)
    expect(weeks[0].workouts).toHaveLength(2)
    expect(weeks[0].workouts[0].name).toBe('تمرین سینه')
    expect(weeks[1].ordinalLabel).toBe('هفته دوم')
    expect(weeks[1].count).toBe(1)
    expect(weeks[1].workouts[0].name).toBe('تمرین زیربغل')
    expect(weeks[2].count).toBe(0)
    expect(weeks[2].workouts).toEqual([])
  })

  it('allows past workouts to count up to today when allowPastToToday is true', () => {
    const S = {
      workouts: [
        { id: 'w-past', d: '2026-10-05' },
        { id: 'w-today', d: '2026-11-20' },
      ],
    }
    const attended = getAttendedWorkouts(S, '2026-10-01', '2026-11-01', { allowPastToToday: true })
    expect(attended.map(w => w.id)).toEqual(['w-past', 'w-today'])
  })

  it('calculates all-time membership tenure and stats across history', () => {
    const S = {
      workouts: [
        { d: '2026-07-15' },
        { d: '2026-08-10' },
        { d: '2026-09-05' },
        { d: '2026-10-02' },
        { d: '2026-10-10' },
      ],
    }
    const rawMembership = {
      startDate: '2026-10-01',
      feeAmount: 1800000,
      history: [
        { id: '1', date: '2026-07-01', amount: 1500000 },
        { id: '2', date: '2026-08-01', amount: 1600000 },
        { id: '3', date: '2026-09-01', amount: 1700000 },
      ],
    }

    const allTime = calculateAllTimeMembershipStats(S, rawMembership, '2026-10-15')
    expect(allTime.firstJoinDate).toBe('2026-07-01')
    expect(allTime.allTimeWorkoutsCount).toBe(5)
    expect(allTime.totalInvestedFee).toBe(4800000)
    expect(allTime.distinctMonthsCount).toBe(4)
    expect(allTime.totalRenewalsCount).toBe(3)
    expect(allTime.tenureMonths).toBeGreaterThanOrEqual(3)
  })

  it('evaluates loyalty and consistency badges for long-term gym engagement', () => {
    const S = {
      workouts: Array.from({ length: 26 }, (_, i) => ({ d: `2026-09-${String((i % 25) + 1).padStart(2, '0')}` })),
    }
    const allTimeStats = {
      tenureDays: 65,
      tenureMonths: 2,
      allTimeWorkoutsCount: 26,
      distinctMonthsCount: 3,
      totalInvestedFee: 3600000,
      totalRenewalsCount: 2,
      monthlyAvgWorkouts: 13,
    }
    const stats = {
      attendanceRate: 90,
    }

    const res = calculateMembershipBadges(S, stats, allTimeStats)
    expect(res.totalCount).toBe(6)
    // tenureDays >= 30 -> tenure_30 unlocked
    // distinctMonthsCount >= 2 -> habit_beyond_month unlocked
    // allTimeWorkoutsCount >= 25 -> sessions_10 and sessions_25 unlocked
    // attendanceRate >= 85 -> iron_consistency unlocked
    expect(res.unlockedCount).toBeGreaterThanOrEqual(5)
    const beyondMonth = res.badges.find(b => b.id === 'habit_beyond_month')
    expect(beyondMonth.isUnlocked).toBe(true)
  })
})
