import { useEffect } from 'react'
import { finishWorkout, exitWorkoutEdit, finishWorkoutSheet } from '@app/sheets.jsx'

/**
 * Leaving the screen. The weights logged in this session are written to the profile's per-exercise
 * memory on the way out — on unmount as well as through Finish/Exit, so a back gesture keeps them.
 * Pause and resume shift the session's own clock around the break.
 */
export function useWorkoutSession({ update, editing, nav, discardWorkout }) {
  const syncActiveWeights = () => {
    update(s => {
      if (!s.active?.entries) return
      if (!s.exWeights) s.exWeights = {}
      const today = s.active.d || new Date().toISOString().slice(0, 10)
      s.active.entries.forEach(e => {
        if (!e?.id || !Array.isArray(e.sets)) return
        const validSets = e.sets.filter(set => Number(set.w) > 0)
        const lastW = validSets.at(-1)?.w
        if (lastW > 0) {
          s.exWeights[e.id] = { w: Number(lastW), d: today }
        }
      })
    })
  }

  useEffect(() => {
    return () => {
      syncActiveWeights()
    }
  }, [])

  const finishNow = () => {
    syncActiveWeights()
    editing ? finishWorkout() : finishWorkoutSheet({ onDiscard: discardWorkout })
  }
  const exitScreen = () => {
    syncActiveWeights()
    editing ? exitWorkoutEdit() : nav('/home')
  }

  const handlePause = () => {
    update(s => {
      if (s.active && !s.active.pausedAt) {
        s.active.pausedAt = Date.now()
      }
    })
  }

  const handleResume = () => {
    update(s => {
      if (s.active && s.active.pausedAt) {
        const pauseDuration = Date.now() - s.active.pausedAt
        s.active.start = (s.active.start || Date.now()) + pauseDuration
        delete s.active.pausedAt
      }
    })
  }

  return { syncActiveWeights, finishNow, exitScreen, handlePause, handleResume }
}
