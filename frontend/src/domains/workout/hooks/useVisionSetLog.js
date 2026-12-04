import { useMemo, useState } from 'react'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { findClientVisionRule } from '../lib/vision/rules.js'
import { isSideSet } from '../lib/workout-model.js'
import { modeOf } from '../lib/history/history.js'

export function useVisionSetLog({ entry, entryIdx, ex, singleSet, onField, onToggle }) {
  // Latch the starting index when opening. Updating done flags must not remount the camera.
  const [session, setSession] = useState(null)
  const firstPending = entry.sets.findIndex(set => !set.done)
  const activeSetIdx = session && session.entryIdx === entryIdx && session.entryId === entry.id ? session.setIdx : -1
  const mode = modeOf({ ...(entry.target || {}), id: entry.id })
  const movementRule = useMemo(() => findClientVisionRule(entry.id, ex?.n, ex) ??
    findClientVisionRule(entry.id, exerciseNameFor(ex)), [entry.id, ex])
  const visionRule = mode === 'reps' && !entry.sets.some(set => !set.done && isSideSet(set)) ? movementRule : null

  const setVisionModalOpen = open => setSession(open && firstPending >= 0
    ? { entryIdx, entryId: entry.id, setIdx: firstPending } : null)
  const handleVisionSetComplete = (summary, setIndex, { hasNext }) => {
    const set = entry.sets[setIndex]
    if (!set || set.done || !visionRule || summary.completedReps < 1) return
    const { completedReps, validReps, partialReps, averageRomPct, tempo, formScore, reps, correctedReps } = summary
    const vision = { completedReps, correctedReps, validReps, partialReps, averageRomPct, tempo, formScore, repsCount: reps.length }
    onField(setIndex, 'r', correctedReps ?? completedReps)
    onField(setIndex, 'vision', vision)
    if (singleSet) setSession(null)
    onToggle(setIndex, undefined, { visionContinues: hasNext })
  }

  return { visionModalOpen: activeSetIdx >= 0, setVisionModalOpen, visionRule, activeSetIdx, handleVisionSetComplete }
}
