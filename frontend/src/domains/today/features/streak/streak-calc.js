import { weekStartOf, weekKey, isoOf, SATURDAY, weekDayOffset } from '../../../../lib/i18n/format.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

/**
 * Calculates training streak based on weekly target and monthly streak freezes (max 2/month).
 *
 * Rules:
 * 1. Target: user's planned workout days per week (plannedPerWeek), or fallback to 3.
 * 2. If weekly workouts >= target: week is fulfilled (streak + 1).
 * 3. Current week in progress: if done >= target, counts +1; if not yet, does NOT break the streak.
 * 4. Completed past weeks: if done < target, uses up to 2 monthly streak freezes per calendar month.
 *    If freeze available in that month, streak survives (status: 'frozen'). If budget exhausted, streak ends.
 */
export function calculateTargetStreak({ S, today = new Date(), plannedPerWeek = 0 }) {
  const isFa = baseLang(getLang()) === 'fa'
  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const workouts = Array.isArray(S?.workouts) ? S.workouts : []

  // Weekly target: at least 1, defaults to plannedPerWeek or 3
  const target = Math.max(1, plannedPerWeek || 3)

  // Current month key for freeze budget (e.g. "2026-10")
  const currentMonthKey = today.toISOString().slice(0, 7)

  if (!workouts.length) {
    return {
      streakWeeks: 0,
      totalStreakSessions: 0,
      target,
      doneThisWeek: 0,
      freezesUsedThisMonth: 0,
      freezesRemainingThisMonth: 2,
      history: [],
      isThisWeekDone: false,
    }
  }

  // Count workouts per weekKey
  const workoutsByWeek = new Map()
  workouts.forEach(w => {
    if (!w?.d) return
    const wk = weekKey(w.d, ws)
    workoutsByWeek.set(wk, (workoutsByWeek.get(wk) || 0) + 1)
  })

  // Current week metrics
  const currentWkKey = weekKey(isoOf(today), ws)
  const doneThisWeek = workoutsByWeek.get(currentWkKey) || 0
  const isThisWeekDone = doneThisWeek >= target

  let streakWeeks = 0
  let totalStreakSessions = doneThisWeek
  const monthlyFreezesUsed = new Map()
  const history = []

  // If this week is already fulfilled, it counts toward the active streak
  if (isThisWeekDone) {
    streakWeeks++
    history.push({
      weekKey: currentWkKey,
      count: doneThisWeek,
      target,
      status: 'completed',
      isCurrentWeek: true,
      date: new Date(today),
    })
  } else {
    history.push({
      weekKey: currentWkKey,
      count: doneThisWeek,
      target,
      status: 'in_progress',
      isCurrentWeek: true,
      date: new Date(today),
    })
  }

  // Walk backwards week by week for past 52 weeks
  const walker = new Date(today)
  walker.setDate(walker.getDate() - 7)

  for (let i = 1; i <= 52; i++) {
    const wk = weekKey(isoOf(walker), ws)
    const count = workoutsByWeek.get(wk) || 0
    const monthKey = walker.toISOString().slice(0, 7)
    const usedInMonth = monthlyFreezesUsed.get(monthKey) || 0

    if (count >= target) {
      streakWeeks++
      totalStreakSessions += count
      history.push({
        weekKey: wk,
        count,
        target,
        status: 'completed',
        isCurrentWeek: false,
        date: new Date(walker),
      })
    } else {
      // Missed weekly target: check if 2-freeze monthly allowance can cover it
      if (usedInMonth < 2) {
        monthlyFreezesUsed.set(monthKey, usedInMonth + 1)
        streakWeeks++
        totalStreakSessions += count
        history.push({
          weekKey: wk,
          count,
          target,
          status: 'frozen',
          isCurrentWeek: false,
          date: new Date(walker),
        })
      } else {
        // Freeze limit reached for that month: streak terminates here
        history.push({
          weekKey: wk,
          count,
          target,
          status: 'broken',
          isCurrentWeek: false,
          date: new Date(walker),
        })
        break
      }
    }

    walker.setDate(walker.getDate() - 7)
  }

  const freezesUsedThisMonth = monthlyFreezesUsed.get(currentMonthKey) || 0
  const freezesRemainingThisMonth = Math.max(0, 2 - freezesUsedThisMonth)

  return {
    streakWeeks,
    totalStreakSessions,
    target,
    doneThisWeek,
    freezesUsedThisMonth,
    freezesRemainingThisMonth,
    history,
    isThisWeekDone,
  }
}
