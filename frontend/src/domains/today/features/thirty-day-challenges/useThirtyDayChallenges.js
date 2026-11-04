import { useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { THIRTY_DAY_CHALLENGES } from '../../../challenges/lib/thirty-day-challenges-data.js'

/* The catalog the admin console edits, served by GET /api/thirty-day-challenges. The shipped
   static list stays behind it for the cases where the server has no answer at all — offline, and
   a backend that predates the collection — so the Today section still has something to show.
   An empty list from a server that *did* answer is the admin having hidden everything, and is
   passed through rather than papered over. */
export function useThirtyDayChallenges() {
  const [challenges, setChallenges] = useState(THIRTY_DAY_CHALLENGES)

  useEffect(() => {
    let alive = true
    api('/api/thirty-day-challenges')
      .then(d => { if (alive && Array.isArray(d?.challenges)) setChallenges(d.challenges) })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  return challenges
}
