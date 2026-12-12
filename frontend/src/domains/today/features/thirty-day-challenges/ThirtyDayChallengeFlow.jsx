import { canAccessChallenge } from '@domains/challenges/lib/challenge-access.js'
import { useNavigate } from 'react-router-dom'
import React, { useState } from 'react'
import { trackedProgramTitle, useProgramChangeConfirmation } from '../ProgramChangeConfirmation.jsx'
import { AnimatePresence } from 'framer-motion'
import ThirtyDayChallengePresentation from './ThirtyDayChallengePresentation.jsx'
import ThirtyDayChallengeDetailView from './ThirtyDayChallengeDetailView.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'

/* Every challenge entry point opens the presentation first; joining swaps in the day-by-day plan. */
export default function ThirtyDayChallengeFlow({ challenge, dayNum = 1, close, previewMode = false, resume = false }) {
  const nav = useNavigate()
  const state = useStore(s => s.S)
  const runs = state.challengeRuns || []
  const update = useStore(s => s.update)
  const run = [...runs].reverse().find(item => item.challengeId === challenge?.id)
  const { confirm, modal } = useProgramChangeConfirmation()
  const [joined, setJoined] = useState(resume)
  const nextDay = run && !run.completedAt ? Array.from({ length: run.durationDays }, (_, i) => i + 1).find(d => !run.completedDays.includes(d)) : null
  const [selectedStartDay, setSelectedStartDay] = useState(() => resume && run?.completedDays.includes(dayNum) ? nextDay || dayNum : dayNum)
  if (!challenge) return null

  const handleJoin = async targetDay => {
    if (!previewMode && !canAccessChallenge(challenge, state?.subscription)) {
      close?.()
      nav('/settings/subscription')
      return
    }
    if (state.active && (!run || state.active.challenge?.runId !== run.runId)) {
      useUI.getState().toast('ابتدا تمرین فعال را تمام کن.')
      return
    }
    const current = state.trackedProgram
    if (!previewMode && current && (current.type !== 'challenge' || current.runId !== run?.runId) && !await confirm({ currentTitle: trackedProgramTitle(state), nextTitle: challenge.title })) return
    let activeRun = run
    if (!previewMode && !(challenge.coachId && Number(challenge.price) > 0)) {
      if (run?.completedAt && !await confirm({ currentTitle: challenge.title, nextTitle: challenge.title, restart: true })) return
      if (!run || run.completedAt) {
        activeRun = { challengeId: challenge.id, runId: `${Date.now()}-${Math.random().toString(36).slice(2)}`, challenge, durationDays: Math.min(120, Math.max(1, Number(challenge.durationDays) || 30)), completedDays: [], startedAt: Date.now() }
        update(s => { s.challengeRuns = [...(s.challengeRuns || []), activeRun] }, 'now')
      }
      update(s => { s.trackedProgram = { type: 'challenge', runId: activeRun.runId } }, 'now')
    }
    if (run?.completedAt && activeRun?.runId !== run.runId) {
      setSelectedStartDay(1)
    } else if (typeof targetDay === 'number' && targetDay >= 1 && !activeRun?.completedDays?.includes(targetDay)) {
      setSelectedStartDay(targetDay)
    } else {
      setSelectedStartDay(activeRun && !activeRun.completedAt ? Array.from({ length: activeRun.durationDays }, (_, i) => i + 1).find(d => !activeRun.completedDays.includes(d)) || 1 : dayNum)
    }
    setJoined(true)
  }

  return (
    <>
    {modal}
    <AnimatePresence mode="wait" initial={false}>
      {joined ? (
        <ThirtyDayChallengeDetailView
          key="plan"
          challenge={challenge}
          run={run}
          dayNum={selectedStartDay}
          close={() => {
            if (previewMode) { setJoined(false); return }
            close?.()
            nav('/home')
          }}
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
    </>
  )
}
