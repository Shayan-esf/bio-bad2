import { afterEach, beforeEach, describe, it, expect } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import {
  STREAK_MILESTONES,
  STARTER_MILESTONE,
  getStreakMilestoneState,
  computeStreakExtraMetrics,
  buildStreakShareCalendar,
} from './streak-milestones.js'

beforeEach(() => { _setLangState('fa', null, null, null) })
afterEach(() => { _setLangState('en', null, null, null) })

describe('streak-milestones', () => {
  it('exports 52 local calendar weeks with workouts, freezes, and future days distinguished', () => {
    const today = new Date(2026, 11, 15, 12)
    const chart = buildStreakShareCalendar({
      workouts: [{ d: '2026-12-14', vol: 300 }, { d: '2026-12-15', vol: 300 }],
    }, {
      today,
      isFa: true,
      metric: 'vol',
      frozenDays: new Set(['2026-12-13', '2026-12-14']),
    })

    expect(chart.cells).toHaveLength(52 * 7)
    expect(chart.cells.slice(-7)).toEqual([0, 5, 4, 4, null, null, null])
    expect(chart.caption).toContain('حجم تمرین')
  })

  it('returns starter tier when streak is below 3', () => {
    const s0 = getStreakMilestoneState(0)
    expect(s0.currentTier.id).toBe(STARTER_MILESTONE.id)
    expect(s0.nextTier.days).toBe(3)
    expect(s0.remainingToNext).toBe(3)
    expect(s0.unlockedCount).toBe(0)

    const s2 = getStreakMilestoneState(2)
    expect(s2.currentTier.id).toBe('starter')
    expect(s2.nextTier.days).toBe(3)
    expect(s2.remainingToNext).toBe(1)
  })

  it('resolves advanced emerald-gold hexagon tier at 77 streak', () => {
    const res = getStreakMilestoneState(77)
    expect(res.currentTier.id).toBe('advanced')
    expect(res.currentTier.days).toBe(75)
    expect(res.nextTier.id).toBe('century_streak')
    expect(res.nextTier.days).toBe(100)
    expect(res.remainingToNext).toBe(23)
    expect(res.unlockedCount).toBe(7)
    expect(res.progressToNext).toBeCloseTo(0.77, 4)
  })

  it('marks hall of fame as maxed at 1000+ streak', () => {
    const res = getStreakMilestoneState(1050)
    expect(res.currentTier.id).toBe('hall_of_fame')
    expect(res.nextTier).toBeNull()
    expect(res.isMaxed).toBe(true)
    expect(res.unlockedCount).toBe(STREAK_MILESTONES.length)
    expect(res.progressToNext).toBe(1)
  })

  it('computes yearly workout total and best run', () => {
    const S = {
      workouts: [
        { d: '2026-01-05' },
        { d: '2026-01-07' },
        { d: '2026-01-09' },
        { d: '2026-01-11' },
        { d: '2026-02-01' },
        { d: '2026-02-03' },
      ],
    }
    const res = computeStreakExtraMetrics(S, {
      isFa: false,
      today: new Date('2026-02-05T12:00:00Z'),
    })
    expect(res.doneThisYear).toBe(6)
    expect(res.totalActiveDays).toBe(6)
    expect(res.bestSessionRun).toBe(4)
  })
})
