import { t, dateLocale, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { isoOf, DAYS, startOfWeek, weekStartOf, SATURDAY } from '@shared/lib/i18n/format.js'
import { effectiveRoutines, effectiveRoutineIds, workoutDay } from '@domains/workout/lib/history/history.js'
import { pinState } from '@domains/sync/lib/queue.js'

function normalizeText(str) {
  if (!str || typeof str !== 'string') return ''
  return str
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[ي]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .toLowerCase()
    .trim()
}

export function workoutMatchesRoutine(w, pr) {
  if (!w || !pr) return false
  const rids = Array.isArray(w.routineIds) ? w.routineIds : (w.routineId ? [w.routineId] : [])
  if (rids.includes(pr.id)) return true
  const entryRids = (w.entries || []).map(e => e.rid).filter(Boolean)
  if (entryRids.includes(pr.id)) return true

  if (!pr.name || !w.name) return false
  if (w.name === pr.name) return true

  const pName = normalizeText(pr.name)
  const wName = normalizeText(w.name)
  if (pName === wName) return true
  if (wName.includes(pName) || pName.includes(wName)) return true

  // Persian ordinal normalization: سوم <-> 3, دوم <-> 2, اول <-> 1, چهارم <-> 4, پنجم <-> 5, ششم <-> 6, هفتم <-> 7
  const ordinals = [
    [/اول|یک|1/g, '1'],
    [/دوم|دو|2/g, '2'],
    [/سوم|سه|3/g, '3'],
    [/چهارم|چهار|4/g, '4'],
    [/پنجم|پنج|5/g, '5'],
    [/ششم|شش|6/g, '6'],
    [/هفتم|هفت|7/g, '7'],
  ]
  let pNorm = pName
  let wNorm = wName
  for (const [re, digit] of ordinals) {
    pNorm = pNorm.replace(re, digit)
    wNorm = wNorm.replace(re, digit)
  }
  return pNorm === wNorm || wNorm.includes(pNorm) || pNorm.includes(wNorm)
}

/** Returns the workout that completed a routine anywhere in the same plan week. */
export function completedRoutineWorkoutInWeek(S, routine, iso, wkStart = null) {
  if (!S || !routine || !iso) return null
  const ws = baseLang(getLang()) === 'fa' && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const start = wkStart ? new Date(wkStart) : startOfWeek(iso, ws)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  const startIso = isoOf(start)
  const endIso = isoOf(end)
  return (S.workouts || []).find(w => {
    const day = workoutDay(w)
    return day >= startIso && day <= endIso && workoutMatchesRoutine(w, routine)
  }) || null
}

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
    return plannedRoutines.some(pr => workoutMatchesRoutine(w, pr))
  })
  if (isDirectlyDone) return null

  // Only the week that owns `iso` takes part. A session from an earlier week is history, not a
  // stand-in for this one — and a workout logged on a rest day is only a substitute when it
  // actually matches a planned routine. Same first weekday the Today strip and the Plan rows use.
  const ws = baseLang(getLang()) === 'fa' && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const start = wkStart ? new Date(wkStart) : startOfWeek(iso, ws)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  const startIso = isoOf(start)
  const endIso = isoOf(end)

  for (const w of S.workouts || []) {
    const wDate = workoutDay(w)
    if (!wDate || wDate === iso) continue
    if (wDate < startIso || wDate > endIso) continue

    const matchedRoutine = plannedRoutines.find(pr => workoutMatchesRoutine(w, pr))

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

/**
 * Calculates planned sessions per week based on the user's workout plan program.
 * Always prioritizes the actual configured plan sessions (e.g. 4 routines or 4 scheduled days)
 * over temporary daily shifts, overrides, or substitutions.
 */
export function computePlannedSessionsPerWeek(S, wkStart = null) {
  if (!S) return 0

  // 1. Target sessions configured in weekly workout plan routines
  const routineCount = Array.isArray(S.routines)
    ? S.routines.filter(r => r && (r.ex?.length || r.exercises?.length || r.name)).length
    : 0

  // 2. Days assigned with routines in the weekly schedule (S.week)
  const ownDays = Object.values(S.week || {}).filter(ids =>
    [].concat(ids || []).filter(id => (S.routines || []).some(r => r.id === id)).length
  ).length

  // 3. Rotation or coach queue session count
  const qCount = (Array.isArray(S.queue?.ids) ? S.queue.ids.length : 0) ||
    (Array.isArray(S.rotation?.sequence) ? S.rotation.sequence.length : 0)

  // 4. Target weekly sessions explicitly set in profile / questionnaire
  const targetSessions = Number(S.targetWeeklySessions || S.profile?.workoutDaysPerWeek || 0)

  // The weekly plan target represents the actual number of sessions configured in the program.
  // If the plan has 4 sessions (e.g. 4 routines or 4 scheduled days), progress must evaluate against 4.
  const planSessions = Math.max(ownDays, routineCount, qCount)
  if (planSessions > 0) return Math.min(7, planSessions)

  if (targetSessions > 0) return Math.min(7, targetSessions)

  // Fallback: scan 7 calendar days of the week (do not exclude substituted days from target)
  if (wkStart) {
    let daysWithPlan = 0
    for (let i = 0; i < 7; i++) {
      const d = new Date(wkStart)
      d.setDate(wkStart.getDate() + i)
      const iso = isoOf(d)
      if (effectiveRoutineIds(S, iso).length > 0) {
        daysWithPlan++
      }
    }
    if (daysWithPlan > 0) return Math.min(7, daysWithPlan)
  }

  return 4
}

/**
 * Returns true only if the day has an explicit override in S.dayPlan that actually
 * changes the planned routine(s) from the weekly schedule (S.week).
 */
export function isDayPlanOverridden(S, iso) {
  if (!S || !iso || S.dayPlan?.[iso] === undefined) return false
  const ovr = S.dayPlan[iso]
  if (pinState(S, ovr) === 'done') return false

  const wd = new Date(iso + 'T12:00:00').getDay()
  const baseIds = [].concat(S.week?.[wd] || []).filter(id => (S.routines || []).some(r => r.id === id))
  const effIds = effectiveRoutineIds(S, iso)
  if (baseIds.length !== effIds.length) return true
  return baseIds.some((id, idx) => id !== effIds[idx])
}

