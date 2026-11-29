import { describe, expect, it } from 'vitest'
import { activeWorkoutLimit, makeUpSession, shortSession, sleepAndEffort, workoutLimitProposal } from './workout-decisions.js'

describe('assistant workout decisions', () => {
  it('recognizes an explicit weekly preference with Persian numerals', () => {
    expect(workoutLimitProposal('این هفته تمرین‌هام حداکثر ۳۰ دقیقه باشه', '2026-11-25', 6))
      .toEqual({ minutes: 30, from: '2026-11-25', until: '2026-11-27' })
    expect(workoutLimitProposal('تمرین ۳۰ دقیقه‌ای خوبه؟', '2026-11-25', 6)).toBeNull()
  })
  it('shortens the working copy without changing the original set targets', () => {
    const entry = { id: '0025', target: { sets: 4 }, sets: Array.from({ length: 4 }, () => ({ r: 8, w: 40 })) }
    expect(shortSession([entry], 10)).toEqual([{ ...entry, noProg: true, target: { sets: 2 }, sets: entry.sets.slice(0, 2) }])
    expect(entry.target.sets).toBe(4)
  })

  it('preserves explicit rest days and offers a free day for a missed routine', () => {
    const state = { routines: [{ id: 'r' }], week: { 1: 'r' }, dayPlan: { '2026-11-24': 'rest' } }
    expect(makeUpSession(state, '2026-11-23', '2026-11-24')).toEqual({
      id: 'r', from: '2026-11-23', to: '2026-11-25',
    })
    expect(makeUpSession({ ...state, active: {} }, '2026-11-23', '2026-11-24')).toBeNull()
  })

  it('compares recorded sleep and effort by unique day and expires the saved limit', () => {
    const dates = ['20', '21', '22', '23', '24', '25'].map(day => `2026-11-${day}`)
    const state = {
      sleep: Object.fromEntries(dates.map((day, index) => [day, { recorded: true, totalMinutes: 360 + index * 20 }])),
      workouts: dates.map((d, index) => ({ d, feel: index < 3 ? 'tough' : 'normal' })),
      assistantWorkoutLimit: { from: dates[0], until: dates[5], minutes: 30 },
    }
    expect(sleepAndEffort(state)?.shorter.map(day => day.tough)).toEqual([true, true, true])
    expect(activeWorkoutLimit(state, dates[5])?.minutes).toBe(30)
    expect(activeWorkoutLimit(state, '2026-11-26')).toBeNull()
  })
})
