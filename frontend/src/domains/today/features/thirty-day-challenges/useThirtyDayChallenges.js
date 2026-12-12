import { useEffect, useMemo, useState } from 'react'
import { api } from '@shared/api/api.js'
import { requiresChallengeSubscription } from '@domains/challenges/lib/challenge-access.js'
import { THIRTY_DAY_CHALLENGES } from '../../../challenges/lib/thirty-day-challenges-data.js'

// Complete the official gym catalogue when the server has only part of it.
// A wholly empty catalogue still reflects an intentional admin choice.
const officialGymChallenges = THIRTY_DAY_CHALLENGES.filter(ch => ch.locations?.includes('gym'))
const officialGymIds = new Set(officialGymChallenges.map(ch => ch.id))

const officialBanners = {
  home_beginner_zero_30: 'home-beginner',
  home_core_beginner_30: 'core',
  home_glutes_legs_beginner_30: 'home-legs',
  home_cardio_lowimpact_30: 'cardio',
  home_flexibility_mobility_30: 'flexibility',
  home_fatburn_intermediate_30: 'fatburn',
  home_fullbody_intermediate_30: 'home-fullbody',
  gym_fullbody_beginner_30: 'gym-fullbody',
  gym_dumbbell_only_30: 'dumbbell',
  gym_glutes_legs_beginner_30: 'gym-legs',
  gym_upper_lower_intermediate_30: 'upper-lower',
  gym_ppl_intermediate_30: 'ppl',
  gym_strength_foundations_30: 'strength-pink',
  gym_shred_fatburn_intermediate_30: 'shred',
  gym_vtaper_shoulders_back_30: 'vtaper',
}

function withOfficialBanners(challenges) {
  return challenges.map(challenge => officialBanners[challenge.id]
    ? { ...challenge, image: `/img/challenge-banners/${officialBanners[challenge.id]}.webp` }
    : challenge)
}

export function completeLegacyChallengeCatalog(challenges) {
  const ids = new Set(challenges.map(ch => ch.id))
  if (!challenges.some(ch => officialGymIds.has(ch.id))) return challenges
  return [...challenges, ...officialGymChallenges.filter(ch => !ids.has(ch.id))]
}

/* The catalog the admin console edits, served by GET /api/thirty-day-challenges. The shipped
   static list stays behind it for the cases where the server has no answer at all — offline, and
   a backend that predates the collection — so the Today section still has something to show.
   An empty list from a server that *did* answer is the admin having hidden everything, and is
   passed through rather than papered over. */
export function useThirtyDayChallenges() {
  const [challenges, setChallenges] = useState(() => withOfficialBanners(THIRTY_DAY_CHALLENGES))

  useEffect(() => {
    let alive = true
    api('/api/thirty-day-challenges')
      .then(d => { if (alive && Array.isArray(d?.challenges)) setChallenges(withOfficialBanners(completeLegacyChallengeCatalog(d.challenges))) })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  return useMemo(() => [...challenges].sort((a, b) =>
    Number(requiresChallengeSubscription(b)) - Number(requiresChallengeSubscription(a)),
  ), [challenges])
}
