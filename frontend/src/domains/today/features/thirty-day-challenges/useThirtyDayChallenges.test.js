import { describe, expect, it } from 'vitest'
import { completeLegacyChallengeCatalog } from './useThirtyDayChallenges.js'

const legacy = ['gym_fullbody_beginner_30', 'gym_dumbbell_only_30', 'gym_glutes_legs_beginner_30', 'gym_upper_lower_intermediate_30'].map(id => ({ id }))

describe('legacy challenge catalogue', () => {
  it('adds four complete programmes to an old server response', () => {
    const result = completeLegacyChallengeCatalog(legacy, 5)
    expect(result).toHaveLength(8)
    for (const challenge of result.slice(4)) expect(challenge.program.days).toHaveLength(30)
  })
  it('completes even current-version partial catalogues and preserves empty catalogues', () => {
    expect(completeLegacyChallengeCatalog(legacy, 6)).toHaveLength(8)
    expect(completeLegacyChallengeCatalog([], undefined)).toEqual([])
  })
})
