import { useState, useMemo, useEffect, useCallback } from 'react'
import { AnimatePresence } from 'framer-motion'
import { t, baseLang, getLang, dateLocale } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { todayISO, isoOf, DAYS, trRoutineName } from '@shared/lib/i18n/format.js'
import { effectiveRoutines, effectiveRoutineIds, workoutDay } from '@domains/workout/lib/history/history.js'
import { workoutDetailSheet, dayOverrideSheet, logPastWorkoutSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { calculateTargetStreak } from '../streak/streak-calc.js'
import TodayWeekStripHeader from './TodayWeekStripHeader.jsx'
import WeekStreakCard from './WeekStreakCard.jsx'
import WeekDaysGrid from './components/WeekDaysGrid.jsx'
import WeekDeficitBanner from './components/WeekDeficitBanner.jsx'
import WeekLegend from './components/WeekLegend.jsx'
import { computeWeekDeficit, deficitKeyOf } from './lib/week-deficit.js'
import { findRoutineSubstitution } from './lib/routine-substitution.js'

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
  const today = todayISO()
  const isFa = baseLang(getLang()) === 'fa'

  const streakData = useMemo(() => {
    return calculateTargetStreak({ S, today: new Date(), plannedPerWeek })
  }, [S, plannedPerWeek])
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
  const isSelectedFrozen = frozenDaySet.has(selectedIso)
  const isSelectedOverride = S?.dayPlan?.[selectedIso] !== undefined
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

  // Workouts logged on the selected date
  const selectedWorkouts = useMemo(() => {
    if (!selectedIso || !S?.workouts) return []
    return S.workouts.filter(w => workoutDay(w) === selectedIso)
  }, [S?.workouts, selectedIso])

  const selectDay = useCallback(iso => {
    setSelectedIso(iso)
  }, [])

  // Deficit calculation for weekly target (skipping substituted days)
  const weekDeficitInfo = useMemo(
    () => computeWeekDeficit({ plannedPerWeek, doneThisWeek, weekOffset, wkStart, S, doneDays, today, isFa, substitutedDayMap }),
    [plannedPerWeek, doneThisWeek, weekOffset, wkStart, S, doneDays, today, isFa, substitutedDayMap]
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
        <div className="mb-3.5 p-2.5 rounded-xl bg-gradient-to-r from-[var(--surface-2)] to-[var(--surface-3)]/40 border border-black/5 dark:border-white/5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--label-2)]">
              {isFa ? 'پیشرفت برنامه هفتگی' : t('Weekly Progress')}
            </span>
            <span className="font-black text-[var(--label)]">
              {isFa
                ? `${toPersianDigits(doneThisWeek)} از ${toPersianDigits(plannedPerWeek)} جلسه (${toPersianDigits(weekGoalPct)}٪)`
                : `${doneThisWeek} of ${plannedPerWeek} sessions (${weekGoalPct}%)`}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
            <div
              className={`h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none ${
                doneThisWeek >= plannedPerWeek
                  ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.35)]'
                  : 'bg-gradient-to-r from-[#155dfc] via-blue-500 to-indigo-500 shadow-[0_0_8px_rgba(21,93,252,0.3)]'
              }`}
              style={{ width: `${weekGoalPct}%` }}
            />
          </div>
        </div>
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
      <div className="mt-3 p-3 rounded-2xl bg-[var(--surface-2)]/70 dark:bg-[var(--surface-2)]/45 border border-[#155dfc]/15 dark:border-blue-400/10 shadow-2xs backdrop-blur-xs">
        <div className="flex items-center justify-between gap-2.5 flex-wrap">
          {/* Day Date & Status Badge */}
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="text-xs font-black text-[var(--label)]">
              {selectedDateLabel}
            </span>

            {selectedSubstituted ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/25">
                <Icon name="sparkles" style={{ fontSize: 9.5 }} />
                <span>{isFa ? 'جلسه جایگزین انجام شده' : t('Substituted session')}</span>
              </span>
            ) : isSelectedDone ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                <Icon name="checkCircle" style={{ fontSize: 10 }} />
                <span>{isFa ? 'تمرین انجام شد' : t('Completed')}</span>
              </span>
            ) : isSelectedFrozen ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
                <Icon name="snowflake" style={{ fontSize: 10 }} />
                <span>{isFa ? 'پوشش فریز' : t('Freeze day')}</span>
              </span>
            ) : selectedIso < today && hasSelectedRoutine ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25">
                <Icon name="alertCircle" style={{ fontSize: 10 }} />
                <span>{isFa ? 'انجام‌نشده (کسری)' : t('Missed')}</span>
              </span>
            ) : isSelectedOverride ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
                <Icon name="sliders" style={{ fontSize: 9.5 }} />
                <span>{isFa ? 'برنامه تغییر یافته' : t('Override')}</span>
              </span>
            ) : hasSelectedRoutine ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#155dfc]/10 text-[#155dfc] dark:bg-[#155dfc]/20 dark:text-[#38bdf8] border border-[#155dfc]/20">
                <Icon name="dumbbell" style={{ fontSize: 9.5 }} />
                <span>{isFa ? 'برنامه تنظیم‌شده' : t('Scheduled')}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/25">
                <Icon name="batteryCharging" style={{ fontSize: 9.5 }} />
                <span>{isFa ? 'روز استراحت' : t('Rest day')}</span>
              </span>
            )}
          </div>

          {/* Action Button: Single "مشاهده تمرین" button */}
          {hasCompletedWorkout ? (
            <button
              type="button"
              onClick={() => workoutDetailSheet(selectedWorkouts[0])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
            >
              <Icon name="documentText" style={{ fontSize: 12 }} />
              <span>{isFa ? 'مشاهده تمرین' : t('View workout')}</span>
            </button>
          ) : selectedSubstituted ? (
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => workoutDetailSheet(selectedSubstituted.workout)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
              >
                <Icon name="documentText" style={{ fontSize: 12 }} />
                <span>{isFa ? 'مشاهده تمرین' : t('View workout')}</span>
              </button>
              <button
                type="button"
                onClick={() => dayOverrideSheet(selectedIso)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-[var(--label)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-purple-500/20 transition-all cursor-pointer active:scale-95"
              >
                <Icon name="pencil" style={{ fontSize: 10.5 }} />
                <span>{isFa ? 'انتخاب تمرین دیگر' : t('Choose another')}</span>
              </button>
            </div>
          ) : hasSelectedRoutine ? (
            <div className="flex items-center gap-1.5 flex-wrap">
              {selectedIso < today && (
                <button
                  type="button"
                  onClick={() =>
                    logPastWorkoutSheet({
                      iso: selectedIso,
                      routineIds: effectiveRoutineIds(S, selectedIso),
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
                >
                  <Icon name="plusCircle" style={{ fontSize: 12 }} />
                  <span>{isFa ? 'ثبت دستی' : t('Log')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (selectedRoutines[0]?.id && nav) {
                    nav(`/plan/r/${selectedRoutines[0].id}`)
                  } else {
                    dayOverrideSheet(selectedIso)
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black text-[var(--on-primary)] bg-[var(--primary-action)] hover:opacity-90 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
              >
                <Icon name="dumbbell" style={{ fontSize: 11 }} />
                <span>{isFa ? 'مشاهده تمرین' : t('View workout')}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => dayOverrideSheet(selectedIso)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black text-[var(--label)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              <Icon name="pencil" style={{ fontSize: 11 }} />
              <span>{isFa ? 'تنظیم برنامه' : t('Set plan')}</span>
            </button>
          )}
        </div>

        {/* Substituted Notice Callout */}
        {selectedSubstituted && (
          <div className="mt-2.5 p-2.5 rounded-xl bg-purple-500/10 dark:bg-purple-500/15 border border-purple-500/20 text-xs text-[var(--label-2)] flex items-center justify-between gap-2 text-start">
            <span>
              {isFa
                ? `جایگزین این جلسه را در ${selectedSubstituted.substitutedDateLabel} رفتی و الان پیشنهاد می‌کنم استراحت کنی.`
                : t('You completed this session on {0}. We recommend resting today.', selectedSubstituted.substitutedDateLabel)}
            </span>
            <button
              type="button"
              onClick={() => dayOverrideSheet(selectedIso)}
              className="text-[11px] font-bold text-purple-600 dark:text-purple-300 hover:underline shrink-0 bg-transparent border-0 cursor-pointer p-0"
            >
              {isFa ? 'انتخاب تمرین دیگر' : t('Choose another')}
            </button>
          </div>
        )}

        {/* Routine Title for scheduled days (if not substituted) */}
        {!selectedSubstituted && hasSelectedRoutine && (
          <div className="mt-2 pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-xs text-[var(--label-2)]">
            <span className="font-bold text-[var(--label)] truncate">
              {selectedRoutines.map(r => trRoutineName(r.name)).join(' + ')}
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
