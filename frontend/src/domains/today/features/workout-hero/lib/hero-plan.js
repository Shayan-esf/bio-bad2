import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { t, exerciseNameFor } from '@shared/lib/i18n/i18n.js'

const DEFAULT_REST_SEC = 90
const DEFAULT_REPS = '۱۰-۱۲'

// Flattens today's planned routines into the rows the preview renders: resolved name and
// definition, planned sets/reps/weight, and rest between sets.
export function buildRoutineExercises(todayRoutines, routine, restSecDefault) {
  const activeList = todayRoutines.length > 0 ? todayRoutines : (routine ? [routine] : [])
  if (!activeList.length) return []

  const list = []
  activeList.forEach(r => {
    ;(r.ex || []).forEach(item => {
      const def = EXIDX[item.id]
      const name = def ? exerciseNameFor(def) : (item.name || item.id)

      const sets = Array.isArray(item.sets)
        ? (item.sets.length || 3)
        : (typeof item.sets === 'number' && item.sets > 0
            ? item.sets
            : (Number(item.targetSets) || 3))

      let reps = item.reps || item.targetReps || null
      if (!reps && Array.isArray(item.sets) && item.sets[0]?.r) {
        const minR = Math.min(...item.sets.map(s => Number(s?.r) || 0).filter(r => r > 0))
        const maxR = Math.max(...item.sets.map(s => Number(s?.r) || 0).filter(r => r > 0))
        if (minR > 0 && maxR > 0) {
          reps = minR === maxR ? `${minR}` : `${minR}-${maxR}`
        }
      }
      if (!reps) reps = DEFAULT_REPS

      let weight = null
      if (item.weight != null && Number(item.weight) > 0) {
        weight = Number(item.weight)
      } else if (Array.isArray(item.sets)) {
        const found = item.sets.find(s => s && Number(s.w) > 0)
        if (found) weight = Number(found.w)
      }

      const restSec = Number(item.restSec) > 0 ? Number(item.restSec) : (restSecDefault || DEFAULT_REST_SEC)

      list.push({
        id: item.id,
        name,
        def,
        rawItem: item,
        sets,
        reps,
        weight,
        restSec,
        bp: def?.bp || null,
        tg: def?.tg || null,
        eq: def?.eq || null,
      })
    })
  })
  return list
}

// Estimated total workout duration: set work time + rest per set, plus a transition per exercise.
export function estimateWorkoutMinutes(exercises) {
  if (!exercises.length) return 0
  let totalSec = 0
  exercises.forEach((ex, idx) => {
    const sets = ex.sets || 3
    const rest = ex.restSec || DEFAULT_REST_SEC
    const workSec = 45 // avg set work duration
    totalSec += sets * (workSec + rest)
    if (idx > 0) {
      totalSec += 60 // 1 minute transition between exercises
    }
  })
  return Math.max(5, Math.round(totalSec / 60))
}

export function countPlannedSets(exercises, fallbackCount) {
  if (exercises.length > 0) {
    return exercises.reduce((sum, e) => sum + (e.sets || 3), 0)
  }
  return fallbackCount || 0
}

// Key targeted muscles for a quick glance, capped at four chips.
export function collectFocusMuscles(exercises) {
  const set = new Set()
  exercises.forEach(ex => {
    if (ex.def?.tg) set.add(t(ex.def.tg))
    else if (ex.bp) set.add(t(ex.bp))
  })
  return Array.from(set).slice(0, 4)
}
