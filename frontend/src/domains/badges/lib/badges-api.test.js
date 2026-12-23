import { describe, expect, it, vi } from 'vitest'

vi.mock('@store/core/useStore.js', () => ({
  useStore: selector => selector({ user: { id: 'u1' } }),
}))

const { mergeServerBadges } = await import('./badges-api.js')

describe('mergeServerBadges', () => {
  it('returns local badges unchanged when server map is empty or null', () => {
    const local = [{ id: 'workout_first', title: 'اولین تمرین', earned: false, progress: 0 }]
    expect(mergeServerBadges(local, null)).toBe(local)
    expect(mergeServerBadges(local, new Map())).toBe(local)
  })

  it('overlays server-verified progress and earned state while preserving UI metadata', () => {
    const local = [
      { id: 'workout_first', title: 'اولین تمرین', color: '#10B981', earned: false, progress: 0 },
      { id: 'custom_local', title: 'محلی', color: '#3B82F6', earned: false, progress: 0.2 },
    ]
    const serverMap = new Map([
      ['workout_first', { id: 'workout_first', earned: true, progress: 1, currentValue: 3, targetValue: 1 }],
    ])
    const merged = mergeServerBadges(local, serverMap)
    expect(merged[0]).toMatchObject({
      id: 'workout_first',
      title: 'اولین تمرین',
      color: '#10B981',
      earned: true,
      progress: 1,
      currentValue: 3,
      targetValue: 1,
      source: 'server',
    })
    expect(merged[1]).toBe(local[1])
  })
})
