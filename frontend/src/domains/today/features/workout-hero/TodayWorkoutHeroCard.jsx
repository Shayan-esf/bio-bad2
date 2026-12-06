import { useState, useMemo } from 'react'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { figureOf } from '@domains/exercises/lib/exercises.js'
import { buildRoutineExercises, estimateWorkoutMinutes, countPlannedSets, collectFocusMuscles } from './lib/hero-plan.js'
import { COLOR_THEMES, heroVisual } from './lib/hero-theme.js'
import { findRoutineSubstitution } from '../week-strip/lib/routine-substitution.js'
import HeroHeader from './components/HeroHeader.jsx'
import DoneWorkoutSummary from './components/DoneWorkoutSummary.jsx'
import ActiveWorkoutBanner from './components/ActiveWorkoutBanner.jsx'
import PlannedWorkoutOverview from './components/PlannedWorkoutOverview.jsx'
import SubstitutedWorkoutPanel from './components/SubstitutedWorkoutPanel.jsx'
import WeekCompletePanel from './components/WeekCompletePanel.jsx'
import RestDayPanel from './components/RestDayPanel.jsx'
import HeroActions from './components/HeroActions.jsx'
import LegacyTodayRow from './components/LegacyTodayRow.jsx'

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
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [expanded, setExpanded] = useState(false)

  const isActive = Boolean(S?.active)
  const isDone = Boolean(doneToday)
  const todayIso = todayISO()

  const targetRoutines = useMemo(
    () => (todayRoutines.length > 0 ? todayRoutines : (routine ? [routine] : [])),
    [todayRoutines, routine]
  )

  const substitution = useMemo(() => {
    if (isDone || isActive) return null
    return findRoutineSubstitution({ S, iso: todayIso, routines: targetRoutines })
  }, [S, isDone, isActive, todayIso, targetRoutines])

  const isSubstituted = Boolean(substitution)
  const hasPlanned = Boolean(targetRoutines.length > 0) && !isDone && !isActive && !isSubstituted
  // Every session the week's plan asked for is done: this outranks the substituted/planned/rest
  // views so an already-moved session no longer invites "choose another workout".
  const isWeekComplete = Boolean(weekComplete) && !isActive

  const figure = useMemo(() => figureOf(S), [S?.exFigure, S?.body])

  const routineExercises = useMemo(
    () => buildRoutineExercises(todayRoutines, routine, S?.restSec),
    [todayRoutines, routine, S?.restSec]
  )

  const estimatedWorkoutMinutes = useMemo(
    () => estimateWorkoutMinutes(routineExercises),
    [routineExercises]
  )

  const totalPlannedSets = useMemo(
    () => countPlannedSets(routineExercises, plannedSetsCount),
    [routineExercises, plannedSetsCount]
  )

  const focusMuscles = useMemo(() => collectFocusMuscles(routineExercises), [routineExercises])

  // Card theme styling dynamically derived from the active icon & routine color
  const currentRoutine = routine || todayRoutines[0] || null

  const { iconName, colorKey } = useMemo(
    () => heroVisual({ isActive, isDone, hasPlanned, isSubstituted, isWeekComplete, currentRoutine }),
    [isActive, isDone, hasPlanned, isSubstituted, isWeekComplete, currentRoutine]
  )

  const stateTheme = COLOR_THEMES[colorKey] || COLOR_THEMES.slate

  return (
    <section
      data-tone={colorKey}
      className={`card ${colorKey} before:hidden mb-4 p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border ${stateTheme.border} shadow-xs relative overflow-hidden transition-all duration-300`}
    >
      <HeroHeader
        isFa={isFa}
        iconName={iconName}
        colorKey={colorKey}
        stateTheme={stateTheme}
        isActive={isActive}
        isDone={isDone}
        hasPlanned={hasPlanned}
        isSubstituted={isSubstituted}
        isWeekComplete={isWeekComplete}
        todayName={todayName}
      />

      {isActive ? (
        <ActiveWorkoutBanner isFa={isFa} nav={nav} />
      ) : isWeekComplete ? (
        <>
          {isDone && (
            <DoneWorkoutSummary
              isFa={isFa}
              doneVol={doneVol}
              doneSetsCount={doneSetsCount}
              doneDuration={doneDuration}
              unit={S?.unit}
            />
          )}
          <WeekCompletePanel isFa={isFa} />
        </>
      ) : isDone ? (
        <DoneWorkoutSummary
          isFa={isFa}
          doneVol={doneVol}
          doneSetsCount={doneSetsCount}
          doneDuration={doneDuration}
          unit={S?.unit}
        />
      ) : isSubstituted ? (
        <SubstitutedWorkoutPanel
          isFa={isFa}
          substitution={substitution}
          todayName={todayName}
        />
      ) : hasPlanned ? (
        <PlannedWorkoutOverview
          isFa={isFa}
          exercises={routineExercises}
          focusMuscles={focusMuscles}
          plannedExCount={plannedExCount}
          totalPlannedSets={totalPlannedSets}
          estimatedWorkoutMinutes={estimatedWorkoutMinutes}
          stateTheme={stateTheme}
          routine={routine}
          todayRoutines={todayRoutines}
          nav={nav}
          figure={figure}
          expanded={expanded}
          setExpanded={setExpanded}
          unit={S?.unit}
        />
      ) : (
        <RestDayPanel isFa={isFa} />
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
      />

      <LegacyTodayRow S={S} todayName={todayName} nav={nav} />
    </section>
  )
}
