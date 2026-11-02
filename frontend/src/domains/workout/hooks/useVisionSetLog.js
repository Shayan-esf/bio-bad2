import { useMemo, useState } from 'react'
import { api } from '@shared/api/api.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { findClientVisionRule } from '../lib/vision/rules.js'

/**
 * The camera coach of one exercise: which rule applies, which set the coach is watching, whether
 * its modal is open, and what a finished set writes back — the reps, the vision payload on the
 * row, the tick, and the session log the coach's own dashboard reads.
 */
export function useVisionSetLog({ S, entry, entryIdx, ex, onField, onToggle }) {
  const [visionModalOpen, setVisionModalOpen] = useState(false)
  const visionRule = useMemo(() => findClientVisionRule(entry.id, ex?.n || '', ex), [entry.id, ex])
  const activeSetIdx = useMemo(() => {
    const idx = entry.sets.findIndex(s => !s.done)
    return idx >= 0 ? idx : 0
  }, [entry.sets])

  const handleVisionSetComplete = async summary => {
    setVisionModalOpen(false)
    if (summary.completedReps > 0) {
      onField(activeSetIdx, 'r', summary.completedReps)
    }
    onField(activeSetIdx, 'vision', {
      completedReps: summary.completedReps,
      validReps: summary.validReps ?? summary.completedReps,
      partialReps: summary.partialReps ?? 0,
      averageRomPct: summary.averageRomPct,
      tempo: summary.tempo,
      formScore: summary.formScore || Math.round(summary.averageRomPct || 90),
      repsCount: (summary.reps || []).length,
    })
    if (!entry.sets[activeSetIdx]?.done) {
      onToggle(activeSetIdx)
    }
    try {
      await api('/api/vision/session-log', {
        method: 'POST',
        body: JSON.stringify({
          workoutId: S.active?.id || 'workout',
          exerciseId: entry.id,
          exerciseName: exerciseNameFor(ex),
          rulesId: visionRule?.id,
          setIndex: activeSetIdx,
          targetReps: entry.sets[activeSetIdx]?.r || entry.target?.r || 10,
          weight: entry.sets[activeSetIdx]?.w || 0,
          unit: S.unit,
          completedReps: summary.completedReps,
          validReps: summary.validReps ?? summary.completedReps,
          partialReps: summary.partialReps ?? 0,
          formScore: summary.formScore || Math.round(summary.averageRomPct || 90),
          averageRomPct: summary.averageRomPct,
          tempo: summary.tempo,
          reps: summary.reps || [],
          plannedExercise: {
            exerciseId: entry.id,
            nameFa: exerciseNameFor(ex),
            rulesId: visionRule?.id,
            targetReps: entry.sets[activeSetIdx]?.r || entry.target?.r || 10,
          },
        }),
      })
    } catch (err) {
      console.warn('[Workout] Vision telemetry error:', err)
    }
  }

  return { visionModalOpen, setVisionModalOpen, visionRule, activeSetIdx, handleVisionSetComplete }
}
