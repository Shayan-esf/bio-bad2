import { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import { baseLang, dateLocale, getLang, t } from '@shared/lib/i18n/i18n.js'
import { DAYS, fmtDur, isoOf, todayISO, trRoutineName } from '@shared/lib/i18n/format.js'
import { effectiveRoutines, setsDone, workoutDay, workoutVolume } from '@domains/workout/lib/history/history.js'
import { estimateWorkoutBurnLocal } from '@domains/workout/lib/mets-burn.js'
import { dayNoteOf } from '@domains/workout/lib/day-notes.js'
import { LightSessionBanner } from '@domains/workout/index.js'
import { sessionNoProg } from '@domains/workout/lib/session-noprog.js'
import { loadOf, loadOfActive, loadOfRoutine, loadOfWorkouts } from '@domains/exercises/lib/muscles.js'
import { buildRoutineExercises, estimateWorkoutMinutes } from './lib/hero-plan.js'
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
import WorkoutHeroArtwork, { detectMusclesFromTitle, pickFocusRegions } from './components/WorkoutHeroArtwork.jsx'
import './workout-hero.css'
import { isWeeklyPlanWorkout } from '@domains/workout/lib/independent-program.js'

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
    const logs = S.workouts.filter(w => isWeeklyPlanWorkout(w) && workoutDay(w) === selectedIso)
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

  const resolvedDoneKcal = useMemo(() => {
    if (!selectedDoneWorkout) return 0
    const burn = estimateWorkoutBurnLocal(selectedDoneWorkout, S)
    return Math.round(burn?.grossKcal || 0)
  }, [selectedDoneWorkout, S])

  const isActive = isSelectedToday && isWeeklyPlanWorkout(S?.active)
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
  const substitutedSourceEntry = useMemo(
    () => Object.values(substitutedDayMap || {}).find(sub => sub?.substitutedIso === selectedIso) || null,
    [substitutedDayMap, selectedIso]
  )
  const isSubstitutedSource = Boolean(substitutedSourceEntry)
  const substitutedForDayLabel = useMemo(() => {
    const targetIso = substitutedSourceEntry?.targetIso
    if (!targetIso) return ''
    try {
      const d = new Date(targetIso + 'T12:00:00')
      return t(DAYS[d.getDay()])
    } catch {
      return ''
    }
  }, [substitutedSourceEntry])
  const hasExplicitDayOverride = Boolean(S?.dayPlan?.[selectedIso] && S.dayPlan[selectedIso] !== 'rest')
  const isOffRoutineDone = useMemo(() => {
    if (!isDone) return false
    const matchesPlanned = targetRoutines.some(pr => workoutMatchesRoutine(selectedDoneWorkout, pr))
    return isSubstitutedSource || isOverridden || hasExplicitDayOverride || targetRoutines.length === 0 || !matchesPlanned
  }, [isDone, targetRoutines, selectedDoneWorkout, isSubstitutedSource, isOverridden, hasExplicitDayOverride])

  // If the user explicitly marked this day with a rest reason and didn't log a workout, treat it as rest.
  const hasPlanned = Boolean(targetRoutines.length > 0) && !isDone && !isActive && !isSubstituted && !reasonTag
  const isWeekComplete = isSelectedToday && Boolean(weekComplete) && !isActive

  const routineExercises = useMemo(
    () => buildRoutineExercises(selectedDayRoutines, selectedPrimaryRoutine, S?.restSec),
    [selectedDayRoutines, selectedPrimaryRoutine, S?.restSec]
  )

  const estimatedWorkoutMinutes = useMemo(
    () => estimateWorkoutMinutes(routineExercises),
    [routineExercises]
  )

  const resolvedPlannedExCount = routineExercises.length || (isSelectedToday ? plannedExCount : 0)

  const activeWorkout = isActive ? S.active : null
  const substitutedWorkout = substitution?.workout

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

  const customExMap = useMemo(
    () => Object.fromEntries((S?.customEx || []).map(ex => [ex.id, ex])),
    [S?.customEx]
  )

  const { muscleLoad, titleLoad } = useMemo(() => {
    if (isWeekComplete && !isDone) return { muscleLoad: {}, titleLoad: {} }

    let exerciseLoad = {}
    const entriesLoad = entries =>
      loadOf(
        (entries || []).map(e => ({
          id: e.id,
          ex: e.exercise || customExMap[e.id] || e,
          sets: (e.sets || []).length || 1,
        }))
      )

    if (isActive && activeWorkout) {
      const doneLoad = loadOfActive(activeWorkout)
      exerciseLoad = Object.keys(doneLoad).length > 0 ? doneLoad : entriesLoad(activeWorkout.entries)
    } else if (isDone && selectedDoneWorkout) {
      const doneLoad = loadOfWorkouts([selectedDoneWorkout])
      exerciseLoad = Object.keys(doneLoad).length > 0 ? doneLoad : entriesLoad(selectedDoneWorkout.entries)
      if (!Object.keys(exerciseLoad).length && !isOffRoutineDone && targetRoutines.length > 0) {
        targetRoutines.forEach(r => {
          for (const [slug, sets] of Object.entries(loadOfRoutine(r, customExMap))) {
            exerciseLoad[slug] = (exerciseLoad[slug] || 0) + sets
          }
        })
      }
    } else if (isSubstituted && substitutedWorkout) {
      const subLoad = loadOfWorkouts([substitutedWorkout])
      exerciseLoad = Object.keys(subLoad).length > 0 ? subLoad : entriesLoad(substitutedWorkout.entries)
    } else if (hasPlanned) {
      targetRoutines.forEach(r => {
        for (const [slug, sets] of Object.entries(loadOfRoutine(r, customExMap))) {
          exerciseLoad[slug] = (exerciseLoad[slug] || 0) + sets
        }
      })
    } else {
      return { muscleLoad: {}, titleLoad: {} }
    }

    const displayTitle = trRoutineName(
      activeWorkout?.name || selectedDoneWorkout?.name || substitutedWorkout?.name || selectedDayName
    )
    return {
      muscleLoad: exerciseLoad,
      titleLoad: detectMusclesFromTitle(displayTitle),
    }
  }, [
    isWeekComplete,
    isDone,
    isActive,
    activeWorkout,
    selectedDoneWorkout,
    isOffRoutineDone,
    isSubstituted,
    substitutedWorkout,
    hasPlanned,
    targetRoutines,
    customExMap,
    selectedDayName,
  ])

  // High-frequency athletes (>5 sessions/week) focus on 1 primary region; others show up to 2 distinct zoomed regions.
  const maxMuscleFocus = plannedPerWeek > 5 ? 1 : 2
  const focusCount = useMemo(
    () => pickFocusRegions(muscleLoad, maxMuscleFocus, titleLoad).length,
    [muscleLoad, maxMuscleFocus, titleLoad]
  )
  const hasSideArtwork = isActive || (hasPlanned && !isWeekComplete) || focusCount > 0

  const heroSection = (
    <section
      data-tone={colorKey}
      className={`workout-hero card ${colorKey} relative isolate overflow-hidden rounded-[26px] px-5 py-6 sm:px-6 sm:py-7 ${
        hasWeekStrip ? '!mb-0' : 'mb-6'
      }`}
    >
      <WorkoutHeroArtwork
        isTraining={isActive || (hasPlanned && !isWeekComplete)}
        iconName={iconName}
        muscleLoad={muscleLoad}
        titleLoad={titleLoad}
        body={S?.body || 'male'}
        maxFocus={maxMuscleFocus}
      />
      <motion.div
        key={selectedIso}
        initial={{ opacity: 0.72, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="relative z-10"
      >
        <div
          className={
            focusCount > 1
              ? 'pe-[124px] sm:pe-[140px]'
              : hasSideArtwork
                ? 'pe-[106px] sm:pe-[120px]'
                : undefined
          }
        >
          <HeroHeader
            isFa={isFa}
            isActive={isActive}
            isDone={isDone}
            hasPlanned={hasPlanned}
            isSubstituted={isSubstituted}
            isWeekComplete={isWeekComplete}
            todayName={trRoutineName(activeWorkout?.name || selectedDoneWorkout?.name || substitutedWorkout?.name || selectedDayName)}
            isSelectedToday={isSelectedToday}
            isSelectedPast={isSelectedPast}
            isSelectedFrozen={isSelectedFrozen}
            isOffRoutineDone={isOffRoutineDone}
            substitutedForDayLabel={substitutedForDayLabel}
            isOverridden={isOverridden}
            reasonTag={reasonTag}
            iconName={iconName}
            tone={colorKey}
          />

          {isActive ? (
            <ActiveWorkoutBanner isFa={isFa} workout={activeWorkout} />
          ) : !isWeekComplete && !isDone && !isSubstituted && hasPlanned ? (
            <PlannedWorkoutOverview
              isFa={isFa}
              plannedExCount={resolvedPlannedExCount}
              estimatedWorkoutMinutes={estimatedWorkoutMinutes}
            />
          ) : null}
        </div>

        {isActive ? (
          sessionNoProg(S.active) && <LightSessionBanner />
        ) : isWeekComplete ? (
          <>
            {isDone && (
              <DoneWorkoutSummary
                isFa={isFa}
                doneKcal={resolvedDoneKcal}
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
            doneKcal={resolvedDoneKcal}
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
        ) : !hasPlanned ? (
          <RestDayPanel
            isFa={isFa}
            iso={selectedIso}
            isSelectedToday={isSelectedToday}
            reasonTag={reasonTag}
            iconName={iconName}
            tone={colorKey}
          />
        ) : null}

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
