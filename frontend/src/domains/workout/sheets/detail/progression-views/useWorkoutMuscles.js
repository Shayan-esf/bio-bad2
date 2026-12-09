import { useMemo, useState } from 'react'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { loadOfWorkouts, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'

/* The muscle tab's world: how the session's load split across muscles, and which exercises the
   tapped muscle came from. */
export function useWorkoutMuscles({ w }) {
  const [selectedMuscle, setSelectedMuscle] = useState(null)
  const loadMap = useMemo(() => loadOfWorkouts([w]), [w])

  const muscleList = useMemo(() => {
    const totalLoad = Object.values(loadMap || {}).reduce((sum, v) => sum + (v || 0), 0)
    return Object.entries(loadMap || {})
      .filter(([, sets]) => sets > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([slug, sets]) => {
        const pct = totalLoad > 0 ? Math.round((sets / totalLoad) * 100) : 0
        return {
          slug,
          name: t(MUSCLE_NAME[slug] || slug),
          sets: Math.round(sets * 10) / 10,
          pct,
          isHigh: pct >= 25,
        }
      })
  }, [loadMap])

  const exercisesForSelectedMuscle = useMemo(() => {
    if (!selectedMuscle) return []
    return (w.entries || []).filter(entry => {
      const ex = EXIDX[entry.id]
      if (!ex) return false
      if (ex.muscle === selectedMuscle) return true
      if (Array.isArray(ex.secondaryMuscles) && ex.secondaryMuscles.includes(selectedMuscle)) return true
      return false
    })
  }, [w, selectedMuscle])

  return { selectedMuscle, setSelectedMuscle, loadMap, muscleList, exercisesForSelectedMuscle }
}
