import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { computeWorkoutBurnAnalytics } from './workout-burn-analytics.js'

beforeEach(() => { _setLangState('fa', null, null, null) })
afterEach(() => { _setLangState('en', null, null, null) })

describe('computeWorkoutBurnAnalytics', () => {
  const fixedNow = new Date('2026-12-17T12:00:00')
  const state = {
    unit: 'kg',
    bodyweight: [{ d: '2026-12-01', w: 80 }],
    calories: { profile: { heightCm: 180, age: 30, sex: 'male' } },
  }

  const sampleWorkouts = [
    {
      id: 'w-cur',
      name: 'Leg Day',
      d: '2026-12-16',
      durationMin: 50,
      entries: [
        {
          id: 'barbell_squat',
          n: 'Barbell Squat',
          bp: 'upper legs',
          sets: [
            { r: 8, w: 100, done: true, rpe: 8.5 },
            { r: 8, w: 100, done: true, rpe: 9 },
            { r: 8, w: 100, done: true, rpe: 9 },
          ],
        },
      ],
    },
    {
      id: 'w-prev',
      name: 'Upper Push',
      d: '2026-12-10',
      durationMin: 40,
      entries: [
        {
          id: 'bench_press',
          n: 'Bench Press',
          bp: 'chest',
          sets: [
            { r: 10, w: 70, done: true, rpe: 8 },
            { r: 10, w: 70, done: true, rpe: 8 },
          ],
        },
      ],
    },
  ]

  it('aggregates weekly buckets, totals, WoW delta, category breakdown, and peak session', () => {
    const res = computeWorkoutBurnAnalytics(sampleWorkouts, state, {
      weeksCount: 4,
      isFa: false,
      now: fixedNow,
    })

    expect(res.buckets).toHaveLength(4)
    expect(res.totalSessions).toBe(2)
    expect(res.totalGross).toBeGreaterThan(0)
    expect(res.totalNet).toBeGreaterThan(0)
    expect(res.avgPerSession).toBe(Math.round(res.totalGross / 2))
    expect(res.avgMet).toBeGreaterThan(1)
    expect(res.wowDeltaPct).not.toBeNull()
    expect(res.peakBurnSession?.w?.id).toBe('w-cur')
    expect(res.categoryBreakdown.length).toBeGreaterThan(0)
    expect(res.sessionsInRange.map(s => s.w.id)).toEqual(['w-cur', 'w-prev'])
    expect(res.insight).toBeTruthy()
  })

  it('handles empty workouts gracefully', () => {
    const res = computeWorkoutBurnAnalytics([], state, {
      weeksCount: 8,
      isFa: true,
      now: fixedNow,
    })

    expect(res.buckets).toHaveLength(8)
    expect(res.totalSessions).toBe(0)
    expect(res.totalGross).toBe(0)
    expect(res.wowDeltaPct).toBeNull()
    expect(res.peakBurnSession).toBeNull()
    expect(res.categoryBreakdown).toEqual([])
    expect(res.insight).toContain('جلسه‌ای ثبت نشده')
  })

  it('formats Persian past weeks as ordinal week-of-month labels', () => {
    const res = computeWorkoutBurnAnalytics([], state, {
      weeksCount: 4,
      isFa: true,
      now: fixedNow,
    })

    expect(res.buckets.map(b => b.label)).toEqual([
      'هفته اول آذر',
      'هفته دوم آذر',
      'هفته سوم آذر',
      'این هفته',
    ])
  })
})
