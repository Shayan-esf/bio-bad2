import React, { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import ThirtyDayChallengePresentation from './ThirtyDayChallengePresentation.jsx'
import ThirtyDayChallengeDetailView from './ThirtyDayChallengeDetailView.jsx'

/* Every challenge entry point opens the presentation first; joining swaps in the day-by-day
   plan, and backing out of the plan returns to the presentation rather than the catalog. */
export default function ThirtyDayChallengeFlow({ challenge, dayNum = 1, close }) {
  const [joined, setJoined] = useState(false)
  if (!challenge) return null

  return (
    <AnimatePresence mode="wait" initial={false}>
      {joined ? (
        <ThirtyDayChallengeDetailView
          key="plan"
          challenge={challenge}
          dayNum={dayNum}
          close={() => setJoined(false)}
          onWorkoutStart={close}
        />
      ) : (
        <ThirtyDayChallengePresentation
          key="presentation"
          challenge={challenge}
          onJoin={() => setJoined(true)}
          close={close}
        />
      )}
    </AnimatePresence>
  )
}
