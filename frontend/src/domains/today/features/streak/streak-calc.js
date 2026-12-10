import { weekStartOf, weekKey, isoOf, SATURDAY } from '@shared/lib/i18n/format.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { effectiveRoutineIds, workoutDay } from '../../../workout/lib/history/history.js'
import { findRoutineSubstitution } from '../week-strip/lib/routine-substitution.js'

/**
 * Returns a calendar month key for grouping.
 * In Persian mode (isFa), returns Solar Hijri 'YYYY-MM' (e.g. '1405-08' for Aban 1405).
 * In standard mode, returns Gregorian ISO 'YYYY-MM' (e.g. '2026-10').
 */
export function getMonthKey(dateInput, isFa = false) {
  const d = dateInput instanceof Date ? dateInput : new Date(typeof dateInput === 'string' ? dateInput + 'T12:00:00' : dateInput)
  if (isFa) {
    const p = getPersianDate(d)
    return `${p.year}-${String(p.month).padStart(2, '0')}`
  }
  const iso = isoOf(d)
  return iso.slice(0, 7)
}

/**
 * Computes previous month key given 'YYYY-MM' format.
 */
export function getPreviousMonthKey(monthKey) {
  if (!monthKey || typeof monthKey !== 'string') return ''
  const [yearStr, monthStr] = monthKey.split('-')
  let year = parseInt(yearStr, 10)
  let month = parseInt(monthStr, 10)
  if (month === 1) {
    month = 12
    year -= 1
  } else {
    month -= 1
  }
  return `${year}-${String(month).padStart(2, '0')}`
}

const FREEZE_ALLOWANCE = 2

function daysBetween(from, to) {
  return Math.round((new Date(to + 'T12:00:00') - new Date(from + 'T12:00:00')) / 86400000)
}

function missedSessions(S, from, until, todayIso) {
  const missed = []
  const cursor = new Date(from + 'T12:00:00')
  cursor.setDate(cursor.getDate() + 1)
  for (let iso = isoOf(cursor); iso < until; iso = isoOf(cursor)) {
    if (effectiveRoutineIds(S, iso, todayIso).length && !findRoutineSubstitution({ S, iso })) {
      missed.push(iso)
      if (missed.length > FREEZE_ALLOWANCE) break
    }
    cursor.setDate(cursor.getDate() + 1)
  }
  return missed
}

