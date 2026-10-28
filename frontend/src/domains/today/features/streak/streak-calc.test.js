import { describe, it, expect } from 'vitest'
import { calculateTargetStreak } from './streak-calc.js'

describe('streak-calc (Session Continuity & Weekly Target)', () => {
  it('returns empty metrics when user has no workouts', () => {
    const res = calculateTargetStreak({ S: { workouts: [] }, today: new Date('2026-10-24T12:00:00Z'), plannedPerWeek: 3 })
    expect(res.sessionStreak).toBe(0)
    expect(res.streakWeeks).toBe(0)
    expect(res.doneThisWeek).toBe(0)
    expect(res.target).toBe(3)
    expect(res.freezesRemainingThisMonth).toBe(2)
    expect(res.freezeShieldActive).toBe(false)
  })

  it('calculates session continuity streak for consecutive workouts within 3-day recovery windows', () => {
    // 4 sessions: 2026-10-18, 2026-10-20, 2026-10-22, 2026-10-24
    const workouts = [
      { d: '2026-10-18' },
      { d: '2026-10-20' },
      { d: '2026-10-22' },
      { d: '2026-10-24' },
    ]
    const res = calculateTargetStreak({
      S: { workouts },
      today: new Date('2026-10-24T12:00:00Z'),
      plannedPerWeek: 4,
    })

    expect(res.sessionStreak).toBe(4)
    expect(res.isSessionStreakActive).toBe(true)
    expect(res.daysSinceLastWorkout).toBe(0)
    expect(res.freezeShieldActive).toBe(false)
    expect(res.recentSessionChain).toHaveLength(4)
  })

  it('preserves session continuity when rest gap is protected by monthly streak freeze', () => {
    // Gap of 5 days between 2026-10-14 and 2026-10-19: should consume 1 freeze
    const workouts = [
      { d: '2026-10-12' },
      { d: '2026-10-14' },
      { d: '2026-10-19' }, // 5-day gap, covered by monthly freeze
      { d: '2026-10-21' },
      { d: '2026-10-24' },
    ]
    const res = calculateTargetStreak({
      S: { workouts },
      today: new Date('2026-10-24T12:00:00Z'),
      plannedPerWeek: 3,
    })

    expect(res.sessionStreak).toBe(5)
    expect(res.freezesUsedThisMonth).toBe(1)
    expect(res.freezesRemainingThisMonth).toBe(1)
  })

  it('activates freeze shield when user is currently overdue but within protected freeze window', () => {
    // Last workout was 5 days ago (2026-10-19), today is 2026-10-24
    const workouts = [
      { d: '2026-10-15' },
      { d: '2026-10-17' },
      { d: '2026-10-19' },
    ]
    const res = calculateTargetStreak({
      S: { workouts },
      today: new Date('2026-10-24T12:00:00Z'),
      plannedPerWeek: 3,
    })

    expect(res.freezeShieldActive).toBe(true)
    expect(res.isSessionStreakActive).toBe(true)
    expect(res.sessionStreak).toBe(3)
    expect(res.freezesRemainingThisMonth).toBe(1)
  })

  it('does not falsely assign freezes to empty weeks before the user ever started working out', () => {
    // User only started working out this week
    const workouts = [
      { d: '2026-10-24' },
    ]
    const res = calculateTargetStreak({
      S: { workouts },
      today: new Date('2026-10-24T12:00:00Z'),
      plannedPerWeek: 3,
    })

    // Should not assign freezes to past months where user had not yet registered
    expect(res.freezesRemainingThisMonth).toBe(2)
    expect(res.freezesUsedThisMonth).toBe(0)
    expect(res.sessionStreak).toBe(1)
  })

  it('resets streak to 0 and switches to not_started when freezes (2 chances) are exhausted', () => {
    // 3 past workouts, target is 5 per week. Gaps and missed target exhaust both monthly freezes
    const workouts = [
      { d: '2026-10-12' },
      { d: '2026-10-14' },
      { d: '2026-10-19' }, // 5-day gap: uses 1st freeze
    ]
    // Today is 2026-10-28 (9 days after last workout): consumes 2nd freeze, exhausting all 2 freeze chances
    const res = calculateTargetStreak({
      S: { workouts },
      today: new Date('2026-10-28T12:00:00Z'),
      plannedPerWeek: 5,
    })

    expect(res.freezesRemainingThisMonth).toBe(0)
    expect(res.sessionStreak).toBe(0)
    expect(res.streakWeeks).toBe(0)
    expect(res.streakState).toBe('not_started')
    expect(res.isSessionStreakActive).toBe(false)
    expect(res.freezeShieldActive).toBe(false)
  })

  it('resets freezes to full 2 when a new calendar month begins', () => {
    // Workouts in October 2026 consumed all freezes
    const workouts = [
      { d: '2026-10-12' },
      { d: '2026-10-14' },
      { d: '2026-10-19' },
    ]
    // Today is in the new month: 2026-11-01
    const res = calculateTargetStreak({
      S: { workouts },
      today: new Date('2026-11-01T12:00:00Z'),
      plannedPerWeek: 3,
    })

    // In the new month, freezes reset and are full 2
    expect(res.freezesRemainingThisMonth).toBe(2)
    expect(res.freezesUsedThisMonth).toBe(0)
    expect(res.sessionStreak).toBe(0)
    expect(res.streakState).toBe('not_started')
  })

  it('provides full 2 freezes when streak is broken or starting fresh in a new month', () => {
    const workouts = [
      { d: '2026-08-01' },
    ]
    // 2 months later
    const res = calculateTargetStreak({
      S: { workouts },
      today: new Date('2026-10-28T12:00:00Z'),
      plannedPerWeek: 3,
    })

    expect(res.sessionStreak).toBe(0)
    expect(res.freezesRemainingThisMonth).toBe(2)
    expect(res.freezesUsedThisMonth).toBe(0)
    expect(res.streakState).toBe('not_started')
  })

  it('calculates monthly continuity (streakMonths) based on monthly target', () => {
    // 12 workouts in September, 12 workouts in October
    const workouts = []
    for (let day = 1; day <= 12; day++) {
      workouts.push({ d: `2026-09-${String(day).padStart(2, '0')}` })
      workouts.push({ d: `2026-10-${String(day).padStart(2, '0')}` })
    }
    const res = calculateTargetStreak({
      S: { workouts },
      today: new Date('2026-10-28T12:00:00Z'),
      plannedPerWeek: 3, // targetMonth = 12
    })

    expect(res.doneThisMonth).toBe(12)
    expect(res.targetMonth).toBe(12)
    expect(res.isThisMonthDone).toBe(true)
    expect(res.streakMonths).toBe(2)
  })
})
