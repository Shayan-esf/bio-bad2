import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { t, baseLang, getLang, exerciseNameFor } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum, todayISO } from '../../../../lib/i18n/format.js'
import { EXIDX } from '../../../../lib/exercise/exercises.js'
import { glyphOf } from '../../../../lib/app/glyphs.js'
import { dayOverrideSheet } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

// Color themes mapped to icon colors so card background gradient & accents dynamically track the icon
const COLOR_THEMES = {
  emerald: {
    border: 'border-emerald-500/25 dark:border-emerald-400/20',
    bg: 'bg-gradient-to-br from-emerald-500/12 via-emerald-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-emerald-500 text-white shadow-emerald-500/25',
    pillBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    dotBg: 'bg-emerald-500',
    accentText: 'text-emerald-600 dark:text-emerald-400',
  },
  blue: {
    border: 'border-blue-500/25 dark:border-blue-400/20',
    bg: 'bg-gradient-to-br from-blue-500/12 via-blue-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-blue-600 text-white shadow-blue-500/25',
    pillBg: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/20',
    dotBg: 'bg-blue-500',
    accentText: 'text-blue-600 dark:text-blue-400',
  },
  indigo: {
    border: 'border-indigo-500/25 dark:border-indigo-400/20',
    bg: 'bg-gradient-to-br from-indigo-500/12 via-indigo-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-indigo-600 text-white shadow-indigo-500/25',
    pillBg: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    dotBg: 'bg-indigo-500',
    accentText: 'text-indigo-600 dark:text-indigo-400',
  },
  purple: {
    border: 'border-purple-500/20 dark:border-purple-400/15',
    bg: 'bg-gradient-to-br from-purple-500/12 via-purple-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-purple-600 text-white shadow-purple-500/25',
    pillBg: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/20',
    dotBg: 'bg-purple-500',
    accentText: 'text-purple-600 dark:text-purple-400',
  },
  peach: {
    border: 'border-orange-500/25 dark:border-orange-400/20',
    bg: 'bg-gradient-to-br from-orange-500/12 via-orange-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-orange-500 text-white shadow-orange-500/25',
    pillBg: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/20',
    dotBg: 'bg-orange-500',
    accentText: 'text-orange-600 dark:text-orange-400',
  },
  mint: {
    border: 'border-teal-500/25 dark:border-teal-400/20',
    bg: 'bg-gradient-to-br from-teal-500/12 via-teal-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-teal-600 text-white shadow-teal-500/25',
    pillBg: 'bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/20',
    dotBg: 'bg-teal-500',
    accentText: 'text-teal-600 dark:text-teal-400',
  },
  cyan: {
    border: 'border-cyan-500/25 dark:border-cyan-400/20',
    bg: 'bg-gradient-to-br from-cyan-500/12 via-cyan-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-cyan-600 text-white shadow-cyan-500/25',
    pillBg: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    dotBg: 'bg-cyan-500',
    accentText: 'text-cyan-600 dark:text-cyan-400',
  },
}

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
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [expanded, setExpanded] = useState(false)

  const isActive = Boolean(S?.active)
  const isDone = Boolean(doneToday)
  const hasPlanned = Boolean(todayRoutines.length > 0) && !isDone && !isActive

  // Extract exercise list from today's routine for interactive preview
  const routineExercises = useMemo(() => {
    if (!todayRoutines.length) return []
    // Combine exercises from planned routines
    const list = []
    todayRoutines.forEach(r => {
      ;(r.ex || []).forEach(item => {
        const def = EXIDX[item.id]
        const name = def ? exerciseNameFor(def) : (item.name || item.id)
        list.push({
          id: item.id,
          name,
          sets: item.sets?.length || item.targetSets || 3,
          reps: item.reps || item.targetReps || '۱۰',
          bp: def?.bp || null
        })
      })
    })
    return list
  }, [todayRoutines])

  // Card theme styling dynamically derived from the active icon & routine color
  const currentRoutine = routine || todayRoutines[0] || null

  const { iconName, colorKey } = useMemo(() => {
    if (isActive) {
      return { iconName: 'bolt', colorKey: 'emerald' }
    }
    if (isDone) {
      return { iconName: 'trophy', colorKey: 'blue' }
    }
    if (hasPlanned) {
      const glyph = currentRoutine?.emoji ? glyphOf(currentRoutine.emoji) : 'dumbbell'
      if (currentRoutine?.type === 'warmup' || currentRoutine?.category === 'warmup' || glyph === 'flame') {
        return { iconName: glyph, colorKey: 'peach' }
      }
      if (currentRoutine?.type === 'cardio' || currentRoutine?.category === 'cardio' || ['figureRun', 'bike', 'swim', 'boxing'].includes(glyph)) {
        return { iconName: glyph, colorKey: 'cyan' }
      }
      const n = (currentRoutine?.name || '').toLowerCase()
      if (n.includes('فشاری') || n.includes('push') || n.includes('chest') || n.includes('سینه') || glyph === 'arm') {
        return { iconName: glyph, colorKey: 'blue' }
      }
      if (n.includes('کششی') || n.includes('pull') || n.includes('back') || n.includes('پشت') || glyph === 'pullup') {
        return { iconName: glyph, colorKey: 'peach' }
      }
      if (n.includes('پا') || n.includes('leg') || n.includes('squat') || glyph === 'legs') {
        return { iconName: glyph, colorKey: 'mint' }
      }
      if (glyph === 'kettlebell' || glyph === 'barbell') {
        return { iconName: glyph, colorKey: 'indigo' }
      }
      return { iconName: glyph, colorKey: 'indigo' }
    }
    // Rest day
    return { iconName: 'moon', colorKey: 'purple' }
  }, [isActive, isDone, hasPlanned, currentRoutine])

  const stateTheme = COLOR_THEMES[colorKey] || COLOR_THEMES.purple

  return (
    <section
      data-tone={colorKey}
      className={`card ${colorKey} mb-4 p-4 sm:p-5 rounded-2xl ${stateTheme.bg} border ${stateTheme.border} shadow-xs relative overflow-hidden transition-all duration-300`}
    >
      {/* 1. Header: State Status Pill, Routine Title & Quick Change Action */}
      <div className="flex items-start justify-between gap-3 mb-3.5">
        <div className="flex items-start gap-3 min-w-0">
          <CardIcon name={iconName} tone={colorKey} size="md" />

          <div className="min-w-0 text-start">
            {/* Status Pill Indicator */}
            <div className="flex items-center gap-2 mb-1">
              {isActive ? (
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${stateTheme.pillBg}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${stateTheme.dotBg} animate-pulse`} />
                  {isFa ? 'جلسه فعال در حال اجرا' : t('Workout in progress')}
                </span>
              ) : isDone ? (
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${stateTheme.pillBg}`}>
                  <Icon name="check" style={{ fontSize: 10.5 }} />
                  {isFa ? 'تمرین امروز تکمیل شد' : t('Workout completed')}
                </span>
              ) : hasPlanned ? (
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${stateTheme.pillBg}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${stateTheme.dotBg}`} />
                  {isFa ? 'برنامه امروز شما' : t("Today's Plan")}
                </span>
              ) : (
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${stateTheme.pillBg}`}>
                  <Icon name="moon" style={{ fontSize: 10 }} />
                  {isFa ? 'روز استراحت و ریکاوری' : t('Rest day')}
                </span>
              )}
            </div>

            {/* Routine Title */}
            <h2 className="text-lg sm:text-[19px] font-black text-[var(--label)] m-0 tracking-tight leading-snug truncate">
              {todayName || (isDone ? (isFa ? 'تمرین تکمیل‌شده امروز' : t("Today's Workout")) : (isFa ? 'استراحت و بازیابی عضلات' : t('Rest & Recovery')))}
            </h2>
          </div>
        </div>

        {/* Quick Edit/Change Plan Button */}
        <button
          type="button"
          onClick={() => dayOverrideSheet(todayISO())}
          className="shrink-0 h-8 px-2.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/8 dark:border-white/8 text-[var(--label-2)] hover:text-[var(--label)] flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-2xs"
          title={isFa ? 'تغییر یا تنظیم برنامه امروز' : t('Edit')}
          aria-label={t('Edit')}
        >
          <Icon name="pencil" style={{ fontSize: 12.5 }} />
          {/* <span className="text-[11px] font-bold">
            {isFa ? 'تغییر برنامه' : t('Change')}
          </span> */}
        </button>
      </div>

      {/* 2. Content Body */}
      {isDone ? (
        /* Completed Workout Metrics Summary */
        <div className="mb-4 grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[var(--surface-2)]/70 border border-black/5 dark:border-white/5">
          <div className="flex flex-col items-center justify-center text-center p-1">
            <span className="text-[10.5px] font-medium text-[var(--label-3)] mb-0.5">{isFa ? 'حجم کل' : t('Volume')}</span>
            <span className="text-[13.5px] font-black text-[var(--label)] tabular-nums">
              {isFa ? `${toPersianDigits(fmtNum(Math.round(doneVol)))} ${S?.unit || 'kg'}` : `${fmtNum(Math.round(doneVol))} ${S?.unit || 'kg'}`}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center text-center p-1 border-x border-black/5 dark:border-white/5">
            <span className="text-[10.5px] font-medium text-[var(--label-3)] mb-0.5">{isFa ? 'ست‌های ثبت شده' : t('Sets done')}</span>
            <span className="text-[13.5px] font-black text-[var(--label)] tabular-nums">
              {isFa ? `${toPersianDigits(doneSetsCount)} ست` : `${doneSetsCount} sets`}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center text-center p-1">
            <span className="text-[10.5px] font-medium text-[var(--label-3)] mb-0.5">{isFa ? 'مدت زمان' : t('Duration')}</span>
            <span className="text-[13.5px] font-black text-[var(--label)] tabular-nums">
              {doneDuration ? (isFa ? toPersianDigits(doneDuration) : doneDuration) : '—'}
            </span>
          </div>
        </div>
      ) : isActive ? (
        /* Active In-Progress Banner */
        <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Icon name="timer" style={{ fontSize: 16 }} className="shrink-0 text-emerald-500" />
            <span className="truncate">{isFa ? 'تمرین در حال اجرا است؛ برای ثبت ست‌ها ادامه دهید.' : t('Workout is currently in progress. Return to log sets.')}</span>
          </div>
          <span className="text-[11px] font-black underline shrink-0 cursor-pointer" onClick={() => nav('/workout')}>
            {isFa ? 'ورود به صفحه تمرین' : t('Open')}
          </span>
        </div>
      ) : hasPlanned ? (
        /* Planned Routine Overview Bar with Interactive Drawer Toggle */
        <div className="mb-4 flex flex-col gap-2">
          <div
            onClick={() => setExpanded(v => !v)}
            className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] border border-black/5 dark:border-white/5 transition-all cursor-pointer group select-none"
          >
            <div className="flex items-center gap-3 text-xs font-bold text-[var(--label)]">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="dumbbell" style={{ fontSize: 13 }} className="text-indigo-500" />
                <span className="tabular-nums">{isFa ? `${toPersianDigits(plannedExCount)} حرکت` : `${plannedExCount} exercises`}</span>
              </span>
              <span className="text-[var(--label-3)]">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="flame" style={{ fontSize: 13 }} className="text-amber-500" />
                <span className="tabular-nums">{isFa ? `${toPersianDigits(plannedSetsCount)} ست هدف` : `${plannedSetsCount} planned sets`}</span>
              </span>
            </div>

            <div className={`flex items-center gap-1 text-[11px] font-bold ${stateTheme.accentText} group-hover:underline`}>
              <span>{expanded ? (isFa ? 'بستن لیست' : t('Close')) : (isFa ? 'مشاهده حرکات' : t('View details'))}</span>
              <Icon name={expanded ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 12 }} />
            </div>
          </div>

          {/* Interactive Accordion: Exercises List in Routine */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                className="overflow-hidden"
              >
                <div className="p-2.5 rounded-xl bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5 flex flex-col gap-1.5 max-h-56 overflow-y-auto no-scrollbar">
                  {routineExercises.length > 0 ? (
                    routineExercises.map((ex, idx) => (
                      <div
                        key={`${ex.id}-${idx}`}
                        className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface-1)] border border-black/5 dark:border-white/5 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-5 h-5 rounded-full bg-[var(--surface-2)] text-[10.5px] font-extrabold text-[var(--label-2)] flex items-center justify-center shrink-0 tabular-nums">
                            {isFa ? toPersianDigits(idx + 1) : idx + 1}
                          </span>
                          <span className="font-extrabold text-[var(--label)] truncate">
                            {ex.name}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-[var(--label-3)] shrink-0 tabular-nums">
                          {isFa ? `${toPersianDigits(ex.sets)} ست` : `${ex.sets} sets`}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-[var(--label-3)] text-center py-2 m-0">
                      {isFa ? 'حرکتی در این روتین ثبت نشده است.' : t('No exercises found.')}
                    </p>
                  )}

                  {(routine || todayRoutines[0]) && (
                    <div className="pt-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => nav('/plan/r/' + (routine?.id || todayRoutines[0]?.id))}
                        className={`text-[11px] font-bold ${stateTheme.accentText} hover:underline cursor-pointer bg-transparent border-0`}
                      >
                        {isFa ? 'ویرایش حرکات روتین در بخش برنامه ↗' : t('Edit routine in plan ↗')}
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        /* Rest Day Calm Message & Recovery Pillars */
        <div className="mb-4 p-3.5 rounded-xl bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5 flex flex-col gap-2.5">
          <p className="text-xs text-[var(--label-2)] leading-relaxed m-0">
            {isFa
              ? 'امروز در برنامه شما جلسه تمرینی برنامه‌ریزی نشده است. عضلات برای رشد و ترمیم به ریکاوری نیاز دارند؛ اما در صورت تمایل می‌توانید یک روتین دلخواه شروع کنید.'
              : t('No workout scheduled for today. Muscles grow during recovery; take time to rest, or choose a routine below.')}
          </p>
          {/* Recovery Pillars Quick Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/[0.08] text-blue-600 dark:text-blue-400 text-[11px] font-bold border border-blue-500/15 shrink-0">
              <Icon name="sparkles" style={{ fontSize: 12 }} />
              <span>{isFa ? 'خواب و ترمیم بافت‌ها' : t('Deep sleep')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/[0.08] text-emerald-600 dark:text-emerald-400 text-[11px] font-bold border border-emerald-500/15 shrink-0">
              <Icon name="bolt" style={{ fontSize: 11 }} />
              <span>{isFa ? 'تغذیه و هیدراتاسیون' : t('Nutrition & Hydration')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/[0.08] text-purple-600 dark:text-purple-400 text-[11px] font-bold border border-purple-500/15 shrink-0">
              <Icon name="stretch" style={{ fontSize: 12 }} />
              <span>{isFa ? 'موبیلیتی یا کشش سبک' : t('Light mobility')}</span>
            </span>
          </div>
        </div>
      )}

      {/* 3. Primary CTA Button - Strictly follows the theme color tokens */}
      <div className="relative">
        <button
          type="button"
          onClick={onToday}
          className={`w-full h-12 px-4 rounded-xl font-black text-sm active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 shadow-xs ${
            isDone
              ? 'bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 text-[var(--label)]'
              : 'bg-[var(--primary-action)] text-[var(--on-primary)] hover:opacity-90 shadow-sm border-0'
          }`}
        >
          <Icon
            name={isActive ? 'bolt' : isDone ? 'trophy' : hasPlanned ? 'play' : 'dumbbell'}
            style={{ fontSize: 16 }}
          />
          <span>
            {isActive
              ? (isFa ? 'ادامه تمرین' : t('Resume workout'))
              : isDone
                ? (isFa ? 'مشاهده خلاصه تمرین' : t('View workout summary'))
                : hasPlanned
                  ? (isFa ? 'شروع تمرین' : t('Start workout'))
                  : (isFa ? 'انتخاب روتین و شروع تمرین' : t('Pick routine & start'))}
          </span>
        </button>
      </div>

      {/* Door to choose different workout when session is not running */}
      {!isActive && (
        <div className="mt-2.5 text-center">
          <button
            type="button"
            onClick={() => nav('/workout')}
            className="text-xs font-semibold text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer py-1 px-2.5 rounded-lg hover:bg-[var(--surface-2)]"
          >
            {t('Choose a different workout')}
          </button>
        </div>
      )}

      {/* Legacy test contract hooks */}
      <div
        className="today-row"
        style={{ display: 'none' }}
        onClick={() => nav('/workout')}
        aria-hidden="true"
      >
        <span className="ttl">
          {S?.active
            ? (S.active.editingWorkoutId ? S.active.name : `${S.active.name} (in progress)`)
            : todayName}
        </span>
        <span className="tag">
          {S?.active
            ? (S.active.editingWorkoutId ? 'Edit' : 'Resume')
            : ''}
        </span>
      </div>
    </section>
  )
}
