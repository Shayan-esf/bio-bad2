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

  it('ends the consecutive-session count at a rest gap instead of counting frozen days', () => {
    const workouts = [
      { d: '2026-10-02' },
      { d: '2026-10-04' },
      { d: '2026-10-09' }, // 5-day rest gap: not sessions, so the run stops before it
      { d: '2026-10-11' },
      { d: '2026-10-14' },
    ]
    const res = calculateTargetStreak({
      S: { workouts },
      today: new Date('2026-10-14T12:00:00Z'),
      plannedPerWeek: 3,
    })

    // Only the sessions after the gap are a run of consecutive sessions
    expect(res.sessionStreak).toBe(3)
    expect(res.recentSessionChain.map(s => s.d)).toEqual(['2026-10-14', '2026-10-11', '2026-10-09'])
    // A past gap cannot be shielded retroactively, so no freeze is spent on it
    expect(res.freezesUsedThisMonth).toBe(0)
    expect(res.freezesRemainingThisMonth).toBe(2)
  })

  it('does not let a long rest gap (8-14 days) add days to the session count', () => {
    const workouts = [
      { d: '2026-10-02' },
      { d: '2026-10-04' },
      { d: '2026-10-15' }, // 11-day rest gap
      { d: '2026-10-17' },
    ]
    const res = calculateTargetStreak({
      S: { workouts },
      today: new Date('2026-10-17T12:00:00Z'),
      plannedPerWeek: 3,
    })

    expect(res.sessionStreak).toBe(2)
    expect(res.recentSessionChain.map(s => s.d)).toEqual(['2026-10-17', '2026-10-15'])
    expect(res.freezesUsedThisMonth).toBe(0)
  })

  it('freezes a missed planned session day instead of leaving it missed', () => {
    // Planned every day; only Sunday 18th and Tuesday 20th were trained, so Monday 19th was
    // a planned session that never happened.
    const res = calculateTargetStreak({
      S: {
        workouts: [{ d: '2026-10-18' }, { d: '2026-10-20' }],
        week: { 0: ['r1'], 1: ['r1'], 2: ['r1'], 3: ['r1'], 4: ['r1'], 5: ['r1'], 6: ['r1'] },
        routines: [{ id: 'r1', name: 'Full Body', ex: [] }],
        dayPlan: {},
      },
      today: new Date('2026-10-20T12:00:00Z'),
      plannedPerWeek: 4,
    })

    expect(res.frozenDays).toEqual(['2026-10-19'])
    expect(res.freezesUsedThisMonth).toBe(1)
    expect(res.freezesRemainingThisMonth).toBe(1)
    // The frozen day stays out of the session count
    expect(res.sessionStreak).toBe(2)
  })

  it('does not freeze a planned day if its session was performed on a different day (substitution)', () => {
    // Session 3 was planned for Tuesday (2026-11-03), but user did it on Monday (2026-11-02).
    // Today is Wednesday (2026-11-04).
    const res = calculateTargetStreak({
      S: {
        workouts: [
          { d: '2026-10-31', routineIds: ['r1'], name: 'جلسه اول' },
          { d: '2026-11-01', routineIds: ['r2'], name: 'جلسه دوم' },
          { d: '2026-11-02', routineIds: ['r3'], name: 'جلسه سوم' },
        ],
        week: {
          6: ['r1'],
          0: ['r2'],
          2: ['r3'],
        },
        routines: [
          { id: 'r1', name: 'جلسه اول' },
          { id: 'r2', name: 'جلسه دوم' },
          { id: 'r3', name: 'جلسه سوم' },
        ],
        dayPlan: {},
      },
      today: new Date('2026-11-04T12:00:00Z'),
      plannedPerWeek: 3,
    })

    expect(res.frozenDays).toEqual([])
    expect(res.freezesUsedThisMonth).toBe(0)
    expect(res.freezesRemainingThisMonth).toBe(2)
    expect(res.sessionStreak).toBe(3)
  })

  it('covers the newest missed days first and stops at the two monthly freezes', () => {
    const res = calculateTargetStreak({
      S: {
        workouts: [
          { d: '2026-10-14' },
          { d: '2026-10-16' },
          { d: '2026-10-18' },
          { d: '2026-10-20' },
        ],
        week: { 0: ['r1'], 1: ['r1'], 2: ['r1'], 3: ['r1'], 4: ['r1'], 5: ['r1'], 6: ['r1'] },
        routines: [{ id: 'r1', name: 'Full Body', ex: [] }],
        dayPlan: {},
      },
      today: new Date('2026-10-20T12:00:00Z'),
      plannedPerWeek: 4,
    })

    // 15th, 17th and 19th were missed; only two tokens exist, newest first
    expect(res.frozenDays).toEqual(['2026-10-17', '2026-10-19'])
    expect(res.freezesUsedThisMonth).toBe(2)
    expect(res.freezesRemainingThisMonth).toBe(0)
    expect(res.sessionStreak).toBe(4)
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
    // Only the four completed rest days are shielded; today is still in progress
    expect(res.frozenDays).toEqual([
      '2026-10-20',
      '2026-10-21',
      '2026-10-22',
      '2026-10-23',
    ])
  })

  it('does not freeze the current day before it ends', () => {
    // Last workout 4 days ago (2026-10-20) and today (2026-10-24) has no session yet: the day is
    // not over, so nothing may be frozen or shielded until it ends.
    const res = calculateTargetStreak({
      S: { workouts: [{ d: '2026-10-16' }, { d: '2026-10-18' }, { d: '2026-10-20' }] },
      today: new Date('2026-10-24T12:00:00Z'),
      plannedPerWeek: 3,
    })

    expect(res.daysSinceLastWorkout).toBe(4)
    expect(res.freezeShieldActive).toBe(false)
    expect(res.frozenDays).toEqual([])
    expect(res.freezesRemainingThisMonth).toBe(2)
    expect(res.sessionStreak).toBe(3)
    expect(res.isSessionStreakActive).toBe(true)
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
    expect(res.frozenDays).toEqual([])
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

  it('freezes a missed planned session (e.g. Saturday) even if subsequent session (Sunday) was logged without explicit dayPlan', () => {
    // Week schedule: Saturday (6), Sunday (0), Tuesday (2), Thursday (4)
    const S = {
      weekStart: 6, // Week starts on Saturday (default in Persian)
      week: {
        '6': ['routine-sat'],
        '0': ['routine-sun'],
      },
      routines: [
        { id: 'routine-sat', name: 'Saturday Routine' },
        { id: 'routine-sun', name: 'Sunday Routine' },
      ],
      workouts: [
        { d: '2026-11-08' }, // Sunday session done
      ],
      // dayPlan is intentionally undefined to verify standard un-overridden plan
    }

    // Today is Monday 2026-11-09. Saturday was 2026-11-07 (missed).
    const res = calculateTargetStreak({
      S,
      today: new Date('2026-11-09T12:00:00Z'),
      plannedPerWeek: 4,
    })

    expect(res.frozenDays).toContain('2026-11-07')
    expect(res.freezesUsedThisMonth).toBe(1)
    expect(res.freezesRemainingThisMonth).toBe(1)
    expect(res.sessionStreak).toBeGreaterThanOrEqual(1)
  })
})
