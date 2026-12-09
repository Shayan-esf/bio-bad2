import { useEffect, useMemo, useState } from 'react'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { findClientVisionRule, findTimedVisionRule } from '../lib/vision/rules.js'
import { getCachedVisionCatalog, loadVisionCatalog, resolveVisionRuleForExercise } from '../lib/vision/vision-catalog.js'
import { isSideSet } from '../lib/workout-model.js'
import { modeOf } from '../lib/history/history.js'

export function useVisionSetLog({ entry, entryIdx, ex, singleSet, onField, onToggle, onToggleSide }) {
  // Latch the starting index when opening. Updating done flags must not remount the camera.
  const [session, setSession] = useState(null)
  const [catalog, setCatalog] = useState(() => getCachedVisionCatalog())
  const firstPending = entry.sets.findIndex(set => !set.done)
  const activeSetIdx = session && session.entryIdx === entryIdx && session.entryId === entry.id ? session.setIdx : -1
  const mode = modeOf({ ...(entry.target || {}), id: entry.id })

  useEffect(() => {
    if (catalog || mode !== 'reps') return
    let alive = true
    loadVisionCatalog().then(loaded => {
      if (alive) setCatalog(loaded)
    })
    return () => { alive = false }
  }, [catalog, mode])

  const movementRule = useMemo(() => {
    const localizedName = exerciseNameFor(ex)
    if (mode === 'time') {
      return findTimedVisionRule(entry.id, ex?.n, ex) ??
        findTimedVisionRule(entry.id, localizedName, ex)
    }
    if (mode !== 'reps') return null
    const handTunedRule = findClientVisionRule(entry.id, ex?.n, ex) ??
      findClientVisionRule(entry.id, localizedName)
    return resolveVisionRuleForExercise({
      id: entry.id,
      name: localizedName || ex?.n,
      ex,
      handTunedRule,
      catalog,
    })
  }, [entry.id, ex, catalog, mode])

  const visionRule = (mode === 'reps' || mode === 'time') ? movementRule : null

  const setVisionModalOpen = open => setSession(open && firstPending >= 0
    ? { entryIdx, entryId: entry.id, setIdx: firstPending } : null)
  const handleVisionSetComplete = (summary, setIndex, { hasNext, side } = {}) => {
    const set = entry.sets[setIndex]
    if (!set || set.done || !visionRule) return
    const countVal = summary.isTimed ? (summary.completedSec ?? summary.completedReps) : summary.completedReps
    if (countVal < 1) return

    const { completedReps, completedSec, validReps, partialReps, averageRomPct, averageReferenceSimilarity, tempo, formScore, reps, correctedReps, isTimed } = summary
    const vision = {
      completedReps,
      ...(completedSec != null ? { completedSec } : {}),
      ...(isTimed ? { isTimed: true } : {}),
      correctedReps,
      validReps,
      partialReps,
      averageRomPct,
      tempo,
      formScore,
      repsCount: reps?.length || 0,
      ...(averageReferenceSimilarity != null ? { averageReferenceSimilarity } : {}),
    }

    if (isSideSet(set) && (side === 'L' || side === 'R')) {
      if (!set.sides?.[side]?.done) {
        onToggleSide?.(setIndex, side)
      }
      if (side === 'R') {
        onField(setIndex, 'vision', vision)
        if (singleSet) setSession(null)
      }
      return
    }

    if (isTimed) {
      onField(setIndex, 'sec', correctedReps ?? completedSec ?? completedReps)
    } else {
      onField(setIndex, 'r', correctedReps ?? completedReps)
    }
    onField(setIndex, 'vision', vision)
    if (singleSet) setSession(null)
    onToggle(setIndex, undefined, { visionContinues: hasNext })
  }

  return { visionModalOpen: activeSetIdx >= 0, setVisionModalOpen, visionRule, activeSetIdx, handleVisionSetComplete }
}
