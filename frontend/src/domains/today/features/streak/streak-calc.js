import { weekStartOf, weekKey, isoOf, SATURDAY } from '../../../../lib/i18n/format.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

/**
 * Calculates training streak based on:
 * 1. Session Continuity Streak (پیوستگی جلسات منظم بین هم):
 *    Counts consecutive workouts where the rest interval between sessions does not exceed
 *    the standard recovery threshold (<= 3 days, e.g. 1-2 rest days). If a gap is 4-7 days,
 *    an automatic freeze token (max 2/month) can bridge the gap and keep the streak alive.
 *
 * 2. Weekly Target Streak (هفته‌های متوالی تکمیل برنامه):
 *    Counts consecutive weeks where the user reached their weekly planned target.
 *    Past missed weeks can use up to 2 monthly streak freezes to prevent breaking.
 *
 * 3. Functional Streak Freeze Mechanics (سپر محافظتی فریز استریک):
 *    Tracks active freeze shield, remaining monthly freezes (out of 2), and freeze events.
 */
export function calculateTargetStreak({ S, today = new Date(), plannedPerWeek = 0 }) {
  const isFa = baseLang(getLang()) === 'fa'
  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const workouts = Array.isArray(S?.workouts) ? S.workouts : []

  // Weekly target: at least 1, defaults to plannedPerWeek or 3
  const target = Math.max(1, plannedPerWeek || 3)

  const todayDate = today instanceof Date ? today : new Date(today)
  const todayIso = isoOf(todayDate)
  const currentMonthKey = todayIso.slice(0, 7)

  // Empty state if user has no workouts
  if (!workouts.length) {
    return {
      sessionStreak: 0,
      streakWeeks: 0,
      totalStreakSessions: 0,
      target,
      doneThisWeek: 0,
      freezesUsedThisMonth: 0,
      freezesRemainingThisMonth: 2,
      freezeShieldActive: false,
      daysSinceLastWorkout: null,
      history: [],
      recentSessionChain: [],
      isThisWeekDone: false,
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
          const mKey = currIso.slice(0, 7)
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
        } else {
          // Gap > 7 days -> unbroken session continuity ends
          break
        }
      }
      sessionStreak = chainCount
    }
  }

  // --- PART 2: Weekly Target Streak (هفته‌های متوالی) ---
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

  // Walk backwards week by week for past 52 weeks
  const walker = new Date(todayDate)
  walker.setDate(walker.getDate() - 7)

  for (let i = 1; i <= 52; i++) {
    const wk = weekKey(isoOf(walker), ws)
    const count = workoutsByWeek.get(wk) || 0
    const monthKey = walker.toISOString().slice(0, 7)
    const usedInMonth = monthlyFreezesUsed.get(monthKey) || 0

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

  const freezesUsedThisMonth = monthlyFreezesUsed.get(currentMonthKey) || 0
  const freezesRemainingThisMonth = Math.max(0, 2 - freezesUsedThisMonth)

  // Overall status tag
  let streakState = 'empty'
  if (freezeShieldActive) streakState = 'frozen'
  else if (sessionStreak > 0 && isSessionStreakActive) streakState = 'active'
  else if (sessionStreak > 0 && daysSinceLastWorkout === 3) streakState = 'due_today'
  else if (sortedDates.length > 0) streakState = 'broken'

  return {
    sessionStreak,
    isSessionStreakActive,
    streakWeeks,
    totalStreakSessions,
    target,
    doneThisWeek,
    freezesUsedThisMonth,
    freezesRemainingThisMonth,
    freezeShieldActive,
    daysSinceLastWorkout,
    streakState,
    history,
    recentSessionChain,
    isThisWeekDone,
  }
}
