import { describe, it, expect } from 'vitest'
import { buildMuscleMapTimeline } from './muscle-map-timeline.js'

const makeWorkout = (d, muscle = 'chest', setsCount = 3) => ({
  id: 'w_' + d,
  d,
  entries: [
    {
      id: 'custom_' + muscle,
      exercise: { primaries: [muscle], secondaries: [] },
      sets: Array.from({ length: setsCount }, () => ({ done: true, w: 0, r: 10 })),
    },
  ],
})

describe('buildMuscleMapTimeline', () => {
  it('groups workouts into 15-day windows newest first and computes per-window load', () => {
    const workouts = [
      makeWorkout('2026-12-08', 'chest', 4),
      makeWorkout('2026-12-01', 'chest', 3),
      makeWorkout('2026-11-20', 'quadriceps', 5),
      makeWorkout('2026-10-15', 'upper-back', 4),
    ]

    const buckets = buildMuscleMapTimeline(workouts, 15, '2026-12-09')
    expect(buckets).toHaveLength(3)

    // Window 0: Nov 25 – Dec 9 (2 sessions)
    expect(buckets[0].startISO).toBe('2026-11-25')
    expect(buckets[0].endISO).toBe('2026-12-09')
    expect(buckets[0].sessionsCount).toBe(2)
    expect(buckets[0].load.chest).toBe(7)

    // Window 1: Nov 10 – Nov 24 (1 session)
    expect(buckets[1].startISO).toBe('2026-11-10')
    expect(buckets[1].endISO).toBe('2026-11-24')
    expect(buckets[1].sessionsCount).toBe(1)
    expect(buckets[1].load.quadriceps).toBe(5)

    // Window 3: Oct 11 – Oct 25 (1 session; skips empty window 2)
    expect(buckets[2].startISO).toBe('2026-10-11')
    expect(buckets[2].endISO).toBe('2026-10-25')
    expect(buckets[2].sessionsCount).toBe(1)
    expect(buckets[2].load['upper-back']).toBe(4)
  })

  it('ignores standalone check-in workouts without completed sets', () => {
    const workouts = [
      { id: 'checkin', d: '2026-12-09', entries: [], media: [] },
      makeWorkout('2026-12-05', 'biceps', 3),
    ]
    const buckets = buildMuscleMapTimeline(workouts, 30, '2026-12-09')
    expect(buckets).toHaveLength(1)
    expect(buckets[0].sessionsCount).toBe(1)
    expect(buckets[0].load.biceps).toBe(3)
  })

  it('returns empty array when there are no workouts', () => {
    expect(buildMuscleMapTimeline([], 15, '2026-12-09')).toEqual([])
  })
})
