import { useState, useMemo, useEffect, useCallback } from 'react'
import { t, baseLang, getLang, dateLocale } from '@shared/lib/i18n/i18n.js'
import { todayISO, isoOf, DAYS } from '@shared/lib/i18n/format.js'
import { effectiveRoutines, workoutDay } from '@domains/workout/lib/history/history.js'
import { calculateTargetStreak } from '../streak/streak-calc.js'
import { computeWeekDeficit, deficitKeyOf } from './lib/week-deficit.js'
import { findRoutineSubstitution, isDayPlanOverridden } from './lib/routine-substitution.js'

export function useWeekStripSelection({
  S,
  wkStart,
  plannedPerWeek,
  doneThisWeek,
  weekOffset,
  doneDays,
}) {
  const today = todayISO()
  const isFa = baseLang(getLang()) === 'fa'

  const streakData = useMemo(() => {
    return calculateTargetStreak({ S, today: new Date(today + 'T12:00:00'), plannedPerWeek })
  }, [S, today, plannedPerWeek])
  const { frozenDays = [] } = streakData
  const frozenDaySet = useMemo(() => new Set(frozenDays), [frozenDays])
  const [streakExpanded, setStreakExpanded] = useState(false)

  // Selected date state (defaults to today)
  const [selectedIso, setSelectedIso] = useState(today)
  const [dismissedDeficits, setDismissedDeficits] = useState({})

  // Synchronize selection with week offset navigation
  useEffect(() => {
    if (!wkStart) return
    const d0 = new Date(wkStart)
    const d6 = new Date(wkStart)
    d6.setDate(wkStart.getDate() + 6)
    const iso0 = isoOf(d0)
    const iso6 = isoOf(d6)

    // If current week contains real today, default to today; otherwise default to first day of the week
    if (today >= iso0 && today <= iso6) {
      setSelectedIso(today)
    } else if (selectedIso < iso0 || selectedIso > iso6) {
      setSelectedIso(iso0)
    }
  }, [wkStart, today])

  // Extract selected day data
  const selectedDate = useMemo(() => {
    if (!selectedIso) return new Date()
    return new Date(selectedIso + 'T12:00:00')
  }, [selectedIso])

  const selectedRoutines = useMemo(() => {
    if (!selectedIso || !S) return []
    return effectiveRoutines(S, selectedIso)
  }, [S, selectedIso])

  const isSelectedToday = selectedIso === today
  const isSelectedDone = doneDays?.has?.(selectedIso)
  const isSelectedOverride = isDayPlanOverridden(S, selectedIso)
  const hasSelectedRoutine = selectedRoutines.length > 0

  // Map of substituted routines across the 7 days of the week
  const substitutedDayMap = useMemo(() => {
    if (!wkStart || !S) return {}
    const map = {}
    for (let i = 0; i < 7; i++) {
      const d = new Date(wkStart)
      d.setDate(wkStart.getDate() + i)
      const iso = isoOf(d)
      const sub = findRoutineSubstitution({ S, iso, wkStart })
      if (sub) {
        map[iso] = sub
      }
    }
    return map
  }, [wkStart, S])

  // Substituted status of the currently selected day
  const selectedSubstituted = substitutedDayMap[selectedIso] || findRoutineSubstitution({ S, iso: selectedIso, routines: selectedRoutines })
  const isSelectedFrozen = frozenDaySet.has(selectedIso) && !selectedSubstituted

  // Workouts logged on the selected date
  const selectedWorkouts = useMemo(() => {
    if (!selectedIso || !S?.workouts) return []
    return S.workouts.filter(w => workoutDay(w) === selectedIso)
  }, [S?.workouts, selectedIso])

  const selectDay = useCallback(iso => {
    setSelectedIso(iso)
  }, [])

  // Deficit calculation for weekly target (skipping substituted and frozen days)
  const weekDeficitInfo = useMemo(
    () => computeWeekDeficit({ plannedPerWeek, doneThisWeek, weekOffset, wkStart, S, doneDays, today, isFa, substitutedDayMap, frozenDaySet }),
    [plannedPerWeek, doneThisWeek, weekOffset, wkStart, S, doneDays, today, isFa, substitutedDayMap, frozenDaySet]
  )

  const deficitKey = useMemo(() => deficitKeyOf(weekDeficitInfo, wkStart), [weekDeficitInfo, wkStart])
  const isDeficitDismissed = Boolean(deficitKey && dismissedDeficits[deficitKey])

  // Formatted date string for selected day inspector
  const selectedDateLabel = useMemo(() => {
    try {
      const weekdayStr = t(DAYS[selectedDate.getDay()])
      const formattedDate = selectedDate.toLocaleDateString(dateLocale(), {
        day: 'numeric',
        month: 'long',
      })
      if (isSelectedToday) {
        return `${isFa ? 'امروز' : t('Today')} · ${weekdayStr} ${formattedDate}`
      }
      return `${weekdayStr} ${formattedDate}`
    } catch {
      return selectedIso
    }
  }, [selectedDate, selectedIso, isSelectedToday, isFa])

  const hasCompletedWorkout = selectedWorkouts.length > 0

  return {
    today,
    isFa,
    streakData,
    frozenDaySet,
    streakExpanded,
    setStreakExpanded,
    selectedIso,
    setDismissedDeficits,
    selectedRoutines,
    isSelectedDone,
    isSelectedFrozen,
    isSelectedOverride,
    hasSelectedRoutine,
    substitutedDayMap,
    selectedSubstituted,
    selectedWorkouts,
    selectDay,
    weekDeficitInfo,
    deficitKey,
    isDeficitDismissed,
    selectedDateLabel,
    hasCompletedWorkout,
  }
}