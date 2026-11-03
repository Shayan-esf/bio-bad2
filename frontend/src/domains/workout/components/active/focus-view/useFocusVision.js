import { useMemo, useState } from 'react'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { findClientVisionRule } from '@domains/workout/lib/vision/rules.js'
import { api } from '@shared/api/api.js'

/* The camera coach for this exercise: whether it has a rule at all, the modal's open state, and
   what happens when a set is completed through it — the counted reps and the rep-by-rep summary
   are written to the set, then mirrored to the server for the session log. */
export function useFocusVision({ entry, ex, set, setIdx, S, onField, complete }) {
  const [visionModalOpen, setVisionModalOpen] = useState(false)
  const visionRule = useMemo(() => {
    return findClientVisionRule(entry.id, ex?.n || '', ex)
  }, [entry.id, ex])

  const handleVisionSetComplete = async (summary, completedSetIdx) => {
    const targetSetIdx = typeof completedSetIdx === 'number' ? completedSetIdx : setIdx
    setVisionModalOpen(false)
    if (summary.completedReps > 0) {
      onField(targetSetIdx, 'r', summary.completedReps)
    }
    onField(targetSetIdx, 'vision', {
      completedReps: summary.completedReps,
      validReps: summary.validReps ?? summary.completedReps,
      partialReps: summary.partialReps ?? 0,
      averageRomPct: summary.averageRomPct,
      tempo: summary.tempo,
      formScore: summary.formScore || Math.round(summary.averageRomPct || 90),
      repsCount: (summary.reps || []).length,
    })
    // Only call complete() on the last set (modal closes on done screen)
    const isLastSet = completedSetIdx >= entry.sets.length - 1
    if (isLastSet) complete()
    try {
      await api('/api/vision/session-log', {
        method: 'POST',
        body: JSON.stringify({
          workoutId: S.active?.id || 'workout',
          exerciseId: entry.id,
          exerciseName: exerciseNameFor(ex),
          rulesId: visionRule?.id,
          setIndex: targetSetIdx,
          targetReps: entry.sets[targetSetIdx]?.r || entry.target?.r || 10,
          weight: set.w || 0,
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
            targetReps: entry.sets[targetSetIdx]?.r || entry.target?.r || 10,
          },
        }),
      })
    } catch (err) {
      console.warn('[FocusView] Telemetry log failed:', err)
    }
  }

  const openVision = () => setVisionModalOpen(true)
  const closeVision = () => setVisionModalOpen(false)

  return { visionModalOpen, visionRule, handleVisionSetComplete, openVision, closeVision }
}
