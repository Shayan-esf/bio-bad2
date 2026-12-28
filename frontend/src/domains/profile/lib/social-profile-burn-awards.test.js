import { describe, expect, it } from 'vitest'
import { computeSocialProfileStats } from './social-profile-stats.js'
import { estimateWorkoutBurnLocal } from '@domains/workout/lib/mets-burn.js'

describe('workout burn medals', () => {
  it('uses total estimated workout burn for progress and earned medals', () => {
    const workout = { d: '2026-12-01', durationMin: 60, entries: [{ n: 'Running', bp: 'cardio', sets: [{ minutes: 60, done: true }] }] }
    const state = { workouts: Array.from({ length: 4 }, () => workout), bodyweight: [{ w: 75 }] }
    const total = 4 * estimateWorkoutBurnLocal(workout, state).grossKcal
    const awards = computeSocialProfileStats(state, {}, true).awards
    const first = awards.find(a => a.id === 'burn1000')
    const next = awards.find(a => a.id === 'burn5000')
    expect(first.value).toBe(Math.round(total))
    expect(first.won).toBe(Math.round(total) >= 1000)
    expect(next.progress).toBe(Math.min(1, Math.round(total) / 5000))
    expect(next.won).toBe(Math.round(total) >= 5000)
  })
  it('does not count food logs as workout burn', () => {
    const state = { workouts: [], calories: { logs: { '2026-12-01': { kcal: 5000 } } } }
    const award = computeSocialProfileStats(state, {}, false).awards.find(a => a.id === 'burn1000')
    expect(award.value).toBe(0)
    expect(award.won).toBe(false)
  })
  it('formats short epoch-ms workouts under 100 seconds in minutes, not hours', () => {
    const workout = { d: '2026-12-27', start: 1798345000000, end: 1798345071000, entries: [{ n: 'Squat', sets: [{ w: 60, r: 10, done: true }] }] }
    const stats = computeSocialProfileStats({ workouts: [workout] }, {}, false)
    expect(stats.totalDurationSec).toBe(71)
    expect(stats.trainedSpan.unit).toBe('min')
    expect(stats.trainedSpan.value).toBe('1')
  })
})
