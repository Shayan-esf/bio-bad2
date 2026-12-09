import { EXIDX, isAssisted } from '@domains/exercises/lib/exercises.js'
import { currentDbLoad, entryAs } from '@domains/exercises/lib/dumbbells.js'
import { canonicalMuscle } from '@domains/exercises/lib/muscles.js'
import { bestWeightForEntry, metricRowsForEntry } from '@domains/workout/lib/history/history.js'
import { e1rmSeries } from '@domains/workout/lib/progression/onerm.js'
import { bodyweightKgOf, computeBalance } from '@domains/workout/lib/progression/structuralBalance.js'
import { DEFAULT_TEMPLATE_ID, EVALUATION_MODES, TEMPLATES } from '@domains/workout/lib/progression/structuralBalanceTemplates.js'
import { convertBodyWeight } from '@domains/workout/lib/progression/units.js'
import { hasCompletedWork, isWarmupRow } from '@domains/workout/lib/workout-model.js'
import { isoOf, startOfWeek } from '@shared/lib/i18n/format.js'

const PUSH = new Set(['chest', 'deltoids', 'triceps'])
const PULL = new Set(['upper-back', 'biceps', 'trapezius'])

function offsetDate(iso, days) {
  const date = new Date(`${iso}T12:00:00`)
  date.setDate(date.getDate() + days)
  return isoOf(date)
}

export function workoutWeekSummary(workouts, today, weekStart, weeksBack) {
  const start = offsetDate(isoOf(startOfWeek(today, weekStart)), -7 * weeksBack)
  const dates = Array.from({ length: 7 }, (_, index) => offsetDate(start, index))
  const priorStart = offsetDate(start, -7)
  const end = dates.at(-1)
  const comparableEnd = offsetDate(end > today ? today : end, -7)
  const byDay = new Map(dates.map(date => [date, { date, sets: 0, sessions: 0 }]))
  let priorSets = 0

  for (const workout of workouts) {
    if (!workout.d || workout.d < priorStart || workout.d > end || workout.d > today) continue
    const day = byDay.get(workout.d)
    if (!day && workout.d > comparableEnd) continue
    const sets = (workout.entries || []).reduce((total, entry) =>
      total + (entry.sets || []).filter(set => hasCompletedWork(set) && !isWarmupRow(set)).length, 0)
    if (day && sets > 0) {
      day.sets += sets
      day.sessions += 1
    } else if (!day) {
      priorSets += sets
    }
  }

  const days = [...byDay.values()]
  return {
    start,
    end,
    days,
    total: days.reduce((sum, day) => sum + day.sets, 0),
    sessions: days.reduce((sum, day) => sum + day.sessions, 0),
    priorSets,
    hasOlderWeeks: workouts.some(workout => workout.d && workout.d < start),
  }
}

export function recentStrengthInsights(S, records, today) {
  const recentFrom = offsetDate(today, -27)
  const previousFrom = offsetDate(today, -55)
  const comparisonWorkouts = []
  let push = 0
  let pull = 0

  for (const workout of S.workouts || []) {
    if (!workout.d || workout.d > today) continue
    if (workout.d >= previousFrom) comparisonWorkouts.push(workout)
    if (workout.d < recentFrom) continue
    for (const entry of workout.entries || []) {
      const sets = metricRowsForEntry(entry, 'reps').length
      if (sets === 0) continue
      const exercise = EXIDX[entry.id] || entry.muscleSnapshot
      const muscle = canonicalMuscle(exercise?.tg) || canonicalMuscle(exercise?.bp)
      if (PUSH.has(muscle)) push += sets
      if (PULL.has(muscle)) pull += sets
    }
  }

  const comparisonState = { ...S, workouts: comparisonWorkouts }
  let gain = null
  for (const record of records) {
    if (!record.best1rm || record.lastDate < recentFrom
      || !record.sessionHistory.some(session => session.date >= previousFrom && session.date < recentFrom)) continue
    let recent = 0
    let previous = 0
    for (const point of e1rmSeries(comparisonState, record.id)) {
      if (point.d >= recentFrom) recent = Math.max(recent, point.y)
      else previous = Math.max(previous, point.y)
    }
    if (!previous || !recent) continue
    const percent = Math.round((recent / previous - 1) * 100)
    if (percent > (gain?.percent ?? 0)) gain = { id: record.id, name: record.name, percent }
  }

  return { push, pull, gain }
}

export function chartPointsInRange(points, days, today) {
  if (!days) return points
  const start = offsetDate(today, 1 - days)
  return points.filter(point => {
    const date = point.d || (Number.isFinite(point.t) ? isoOf(new Date(point.t)) : '')
    return date >= start && date <= today
  })
}

export function strengthBalanceSummary(S) {
  const template = Object.hasOwn(TEMPLATES, S.balanceTemplate) ? TEMPLATES[S.balanceTemplate] : TEMPLATES[DEFAULT_TEMPLATE_ID]
  const results = computeBalance(S, template)
  const bodyweight = bodyweightKgOf(S)
  const byRole = new Map(results.map(result => [result.roleId, result]))
  const assessed = []
  const missing = []

  for (const role of template.roles) {
    const result = byRole.get(role.id)
    const { actualPct, targetPct } = result
    const isLoadRatio = role.evaluationMode === EVALUATION_MODES.LOAD_RATIO
    if (isLoadRatio && !role.anchorRoleId) continue
    const row = { ...result, label: role.label, difference: null, relative: null, measure: null }
    if (actualPct == null || !(targetPct > 0)) {
      missing.push(row)
      continue
    }
    if (role.evaluationMode === EVALUATION_MODES.REP_COUNT) {
      row.difference = result.current.r - targetPct
      row.relative = (actualPct - 100) / 100
      row.measure = 'reps'
    } else {
      const basis = isLoadRatio ? byRole.get(role.anchorRoleId).current.estKg : bodyweight
      row.difference = convertBodyWeight(basis * (actualPct - targetPct) / 100, 'kg', S.unit || 'kg')
      row.relative = (actualPct - targetPct) / targetPct
      row.measure = 'weight'
    }
    assessed.push(row)
  }

  return {
    template: template.label,
    rows: [...assessed, ...missing.sort((a, b) => Number(Boolean(b.current)) - Number(Boolean(a.current)))],
    assessed: assessed.length,
    reached: assessed.filter(row => row.status === 'balanced').length,
  }
}

export function weightedPersonalRecords(S, records) {
  const weights = new Map()
  for (const record of records) {
    if (record.bestWeight > 0 && !isAssisted(record.id)) {
      weights.set(record.id, { ...record, load: 0, recordDate: '', meaning: currentDbLoad(S, record.id) })
    }
  }

  for (const workout of S.workouts || []) {
    for (const entry of workout.entries || []) {
      const record = weights.get(entry.id)
      if (!record) continue
      const load = bestWeightForEntry(entryAs(entry, record.meaning))
      const date = workout.d || ''
      if (load > record.load || (load === record.load && date && (!record.recordDate || date < record.recordDate))) {
        record.load = load
        record.recordDate = date
      }
    }
  }
  return [...weights.values()].filter(record => record.load > 0)
    .sort((a, b) => b.load - a.load || b.best1rm - a.best1rm)
}
