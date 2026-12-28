import { describe, expect, it } from 'vitest'
import { canAccessChallenge, requiresChallengeSubscription } from './challenge-access.js'
import challenges from '@shared-core/challenges/biopad-official-challenges.json'

describe('challenge subscription access', () => {
  it('reserves exactly two official challenges in each location', () => {
    for (const location of ['home', 'gym']) {
      expect(challenges.challenges.filter(c => c.locations.includes(location) && requiresChallengeSubscription(c))).toHaveLength(2)
    }
  })
  it('allows free challenges and active paid plans, and rejects basic or expired plans', () => {
    const paid = { id: 'gym_vtaper_shoulders_back_30' }
    expect(canAccessChallenge({ id: 'gym_fullbody_beginner_30' }, { tier: 'basic' })).toBe(true)
    expect(canAccessChallenge(paid, { tier: 'basic' })).toBe(false)
    expect(canAccessChallenge(paid, { tier: 'plus', daysLeft: 10 })).toBe(true)
    expect(canAccessChallenge(paid, { tier: 'premium', daysLeft: 0 })).toBe(false)
    expect(canAccessChallenge(paid, { tier: 'plus', renewalDateISO: '2020-01-01' })).toBe(false)
  })
})
