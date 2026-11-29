import { effectiveRoutineIds, modeOf, workoutDay } from '@domains/workout/lib/history/history.js'
import { isWarmupRow } from '@domains/workout/lib/workout-model.js'
import { isoOf, startOfWeek } from '@shared/lib/i18n/format.js'

export function shortSession(entries, minutes, restSec = 90) {
  const rest = Number.isFinite(Number(restSec)) ? Math.max(0, Number(restSec)) : 90
  let remaining = minutes * 60 - 180
  const selected = []
  for (const entry of entries) {
    const mode = modeOf(entry.target || entry)
    const sets = []
    let workSets = 0
    for (const set of entry.sets || []) {
      const seconds = mode === 'cardio' ? (Number(set.min) || 5) * 60
        : mode === 'time' ? (Number(set.sec ?? entry.target?.sec) || 60) + rest
          : 60 + rest
      if (remaining < seconds || workSets === 2) break
      remaining -= seconds
      sets.push(set)
      if (!isWarmupRow(set)) workSets++
    }
    if (!workSets) break
    // A deliberately shortened session should not alter the routine's next prescription.
    selected.push({ ...entry, sets, noProg: true, target: { ...entry.target, sets: workSets } })
    if (remaining <= 0) break
  }
  return selected
}

export function activeWorkoutLimit(state, day) {
  const limit = state.assistantWorkoutLimit
  return limit?.from <= day && limit?.until >= day ? limit : null
}

export function makeUpSession(state, weekStart, today) {
  if (state.active || state.queue || state.scheduleMode === 'rotation') return null
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart + 'T12:00:00')
    date.setDate(date.getDate() + index)
    return isoOf(date)
  })
  const workouts = state.workouts || []
  const occupied = new Set(workouts.map(workoutDay))
  const free = days.find(day => day >= today && !occupied.has(day)
    && !state.dayPlan?.[day] && effectiveRoutineIds(state, day, today).length === 0)
  if (!free) return null
  for (const day of days.filter(day => day < today && !occupied.has(day)).reverse()) {
    const ids = effectiveRoutineIds(state, day, today)
    if (ids.length !== 1) continue
    const [id] = ids
    if (days.some(other => other !== day && effectiveRoutineIds(state, other, today).includes(id))) continue
    if (workouts.some(workout => workoutDay(workout) > day
      && (workout.routineId === id || workout.routineIds?.includes(id)))) continue
    return { from: day, to: free, id }
  }
  return null
}

export function workoutLimitProposal(text, day, weekStartDay) {
  if (!/(?:این\s*هفته|this week)/i.test(text) || !/(?:تمرین|workout|training)/i.test(text)) return null
  const normalized = text.replace(/[۰-۹٠-٩]/g, digit => String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(digit) % 10))
  const minutes = Number(normalized.match(/(?:حداکثر|at most|no more than|max(?:imum)?)\s*(\d+)\s*(?:دقیقه|min)/i)?.[1])
  if (!(minutes >= 10 && minutes <= 90)) return null
  const end = startOfWeek(day, weekStartDay)
  end.setDate(end.getDate() + 6)
  return { minutes, from: day, until: isoOf(end) }
}

export function sleepAndEffort(state) {
  const days = new Map()
  for (const workout of state.workouts || []) {
    const day = workoutDay(workout)
    const sleep = state.sleep?.[day]
    const minutes = Number(sleep?.totalMinutes ?? (Number(sleep?.mainMinutes) + (Number(sleep?.napMinutes) || 0)))
    if (!sleep?.recorded || !(minutes > 0) || !['peak', 'good', 'normal', 'tough'].includes(workout.feel)) continue
    days.set(day, { day, minutes, tough: days.get(day)?.tough || workout.feel === 'tough' })
  }
  const observations = [...days.values()].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 30)
  const lengths = observations.map(row => row.minutes).sort((a, b) => a - b)
  const pivot = lengths[Math.floor(lengths.length / 2)]
  const shorter = observations.filter(row => row.minutes < pivot)
  const longer = observations.filter(row => row.minutes >= pivot)
  return shorter.length >= 3 && longer.length >= 3 ? { pivot, shorter, longer } : null
}
