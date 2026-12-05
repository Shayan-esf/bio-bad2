import React, { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import ThirtyDayChallengePresentation from './ThirtyDayChallengePresentation.jsx'
import ThirtyDayChallengeDetailView from './ThirtyDayChallengeDetailView.jsx'

/* Every challenge entry point opens the presentation first; joining swaps in the day-by-day
   plan, and backing out of the plan returns to the presentation rather than the catalog. */
export default function ThirtyDayChallengeFlow({ challenge, dayNum = 1, close, previewMode = false }) {
  const [joined, setJoined] = useState(false)
  const [selectedStartDay, setSelectedStartDay] = useState(dayNum)
  if (!challenge) return null

  const handleJoin = targetDay => {
    if (typeof targetDay === 'number' && targetDay >= 1) {
      setSelectedStartDay(targetDay)
    } else {
      setSelectedStartDay(dayNum)
    }
    setJoined(true)
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {joined ? (
        <ThirtyDayChallengeDetailView
          key="plan"
          challenge={challenge}
          dayNum={selectedStartDay}
          close={() => setJoined(false)}
          onWorkoutStart={close}
        />
      ) : (
        <ThirtyDayChallengePresentation
          key="presentation"
          challenge={challenge}
          onJoin={handleJoin}
          close={close}
          previewMode={previewMode}
        />
      )}
    </AnimatePresence>
  )
}
