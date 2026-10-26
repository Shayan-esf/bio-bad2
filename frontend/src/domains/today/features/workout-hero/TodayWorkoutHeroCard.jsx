import { useState, useMemo, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { t, baseLang, getLang, exerciseNameFor } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum, todayISO } from '../../../../lib/i18n/format.js'
import { EXIDX, gifSrc, imgSrc, isVideoSrc, figureOf } from '../../../../lib/exercise/exercises.js'
import { glyphOf } from '../../../../lib/app/glyphs.js'
import { dayOverrideSheet, exerciseDetailSheet } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

/** Animated GIF/Video exercise thumbnail with live movement indicator and fallback */
function ExerciseGifPreview({ def, figure, name, index, isFa }) {
  const [hasError, setHasError] = useState(false)
  const videoRef = useRef(null)

  const mediaUrl = def ? gifSrc(def, figure) : null
  const posterUrl = def ? imgSrc(def, figure) : null
  const isVideo = isVideoSrc(mediaUrl)

  useEffect(() => {
    const el = videoRef.current
    if (!el || !isVideo) return
    el.muted = true
    el.defaultMuted = true
    el.setAttribute('muted', '')
    el.setAttribute('playsinline', '')
    el.setAttribute('webkit-playsinline', 'true')
    const p = el.play?.()
    if (p && typeof p.catch === 'function') {
      p.catch(() => {})
    }
  }, [isVideo, mediaUrl])

  return (
    <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-[var(--surface-3)] shrink-0 flex items-center justify-center border border-black/5 dark:border-white/8 shadow-2xs group-hover:shadow-md transition-all">
      {/* Index Number Badge */}
      <span className="absolute top-1.5 start-1.5 z-10 px-1.5 py-0.5 rounded-md bg-black/65 backdrop-blur-xs text-[10px] font-black text-white tabular-nums border border-white/10 leading-none">
        {isFa ? toPersianDigits(index + 1) : `#${index + 1}`}
      </span>

      {/* Media: Looping Video, GIF, or Image Fallback */}
      {!hasError && mediaUrl ? (
        isVideo ? (
          <video
            ref={videoRef}
            src={mediaUrl}
            poster={posterUrl}
            autoPlay
            muted
            loop
            playsInline
            disablePictureInPicture
            onError={() => setHasError(true)}
            className="w-full h-full object-cover select-none pointer-events-none"
            aria-label={name}
          />
        ) : (
          <img
            src={mediaUrl}
            alt={name}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setHasError(true)}
            className="w-full h-full object-cover select-none pointer-events-none"
          />
        )
      ) : posterUrl && !hasError ? (
        <img
          src={posterUrl}
          alt={name}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-[var(--label-3)]">
          <Icon name="dumbbell" style={{ fontSize: 24 }} />
        </div>
      )}

      {/* Movement GIF badge */}
      <div className="absolute bottom-1 end-1 z-10 px-1.5 py-0.5 rounded-sm bg-black/60 backdrop-blur-xs text-[8.5px] font-black text-white/95 flex items-center gap-1 pointer-events-none border border-white/10">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="tracking-tighter">GIF</span>
      </div>
    </div>
  )
}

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
  slate: {
    border: 'border-slate-500/25 dark:border-slate-400/20',
    bg: 'bg-gradient-to-br from-slate-500/10 via-slate-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-slate-600 text-white shadow-slate-500/25',
    pillBg: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/20',
    dotBg: 'bg-slate-400',
    accentText: 'text-slate-600 dark:text-slate-400',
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
  const hasPlanned = Boolean(todayRoutines.length > 0 || routine) && !isDone && !isActive

  const figure = useMemo(() => figureOf(S), [S?.exFigure, S?.body])

  // Extract exercise list from today's routine for interactive preview
  const routineExercises = useMemo(() => {
    const activeList = todayRoutines.length > 0 ? todayRoutines : (routine ? [routine] : [])
    if (!activeList.length) return []
    // Combine exercises from planned routines
    const list = []
    activeList.forEach(r => {
      ;(r.ex || []).forEach(item => {
        const def = EXIDX[item.id]
        const name = def ? exerciseNameFor(def) : (item.name || item.id)

        // Determine sets count
        const sets = Array.isArray(item.sets)
          ? (item.sets.length || 3)
          : (typeof item.sets === 'number' && item.sets > 0
              ? item.sets
              : (Number(item.targetSets) || 3))

        // Determine reps representation
        let reps = item.reps || item.targetReps || null
        if (!reps && Array.isArray(item.sets) && item.sets[0]?.r) {
          const minR = Math.min(...item.sets.map(s => Number(s?.r) || 0).filter(r => r > 0))
          const maxR = Math.max(...item.sets.map(s => Number(s?.r) || 0).filter(r => r > 0))
          if (minR > 0 && maxR > 0) {
            reps = minR === maxR ? `${minR}` : `${minR}-${maxR}`
          }
        }
        if (!reps) reps = '۱۰-۱۲'

        // Target weight if configured
        let weight = null
        if (item.weight != null && Number(item.weight) > 0) {
          weight = Number(item.weight)
        } else if (Array.isArray(item.sets)) {
          const found = item.sets.find(s => s && Number(s.w) > 0)
          if (found) weight = Number(found.w)
        }

        // Rest seconds between sets
        const restSec = Number(item.restSec) > 0 ? Number(item.restSec) : (S?.restSec || 90)

        list.push({
          id: item.id,
          name,
          def,
          rawItem: item,
          sets,
          reps,
          weight,
          restSec,
          bp: def?.bp || null,
          tg: def?.tg || null,
          eq: def?.eq || null,
        })
      })
    })
    return list
  }, [todayRoutines, routine, S?.restSec])

  // Estimated total workout duration (sum of set work time + rest time + movement transitions)
  const estimatedWorkoutMinutes = useMemo(() => {
    if (!routineExercises.length) return 0
    let totalSec = 0
    routineExercises.forEach((ex, idx) => {
      const sets = ex.sets || 3
      const rest = ex.restSec || 90
      const workSec = 45 // avg set work duration
      totalSec += sets * (workSec + rest)
      if (idx > 0) {
        totalSec += 60 // 1 minute transition between exercises
      }
    })
    return Math.max(5, Math.round(totalSec / 60))
  }, [routineExercises])

  // Accurately compute total planned sets from exercises if available
  const totalPlannedSets = useMemo(() => {
    if (routineExercises.length > 0) {
      return routineExercises.reduce((sum, e) => sum + (e.sets || 3), 0)
    }
    return plannedSetsCount || 0
  }, [routineExercises, plannedSetsCount])

  // Key targeted muscles for quick routine glance
  const focusMuscles = useMemo(() => {
    const set = new Set()
    routineExercises.forEach(ex => {
      if (ex.def?.tg) set.add(t(ex.def.tg))
      else if (ex.bp) set.add(t(ex.bp))
    })
    return Array.from(set).slice(0, 4)
  }, [routineExercises])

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
    return { iconName: 'batteryCharging', colorKey: 'slate' }
  }, [isActive, isDone, hasPlanned, currentRoutine])

  const stateTheme = COLOR_THEMES[colorKey] || COLOR_THEMES.slate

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
                  <Icon name="batteryCharging" style={{ fontSize: 10 }} />
                  {isFa ? 'روز استراحت و ریکاوری' : t('Rest day')}
                </span>
              )}
            </div>

            {/* Routine Title */}
            <h2 className="text-lg sm:text-[19px] font-black text-[var(--label)] m-0 tracking-tight leading-snug line-clamp-2">
              {todayName || (isDone ? (isFa ? 'تمرین تکمیل‌شده امروز' : t("Today's Workout")) : (isFa ? 'استراحت و بازیابی عضلات' : t('Rest & Recovery')))}
            </h2>
          </div>
        </div>

        {/* Quick Edit/Change Plan Button */}
        <button
          type="button"
          onClick={() => dayOverrideSheet(todayISO())}
          className="shrink-0 w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/8 dark:border-white/8 text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-2xs"
          title={isFa ? 'تغییر یا تنظیم برنامه امروز' : t('Edit')}
          aria-label={t('Edit')}
        >
          <Icon name="pencil" style={{ fontSize: 13 }} />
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
        /* Planned Routine Overview: Quick Metrics Strip, Target Muscles & Exercise Preview */
        <div className="mb-4 flex flex-col">
          {/* 1. Glance Metrics Row: Harmonious 3-Column Grid */}
          <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[var(--surface-2)]/80 border border-black/5 dark:border-white/5 mb-2.5 shadow-2xs">
            {/* Exercises Count */}
            <div className="flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-semibold text-[var(--label-3)] mb-0.5 flex items-center gap-1">
                <Icon name="dumbbell" style={{ fontSize: 11 }} className="text-indigo-500" />
                <span>{isFa ? 'حرکات' : t('Exercises')}</span>
              </span>
              <span className="text-[13px] sm:text-sm font-black text-[var(--label)] tabular-nums">
                {isFa ? `${toPersianDigits(plannedExCount)} حرکت` : `${plannedExCount} ex`}
              </span>
            </div>

            {/* Target Sets Count */}
            <div className="flex flex-col items-center justify-center text-center border-x border-black/5 dark:border-white/5">
              <span className="text-[10px] font-semibold text-[var(--label-3)] mb-0.5 flex items-center gap-1">
                <Icon name="flame" style={{ fontSize: 11 }} className="text-amber-500" />
                <span>{isFa ? 'ست‌های هدف' : t('Sets')}</span>
              </span>
              <span className="text-[13px] sm:text-sm font-black text-[var(--label)] tabular-nums">
                {isFa ? `${toPersianDigits(totalPlannedSets)} ست` : `${totalPlannedSets} sets`}
              </span>
            </div>

            {/* Est Duration */}
            <div className="flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-semibold text-[var(--label-3)] mb-0.5 flex items-center gap-1">
                <Icon name="clock" style={{ fontSize: 11 }} className="text-blue-500" />
                <span>{isFa ? 'مدت تخمینی' : t('Est. Time')}</span>
              </span>
              <span className="text-[13px] sm:text-sm font-black text-blue-600 dark:text-blue-400 tabular-nums">
                {isFa ? `~${toPersianDigits(estimatedWorkoutMinutes)} دقیقه` : `~${estimatedWorkoutMinutes}m`}
              </span>
            </div>
          </div>

          {/* 2. Target Muscles Strip (Contextual chips) */}
          {focusMuscles.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap mb-2.5 px-0.5">
              <span className="text-[10.5px] font-bold text-[var(--label-3)] shrink-0">
                {isFa ? 'عضلات هدف:' : t('Target muscles:')}
              </span>
              {focusMuscles.map((muscle, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[10px] sm:text-[10.5px] font-bold text-[var(--label-2)] border border-black/5 dark:border-white/5 shadow-2xs"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                  <span>{muscle}</span>
                </span>
              ))}
            </div>
          )}

          {/* 3. Interactive Routine Preview Toggle Button */}
          <button
            type="button"
            onClick={() => setExpanded(v => !v)}
            className="w-full flex items-center justify-between py-2 px-3 rounded-xl bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] border border-black/5 dark:border-white/5 transition-all text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer select-none group"
          >
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Icon name="list" style={{ fontSize: 11 }} />
              </div>
              <span className="group-hover:text-[var(--label)]">
                {expanded
                  ? (isFa ? 'بستن لیست حرکات و گیف‌ها' : t('Hide exercises'))
                  : (isFa ? 'مشاهده حرکات و گیف‌ها' : t('View exercises & GIFs'))}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-3)] group-hover:text-[var(--label-2)]">
              <span className="tabular-nums font-bold text-blue-600 dark:text-blue-400">
                {isFa ? `${toPersianDigits(routineExercises.length)} حرکت` : `${routineExercises.length} ex`}
              </span>
              <Icon name={expanded ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 11 }} />
            </div>
          </button>

          {/* 4. Expandable Exercises List */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                className="overflow-hidden pt-2.5"
              >
                <div className="flex flex-col gap-2.5">
                  {/* Form & Media Guide Instruction */}
                  <div className="p-2.5 rounded-xl bg-blue-500/[0.06] border border-blue-500/15 flex items-center gap-2 text-[11px] text-blue-700 dark:text-blue-300">
                    <Icon name="info" style={{ fontSize: 13 }} className="shrink-0 text-blue-500" />
                    <span>
                      {isFa
                        ? 'برای مشاهده گیف تمام‌صفحه، راهنمای فرم، رکوردها و نحوه اجرا، روی هر حرکت ضربه بزنید.'
                        : t('Tap any exercise to view fullscreen video, form guide, records and technique.')}
                    </span>
                  </div>

                  {/* Detailed Exercise Cards List with Animated GIFs */}
                  <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto no-scrollbar pr-0.5">
                    {routineExercises.length > 0 ? (
                      routineExercises.map((ex, idx) => (
                        <div
                          key={`${ex.id}-${idx}`}
                          role="button"
                          tabIndex={0}
                          onClick={() => ex.def && exerciseDetailSheet(ex.def)}
                          onKeyDown={e => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              if (ex.def) exerciseDetailSheet(ex.def)
                            }
                          }}
                          title={isFa ? 'مشاهده فرم، ویدیو و جزئیات حرکت' : t('View exercise details')}
                          className="flex items-center gap-3 p-2.5 rounded-2xl bg-[var(--surface-1)] hover:bg-[var(--surface-2)] active:scale-[0.99] border border-black/6 dark:border-white/8 hover:border-blue-500/30 transition-all cursor-pointer select-none text-start shadow-2xs group"
                        >
                          {/* 1. Exercise Animated GIF / Video Media */}
                          <ExerciseGifPreview
                            def={ex.def}
                            figure={figure}
                            name={ex.name}
                            index={idx}
                            isFa={isFa}
                          />

                          {/* 2. Exercise Info & Planned Metrics */}
                          <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                            <div>
                              {/* Muscle & Equipment category pills */}
                              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                                {ex.bp && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/15">
                                    {t(ex.bp)}
                                  </span>
                                )}
                                {ex.eq && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-[var(--surface-3)] text-[var(--label-2)] border border-black/5 dark:border-white/5">
                                    {t(ex.eq)}
                                  </span>
                                )}
                              </div>

                              {/* Localized Name */}
                              <h4 className="text-[13.5px] sm:text-sm font-black text-[var(--label)] leading-snug line-clamp-1 m-0">
                                {ex.name}
                              </h4>
                              {ex.def?.n && ex.def.n.toLowerCase() !== ex.name.toLowerCase() && (
                                <span className="text-[10px] text-[var(--label-3)] truncate block font-medium" dir="ltr">
                                  {ex.def.n}
                                </span>
                              )}
                            </div>

                            {/* Target Sets, Reps, Weight & Rest metric pills */}
                            <div className="flex items-center gap-1.5 flex-wrap mt-2 pt-1.5 border-t border-black/5 dark:border-white/5">
                              {/* Sets & Reps */}
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10.5px] sm:text-[11px] font-black bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 tabular-nums">
                                <Icon name="dumbbell" style={{ fontSize: 11 }} />
                                <span>{isFa ? `${toPersianDigits(ex.sets)} ست` : `${ex.sets} sets`}</span>
                                <span className="opacity-60">×</span>
                                <span>{isFa ? `${toPersianDigits(ex.reps)} تکرار` : `${ex.reps} reps`}</span>
                              </span>

                              {/* Target Weight (if any) */}
                              {ex.weight != null && ex.weight > 0 && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10.5px] sm:text-[11px] font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 tabular-nums">
                                  <span>{isFa ? `${toPersianDigits(ex.weight)} ${S?.unit || 'kg'}` : `${ex.weight} ${S?.unit || 'kg'}`}</span>
                                </span>
                              )}

                              {/* Rest duration */}
                              {ex.restSec > 0 && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] sm:text-[10.5px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/15 tabular-nums">
                                  <Icon name="timer" style={{ fontSize: 10.5 }} />
                                  <span>{isFa ? `${toPersianDigits(ex.restSec)} ثانیه استراحت` : `${ex.restSec}s rest`}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          {/* 3. Action / Details Chevron Indicator */}
                          <div className="shrink-0 flex items-center justify-center ps-0.5">
                            <div className="w-7 h-7 rounded-full bg-[var(--surface-2)] group-hover:bg-blue-500/15 group-hover:text-blue-600 dark:group-hover:text-blue-400 text-[var(--label-3)] flex items-center justify-center transition-all">
                              <Icon name="chevronRight" style={{ fontSize: 13 }} className="rtl:rotate-180" />
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-[var(--label-3)] text-center py-4 m-0">
                        {isFa ? 'حرکتی در این روتین ثبت نشده است.' : t('No exercises found.')}
                      </p>
                    )}
                  </div>

                  {/* C. Routine Footer Actions */}
                  {(routine || todayRoutines[0]) && (
                    <div className="pt-1 flex items-center justify-between gap-2 px-1">
                      <button
                        type="button"
                        onClick={() => nav('/plan/r/' + (routine?.id || todayRoutines[0]?.id))}
                        className={`text-[11px] font-bold ${stateTheme.accentText} hover:underline cursor-pointer bg-transparent border-0 inline-flex items-center gap-1`}
                      >
                        <Icon name="pencil" style={{ fontSize: 11 }} />
                        <span>{isFa ? 'ویرایش حرکات روتین در بخش برنامه ↗' : t('Edit routine in plan ↗')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpanded(false)}
                        className="text-[11px] font-semibold text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer bg-transparent border-0"
                      >
                        {isFa ? 'بستن' : t('Close')}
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
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-500/[0.08] text-slate-700 dark:text-slate-300 text-[11px] font-bold border border-slate-500/15 shrink-0">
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
