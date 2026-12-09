import { describe, it, expect } from 'vitest'
import { buildLiveWorkoutPayload } from './live-workout.js'

describe('live-workout payload builder', () => {
  it('returns null when there is no active workout or editing a past workout', () => {
    expect(buildLiveWorkoutPayload(null)).toBeNull()
    expect(buildLiveWorkoutPayload({ editingWorkoutId: 'w1', ex: [] })).toBeNull()
  })

  it('builds active workout payload with set progress and Persian labels', () => {
    const active = {
      name: 'Push Day',
      start: 1700000000000,
      ex: [
        { name: 'پرس سینه', sets: [{ done: true }, { done: false }, { done: false }] },
        { name: 'سرشانه دمبل', sets: [{ done: false }, { done: false }] },
      ],
    }
    const payload = buildLiveWorkoutPayload(active, null, 'fa')
    expect(payload.title).toBe('پرس سینه')
    expect(payload.detail).toBe('ست ۲ از ۳')
    expect(payload.next).toBe('بعدی: سرشانه دمبل')
    expect(payload.progress).toBe(1)
    expect(payload.totalSets).toBe(5)
    expect(payload.resting).toBe(false)
    expect(payload.actions).toHaveLength(2)
  })

  it('switches actions to skip_rest and +15s while resting', () => {
    const active = {
      ex: [{ name: 'Bench', sets: [{ done: true }, { done: false }] }],
    }
    const rest = { endsAt: Date.now() + 60000, paused: false }
    const payload = buildLiveWorkoutPayload(active, rest, 'en')
    expect(payload.resting).toBe(true)
    expect(payload.actions.map(a => a.id)).toEqual(['skip_rest', 'plus_15'])
  })
})
