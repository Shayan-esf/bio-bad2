import { weekStartOf, weekKey, isoOf, SATURDAY } from '../../../../lib/i18n/format.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { getPersianDate } from '../../../../lib/i18n/persian-date.js'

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

/**
 * Calculates training streak based on:
 * 1. Session Continuity Streak (پیوستگی جلسات منظم بین هم):
 *    Counts consecutive workouts where the rest interval between sessions does not exceed
 *    the standard recovery threshold (<= 3 days, e.g. 1-2 rest days). If a gap is 4-7 days,
 *    an automatic freeze token (max 2/month) can bridge the gap and keep the streak alive.
 *
 * 2. Monthly Target Streak & Continuity (پیوستگی و پایداری در بازه ماهانه):
 *    Tracks monthly target completion and continuity across calendar months.
 *
 * 3. Functional Streak Freeze Mechanics (سپر محافظتی فریز استریک با بازه یک‌ماهه):
 *    Every month (اول هر ماه), freeze shields reset and are full 2 (ریست ماهانه).
 *    Freezes protect the active streak during that month.
 */
export function calculateTargetStreak({ S, today = new Date(), plannedPerWeek = 0 }) {
  const isFa = baseLang(getLang()) === 'fa'
  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const workouts = Array.isArray(S?.workouts) ? S.workouts : []

  // Weekly target: at least 1, defaults to plannedPerWeek or 3
  const target = Math.max(1, plannedPerWeek || 3)
  // Monthly target: target * 4 (e.g. 12-20 workouts/month)
  const targetMonth = Math.max(4, target * 4)

  const todayDate = today instanceof Date ? today : new Date(today)
  const todayIso = isoOf(todayDate)
  const currentMonthKey = getMonthKey(todayDate, isFa)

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
      freezesRemainingThisMonth: 2,
      freezeShieldActive: false,
      daysSinceLastWorkout: null,
      history: [],
      recentSessionChain: [],
      isThisWeekDone: false,
      isThisMonthDone: false,
      streakState: 'empty',
    }
  }

  // --- PART 1: Session Continuity Streak (پیوستگی جلسات منظم) ---
  // Extract unique sorted workout dates
  const sortedDates = [...new Set(workouts.map(w => w?.d).filter(Boolean))].sort()
  const monthlyFreezesUsed = new Map()
  const freezeEvents = []

  let sessionStreak = 0
  let isSessionStreakActive = false
  let freezeShieldActive = false
  let daysSinceLastWorkout = null
  const recentSessionChain = []

  if (sortedDates.length > 0) {
    const lastWorkoutIso = sortedDates[sortedDates.length - 1]
    const lastWorkoutDate = new Date(lastWorkoutIso + 'T12:00:00')
    const todayRefDate = new Date(todayIso + 'T12:00:00')
    const diffMs = todayRefDate.getTime() - lastWorkoutDate.getTime()
    daysSinceLastWorkout = Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)))

    // Check if the current streak from the last session is alive
    let currentAlive = false
    if (daysSinceLastWorkout <= 2) {
      // 0-2 days: Trained today, yesterday, or 2 days ago -> Fully active
      currentAlive = true
      isSessionStreakActive = true
    } else if (daysSinceLastWorkout === 3) {
      // 3 days: End of standard rest window -> Active, next session due
      currentAlive = true
      isSessionStreakActive = true
    } else if (daysSinceLastWorkout >= 4 && daysSinceLastWorkout <= 7) {
      // 4-7 days: Missed regular window -> Can monthly freeze protect current streak?
      const usedNow = monthlyFreezesUsed.get(currentMonthKey) || 0
      if (usedNow < 2) {
        monthlyFreezesUsed.set(currentMonthKey, usedNow + 1)
        freezeShieldActive = true
        currentAlive = true
        isSessionStreakActive = true
        freezeEvents.push({
          date: todayIso,
          monthKey: currentMonthKey,
          reason: 'current_gap',
        })
      }
    } else if (daysSinceLastWorkout >= 8 && daysSinceLastWorkout <= 14) {
      // 8-14 days: Missed 2 session windows -> Requires both 2 monthly freezes
      const usedNow = monthlyFreezesUsed.get(currentMonthKey) || 0
      if (usedNow === 0) {
        monthlyFreezesUsed.set(currentMonthKey, 2)
        freezeShieldActive = true
        currentAlive = true
        isSessionStreakActive = true
        freezeEvents.push({
          date: todayIso,
          monthKey: currentMonthKey,
          reason: 'current_double_gap',
        })
      }
    }

    if (currentAlive) {
      // Walk backwards through sorted dates to calculate session chain length
      let chainCount = 1
      recentSessionChain.push({
        d: lastWorkoutIso,
        gap: 0,
        status: 'active',
      })

      for (let i = sortedDates.length - 1; i >= 1; i--) {
        const currIso = sortedDates[i]
        const prevIso = sortedDates[i - 1]
        const currD = new Date(currIso + 'T12:00:00')
        const prevD = new Date(prevIso + 'T12:00:00')
        const gapDays = Math.round((currD.getTime() - prevD.getTime()) / (1000 * 60 * 60 * 24))

        if (gapDays <= 3) {
          // Regular workout cadence (1 to 2 rest days between sessions)
          chainCount++
          recentSessionChain.push({
            d: prevIso,
            gap: gapDays,
            status: 'connected',
          })
        } else if (gapDays <= 7) {
          // Gap of 4-7 days: check if a monthly freeze covers this gap
          const mKey = getMonthKey(currIso, isFa)
          const usedInMonth = monthlyFreezesUsed.get(mKey) || 0
          if (usedInMonth < 2) {
            monthlyFreezesUsed.set(mKey, usedInMonth + 1)
            chainCount++
            recentSessionChain.push({
              d: prevIso,
              gap: gapDays,
              status: 'frozen',
            })
            freezeEvents.push({
              date: currIso,
              monthKey: mKey,
              reason: 'historical_gap',
            })
          } else {
            // Freeze budget exhausted for that month -> chain ends
            break
          }
        } else if (gapDays <= 14) {
          // Gap of 8-14 days: requires 2 monthly freezes
          const mKey = getMonthKey(currIso, isFa)
          const usedInMonth = monthlyFreezesUsed.get(mKey) || 0
          if (usedInMonth === 0) {
            monthlyFreezesUsed.set(mKey, 2)
            chainCount++
            recentSessionChain.push({
              d: prevIso,
              gap: gapDays,
              status: 'frozen',
            })
            freezeEvents.push({
              date: currIso,
              monthKey: mKey,
              reason: 'historical_double_gap',
            })
          } else {
            break
          }
        } else {
          // Gap > 14 days -> unbroken session continuity ends
          break
        }
      }
      sessionStreak = chainCount
    }
  }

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

  // Current week metrics
  const currentWkKey = weekKey(todayIso, ws)
  const doneThisWeek = workoutsByWeek.get(currentWkKey) || 0
  const isThisWeekDone = doneThisWeek >= target

  let streakWeeks = 0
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

  // Walk backwards week by week for past 52 weeks (uses isolated weekly map)
  const walker = new Date(todayDate)
  walker.setDate(walker.getDate() - 7)
  const weeklyFreezesUsed = new Map()

  for (let i = 1; i <= 52; i++) {
    const wk = weekKey(isoOf(walker), ws)
    const count = workoutsByWeek.get(wk) || 0
    const mKey = getMonthKey(walker, isFa)
    const usedInMonth = weeklyFreezesUsed.get(mKey) || 0

    // Stop walking if we have reached before the user's very first workout
    if (earliestWeekKey && wk < earliestWeekKey) {
      break
    }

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
        weeklyFreezesUsed.set(mKey, usedInMonth + 1)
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
        // Freeze limit reached for that month: weekly streak terminates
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

  let freezesUsedThisMonth = monthlyFreezesUsed.get(currentMonthKey) || 0
  let freezesRemainingThisMonth = Math.max(0, 2 - freezesUsedThisMonth)

  // Monthly Reset & Freeze Availability:
  // If streak has not started or broken (sessionStreak === 0), freezes are full 2 for this month
  if (sessionStreak === 0 && !freezeShieldActive) {
    freezesRemainingThisMonth = 2
    freezesUsedThisMonth = 0
  }

  // When freezes (2 chances / فرصت) are exhausted:
  // If user has exhausted all monthly freezes (0 remaining) and currently has an overdue session:
  // Reset streak to 0 and switch to 'not_started' state.
  const freezesExhausted = freezesRemainingThisMonth <= 0
  const isOverdue = daysSinceLastWorkout !== null && daysSinceLastWorkout > 7

  if (freezesExhausted && (isOverdue || freezeShieldActive || sessionStreak === 0)) {
    sessionStreak = 0
    streakWeeks = 0
    streakMonths = 0
    totalStreakSessions = 0
    isSessionStreakActive = false
    freezeShieldActive = false
  }

  // Overall status tag
  let streakState = 'empty'
  if (freezeShieldActive) streakState = 'frozen'
  else if (sessionStreak > 0 && isSessionStreakActive) streakState = 'active'
  else if (sessionStreak > 0 && daysSinceLastWorkout === 3) streakState = 'due_today'
  else if (sortedDates.length > 0) streakState = 'not_started'

  return {
    sessionStreak,
    isSessionStreakActive,
    streakWeeks,
    streakMonths,
    totalStreakSessions,
    target,
    targetMonth,
    doneThisWeek,
    doneThisMonth,
    freezesUsedThisMonth,
    freezesRemainingThisMonth,
    freezeShieldActive,
    daysSinceLastWorkout,
    streakState,
    history,
    recentSessionChain,
    isThisWeekDone,
    isThisMonthDone,
  }
}
