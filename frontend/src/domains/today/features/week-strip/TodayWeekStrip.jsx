import { AnimatePresence } from 'framer-motion'
import TodayWeekStripHeader from './TodayWeekStripHeader.jsx'
import WeekStreakCard from './WeekStreakCard.jsx'
import WeekDaysGrid from './components/WeekDaysGrid.jsx'
import WeekDeficitBanner from './components/WeekDeficitBanner.jsx'
import WeekLegend from './components/WeekLegend.jsx'
import WeekProgressBar from './WeekProgressBar.jsx'
import SelectedDaySummary from './SelectedDaySummary.jsx'
import { useWeekStripSelection } from './useWeekStripSelection.js'

export default function TodayWeekStrip({
  S,
  nav,
  wkStart,
  wkLabel,
  weekOffset,
  setWeekOffset,
  doneDays,
  plannedPerWeek,
  doneThisWeek,
  weekGoalPct,
}) {
  const {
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
  } = useWeekStripSelection({
    S,
    wkStart,
    plannedPerWeek,
    doneThisWeek,
    weekOffset,
    doneDays,
  })

  return (
    <section
      data-tone="blue"
      className="card blue mb-4 p-4 rounded-2xl bg-[var(--surface-1)] border border-[#155dfc]/15 dark:border-blue-400/15 shadow-xs relative overflow-hidden backdrop-blur-xs"
    >

      {/* 1. Card Header: Title & Navigation Controls */}
      <TodayWeekStripHeader
        isFa={isFa}
        wkLabel={wkLabel}
        weekOffset={weekOffset}
        setWeekOffset={setWeekOffset}
        today={today}
      />

      {/* 2. Athletic Consistency & Streak Shield Card */}
      <WeekStreakCard
        isFa={isFa}
        expanded={streakExpanded}
        onToggle={() => setStreakExpanded(v => !v)}
        streak={streakData}
      />

      {/* 3. Weekly Progress Goal Bar */}
      {plannedPerWeek > 0 && (
        <WeekProgressBar
          isFa={isFa}
          plannedPerWeek={plannedPerWeek}
          doneThisWeek={doneThisWeek}
          weekGoalPct={weekGoalPct}
        />
      )}

      {/* Weekly Deficit Warning Banner (if user missed planned sessions) */}
      <AnimatePresence>
        {weekDeficitInfo && !isDeficitDismissed && (
          <WeekDeficitBanner
            key={deficitKey}
            info={weekDeficitInfo}
            isFa={isFa}
            onDismiss={() => setDismissedDeficits(prev => ({ ...prev, [deficitKey]: true }))}
          />
        )}
      </AnimatePresence>

      {/* 3. 7-Day Calendar Strip */}
      <WeekDaysGrid
        wkStart={wkStart}
        S={S}
        doneDays={doneDays}
        today={today}
        selectedIso={selectedIso}
        isFa={isFa}
        frozenDaySet={frozenDaySet}
        substitutedDayMap={substitutedDayMap}
        onSelectDay={selectDay}
      />

      {/* Mini-Legend for day statuses */}
      <WeekLegend isFa={isFa} />

      {/* 4. Selected Day Summary Bar (Clean, single-action inspector) */}
      <SelectedDaySummary
        isFa={isFa}
        selectedDateLabel={selectedDateLabel}
        selectedSubstituted={selectedSubstituted}
        isSelectedDone={isSelectedDone}
        isSelectedFrozen={isSelectedFrozen}
        selectedIso={selectedIso}
        today={today}
        hasSelectedRoutine={hasSelectedRoutine}
        isSelectedOverride={isSelectedOverride}
        hasCompletedWorkout={hasCompletedWorkout}
        selectedWorkouts={selectedWorkouts}
        selectedRoutines={selectedRoutines}
        nav={nav}
        S={S}
      />
    </section>
  )
}