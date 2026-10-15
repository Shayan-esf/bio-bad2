import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { t, baseLang, getLang, dateLocale, exerciseNameFor } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtDayNum, todayISO, isoOf, DAYS, trRoutineName } from '../../../../lib/i18n/format.js'
import { effectiveRoutines, effectiveRoutineIds } from '../../../../lib/history/history.js'
import { dayNoteOf } from '../../../../lib/workout/day-notes.js'
import { dayOverrideSheet, calendarSheet, exerciseDetailSheet } from '../../../../sheets.jsx'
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
    streakWeeks = 0,
    totalStreakSessions = 0,
    target = 3,
    doneThisWeek: streakDoneThisWeek = 0,
    freezesRemainingThisMonth = 2,
  } = streakData
  const [showStreakInfo, setShowStreakInfo] = useState(false)

  // Selected date state (defaults to today)
  const [selectedIso, setSelectedIso] = useState(today)
  const [expandedExercises, setExpandedExercises] = useState(false)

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

  // 7-day Strip items (Clean, without outer pill box/border around selected or today dates)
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

      const dotClass = done
        ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]'
        : note
          ? 'bg-purple-500 shadow-[0_0_6px_rgba(168,85,247,0.7)]'
          : ovr && eff
            ? 'bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.7)]'
            : eff
              ? 'bg-[#155dfc] shadow-[0_0_6px_rgba(21,93,252,0.6)]'
              : 'bg-transparent'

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
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-[var(--label)] m-0">
                {isFa ? 'برنامه و تقویم هفتگی' : t('Weekly Plan')}
              </h3>
              {streakWeeks > 0 && (
                <button
                  type="button"
                  onClick={() => setShowStreakInfo(v => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-all cursor-pointer select-none active:scale-95 shadow-2xs"
                  title={
                    isFa
                      ? `${toPersianDigits(streakWeeks)} هفته متوالی پایبندی (${toPersianDigits(totalStreakSessions)} جلسه) - مشاهده جزئیات`
                      : `${streakWeeks}w streak (${totalStreakSessions} sessions) - view details`
                  }
                >
                  <Icon name="flame" className="text-amber-500" style={{ fontSize: 12 }} />
                  <span>{isFa ? `${toPersianDigits(streakWeeks)} هفته` : `${streakWeeks}w`}</span>
                  <Icon
                    name="chevronDown"
                    style={{
                      fontSize: 9.5,
                      transform: showStreakInfo ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s',
                    }}
                  />
                </button>
              )}
            </div>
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

      {/* Expandable Streak Info Drawer */}
      <AnimatePresence>
        {showStreakInfo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden mb-3.5"
          >
            {(() => {
              const effectiveDone = doneThisWeek !== undefined ? doneThisWeek : streakDoneThisWeek
              const effectiveTarget = Math.max(1, plannedPerWeek || target || 3)
              const progressPct = Math.min(100, Math.round((effectiveDone / effectiveTarget) * 100))
              return (
                <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500/[0.12] via-amber-500/[0.05] to-transparent border border-amber-500/25 shadow-2xs flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                        <Icon name="flame" style={{ fontSize: 14 }} />
                      </div>
                      <div>
                        <div className="text-xs font-black text-amber-800 dark:text-amber-200">
                          {isFa
                            ? `${toPersianDigits(streakWeeks)} هفته متوالی پایبندی (${toPersianDigits(totalStreakSessions)} جلسه)`
                            : `${streakWeeks} consecutive weeks (${totalStreakSessions} sessions)`}
                        </div>
                        <div className="text-[10.5px] text-[var(--label-2)]">
                          {isFa
                            ? `هدف: ${toPersianDigits(effectiveTarget)} جلسه در هفته`
                            : `Target: ${effectiveTarget} sessions / week`}
                        </div>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10.5px] font-bold bg-[var(--surface)] text-[var(--label)] border border-black/5 dark:border-white/5 shadow-2xs">
                      <Icon name="shield" style={{ fontSize: 11 }} className="text-cyan-500" />
                      <span>
                        {isFa
                          ? `${toPersianDigits(freezesRemainingThisMonth)} فریز ماهانه فعال`
                          : `${freezesRemainingThisMonth} monthly freezes left`}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-amber-500/15 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[var(--label-2)]">
                        {isFa ? 'پیشرفت جلسات این هفته' : 'This week sessions'}
                      </span>
                      <span className="font-black text-amber-700 dark:text-amber-300 tabular-nums">
                        {isFa
                          ? `${toPersianDigits(effectiveDone)} از ${toPersianDigits(effectiveTarget)} جلسه (${toPersianDigits(progressPct)}٪)`
                          : `${effectiveDone} of ${effectiveTarget} sessions (${progressPct}%)`}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-amber-500/15">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          effectiveDone >= effectiveTarget
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                            : 'bg-gradient-to-r from-amber-500 to-orange-400 shadow-[0_0_8px_rgba(245,158,11,0.35)]'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Weekly Progress Goal Bar */}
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
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.35)] transition-[width] duration-500 ease-out motion-reduce:transition-none"
              style={{ width: `${weekGoalPct}%` }}
            />
          </div>
        </div>
      )}

      {/* 3. 7-Day Calendar Strip */}
      <div className="grid grid-cols-7 gap-1 pt-1 pb-1">{strip}</div>

      {/* 4. Selected Day Inspector Card (Direct Inline Inspection & Exercise Accordion) */}
      <div className="mt-3 p-3.5 rounded-2xl bg-[var(--surface-2)]/70 dark:bg-[var(--surface-2)]/45 border border-[#155dfc]/15 dark:border-blue-400/10 shadow-2xs backdrop-blur-xs">
        <div className="flex items-center justify-between gap-2.5 flex-wrap mb-2.5">
          {/* Day Date & Status Badge */}
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="text-xs font-black text-[var(--label)]">
              {selectedDateLabel}
            </span>

            {isSelectedDone ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                <Icon name="check" style={{ fontSize: 9.5 }} />
                <span>{isFa ? 'تمرین ثبت شده' : t('Completed')}</span>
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
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/25">
                <Icon name="moon" style={{ fontSize: 9.5 }} />
                <span>{isFa ? 'روز استراحت' : t('Rest day')}</span>
              </span>
            )}
          </div>

          {/* Quick Edit/Manage Day Schedule Button */}
          <button
            type="button"
            onClick={() => dayOverrideSheet(selectedIso)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black text-white bg-[var(--primary-action)] hover:bg-[#1048c7] transition-all cursor-pointer shadow-xs shadow-blue-600/30 active:scale-95 border-0"
            title={isFa ? 'تنظیم یا تغییر برنامه این روز' : t('Edit')}
          >
            <Icon name="pencil" style={{ fontSize: 11 }} />
            <span>{hasSelectedRoutine ? (isFa ? 'تغییر برنامه' : t('Change')) : (isFa ? 'تنظیم برنامه' : t('Set plan'))}</span>
          </button>
        </div>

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

                    {nav && selectedRoutines[0]?.id && (
                      <div className="pt-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => nav(`/plan/r/${selectedRoutines[0].id}`)}
                          className="text-[11px] font-black text-[#155dfc] dark:text-[#38bdf8] hover:underline inline-flex items-center gap-1 bg-transparent border-0 cursor-pointer p-0"
                        >
                          <span>{isFa ? 'ویرایش روتین در بخش برنامه' : t('Edit routine in plan')}</span>
                          <Icon name="arrowUpRight" style={{ fontSize: 11 }} />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          /* Rest Day Message with Quick Set Button */
          <div className="p-3 rounded-xl bg-purple-500/[0.06] dark:bg-purple-500/[0.08] border border-purple-500/15 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs text-[var(--label-2)] font-bold min-w-0">
              <span className="w-6 h-6 rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <Icon name="moon" style={{ fontSize: 13 }} />
              </span>
              <span className="truncate">
                {isFa ? 'برای این روز برنامه‌ای تنظیم نشده است (روز استراحت و ریکاوری).' : t('No routine scheduled for this day (Rest day).')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => dayOverrideSheet(selectedIso)}
              className="px-3 py-1.5 rounded-lg text-[11px] font-black text-[#155dfc] dark:text-[#38bdf8] bg-[#155dfc]/10 hover:bg-[#155dfc]/15 border border-[#155dfc]/25 shrink-0 transition-colors cursor-pointer"
            >
              {isFa ? '+ تنظیم برنامه' : t('+ Set plan')}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