export function calculateTargetStreak({ S, today = new Date(), plannedPerWeek = 0 }) {
  const isFa = baseLang(getLang()) === 'fa'
  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)


  // Weekly target: at least 1, defaults to plannedPerWeek or 3
  const target = Math.max(1, plannedPerWeek || 3)
  // Monthly target: target * 4 (e.g. 12-20 workouts/month)
  const targetMonth = Math.max(4, target * 4)

  const todayDate = today instanceof Date ? today : new Date(today)
  const todayIso = isoOf(todayDate)
  const currentMonthKey = getMonthKey(todayDate, isFa)

  const workouts = (Array.isArray(S?.workouts) ? S.workouts : []).flatMap(workout => {
    const d = workoutDay(workout)
    return d && d <= todayIso ? [{ ...workout, d }] : []
  })
  const sortedDates = [...new Set(workouts.map(workout => workout.d))].sort()

  // Empty state if user has no workouts
  if (!workouts.length) {
    return {
      sessionStreak: 0,
      isSessionStreakActive: false,
      streakWeeks: 0,
      streakMonths: 0,
      totalStreakSessions: 0,
      target,
      targetMonth,
      doneThisWeek: 0,
      doneThisMonth: 0,
      freezesUsedThisMonth: 0,
      freezesRemainingThisMonth: FREEZE_ALLOWANCE,
      freezeShieldActive: false,
      daysSinceLastWorkout: null,
      frozenDays: [],
      history: [],
      recentSessionChain: [],
      isThisWeekDone: false,
      isThisMonthDone: false,
      streakState: 'empty',
    }
  }

  // A dated plan determines misses. Without one, keep the workout cadence fallback.
  const routineIds = new Set((S?.routines || []).map(routine => routine?.id).filter(Boolean))
  const hasSchedule = Object.values(S?.week || {}).flat().some(id => routineIds.has(id))
    || Object.values(S?.dayPlan || {}).some(id => routineIds.has(id))
  let recentSessionChain = []
  let frozenDays = []
  const monthFreezes = new Map()
  const planState = hasSchedule ? { ...S, workouts } : S
  const lastWorkoutIso = sortedDates.at(-1)
  const daysSinceLastWorkout = daysBetween(lastWorkoutIso, todayIso)

  const addFreezesForDates = (dates) => {
    const added = new Map()
    for (const mIso of dates) {
      const mk = getMonthKey(mIso, isFa)
      const nextCount = (monthFreezes.get(mk) || 0) + (added.get(mk) || 0) + 1
      if (nextCount > FREEZE_ALLOWANCE) return false
      added.set(mk, (added.get(mk) || 0) + 1)
    }
    for (const [mk, cnt] of added) {
      monthFreezes.set(mk, (monthFreezes.get(mk) || 0) + cnt)
    }
    frozenDays.push(...dates)
    return true
  }

  const completedRestDays = Math.max(0, daysSinceLastWorkout - 1)
  const pendingMisses = hasSchedule ? missedSessions(planState, lastWorkoutIso, todayIso, todayIso) : []
  const pendingFreezeCount = hasSchedule
    ? pendingMisses.length
    : Number(completedRestDays >= 4) + Number(completedRestDays >= 8) + Number(completedRestDays >= 15)

  let streakBroken = false
  if (hasSchedule) {
    streakBroken = !addFreezesForDates(pendingMisses)
  } else {
    if (pendingFreezeCount > FREEZE_ALLOWANCE) {
      streakBroken = true
    } else if (pendingFreezeCount > 0) {
      monthFreezes.set(currentMonthKey, pendingFreezeCount)
    }
  }

  if (!streakBroken) {
    recentSessionChain.push({ d: lastWorkoutIso, gap: 0, status: 'active' })
    for (let i = sortedDates.length - 2; i >= 0; i--) {
      const curr = sortedDates[i]
      const next = sortedDates[i + 1]
      const gap = daysBetween(curr, next)
      if (!hasSchedule && gap > 3) break
      const misses = hasSchedule ? missedSessions(planState, curr, next, todayIso) : []
      if (hasSchedule && !addFreezesForDates(misses)) break
      recentSessionChain[recentSessionChain.length - 1].gap = gap
      recentSessionChain.push({ d: curr, gap: 0, status: 'connected' })
    }
    frozenDays.sort()
  }

  const freezesUsedThisMonth = monthFreezes.get(currentMonthKey) || 0

  const sessionStreak = recentSessionChain.length
  const isSessionStreakActive = sessionStreak > 0
  const freezeShieldActive = isSessionStreakActive && pendingFreezeCount > 0

  // --- PART 2: Monthly Target Streak & Continuity (بازه ۱ ماهه) ---
  const workoutsByMonth = new Map()
  workouts.forEach(w => {
    if (!w?.d) return
    const mKey = getMonthKey(w.d, isFa)
    workoutsByMonth.set(mKey, (workoutsByMonth.get(mKey) || 0) + 1)
  })

  const doneThisMonth = workoutsByMonth.get(currentMonthKey) || 0
  const isThisMonthDone = doneThisMonth >= targetMonth

  let streakMonths = 0
  if (isThisMonthDone) {
    streakMonths = 1
  }

  // Walk backwards month by month
  const earliestMonthKey = sortedDates[0] ? getMonthKey(sortedDates[0], isFa) : null
  let prevMonthKey = getPreviousMonthKey(currentMonthKey)
  for (let m = 1; m <= 24; m++) {
    if (!prevMonthKey || (earliestMonthKey && prevMonthKey < earliestMonthKey)) {
      break
    }
    const count = workoutsByMonth.get(prevMonthKey) || 0
    if (count >= targetMonth) {
      streakMonths++
    } else {
      break
    }
    prevMonthKey = getPreviousMonthKey(prevMonthKey)
  }

  // --- PART 3: Weekly Target Streak (هفته‌های متوالی) ---
  const workoutsByWeek = new Map()
  workouts.forEach(w => {
    if (!w?.d) return
    const wk = weekKey(w.d, ws)
    workoutsByWeek.set(wk, (workoutsByWeek.get(wk) || 0) + 1)
  })

  const frozenByWeek = new Map()
  frozenDays.forEach(d => {
    const wk = weekKey(d, ws)
    frozenByWeek.set(wk, (frozenByWeek.get(wk) || 0) + 1)
  })

  // Current week metrics
  const currentWkKey = weekKey(todayIso, ws)
  const doneThisWeek = workoutsByWeek.get(currentWkKey) || 0
  const isThisWeekDone = doneThisWeek >= target

  let streakWeeks = 0
  let priorCompletedWeeks = 0
  let bridgedWeeks = 0
  let totalStreakSessions = doneThisWeek
  const history = []

  // Earliest week the user actually worked out
  const earliestWorkoutIso = sortedDates[0]
  const earliestWeekKey = earliestWorkoutIso ? weekKey(earliestWorkoutIso, ws) : null

  // Current week in history
  if (isThisWeekDone) {
    streakWeeks++
    history.push({
      weekKey: currentWkKey,
      count: doneThisWeek,
      target,
      status: 'completed',
      isCurrentWeek: true,
      date: new Date(todayDate),
    })
  } else {
    history.push({
      weekKey: currentWkKey,
      count: doneThisWeek,
      target,
      status: 'in_progress',
      isCurrentWeek: true,
      date: new Date(todayDate),
    })
  }

  const walker = new Date(todayDate)
  walker.setDate(walker.getDate() - 7)

  for (let i = 1; i <= 52; i++) {
    const wk = weekKey(isoOf(walker), ws)
    if (wk < earliestWeekKey) break

    const count = workoutsByWeek.get(wk) || 0
    const frozenInWeek = frozenByWeek.get(wk) || 0
    const completed = count >= target
    const bridgedByFreeze = !completed && frozenInWeek > 0 && (count + frozenInWeek) >= target
    history.push({
      weekKey: wk,
      count,
      target,
      status: completed ? 'completed' : bridgedByFreeze ? 'frozen' : 'broken',
      isCurrentWeek: false,
      date: new Date(walker),
    })
    if (!completed && !bridgedByFreeze) break

    if (completed) {
      streakWeeks++
      priorCompletedWeeks++
    } else if (bridgedByFreeze) {
      bridgedWeeks++
    }
    totalStreakSessions += count
    walker.setDate(walker.getDate() - 7)
  }

  if (bridgedWeeks > 0 && priorCompletedWeeks === 0) {
    streakWeeks += 1
  }

  const streakState = streakBroken ? 'not_started' : freezeShieldActive ? 'frozen' : 'active'

  return {
    sessionStreak,
    isSessionStreakActive,
    streakWeeks: streakBroken ? 0 : streakWeeks,
    streakMonths,
    totalStreakSessions: streakBroken ? 0 : totalStreakSessions,
    target,
    targetMonth,
    doneThisWeek,
    doneThisMonth,
    freezesUsedThisMonth,
    freezesRemainingThisMonth: FREEZE_ALLOWANCE - freezesUsedThisMonth,
    freezeShieldActive,
    daysSinceLastWorkout,
    frozenDays,
    streakState,
    history,
    recentSessionChain,
    isThisWeekDone,
    isThisMonthDone,
  }
}
