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

/**
 * Calculates training streak based on:
 * 1. Session Continuity Streak (پیوستگی جلسات منظم بین هم):
 *    Counts consecutive workouts where the rest interval between sessions does not exceed
 *    the standard recovery threshold (<= 3 days, e.g. 1-2 rest days). A longer gap ends the
 *    counted run: rest days are not sessions, so freeze tokens never add days to this number.
 *    A freeze only shields the streak while the user is *currently* resting (4-14 completed rest
 *    days since the last session), keeping it from resetting instead of inflating the count.
 *    A day only counts once it has fully ended: today is still in play, so it is never frozen
 *    and never activates the shield by itself.
 *
 *    Planned session days that have already passed without a workout are what the month's
 *    two freeze tokens cover: the most recent misses are frozen first, and those days read as
 *    protected on the calendar. They are still rest days, never sessions.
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
      frozenDays: [],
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
  let frozenDays = []
  const recentSessionChain = []

  if (sortedDates.length > 0) {
    const lastWorkoutIso = sortedDates[sortedDates.length - 1]
    const lastWorkoutDate = new Date(lastWorkoutIso + 'T12:00:00')
    const todayRefDate = new Date(todayIso + 'T12:00:00')
    const diffMs = todayRefDate.getTime() - lastWorkoutDate.getTime()
    daysSinceLastWorkout = Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)))

    // Only days that have fully ended count against the streak. Today is still in progress, so a
    // session logged later today is still on time and must not trigger a freeze or the shield.
    const completedRestDays = Math.max(0, daysSinceLastWorkout - 1)

    // Check if the current streak from the last session is alive
    let currentAlive = false
    if (completedRestDays <= 2) {
      // 0-2 completed rest days (trained within the last 3 days) -> Fully active
      currentAlive = true
      isSessionStreakActive = true
    } else if (completedRestDays === 3) {
      // End of standard rest window -> Active, next session due today
      currentAlive = true
      isSessionStreakActive = true
    } else if (completedRestDays >= 4 && completedRestDays <= 7) {
      // 4-7 completed rest days: Missed regular window -> Can monthly freeze protect current streak?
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
    } else if (completedRestDays >= 8 && completedRestDays <= 14) {
      // 8-14 completed rest days: Missed 2 session windows -> Requires both 2 monthly freezes
      // Only valid if the gap occurred within the current month, not carried over from an old dead streak in a previous month
      if (getMonthKey(lastWorkoutIso, isFa) === currentMonthKey) {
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
    }

    // The rest days the shield is covering right now: no session was logged in them and a
    // freeze token is paying for them. The calendar strip marks them so those empty days read
    // as "protected", not as missed sessions. Today is excluded — it has not ended yet.
    if (freezeShieldActive) {
      const cursor = new Date(lastWorkoutIso + 'T12:00:00')
      for (let k = 1; k < daysSinceLastWorkout; k++) {
        cursor.setDate(cursor.getDate() + 1)
        frozenDays.push(isoOf(cursor))
      }
    }

    // Missed planned session days in the current month: walking back from yesterday, every day the plan had a
    // session for but no workout was logged is covered by a freeze token, newest first, until
    // the month's two tokens are gone. Eligible days include:
    // 1. Any missed planned day in the current week (e.g. Saturday when today is Monday)
    // 2. Any missed planned day inside the live session chain
    if (S) {
      const chainStartIso = recentSessionChain[recentSessionChain.length - 1]?.d || sortedDates[0] || null
      const currentWeekStartIso = isoOf(new Date(todayRefDate.getTime() - ((todayRefDate.getDay() - ws + 7) % 7) * 86400000))
      const minEligibleIso = chainStartIso && chainStartIso < currentWeekStartIso ? chainStartIso : currentWeekStartIso

      const loggedDays = new Set(workouts.map(workoutDay).filter(Boolean))
      const covered = new Set(frozenDays)
      let tokensLeft = Math.max(0, 2 - (monthlyFreezesUsed.get(currentMonthKey) || 0))
      const cursor = new Date(todayRefDate)

      while (tokensLeft > 0) {
        cursor.setDate(cursor.getDate() - 1)
        const iso = isoOf(cursor)
        if (iso < minEligibleIso || getMonthKey(iso, isFa) !== currentMonthKey) break
        if (loggedDays.has(iso) || covered.has(iso)) continue
        if (!effectiveRoutineIds(S, iso).length) continue
        if (findRoutineSubstitution({ S, iso })) continue
        frozenDays.push(iso)
        covered.add(iso)
        tokensLeft--
        monthlyFreezesUsed.set(currentMonthKey, (monthlyFreezesUsed.get(currentMonthKey) || 0) + 1)
      }
      frozenDays.sort()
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
        } else {
          // Check if intermediate frozen days bridge the gap
          const bridging = frozenDays.filter(fIso => fIso > prevIso && fIso < currIso)
          if (bridging.length > 0) {
            const chainMilestones = [prevIso, ...bridging, currIso]
            let bridged = true
            for (let m = 1; m < chainMilestones.length; m++) {
              const d1 = new Date(chainMilestones[m - 1] + 'T12:00:00')
              const d2 = new Date(chainMilestones[m] + 'T12:00:00')
              const subGap = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24))
              if (subGap > 3) {
                bridged = false
                break
              }
            }
            if (bridged) {
              chainCount++
              recentSessionChain.push({
                d: prevIso,
                gap: gapDays,
                status: 'frozen_bridge',
              })
              continue
            }
          }
          break
        }
      }
      sessionStreak = chainCount
    }
  } else if (S) {
    // If no workouts recorded yet, check if missed planned days in current week can be frozen
    const covered = new Set(frozenDays)
    let tokensLeft = Math.max(0, 2 - (monthlyFreezesUsed.get(currentMonthKey) || 0))
    const cursor = new Date(todayRefDate)
    const currentWeekStartIso = isoOf(new Date(todayRefDate.getTime() - ((todayRefDate.getDay() - ws + 7) % 7) * 86400000))

    while (tokensLeft > 0) {
      cursor.setDate(cursor.getDate() - 1)
      const iso = isoOf(cursor)
      if (iso < currentWeekStartIso || getMonthKey(iso, isFa) !== currentMonthKey) break
      if (covered.has(iso)) continue
      if (!effectiveRoutineIds(S, iso).length) continue
      if (findRoutineSubstitution({ S, iso })) continue
      frozenDays.push(iso)
      covered.add(iso)
      tokensLeft--
      monthlyFreezesUsed.set(currentMonthKey, (monthlyFreezesUsed.get(currentMonthKey) || 0) + 1)
    }
    frozenDays.sort()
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
    frozenDays = []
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
    frozenDays,
    streakState,
    history,
    recentSessionChain,
    isThisWeekDone,
    isThisMonthDone,
  }
}
