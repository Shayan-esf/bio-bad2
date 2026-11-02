import { t, dateLocale } from '@shared/lib/i18n/i18n.js'
import { isoOf, DAYS } from '@shared/lib/i18n/format.js'
import { effectiveRoutines, workoutDay } from '@domains/workout/lib/history/history.js'

/**
 * Format an ISO date (e.g. "2026-11-03") into human readable date: "سه‌شنبه ۱۲ آبان"
 */
export function formatSubstitutedDate(iso) {
  if (!iso) return ''
  try {
    const d = new Date(iso + 'T12:00:00')
    const weekday = t(DAYS[d.getDay()])
    const formatted = d.toLocaleDateString(dateLocale(), {
      day: 'numeric',
      month: 'long',
    })
    return `${weekday} ${formatted}`
  } catch {
    return iso
  }
}

/**
 * Finds whether the planned routine(s) for a given date (`iso`) were already performed
 * on a different day in the week or cycle (e.g., user went on Tuesday instead of Monday).
 */
export function findRoutineSubstitution({ S, iso, routines = null, wkStart = null }) {
  if (!S || !iso) return null

  const plannedRoutines = routines || effectiveRoutines(S, iso)
  if (!plannedRoutines || plannedRoutines.length === 0) return null

  // If a workout was already logged ON this exact date that covers any of these routines, it's not substituted
  const workoutsOnIso = (S.workouts || []).filter(w => workoutDay(w) === iso)
  const isDirectlyDone = workoutsOnIso.some(w => {
    const rids = Array.isArray(w.routineIds) ? w.routineIds : (w.routineId ? [w.routineId] : [])
    return plannedRoutines.some(pr => rids.includes(pr.id) || (pr.name && w.name === pr.name))
  })
  if (isDirectlyDone) return null

  // Calculate week bounds if wkStart is provided
  let startIso = null
  let endIso = null
  if (wkStart) {
    const d0 = new Date(wkStart)
    const d6 = new Date(wkStart)
    d6.setDate(d0.getDate() + 6)
    startIso = isoOf(d0)
    endIso = isoOf(d6)
  }

  // Look for a workout in S.workouts logged on a different date (in the same week or within +/- 6 days)
  const workouts = S.workouts || []
  for (const w of workouts) {
    const wDate = workoutDay(w)
    if (!wDate || wDate === iso) continue

    // Check bounds if week is known
    if (startIso && endIso) {
      if (wDate < startIso || wDate > endIso) continue
    } else {
      // Fallback: within 6 days difference
      const diffDays = Math.abs((new Date(wDate).getTime() - new Date(iso).getTime()) / 86400000)
      if (diffDays > 6) continue
    }

    const rids = Array.isArray(w.routineIds) ? w.routineIds : (w.routineId ? [w.routineId] : [])
    const matchedRoutine = plannedRoutines.find(pr => rids.includes(pr.id) || (pr.name && w.name === pr.name))

    if (matchedRoutine) {
      return {
        isSubstituted: true,
        routine: matchedRoutine,
        routineName: matchedRoutine.name,
        targetIso: iso,
        substitutedIso: wDate,
        substitutedDateLabel: formatSubstitutedDate(wDate),
        workout: w,
      }
    }
  }

  return null
}
