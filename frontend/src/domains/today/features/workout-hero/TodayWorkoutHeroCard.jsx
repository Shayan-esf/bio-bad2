import { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import { baseLang, dateLocale, getLang, t } from '@shared/lib/i18n/i18n.js'
import { DAYS, fmtDur, isoOf, todayISO, trRoutineName } from '@shared/lib/i18n/format.js'
import { effectiveRoutines, setsDone, workoutDay, workoutVolume } from '@domains/workout/lib/history/history.js'
import { dayNoteOf } from '@domains/workout/lib/day-notes.js'
import { LightSessionBanner } from '@domains/workout/index.js'
import { sessionNoProg } from '@domains/workout/lib/session-noprog.js'
import { figureOf } from '@domains/exercises/lib/exercises.js'
import { buildRoutineExercises, estimateWorkoutMinutes, countPlannedSets, collectFocusMuscles } from './lib/hero-plan.js'
import { COLOR_THEMES, heroVisual } from './lib/hero-theme.js'
import { findRoutineSubstitution, isDayPlanOverridden, workoutMatchesRoutine } from '../week-strip/lib/routine-substitution.js'
import HeroHeader from './components/HeroHeader.jsx'
import DoneWorkoutSummary from './components/DoneWorkoutSummary.jsx'
import ActiveWorkoutBanner from './components/ActiveWorkoutBanner.jsx'
import PlannedWorkoutOverview from './components/PlannedWorkoutOverview.jsx'
import SubstitutedWorkoutPanel from './components/SubstitutedWorkoutPanel.jsx'
import WeekCompletePanel from './components/WeekCompletePanel.jsx'
import RestDayPanel from './components/RestDayPanel.jsx'
import HeroActions from './components/HeroActions.jsx'
import LegacyTodayRow from './components/LegacyTodayRow.jsx'
import ThisWeekStrip from './components/ThisWeekStrip.jsx'
import { getRestReasonMeta } from './components/RestReasonSheet.jsx'

export default function TodayWorkoutHeroCard({
  S,
  nav,
  todayRoutines = [],
  routine = null,
  todayName = '',
  doneToday = null,
  onToday = () => {},
  doneVol = 0,
  doneSetsCount = 0,
  doneDuration = null,
  plannedExCount = 0,
  plannedSetsCount = 0,
  weekComplete = false,
  // Current-week strip props (when provided, renders the unified two-part card)
  wkStart = null,
  doneDays = null,
  frozenDays = [],
  plannedPerWeek = 0,
  doneThisWeek = 0,
  weekGoalPct = 0,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const todayIso = todayISO()
  const [selectedIso, setSelectedIso] = useState(todayIso)
  const [expanded, setExpanded] = useState(false)

  // Keep selectedIso inside the current week if the day rolls over
  useEffect(() => {
    if (!wkStart) {
      setSelectedIso(todayIso)
      return
    }
    const d0 = new Date(wkStart)
    const d6 = new Date(wkStart)
    d6.setDate(wkStart.getDate() + 6)
    const iso0 = isoOf(d0)
    const iso6 = isoOf(d6)
    if (selectedIso < iso0 || selectedIso > iso6) {
      setSelectedIso(todayIso >= iso0 && todayIso <= iso6 ? todayIso : iso0)
    }
  }, [wkStart, todayIso, selectedIso])

  const handleSelectDay = iso => {
    setSelectedIso(iso)
    setExpanded(false)
  }

  const isSelectedToday = selectedIso === todayIso
  const isSelectedPast = selectedIso < todayIso
  const frozenDaySet = useMemo(() => new Set(frozenDays), [frozenDays])

  // Substituted routines map across this week (for both strip badges and selected day detail)
  const substitutedDayMap = useMemo(() => {
    if (!wkStart || !S) return {}
    const map = {}
    for (let i = 0; i < 7; i++) {
      const d = new Date(wkStart)
      d.setDate(wkStart.getDate() + i)
      const iso = isoOf(d)
      const sub = findRoutineSubstitution({ S, iso, wkStart })
      if (sub) map[iso] = sub
    }
    return map
  }, [wkStart, S])

  // Resolve routines, workout log & metrics for the currently selected day
  const selectedDayRoutines = useMemo(() => {
    if (isSelectedToday) return todayRoutines
    if (!S || !selectedIso) return []
    return effectiveRoutines(S, selectedIso)
  }, [isSelectedToday, todayRoutines, S, selectedIso])

  const selectedPrimaryRoutine = isSelectedToday ? routine : (selectedDayRoutines[0] || null)

  const selectedDayName = useMemo(() => {
    if (isSelectedToday) return todayName
    return selectedDayRoutines.map(r => trRoutineName(r.name)).join(' + ')
  }, [isSelectedToday, todayName, selectedDayRoutines])

  const selectedDoneWorkout = useMemo(() => {
    if (isSelectedToday) return doneToday
    if (!S?.workouts || !selectedIso) return null
    const logs = S.workouts.filter(w => workoutDay(w) === selectedIso)
    return logs.at(-1) || null
  }, [isSelectedToday, doneToday, S?.workouts, selectedIso])

  const resolvedDoneVol = useMemo(() => {
    if (isSelectedToday) return doneVol
    if (!selectedDoneWorkout) return 0
    return Number.isFinite(selectedDoneWorkout.vol) ? selectedDoneWorkout.vol : workoutVolume(selectedDoneWorkout)
  }, [isSelectedToday, doneVol, selectedDoneWorkout])

  const resolvedDoneSetsCount = useMemo(() => {
    if (isSelectedToday) return doneSetsCount
    if (!selectedDoneWorkout) return 0
    return setsDone(selectedDoneWorkout) || 0
  }, [isSelectedToday, doneSetsCount, selectedDoneWorkout])

  const resolvedDoneDuration = useMemo(() => {
    if (isSelectedToday) return doneDuration
    if (selectedDoneWorkout?.end && selectedDoneWorkout?.start && selectedDoneWorkout.end > selectedDoneWorkout.start) {
      return fmtDur(selectedDoneWorkout.end - selectedDoneWorkout.start)
    }
    return null
  }, [isSelectedToday, doneDuration, selectedDoneWorkout])

  const isActive = isSelectedToday && Boolean(S?.active)
  const isDone = Boolean(selectedDoneWorkout)

  const targetRoutines = useMemo(
    () => (selectedDayRoutines.length > 0 ? selectedDayRoutines : (selectedPrimaryRoutine ? [selectedPrimaryRoutine] : [])),
    [selectedDayRoutines, selectedPrimaryRoutine]
  )

  const substitution = useMemo(() => {
    if (isDone || isActive) return null
    return substitutedDayMap[selectedIso] || findRoutineSubstitution({ S, iso: selectedIso, routines: targetRoutines, wkStart })
  }, [S, isDone, isActive, selectedIso, targetRoutines, substitutedDayMap, wkStart])

  const isSubstituted = Boolean(substitution)
  const selectedDayNote = useMemo(() => dayNoteOf(S, selectedIso), [S, selectedIso])
  const reasonMeta = useMemo(() => getRestReasonMeta(selectedDayNote?.tag), [selectedDayNote])
  const reasonTag = reasonMeta ? reasonMeta.id : null
  const isSelectedFrozen = frozenDaySet.has(selectedIso) && !isSubstituted
  const isOverridden = useMemo(() => isDayPlanOverridden(S, selectedIso), [S, selectedIso])
  const isSubstitutedSource = useMemo(
    () => Object.values(substitutedDayMap || {}).some(sub => sub?.substitutedIso === selectedIso),
    [substitutedDayMap, selectedIso]
  )
  const hasExplicitDayOverride = Boolean(S?.dayPlan?.[selectedIso] && S.dayPlan[selectedIso] !== 'rest')
  const isOffRoutineDone = useMemo(() => {
    if (!isDone) return false
    const matchesPlanned = targetRoutines.some(pr => workoutMatchesRoutine(selectedDoneWorkout, pr))
    return isSubstitutedSource || isOverridden || hasExplicitDayOverride || targetRoutines.length === 0 || !matchesPlanned
  }, [isDone, targetRoutines, selectedDoneWorkout, isSubstitutedSource, isOverridden, hasExplicitDayOverride])

  // If the user explicitly marked this day with a rest reason and didn't log a workout, treat it as rest.
  const hasPlanned = Boolean(targetRoutines.length > 0) && !isDone && !isActive && !isSubstituted && !reasonTag
  const isWeekComplete = isSelectedToday && Boolean(weekComplete) && !isActive

  const figure = useMemo(() => figureOf(S), [S?.exFigure, S?.body])

  const routineExercises = useMemo(
    () => buildRoutineExercises(selectedDayRoutines, selectedPrimaryRoutine, S?.restSec),
    [selectedDayRoutines, selectedPrimaryRoutine, S?.restSec]
  )

  const estimatedWorkoutMinutes = useMemo(
    () => estimateWorkoutMinutes(routineExercises),
    [routineExercises]
  )

  const resolvedPlannedExCount = isSelectedToday
    ? plannedExCount
    : selectedDayRoutines.reduce((acc, r) => acc + (r.ex?.length || 0), 0)

  const totalPlannedSets = useMemo(
    () => countPlannedSets(routineExercises, isSelectedToday ? plannedSetsCount : 0),
    [routineExercises, isSelectedToday, plannedSetsCount]
  )

  const focusMuscles = useMemo(() => collectFocusMuscles(routineExercises), [routineExercises])

  const selectedDateLabel = useMemo(() => {
    try {
      const d = new Date(selectedIso + 'T12:00:00')
      const weekday = t(DAYS[d.getDay()])
      const dateStr = d.toLocaleDateString(dateLocale(), { day: 'numeric', month: 'long' })
      return `${weekday} ${dateStr}`
    } catch {
      return selectedIso
    }
  }, [selectedIso])

  const currentRoutine = selectedPrimaryRoutine || selectedDayRoutines[0] || null

  const { iconName, colorKey } = useMemo(() => {
    const base = heroVisual({ isActive, isDone, hasPlanned, isSubstituted, isWeekComplete, currentRoutine })
    if (isDone && isOffRoutineDone && !isWeekComplete && !isActive) {
      return { iconName: 'swap', colorKey: 'purple' }
    }
    return base
  }, [isActive, isDone, isOffRoutineDone, hasPlanned, isSubstituted, isWeekComplete, currentRoutine])

  const stateTheme = COLOR_THEMES[colorKey] || COLOR_THEMES.slate
  const selectedRoutineIds = useMemo(() => targetRoutines.map(r => r.id).filter(Boolean), [targetRoutines])
  const hasWeekStrip = Boolean(wkStart)

  const heroSection = (
    <section
      data-tone={colorKey}
      className={`card ${colorKey} relative isolate overflow-hidden rounded-[24px] p-3.5 transition-all duration-300 sm:p-4 ${
        hasWeekStrip ? '!mb-0' : 'mb-6'
      }`}
    >
      <motion.div
        key={selectedIso}
        initial={{ opacity: 0.72, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="relative"
      >
        <HeroHeader
          isFa={isFa}
          iconName={iconName}
          isActive={isActive}
          isDone={isDone}
          hasPlanned={hasPlanned}
          isSubstituted={isSubstituted}
          isWeekComplete={isWeekComplete}
          todayName={selectedDayName}
          isSelectedToday={isSelectedToday}
          selectedDateLabel={selectedDateLabel}
          isSelectedPast={isSelectedPast}
          isSelectedFrozen={isSelectedFrozen}
          isOffRoutineDone={isOffRoutineDone}
          isOverridden={isOverridden}
          reasonTag={reasonTag}
        />

        {isActive ? (
          <>
            <ActiveWorkoutBanner isFa={isFa} nav={nav} />
            {sessionNoProg(S.active) && <LightSessionBanner />}
          </>
        ) : isWeekComplete ? (
          <>
            {isDone && (
              <DoneWorkoutSummary
                isFa={isFa}
                doneVol={resolvedDoneVol}
                doneSetsCount={resolvedDoneSetsCount}
                doneDuration={resolvedDoneDuration}
                unit={S?.unit}
              />
            )}
            <WeekCompletePanel isFa={isFa} />
          </>
        ) : isDone ? (
          <DoneWorkoutSummary
            isFa={isFa}
            doneVol={resolvedDoneVol}
            doneSetsCount={resolvedDoneSetsCount}
            doneDuration={resolvedDoneDuration}
            unit={S?.unit}
          />
        ) : isSubstituted ? (
          <SubstitutedWorkoutPanel
            isFa={isFa}
            substitution={substitution}
            todayName={selectedDayName}
          />
        ) : hasPlanned ? (
          <PlannedWorkoutOverview
            isFa={isFa}
            exercises={routineExercises}
            focusMuscles={focusMuscles}
            plannedExCount={resolvedPlannedExCount}
            totalPlannedSets={totalPlannedSets}
            estimatedWorkoutMinutes={estimatedWorkoutMinutes}
            stateTheme={stateTheme}
            routine={selectedPrimaryRoutine}
            todayRoutines={selectedDayRoutines}
            nav={nav}
            figure={figure}
            expanded={expanded}
            setExpanded={setExpanded}
            unit={S?.unit}
          />
        ) : (
          <RestDayPanel
            isFa={isFa}
            iso={selectedIso}
            isSelectedToday={isSelectedToday}
            reasonTag={reasonTag}
          />
        )}

        <HeroActions
          isFa={isFa}
          isActive={isActive}
          isDone={isDone}
          hasPlanned={hasPlanned}
          isSubstituted={isSubstituted}
          isWeekComplete={isWeekComplete}
          substitution={substitution}
          onToday={onToday}
          nav={nav}
          selectedIso={selectedIso}
          isSelectedToday={isSelectedToday}
          isSelectedPast={isSelectedPast}
          selectedDoneWorkout={selectedDoneWorkout}
          selectedRoutineIds={selectedRoutineIds}
          reasonTag={reasonTag}
        />

        {isSelectedToday && <LegacyTodayRow S={S} todayName={selectedDayName} nav={nav} />}
      </motion.div>
    </section>
  )

  if (!hasWeekStrip) return heroSection

  return (
    <div className="mb-6 flex flex-col gap-1.5">
      {heroSection}
      <ThisWeekStrip
        wkStart={wkStart}
        S={S}
        today={todayIso}
        selectedIso={selectedIso}
        doneDays={doneDays}
        frozenDaySet={frozenDaySet}
        substitutedDayMap={substitutedDayMap}
        plannedPerWeek={plannedPerWeek}
        doneThisWeek={doneThisWeek}
        weekGoalPct={weekGoalPct}
        isFa={isFa}
        onSelectDay={handleSelectDay}
      />
    </div>
  )
}
