import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { t, baseLang, getLang, dateLocale, exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtDayNum, todayISO, isoOf, DAYS } from '@shared/lib/i18n/format.js'
import { effectiveRoutines, effectiveRoutineIds, workoutDay } from '../../../workout/lib/history/history.js'
import { dayNoteOf } from '../../../workout/lib/day-notes.js'
import { EXIDX } from '../../../exercises/lib/exercises.js'
import Icon from '@shared/ui/Icon.jsx'
import { calculateTargetStreak } from '../streak/streak-calc.js'
import TodayWeekStripHeader from './TodayWeekStripHeader.jsx'
import WeekStreakCard from './WeekStreakCard.jsx'
import SelectedDayInspector from './SelectedDayInspector.jsx'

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
  const [expandedExercises, setExpandedExercises] = useState(false)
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
    setExpandedExercises(false)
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

  // Exercises list for the selected day's routines
  const selectedRoutineExercises = useMemo(() => {
    if (!selectedRoutines.length) return []
    const list = []
    selectedRoutines.forEach(r => {
      ;(r.ex || []).forEach(item => {
        const def = EXIDX[item.id] || item
        const name = def ? exerciseNameFor(def) : (item.name || item.id)
        list.push({
          id: item.id,
          def,
          name,
          sets: item.sets?.length || item.targetSets || 3,
          reps: item.reps || item.targetReps || '۱۰',
          targetMuscle: def?.targetMuscle || def?.bp || null,
        })
      })
    })
    return list
  }, [selectedRoutines])

  const totalSelectedSets = useMemo(() => {
    return selectedRoutineExercises.reduce((acc, ex) => acc + (Number(ex.sets) || 0), 0)
  }, [selectedRoutineExercises])

  // Workouts logged on the selected date
  const selectedWorkouts = useMemo(() => {
    if (!selectedIso || !S?.workouts) return []
    return S.workouts.filter(w => workoutDay(w) === selectedIso)
  }, [S?.workouts, selectedIso])

  // 7-day Strip items with clear 5-state indicators
  const strip = useMemo(() => {
    if (!wkStart) return []
    const items = []

    for (let i = 0; i < 7; i++) {
      const d = new Date(wkStart)
      d.setDate(wkStart.getDate() + i)
      const iso = isoOf(d)
      const eff = effectiveRoutineIds(S, iso).length > 0
      const ovr = S?.dayPlan?.[iso] !== undefined
      const done = doneDays?.has?.(iso)
      const isDayToday = iso === today
      const isDaySelected = iso === selectedIso
      const isFrozenDay = frozenDaySet.has(iso)
      const note = dayNoteOf(S, iso)
      const isPast = iso < today

      // 1. Scheduled & Completed -> Emerald green
      // 2. Unscheduled & Completed -> Cyan / Sky (Bonus / Extra)
      // 3. Scheduled & Missed (past date without workout) -> Rose / Red
      // 4. Scheduled & Upcoming/Today -> Blue (or Amber if rescheduled)
      // 5. Day note on off-day -> Purple
      // 6. Rest day -> Transparent
      let dotClass = 'bg-transparent'
      if (done && eff) {
        dotClass = 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]'
      } else if (done && !eff) {
        dotClass = 'bg-cyan-500 shadow-[0_0_6px_rgba(6,182,212,0.85)] ring-1 ring-cyan-400/50'
      } else if (!done && eff && isPast) {
        dotClass = 'bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.8)]'
      } else if (!done && eff && !isPast) {
        dotClass = ovr
          ? 'bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.7)]'
          : 'bg-[#155dfc] shadow-[0_0_6px_rgba(21,93,252,0.6)]'
      } else if (note) {
        dotClass = 'bg-purple-500 shadow-[0_0_6px_rgba(168,85,247,0.7)]'
      }

      items.push(
        <button
          key={iso}
          type="button"
          onClick={() => {
            setSelectedIso(iso)
            setExpandedExercises(false)
          }}
          aria-label={`${t(DAYS[d.getDay()])} ${fmtDayNum(d)}${isFrozenDay ? (isFa ? ' — پوشش فریز' : ' — frozen') : ''}`}
          className="group relative flex flex-col items-center gap-1.5 py-1.5 px-0.5 transition-all duration-200 active:scale-95 cursor-pointer bg-transparent border-0 select-none"
        >
          {/* Weekday name */}
          <span
            className={`text-[11px] font-bold tracking-tight transition-colors ${
              isDaySelected
                ? 'text-[#155dfc] dark:text-[#38bdf8] font-black'
                : isDayToday
                  ? 'text-amber-500 dark:text-amber-400 font-bold'
                  : 'text-[var(--label-3)] group-hover:text-[var(--label-2)]'
            }`}
          >
            {t(DAYS[d.getDay()])}
          </span>

          {/* Day number badge — a frozen day trades its number for the freeze glyph */}
          <span
            className={`grid h-8 w-8 place-items-center rounded-xl text-[14px] font-black tabular-nums transition-all ${
              isDaySelected
                ? 'bg-[#155dfc] text-white shadow-xs shadow-blue-600/30 scale-105'
                : isFrozenDay
                  ? `bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 shadow-2xs ${
                      isDayToday ? 'ring-2 ring-amber-500/70' : 'ring-1 ring-cyan-500/30'
                    }`
                  : isDayToday
                    ? 'bg-amber-500 text-white shadow-2xs shadow-amber-500/25 font-black'
                    : 'text-[var(--label)] group-hover:text-[#155dfc]'
            }`}
          >
            {isFrozenDay ? (
              <Icon name="snowflake" style={{ fontSize: 13 }} />
            ) : isFa ? (
              toPersianDigits(fmtDayNum(d))
            ) : (
              fmtDayNum(d)
            )}
          </span>

          {/* Footer slot: the freeze badge replaces the status dot on a shielded day */}
          <span className="flex h-3 items-center justify-center">
            {isFrozenDay ? (
              <span
                className="inline-flex items-center gap-0.5 rounded-full bg-cyan-500/15 px-1 py-[1px] text-[8.5px] font-black leading-none text-cyan-700 dark:text-cyan-300"
                title={isFa ? 'این روز با فریز پوشش داده شد' : 'This day was covered by a freeze'}
              >
                <Icon name="snowflake" style={{ fontSize: 7 }} />
              </span>
            ) : (
              <span className={`h-1.5 w-1.5 rounded-full transition-all ${dotClass} ${isDaySelected ? 'scale-125' : ''}`} />
            )}
          </span>
        </button>
      )
    }
    return items
  }, [wkStart, S, doneDays, today, selectedIso, isFa, frozenDaySet])

  // Deficit calculation for weekly target
  const weekDeficitInfo = useMemo(() => {
    if (!plannedPerWeek || plannedPerWeek <= 0) return null
    const deficit = Math.max(0, plannedPerWeek - doneThisWeek)
    if (deficit <= 0) return null

    // Case 1: Past week (weekOffset < 0) - week is completed and has deficit
    if (weekOffset < 0) {
      return {
        type: 'past_deficit',
        deficit,
        done: doneThisWeek,
        planned: plannedPerWeek,
        title: isFa
          ? `کسری جلسات هفتگی (${toPersianDigits(deficit)} جلسه)`
          : `Weekly Session Deficit (${deficit} session${deficit > 1 ? 's' : ''})`,
        message: isFa
          ? `در این هفته تنها ${toPersianDigits(doneThisWeek)} جلسه از ${toPersianDigits(plannedPerWeek)} جلسه برنامه‌ریزی‌شده انجام شد (${toPersianDigits(deficit)} جلسه کسری نسبت به هدف).`
          : `Only ${doneThisWeek} of ${plannedPerWeek} planned sessions were completed this week (${deficit} session deficit).`,
      }
    }

    // Case 2: Current week (weekOffset === 0)
    if (weekOffset === 0 && wkStart) {
      let remainingDaysCount = 0
      let pastMissedCount = 0
      let firstMissedIso = null

      for (let i = 0; i < 7; i++) {
        const d = new Date(wkStart)
        d.setDate(wkStart.getDate() + i)
        const iso = isoOf(d)
        const hasPlan = effectiveRoutineIds(S, iso).length > 0
        const hasDone = doneDays?.has?.(iso)
        if (iso >= today) {
          remainingDaysCount++
        } else if (hasPlan && !hasDone) {
          pastMissedCount++
          if (!firstMissedIso) firstMissedIso = iso
        }
      }

      const cannotReachGoal = (doneThisWeek + remainingDaysCount) < plannedPerWeek
      if (cannotReachGoal || pastMissedCount > 0) {
        const shortfall = cannotReachGoal ? plannedPerWeek - (doneThisWeek + remainingDaysCount) : pastMissedCount
        return {
          type: 'current_deficit',
          deficit: shortfall,
          done: doneThisWeek,
          planned: plannedPerWeek,
          firstMissedIso,
          title: isFa
            ? (cannotReachGoal
                ? `هشدار کسری قطعی برنامه (${toPersianDigits(shortfall)} جلسه)`
                : `هشدار کسری: ${toPersianDigits(pastMissedCount)} جلسه از برنامه رد شده است`)
            : (cannotReachGoal
                ? `Deficit Warning: ${shortfall} session shortfall`
                : `Warning: ${pastMissedCount} scheduled session(s) missed`),
          message: isFa
            ? (cannotReachGoal
                ? `با توجه به روزهای باقی‌مانده این هفته، رسیدن به سقف ${toPersianDigits(plannedPerWeek)} جلسه ممکن نیست مگر اینکه جلسه جبرانی فوق‌العاده ثبت نمایید.`
                : `تاکنون ${toPersianDigits(doneThisWeek)} از ${toPersianDigits(plannedPerWeek)} جلسه ثبت شده و ${toPersianDigits(pastMissedCount)} جلسه از برنامه‌ریزی روزهای گذشته انجام نشده است.`)
            : (cannotReachGoal
                ? `Remaining days are not enough to reach ${plannedPerWeek} sessions unless makeup workouts are added.`
                : `${doneThisWeek} of ${plannedPerWeek} sessions completed; ${pastMissedCount} scheduled session(s) missed earlier this week.`),
        }
      }
    }

    return null
  }, [plannedPerWeek, doneThisWeek, weekOffset, wkStart, S, doneDays, today, isFa])

  const deficitKey = useMemo(() => {
    if (!weekDeficitInfo) return null
    const wkIso = wkStart ? isoOf(wkStart) : 'wk'
    return `${wkIso}_${weekDeficitInfo.type}_${weekDeficitInfo.deficit}`
  }, [weekDeficitInfo, wkStart])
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
          <motion.div
            key={deficitKey}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
            transition={{ duration: 0.2 }}
            className="mb-3.5 p-3 rounded-2xl bg-gradient-to-r from-rose-500/[0.12] via-amber-500/[0.08] to-rose-500/[0.06] border border-rose-500/25 shadow-2xs flex items-start gap-2.5 relative"
          >
            <span className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
              <Icon name="alertTriangle" style={{ fontSize: 16 }} />
            </span>
            <div className="min-w-0 flex-1 text-start">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="text-[12px] font-black text-rose-700 dark:text-rose-300 m-0">
                  {weekDeficitInfo.title}
                </h4>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20 tabular-nums">
                    {isFa
                      ? `${toPersianDigits(weekDeficitInfo.done)} از ${toPersianDigits(weekDeficitInfo.planned)} جلسه`
                      : `${weekDeficitInfo.done}/${weekDeficitInfo.planned} sessions`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDismissedDeficits(prev => ({ ...prev, [deficitKey]: true }))}
                    className="w-6 h-6 rounded-lg text-rose-500/70 hover:text-rose-700 dark:text-rose-400/70 dark:hover:text-rose-200 hover:bg-rose-500/15 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    title={isFa ? 'بستن هشدار' : 'Dismiss'}
                    aria-label={isFa ? 'بستن هشدار' : 'Dismiss'}
                  >
                    <Icon name="xmark" size={13} />
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-[var(--label-2)] font-medium mt-1 leading-relaxed m-0">
                {weekDeficitInfo.message}
              </p>
              {/* {weekDeficitInfo.firstMissedIso && (
                <div className="mt-2.5 pt-2 border-t border-rose-500/20 flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[10.5px] font-semibold text-rose-800 dark:text-rose-200">
                    {isFa ? 'تمرین این روز را انجام داده‌اید؟' : t('Did you complete this missed session?')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIso(weekDeficitInfo.firstMissedIso)
                        logPastWorkoutSheet({
                          iso: weekDeficitInfo.firstMissedIso,
                          routineIds: effectiveRoutineIds(S, weekDeficitInfo.firstMissedIso),
                        })
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-black text-white bg-rose-600 hover:bg-rose-500 transition-all cursor-pointer shadow-2xs border-0 active:scale-95"
                    >
                      <Icon name="plusCircle" style={{ fontSize: 11 }} />
                      <span>{isFa ? 'ثبت دستی جلسه' : t('Log missed workout')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIso(weekDeficitInfo.firstMissedIso)
                        dayOverrideSheet(weekDeficitInfo.firstMissedIso)
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-bold text-[var(--label)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-rose-500/30 transition-all cursor-pointer active:scale-95"
                    >
                      <Icon name="pencil" style={{ fontSize: 10 }} />
                      <span>{isFa ? 'ادیت برنامه' : t('Edit plan')}</span>
                    </button>
                  </div>
                </div>
              )} */}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. 7-Day Calendar Strip */}
      <div className="grid grid-cols-7 gap-1 pt-1 pb-1">{strip}</div>

      {/* Mini-Legend for day statuses */}
      <div className="flex items-center justify-center gap-3 flex-wrap pt-2 pb-0.5 text-[10px] text-[var(--label-3)] font-semibold border-t border-black/5 dark:border-white/5 mt-1.5 select-none">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_4px_rgba(16,185,129,0.7)]" />
          <span>{isFa ? 'طبق برنامه' : t('On plan')}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_4px_rgba(6,182,212,0.8)]" />
          <span>{isFa ? 'فوق‌العاده / خارج برنامه' : t('Bonus')}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_4px_rgba(244,63,94,0.7)]" />
          <span>{isFa ? 'انجام‌نشده (کسری)' : t('Missed')}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#155dfc] shadow-[0_0_4px_rgba(21,93,252,0.6)]" />
          <span>{isFa ? 'برنامه آینده' : t('Upcoming')}</span>
        </span>
      </div>

      {/* 4. Selected Day Inspector Card (Direct Inline Inspection & Exercise Accordion) */}
      <SelectedDayInspector
        S={S}
        nav={nav}
        isFa={isFa}
        today={today}
        selectedIso={selectedIso}
        selectedDateLabel={selectedDateLabel}
        selectedRoutines={selectedRoutines}
        selectedRoutineExercises={selectedRoutineExercises}
        totalSelectedSets={totalSelectedSets}
        selectedWorkouts={selectedWorkouts}
        expandedExercises={expandedExercises}
        setExpandedExercises={setExpandedExercises}
        isSelectedDone={isSelectedDone}
        isSelectedFrozen={isSelectedFrozen}
        isSelectedOverride={isSelectedOverride}
        hasSelectedRoutine={hasSelectedRoutine}
      />
    </section>
  )
}
