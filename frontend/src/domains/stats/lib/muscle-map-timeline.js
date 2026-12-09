// Pure helpers for grouping workout history into N-day muscle map timeline buckets.
import { loadOfWorkouts } from '@domains/exercises/lib/muscles.js'
import { isoOf, todayISO } from '@shared/lib/i18n/format.js'

export const MUSCLE_TIMELINE_INTERVALS = [15, 30, 60, 90]
export const PHOTO_REMINDER_OPTIONS = [0, 15, 30, 60, 90]

function parseISO(iso) {
  if (!iso || typeof iso !== 'string') return null
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return null
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0)
}

function addDays(date, delta) {
  const d = new Date(date.getTime())
  d.setDate(d.getDate() + delta)
  return d
}

function diffDays(later, earlier) {
  return Math.round((later.getTime() - earlier.getTime()) / 86400000)
}

function workoutISO(w) {
  if (!w) return null
  if (typeof w.d === 'string' && /^\d{4}-\d{2}-\d{2}/.test(w.d)) return w.d.slice(0, 10)
  if (typeof w.start === 'number' && Number.isFinite(w.start)) return isoOf(new Date(w.start))
  return null
}

function hasEffectiveSets(w) {
  if (!w || !Array.isArray(w.entries) || !w.entries.length) return false
  return w.entries.some(e =>
    Array.isArray(e?.sets) && e.sets.some(s => s && s.done && s.type !== 'warmup' && !s.w)
  )
}

/**
 * Groups workouts into consecutive `intervalDays`-day windows counting backward from `anchorISO`
 * (defaults to today). Only windows with at least one workout that has completed work sets
 * are returned, newest first.
 */
export function buildMuscleMapTimeline(workouts = [], intervalDays = 15, anchorISO = todayISO()) {
  const span = Math.max(1, Math.min(365, Math.round(Number(intervalDays) || 15)))
  const anchorDate = parseISO(anchorISO) || parseISO(todayISO())
  if (!anchorDate || !Array.isArray(workouts) || workouts.length === 0) return []

  const bucketMap = new Map()

  for (const w of workouts) {
    if (!hasEffectiveSets(w)) continue
    const iso = workoutISO(w)
    const d = parseISO(iso)
    if (!d) continue

    const age = diffDays(anchorDate, d)
    if (age < 0) continue

    const bucketIndex = Math.floor(age / span)
    if (!bucketMap.has(bucketIndex)) {
      const endDate = addDays(anchorDate, -(bucketIndex * span))
      const startDate = addDays(endDate, -(span - 1))
      bucketMap.set(bucketIndex, {
        index: bucketIndex,
        startISO: isoOf(startDate),
        endISO: isoOf(endDate),
        workouts: [],
      })
    }
    bucketMap.get(bucketIndex).workouts.push(w)
  }

  return [...bucketMap.values()]
    .sort((a, b) => a.index - b.index)
    .map(bucket => {
      const load = loadOfWorkouts(bucket.workouts)
      const totalSets = Object.values(load).reduce((sum, v) => sum + v, 0)
      return {
        id: `${bucket.startISO}_${bucket.endISO}_${span}`,
        index: bucket.index,
        startISO: bucket.startISO,
        endISO: bucket.endISO,
        intervalDays: span,
        sessionsCount: bucket.workouts.length,
        load,
        totalSets,
      }
    })
    .filter(b => b.totalSets > 0)
}
