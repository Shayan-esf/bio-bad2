import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { t, baseLang, getLang, dateLocale, exerciseNameFor } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtDayNum, fmtDate, todayISO, isoOf, DAYS, trRoutineName, fmtVol } from '../../../../lib/i18n/format.js'
import { effectiveRoutines, effectiveRoutineIds, workoutDay } from '../../../../lib/history/history.js'
import { dayNoteOf } from '../../../../lib/workout/day-notes.js'
import { dayOverrideSheet, calendarSheet, exerciseDetailSheet, workoutDetailSheet, logPastWorkoutSheet } from '../../../../sheets.jsx'
import { EXIDX } from '../../../../lib/exercise/exercises.js'
import { MUSCLE_NAME } from '../../../../lib/exercise/muscles.js'
import { Thumb } from '../../../../components/media/Media.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { calculateTargetStreak } from '../streak/streak-calc.js'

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
  const {
    sessionStreak = 0,
    isSessionStreakActive = false,
    streakWeeks = 0,
    streakMonths = 0,
    totalStreakSessions = 0,
    target = 3,
    doneThisWeek: streakDoneThisWeek = 0,
    freezesRemainingThisMonth = 2,
    freezeShieldActive = false,
    streakState = 'empty',
  } = streakData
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
          aria-label={`${t(DAYS[d.getDay()])} ${fmtDayNum(d)}`}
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

          {/* Day number badge */}
          <span
            className={`grid h-8 w-8 place-items-center rounded-xl text-[14px] font-black tabular-nums transition-all ${
              isDaySelected
                ? 'bg-[#155dfc] text-white shadow-xs shadow-blue-600/30 scale-105'
                : isDayToday
                  ? 'bg-amber-500 text-white shadow-2xs shadow-amber-500/25 font-black'
                  : 'text-[var(--label)] group-hover:text-[#155dfc]'
            }`}
          >
            {isFa ? toPersianDigits(fmtDayNum(d)) : fmtDayNum(d)}
          </span>

          {/* Indicator dot */}
          <span className={`h-1.5 w-1.5 rounded-full transition-all ${dotClass} ${isDaySelected ? 'scale-125' : ''}`} />
        </button>
      )
    }
    return items
  }, [wkStart, S, doneDays, today, selectedIso, isFa])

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
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <CardIcon
            name="calendar"
            tone="blue"
            size="md"
          />
          <div>
            <h3 className="text-sm font-black text-[var(--label)] m-0">
              {isFa ? 'برنامه و تقویم هفتگی' : t('Weekly Plan')}
            </h3>
            <p className="text-[11px] text-[var(--label-3)] font-semibold m-0">{wkLabel}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Quick jump to Current Week if browsing future or past */}
          {weekOffset !== 0 && (
            <button
              type="button"
              className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-[#155dfc]/10 hover:bg-[#155dfc]/15 text-[#155dfc] dark:text-[#38bdf8] border border-[#155dfc]/25 transition-all cursor-pointer shadow-2xs active:scale-95"
              onClick={() => setWeekOffset(0)}
              title={isFa ? 'بازگشت به این هفته' : t('This week')}
            >
              {isFa ? 'این هفته' : t('This week')}
            </button>
          )}

          {/* Previous Week */}
          <button
            type="button"
            className="w-8 h-8 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
            onClick={() => setWeekOffset(w => w - 1)}
            title={t('Previous week')}
            aria-label={t('Previous week')}
          >
            <Icon name="chevronLeft" style={{ fontSize: 13 }} />
          </button>

          {/* Next Week (Unblocked, allows forward planning) */}
          <button
            type="button"
            className="w-8 h-8 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
            onClick={() => setWeekOffset(w => w + 1)}
            title={t('Next week')}
            aria-label={t('Next week')}
          >
            <Icon name="chevronRight" style={{ fontSize: 13 }} />
          </button>

          {/* Monthly Calendar View */}
          <button
            type="button"
            className="w-8 h-8 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
            onClick={() => calendarSheet(today)}
            title={t('Calendar')}
            aria-label={t('Calendar')}
          >
            <Icon name="calendar" style={{ fontSize: 13 }} />
          </button>
        </div>
      </div>

      {/* 2. Athletic Consistency & Streak Shield Card */}
      <div
        onClick={() => setStreakExpanded(v => !v)}
        className="mb-3.5 p-3 rounded-2xl bg-gradient-to-r from-amber-500/[0.09] via-[var(--surface-2)] to-cyan-500/[0.07] border border-amber-500/20 hover:border-amber-500/40 transition-all cursor-pointer flex items-center justify-between gap-3 select-none group shadow-2xs"
      >
        {/* Left: Flame & Session Continuity Metrics */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/25 to-orange-500/25 text-amber-600 dark:text-amber-400 border border-amber-500/35 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
            <Icon name="flame" style={{ fontSize: 18 }} />
          </div>
          <div className="min-w-0 text-start">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs sm:text-sm font-black text-[var(--label)] leading-snug truncate">
                {sessionStreak > 0
                  ? (isFa ? `${toPersianDigits(sessionStreak)} جلسه پیوسته منظم` : `${sessionStreak} Session Streak`)
                  : (isFa ? 'پیوستگی و تعهد تمرینی' : 'Consistency Streak')}
              </span>
              {sessionStreak > 0 && streakMonths > 0 ? (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                  {isFa ? `${toPersianDigits(streakMonths)} ماه` : `${streakMonths}m`}
                </span>
              ) : sessionStreak > 0 && streakWeeks > 0 ? (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                  {isFa ? `${toPersianDigits(streakWeeks)} هفته` : `${streakWeeks}w`}
                </span>
              ) : sessionStreak === 0 ? (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-neutral-500/10 text-[var(--label-2)] border border-neutral-500/20">
                  {isFa ? 'شروع نشده' : 'Not started'}
                </span>
              ) : null}
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] font-medium m-0 truncate mt-0.5">
              {sessionStreak > 0
                ? (isFa ? 'جلسات متوالی منظم · مشاهده جزئیات و تقویم' : 'Consistent regular sessions · View details')
                : (isFa ? 'جلسات را منظم ثبت کنید تا زنجیره شکل بگیرد' : 'Log workouts regularly to build streak')}
            </p>
          </div>
        </div>

        {/* Right: Functional Streak Freeze Shield Badge & Accordion Toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10.5px] font-black border transition-all ${
              freezeShieldActive
                ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.35)] animate-pulse'
                : 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/25'
            }`}
            title={isFa ? 'سپر محافظتی فریز استریک این ماه' : 'Monthly streak freeze shield'}
          >
            <Icon name="shield" style={{ fontSize: 11 }} className="text-cyan-500" />
            <span>
              {freezeShieldActive
                ? (isFa ? 'سپر فعال ❄️' : 'Protected ❄️')
                : (isFa ? `${toPersianDigits(freezesRemainingThisMonth)} فریز فعال` : `${freezesRemainingThisMonth} freeze left`)}
            </span>
          </span>

          <span className="w-6 h-6 rounded-lg bg-[var(--surface-3)]/60 text-[var(--label-3)] group-hover:text-[var(--label)] flex items-center justify-center transition-colors">
            <Icon
              name="chevronDown"
              style={{
                fontSize: 10,
                transform: streakExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.22s ease-out',
              }}
            />
          </span>
        </div>
      </div>

      {/* Expandable Minimal Streak & Freeze Drawer */}
      <AnimatePresence>
        {streakExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
            className="overflow-hidden mb-3.5"
          >
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-amber-500/20 flex flex-col gap-2.5 select-none shadow-2xs">
              {/* 1. Quick Stats Grid */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5">
                  <span className="text-[10px] text-[var(--label-3)] font-semibold block mb-0.5">
                    {isFa ? 'پیوستگی جلسات' : 'Sessions'}
                  </span>
                  <span className="text-base font-black text-amber-600 dark:text-amber-400 tabular-nums leading-none">
                    {isFa ? toPersianDigits(sessionStreak) : sessionStreak}
                  </span>
                  <span className="text-[9.5px] text-[var(--label-3)] block mt-1 font-medium">
                    {sessionStreak > 0
                      ? (isFa ? 'جلسه متوالی' : 'consecutive')
                      : (isFa ? 'شروع نشده' : 'not started')}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5">
                  <span className="text-[10px] text-[var(--label-3)] font-semibold block mb-0.5">
                    {isFa ? 'پایداری ماهانه' : 'Monthly'}
                  </span>
                  <span className="text-base font-black text-amber-600 dark:text-amber-400 tabular-nums leading-none">
                    {isFa ? toPersianDigits(streakMonths || streakWeeks) : (streakMonths || streakWeeks)}
                  </span>
                  <span className="text-[9.5px] text-[var(--label-3)] block mt-1 font-medium">
                    {streakMonths > 0
                      ? (isFa ? 'ماه متوالی' : 'months')
                      : streakWeeks > 0
                        ? (isFa ? 'هفته متوالی' : 'weeks')
                        : (isFa ? 'شروع نشده' : 'not started')}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5">
                  <span className="text-[10px] text-[var(--label-3)] font-semibold block mb-0.5">
                    {isFa ? 'سپر فریز ماه' : 'Freeze'}
                  </span>
                  <span className="text-base font-black text-cyan-600 dark:text-cyan-400 tabular-nums leading-none">
                    {isFa ? toPersianDigits(freezesRemainingThisMonth) : freezesRemainingThisMonth}
                  </span>
                  <span className="text-[9.5px] text-[var(--label-3)] block mt-1 font-medium">
                    {isFa ? 'از ۲ سهمیه ماهانه' : 'of 2 monthly'}
                  </span>
                </div>
              </div>

              {/* 2. Freeze Status Banner */}
              {freezeShieldActive ? (
                <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/25 flex items-center gap-2 text-[11px] text-cyan-800 dark:text-cyan-200">
                  <Icon name="shield" style={{ fontSize: 13 }} className="text-cyan-500 shrink-0" />
                  <span className="leading-snug">
                    {isFa
                      ? 'سپر فریز اکنون فعال است: زنجیره جلسات شما در این وقفه استراحت محافظت می‌شود.'
                      : 'Streak freeze is active: your chain is protected during this rest period.'}
                  </span>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 flex items-center gap-2 text-[10.5px] text-[var(--label-2)]">
                  <Icon name="shield" style={{ fontSize: 12 }} className="text-cyan-500 shrink-0" />
                  <span className="leading-snug">
                    {isFa
                      ? `بازه پیوستگی و فریز ماهانه است: ${toPersianDigits(freezesRemainingThisMonth)} سهمیه فعال (اول هر ماه ۲ سهمیه فریز ریست و فول می‌شود).`
                      : `Monthly streak & freeze: ${freezesRemainingThisMonth} active freezes (resets to full 2 each month).`}
                  </span>
                </div>
              )}

              {/* 3. Recent Chain Chips */}
              {streakData?.recentSessionChain?.length > 0 && (
                <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[10.5px] text-[var(--label-3)] flex-wrap gap-1.5">
                  <span className="font-semibold">{isFa ? 'آخرین جلسات ثبت‌شده:' : 'Recent sessions:'}</span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {streakData.recentSessionChain.slice(0, 4).map((s, idx) => (
                      <span
                        key={s.d || idx}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-1)] border border-black/5 dark:border-white/5 text-[10px] font-bold text-[var(--label)] tabular-nums shadow-2xs"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        <span>{fmtDate(s.d)}</span>
                        {s.status === 'frozen' && (
                          <span className="text-cyan-500 text-[9px]">❄️</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
              {weekDeficitInfo.firstMissedIso && (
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
              )}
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
      <div className="mt-3 p-3.5 rounded-2xl bg-[var(--surface-2)]/70 dark:bg-[var(--surface-2)]/45 border border-[#155dfc]/15 dark:border-blue-400/10 shadow-2xs backdrop-blur-xs">
        <div className="flex items-center justify-between gap-2.5 flex-wrap mb-2.5">
          {/* Day Date & Status Badge */}
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="text-xs font-black text-[var(--label)]">
              {selectedDateLabel}
            </span>

            {isSelectedDone && hasSelectedRoutine ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                <Icon name="checkCircle" style={{ fontSize: 10 }} />
                <span>{isFa ? 'تمرین طبق برنامه انجام شد' : t('Completed on plan')}</span>
              </span>
            ) : isSelectedDone && !hasSelectedRoutine ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
                <Icon name="sparkles" style={{ fontSize: 10 }} />
                <span>{isFa ? 'تمرین فوق‌العاده (خارج از برنامه)' : t('Bonus workout (Off plan)')}</span>
              </span>
            ) : !isSelectedDone && hasSelectedRoutine && selectedIso < today ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25">
                <Icon name="alertCircle" style={{ fontSize: 10 }} />
                <span>{isFa ? 'جلسه انجام‌نشده (کسری برنامه)' : t('Missed session (Deficit)')}</span>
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

          {/* Action Button: View Report if workout logged, otherwise Change/Set plan */}
          {selectedWorkouts.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                if (selectedWorkouts.length === 1) {
                  workoutDetailSheet(selectedWorkouts[0])
                } else {
                  workoutDetailSheet(selectedWorkouts[selectedWorkouts.length - 1])
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition-all cursor-pointer shadow-xs shadow-emerald-600/25 active:scale-95 border-0"
              title={isFa ? 'مشاهده گزارش کامل تمرین انجام‌شده' : t('View workout report')}
            >
              <Icon name="documentText" style={{ fontSize: 12 }} />
              <span>{isFa ? 'مشاهده گزارش تمرین' : t('View Report')}</span>
            </button>
          ) : selectedIso < today ? (
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() =>
                  logPastWorkoutSheet({
                    iso: selectedIso,
                    routineIds: effectiveRoutineIds(S, selectedIso),
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
                title={isFa ? 'ثبت دستی تمرین برای این روز گذشته' : t('Log past workout')}
              >
                <Icon name="plusCircle" style={{ fontSize: 12 }} />
                <span>{isFa ? 'ثبت دستی' : t('Log')}</span>
              </button>

              <button
                type="button"
                onClick={() => dayOverrideSheet(selectedIso)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-[var(--label)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 transition-all cursor-pointer shadow-xs active:scale-95"
                title={isFa ? 'تنظیم یا ادیت برنامه این روز' : t('Edit')}
              >
                <Icon name="pencil" style={{ fontSize: 10.5 }} />
                <span>{isFa ? 'ادیت برنامه' : t('Edit plan')}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => dayOverrideSheet(selectedIso)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black text-[var(--on-primary)] bg-[var(--primary-action)] hover:opacity-90 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
              title={isFa ? 'تنظیم یا تغییر برنامه این روز' : t('Edit')}
            >
              <Icon name="pencil" style={{ fontSize: 11 }} />
              <span>{hasSelectedRoutine ? (isFa ? 'تغییر برنامه' : t('Change')) : (isFa ? 'تنظیم برنامه' : t('Set plan'))}</span>
            </button>
          )}
        </div>

        {/* Past Uncompleted Workout Callout */}
        {selectedIso < today && !isSelectedDone && (
          <div className="p-3 mb-3 rounded-xl bg-gradient-to-r from-rose-500/[0.12] via-amber-500/[0.08] to-rose-500/[0.04] border border-rose-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-start">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Icon name={hasSelectedRoutine ? 'alertCircle' : 'calendar'} style={{ fontSize: 16 }} />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-black text-[var(--label)] leading-snug">
                  {hasSelectedRoutine
                    ? (isFa ? 'جلسه این روز انجام نشده است' : t('Scheduled session was not completed'))
                    : (isFa ? 'تمرینی در این روز گذشته ثبت نشده است' : t('No workout logged for this past day'))}
                </div>
                <div className="text-[10.5px] text-[var(--label-2)] mt-0.5 leading-relaxed">
                  {isFa
                    ? 'می‌توانید برنامه و حرکات این روز را تغییر داده و ادیت کنید، یا جلسه تمرینی را به صورت دستی ثبت نمایید.'
                    : 'You can edit the routine for this day or manually log your past workout.'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() =>
                  logPastWorkoutSheet({
                    iso: selectedIso,
                    routineIds: effectiveRoutineIds(S, selectedIso),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
              >
                <Icon name="plusCircle" style={{ fontSize: 13 }} />
                <span>{isFa ? 'ثبت دستی جلسه' : t('Log workout')}</span>
              </button>

              {hasSelectedRoutine && selectedRoutines[0]?.id && nav && (
                <button
                  type="button"
                  onClick={() => nav(`/plan/r/${selectedRoutines[0].id}`)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-[#155dfc] dark:text-[#38bdf8] bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/25 transition-all cursor-pointer active:scale-95"
                >
                  <Icon name="pencil" style={{ fontSize: 11 }} />
                  <span>{isFa ? 'ویرایش حرکات روتین' : t('Edit routine')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => dayOverrideSheet(selectedIso)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-[var(--label)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 transition-all cursor-pointer active:scale-95"
              >
                <Icon name="sliders" style={{ fontSize: 11 }} />
                <span>{isFa ? 'تغییر برنامه' : t('Change routine')}</span>
              </button>
            </div>
          </div>
        )}

        {/* Completed Workout Summary Cards */}
        {selectedWorkouts.length > 0 && (
          <div className="flex flex-col gap-2 mb-2.5">
            {selectedWorkouts.map(w => {
              const durMin = w.end && w.start ? Math.max(1, Math.round((w.end - w.start) / 60000)) : null
              const totalSets = (w.entries || []).reduce(
                (acc, e) => acc + (e.sets?.filter?.(s => s && s.completed !== false && (s.reps > 0 || s.time > 0))?.length || 0),
                0
              )
              return (
                <div
                  key={w.id}
                  onClick={() => workoutDetailSheet(w)}
                  className="p-3 rounded-xl bg-gradient-to-r from-emerald-500/[0.12] via-teal-500/[0.08] to-emerald-500/[0.04] border border-emerald-500/25 flex items-center justify-between gap-2.5 transition-all cursor-pointer hover:bg-emerald-500/15 shadow-2xs group"
                  title={isFa ? 'کلیک کنید تا گزارش کامل تمرین باز شود' : t('Click to view full workout report')}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-2xs">
                      <Icon name="checkCircle" style={{ fontSize: 15 }} />
                    </span>
                    <div className="min-w-0 text-start">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="text-xs font-black text-[var(--label)] m-0 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          {w.name || (isFa ? 'تمرین تکمیل‌شده' : t('Completed Workout'))}
                        </h4>
                        {w.prs && w.prs.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-[9.5px] font-black px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300">
                            <Icon name="trophy" style={{ fontSize: 10 }} />
                            <span>{isFa ? `${toPersianDigits(w.prs.length)} رکورد` : `${w.prs.length} PRs`}</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[10.5px] text-[var(--label-2)] font-semibold mt-0.5">
                        {durMin && (
                          <>
                            <span className="tabular-nums">
                              {isFa ? `${toPersianDigits(durMin)} دقیقه` : `${durMin} min`}
                            </span>
                            <span>·</span>
                          </>
                        )}
                        {totalSets > 0 && (
                          <>
                            <span className="tabular-nums">
                              {isFa ? `${toPersianDigits(totalSets)} ست انجام‌شده` : `${totalSets} sets done`}
                            </span>
                            <span>·</span>
                          </>
                        )}
                        {w.vol > 0 && (
                          <span className="tabular-nums text-emerald-600 dark:text-emerald-400 font-bold">
                            {fmtVol(w.vol, S?.unit || 'kg')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] font-black text-emerald-600 dark:text-emerald-400 group-hover:underline shrink-0">
                    <span>{isFa ? 'گزارش کامل' : t('Full report')}</span>
                    <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 11 }} />
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Routine Name & Exercise Accordion */}
        {hasSelectedRoutine ? (
          <div className="flex flex-col gap-2">
            {/* Routine Title and Metrics Bar with Accordion Toggle */}
            <div
              onClick={() => setExpandedExercises(v => !v)}
              className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-1)] hover:bg-[var(--surface-3)]/60 border border-black/6 dark:border-white/8 transition-all cursor-pointer select-none group shadow-2xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#155dfc]/10 dark:bg-[#155dfc]/20 text-[#155dfc] dark:text-[#38bdf8] border border-[#155dfc]/20 flex items-center justify-center shrink-0 shadow-2xs">
                  <Icon name="dumbbell" style={{ fontSize: 14 }} />
                </span>
                <div className="min-w-0 text-start">
                  <h4 className="text-xs font-black text-[var(--label)] m-0 truncate group-hover:text-[#155dfc] dark:group-hover:text-[#38bdf8] transition-colors">
                    {selectedRoutines.map(r => trRoutineName(r.name)).join(' + ')}
                  </h4>
                  <div className="flex items-center gap-1.5 text-[10.5px] text-[var(--label-3)] font-semibold mt-0.5">
                    <span className="tabular-nums">
                      {isFa ? `${toPersianDigits(selectedRoutineExercises.length)} حرکت` : `${selectedRoutineExercises.length} exercises`}
                    </span>
                    <span>·</span>
                    <span className="tabular-nums">
                      {isFa ? `${toPersianDigits(totalSelectedSets)} ست هدف` : `${totalSelectedSets} planned sets`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Accordion Chevron & Text */}
              <div className="flex items-center gap-1 text-[11px] font-black text-[#155dfc] dark:text-[#38bdf8] group-hover:underline shrink-0">
                <span>{expandedExercises ? (isFa ? 'بستن' : t('Close')) : (isFa ? 'مشاهده حرکات' : t('View details'))}</span>
                <Icon name={expandedExercises ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 12 }} />
              </div>
            </div>

            {/* Expandable Exercise Drawer with Shape/Thumbnails and How-to Screen on Click */}
            <AnimatePresence>
              {expandedExercises && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                  className="overflow-hidden"
                >
                  <div className="p-2.5 rounded-xl bg-[var(--surface-1)]/90 border border-black/6 dark:border-white/6 flex flex-col gap-2 max-h-64 overflow-y-auto no-scrollbar shadow-inner-2xs">
                    {selectedRoutineExercises.map((ex, idx) => (
                      <div
                        key={ex.id || idx}
                        onClick={() => exerciseDetailSheet(ex.def)}
                        className="flex items-center justify-between p-2 rounded-xl bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] border border-black/4 dark:border-white/5 text-start gap-2.5 transition-all cursor-pointer group active:scale-[0.99]"
                        title={isFa ? 'مشاهده نحوه اجرای حرکت' : t('View exercise guide')}
                      >
                        {/* Exercise Figure / Thumbnail + Name */}
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 flex items-center justify-center bg-[var(--surface-1)] border border-black/6 dark:border-white/6 [&_.thumb]:w-11 [&_.thumb]:h-11 [&_.thumb]:object-cover group-hover:scale-105 transition-transform shadow-2xs">
                            <Thumb ex={ex.def} />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black text-[var(--label)] truncate group-hover:text-[#155dfc] dark:group-hover:text-[#38bdf8] transition-colors">
                                {ex.name}
                              </span>
                            </div>
                            {ex.targetMuscle && (
                              <span className="text-[10px] text-[var(--label-3)] font-semibold block truncate mt-0.5">
                                {t(MUSCLE_NAME[ex.targetMuscle] || ex.targetMuscle)}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Sets x Reps badge & Action Chevron */}
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] font-black text-[var(--label)] tabular-nums bg-[var(--surface-1)] px-2.5 py-1 rounded-lg border border-black/5 dark:border-white/5 shadow-2xs">
                            {isFa ? `${toPersianDigits(ex.sets)} ست · ${toPersianDigits(ex.reps)}` : `${ex.sets} sets · ${ex.reps}`}
                          </span>
                          <span className="w-5 h-5 rounded-md flex items-center justify-center text-[var(--label-3)] group-hover:text-[#155dfc] group-hover:-translate-x-0.5 transition-all">
                            <Icon name="chevronLeft" style={{ fontSize: 11 }} />
                          </span>
                        </div>
                      </div>
                    ))}

                    {selectedRoutines[0]?.id && (
                      <div className="pt-2 text-center flex items-center justify-center gap-3.5 flex-wrap">
                        {selectedIso < today && !isSelectedDone && (
                          <button
                            type="button"
                            onClick={() =>
                              logPastWorkoutSheet({
                                iso: selectedIso,
                                routineIds: effectiveRoutineIds(S, selectedIso),
                              })
                            }
                            className="text-[11px] font-black text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 bg-transparent border-0 cursor-pointer p-0"
                          >
                            <Icon name="plusCircle" style={{ fontSize: 12 }} />
                            <span>{isFa ? 'ثبت دستی همین روتین' : t('Log this routine')}</span>
                          </button>
                        )}
                        {nav && (
                          <button
                            type="button"
                            onClick={() => nav(`/plan/r/${selectedRoutines[0].id}`)}
                            className="text-[11px] font-black text-[#155dfc] dark:text-[#38bdf8] hover:underline inline-flex items-center gap-1 bg-transparent border-0 cursor-pointer p-0"
                          >
                            <Icon name="pencil" style={{ fontSize: 11 }} />
                            <span>{isFa ? 'ویرایش حرکات روتین در بخش برنامه' : t('Edit routine in plan')}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          /* Rest Day Message with Quick Set Button */
          <div className="p-3 rounded-xl bg-slate-500/[0.06] dark:bg-slate-500/[0.08] border border-slate-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs text-[var(--label-2)] font-bold min-w-0">
              <span className="w-6 h-6 rounded-lg bg-slate-500/15 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
                <Icon name="batteryCharging" style={{ fontSize: 13 }} />
              </span>
              <span className="truncate">
                {isFa ? 'برای این روز برنامه‌ای تنظیم نشده است (روز استراحت و ریکاوری).' : t('No routine scheduled for this day (Rest day).')}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {selectedIso < today && !isSelectedDone && (
                <button
                  type="button"
                  onClick={() => logPastWorkoutSheet({ iso: selectedIso, routineIds: [] })}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-black text-white bg-blue-600 hover:bg-blue-500 transition-colors cursor-pointer border-0 inline-flex items-center gap-1"
                >
                  <Icon name="plusCircle" style={{ fontSize: 11 }} />
                  <span>{isFa ? 'ثبت دستی تمرین' : t('Log workout')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => dayOverrideSheet(selectedIso)}
                className="px-2.5 py-1.5 rounded-lg text-[11px] font-black text-[#155dfc] dark:text-[#38bdf8] bg-[#155dfc]/10 hover:bg-[#155dfc]/15 border border-[#155dfc]/25 transition-colors cursor-pointer"
              >
                {isFa ? '+ تنظیم برنامه' : t('+ Set plan')}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
