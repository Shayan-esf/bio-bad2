import { useState, useMemo, useRef, useEffect } from 'react'
import { t, baseLang, getLang, exerciseNameFor } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { EXIDX, gifSrc, imgSrc, isVideoSrc, figureOf } from '../../../../lib/exercise/exercises.js'
import { fmtRest } from '../../../../lib/progression/duration.js'
import { exerciseDetailSheet } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'

/**
 * Animated GIF/Video thumbnail with live playback and fallback
 */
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
    <div className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-[var(--surface-3)] shrink-0 flex items-center justify-center border border-black/8 dark:border-white/10 shadow-2xs select-none">
      {/* Index Badge */}
      <span className="absolute top-1.5 start-1.5 z-10 px-1.5 py-0.5 rounded-md bg-black/70 backdrop-blur-xs text-[10px] font-black text-white tabular-nums border border-white/15 leading-none">
        {isFa ? toPersianDigits(index + 1) : `#${index + 1}`}
      </span>

      {/* Media Playback */}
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
          <Icon name="dumbbell" style={{ fontSize: 22 }} />
        </div>
      )}

      {/* GIF Pulse Indicator */}
      <div className="absolute bottom-1 end-1 z-10 px-1 py-0.5 rounded-sm bg-black/65 backdrop-blur-xs text-[8px] font-black text-white/95 flex items-center gap-1 pointer-events-none border border-white/10">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="tracking-tighter">GIF</span>
      </div>
    </div>
  )
}

/**
 * Bottom sheet displaying full workout details, exercises with animated GIFs,
 * duration estimation, and a prominent "Start Workout" action.
 */
export default function WorkoutRoutinePreviewSheet({
  close,
  todayRoutines = [],
  todayName = '',
  S,
  onStartWorkout,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const figure = useMemo(() => figureOf(S), [S?.exFigure, S?.body])

  // Flatten and normalize all exercises from today's routine(s)
  const routineExercises = useMemo(() => {
    const list = []
    todayRoutines.forEach(r => {
      ;(r.ex || []).forEach(item => {
        const def = EXIDX[item.id]
        const name = def ? exerciseNameFor(def) : (item.name || item.id)

        // Sets count
        const sets = Array.isArray(item.sets)
          ? (item.sets.length || 3)
          : (typeof item.sets === 'number' && item.sets > 0
              ? item.sets
              : (Number(item.targetSets) || 3))

        // Reps string
        let reps = item.reps || item.targetReps || null
        if (!reps && Array.isArray(item.sets) && item.sets[0]?.r) {
          const minR = Math.min(...item.sets.map(s => Number(s?.r) || 0).filter(r => r > 0))
          const maxR = Math.max(...item.sets.map(s => Number(s?.r) || 0).filter(r => r > 0))
          if (minR > 0 && maxR > 0) {
            reps = minR === maxR ? `${minR}` : `${minR}-${maxR}`
          }
        }
        if (!reps) reps = '۱۰-۱۲'

        // Weight
        let weight = null
        if (item.weight != null && Number(item.weight) > 0) {
          weight = Number(item.weight)
        } else if (Array.isArray(item.sets)) {
          const found = item.sets.find(s => s && Number(s.w) > 0)
          if (found) weight = Number(found.w)
        }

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
  }, [todayRoutines, S?.restSec])

  // Realistic duration estimation
  const estimatedWorkoutMinutes = useMemo(() => {
    if (!routineExercises.length) return 0
    let totalSec = 0
    routineExercises.forEach((ex, idx) => {
      const sets = ex.sets || 3
      const rest = ex.restSec || 90
      const workSec = 45
      totalSec += sets * (workSec + rest)
      if (idx > 0) totalSec += 60 // 1 min transition between movements
    })
    return Math.max(5, Math.round(totalSec / 60))
  }, [routineExercises])

  // Total planned sets
  const totalPlannedSets = useMemo(() => {
    return routineExercises.reduce((sum, e) => sum + (e.sets || 3), 0)
  }, [routineExercises])

  // Targeted muscle focus groups
  const focusMuscles = useMemo(() => {
    const set = new Set()
    routineExercises.forEach(ex => {
      if (ex.def?.tg) set.add(t(ex.def.tg))
      else if (ex.bp) set.add(t(ex.bp))
    })
    return Array.from(set).slice(0, 5)
  }, [routineExercises])

  const handleExerciseClick = def => {
    if (def) {
      exerciseDetailSheet(def)
    }
  }

  const handleStart = () => {
    if (typeof onStartWorkout === 'function') {
      onStartWorkout()
    }
    if (typeof close === 'function') {
      close()
    }
  }

  return (
    <div
      className="workout-routine-preview-sheet pb-4 -mx-1"
      style={{ direction: isFa ? 'rtl' : 'ltr' }}
    >
      {/* Top Drag Handle */}
      <div className="w-12 h-1.5 rounded-full bg-[var(--sep-2)] mx-auto mb-3 opacity-60" />

      {/* Header Bar */}
      <div className="flex items-start justify-between gap-3 mb-4 px-1">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[11px] font-extrabold mb-1.5 border border-blue-500/20">
            <Icon name="figureStrength" size={13} />
            <span>{isFa ? 'برنامه تمرینی امروز' : 'Today Workout Routine'}</span>
          </div>
          <h2 className="text-base sm:text-lg font-black text-[var(--label)] leading-snug tracking-tight truncate">
            {todayName || todayRoutines[0]?.name || (isFa ? 'تمرین روزانه' : 'Daily Routine')}
          </h2>
          <p className="text-xs text-[var(--label-2)] mt-0.5">
            {isFa
              ? 'مرور کامل حرکات، تعداد ست‌ها، گیف‌های آموزشی و زمان تخمینی'
              : 'Review planned exercises, sets, looping form GIFs and estimated duration'}
          </p>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={close}
          className="w-8 h-8 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] active:scale-95 text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-all cursor-pointer shrink-0 border border-[var(--sep)]"
          aria-label={isFa ? 'بستن' : 'Close'}
        >
          <Icon name="xmark" size={14} />
        </button>
      </div>

      {/* 3-Tile KPI Snapshot */}
      <div className="grid grid-cols-3 gap-2 mb-4 px-1">
        {/* Movements Count */}
        <div className="p-2.5 rounded-2xl bg-[var(--surface-2)]/80 border border-[var(--sep)] flex flex-col items-center justify-center text-center">
          <div className="w-7 h-7 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-1">
            <Icon name="dumbbell" size={14} />
          </div>
          <div className="text-xs sm:text-sm font-black text-[var(--label)] tabular-nums">
            {isFa ? `${toPersianDigits(routineExercises.length)} حرکت` : `${routineExercises.length} Ex`}
          </div>
          <div className="text-[10px] text-[var(--label-3)] font-semibold mt-0.5">
            {isFa ? 'تعداد حرکات' : 'Movements'}
          </div>
        </div>

        {/* Total Sets */}
        <div className="p-2.5 rounded-2xl bg-[var(--surface-2)]/80 border border-[var(--sep)] flex flex-col items-center justify-center text-center">
          <div className="w-7 h-7 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-1">
            <Icon name="list" size={14} />
          </div>
          <div className="text-xs sm:text-sm font-black text-[var(--label)] tabular-nums">
            {isFa ? `${toPersianDigits(totalPlannedSets)} ست` : `${totalPlannedSets} Sets`}
          </div>
          <div className="text-[10px] text-[var(--label-3)] font-semibold mt-0.5">
            {isFa ? 'مجموع ست‌ها' : 'Total Sets'}
          </div>
        </div>

        {/* Estimated Duration */}
        <div className="p-2.5 rounded-2xl bg-[var(--surface-2)]/80 border border-[var(--sep)] flex flex-col items-center justify-center text-center">
          <div className="w-7 h-7 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-1">
            <Icon name="clock" size={14} />
          </div>
          <div className="text-xs sm:text-sm font-black text-[var(--label)] tabular-nums">
            {isFa ? `~${toPersianDigits(estimatedWorkoutMinutes)} دقیقه` : `~${estimatedWorkoutMinutes} min`}
          </div>
          <div className="text-[10px] text-[var(--label-3)] font-semibold mt-0.5">
            {isFa ? 'مدت تخمینی' : 'Est. Duration'}
          </div>
        </div>
      </div>

      {/* Target Muscle Focus Pills */}
      {focusMuscles.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap px-1 mb-3">
          <span className="text-[11px] font-bold text-[var(--label-3)] shrink-0">
            {isFa ? 'تمرکز عضلانی:' : 'Muscles:'}
          </span>
          {focusMuscles.map((muscle, idx) => (
            <span
              key={idx}
              className="text-[10.5px] font-extrabold px-2.5 py-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label-1)]"
            >
              {muscle}
            </span>
          ))}
        </div>
      )}

      {/* Exercises Section Header */}
      <div className="flex items-center justify-between px-1 mb-2">
        <span className="text-xs font-black text-[var(--label)]">
          {isFa ? 'حرکات برنامه‌ریزی‌شده' : 'Planned Exercises'}
        </span>
        <span className="text-[10.5px] font-medium text-[var(--label-3)]">
          {isFa ? 'برای مشاهده جزئیات روی حرکت بزنید' : 'Tap for details'}
        </span>
      </div>

      {/* Scrollable Exercise Cards */}
      <div className="flex flex-col gap-2.5 max-h-[52vh] overflow-y-auto px-1 pr-0.5">
        {routineExercises.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[var(--surface-2)] text-center text-xs text-[var(--label-2)] border border-[var(--sep)]">
            {isFa ? 'حرکتی برای این جلسه یافت نشد.' : 'No exercises found for this session.'}
          </div>
        ) : (
          routineExercises.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              role="button"
              tabIndex={0}
              onClick={() => handleExerciseClick(item.def)}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleExerciseClick(item.def)
                }
              }}
              title={isFa ? 'مشاهده فرم صحیح و جزئیات حرکت' : 'View exercise form & technique'}
              className="group flex items-center gap-3 p-2.5 rounded-2xl bg-[var(--surface-1)] hover:bg-[var(--surface-2)] active:scale-[0.99] border border-[var(--sep)] hover:border-blue-500/30 transition-all cursor-pointer select-none text-start shadow-2xs"
            >
              {/* Exercise Media (Looping GIF / Video Thumbnail) */}
              <ExerciseGifPreview
                def={item.def}
                figure={figure}
                name={item.name}
                index={idx}
                isFa={isFa}
              />

              {/* Information & Stats */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="text-xs sm:text-[13px] font-extrabold text-[var(--label)] truncate leading-snug">
                    {item.name}
                  </h4>
                  <Icon
                    name="chevronRight"
                    size={13}
                    className="text-[var(--label-3)] group-hover:text-blue-500 rtl:rotate-180 transition-transform shrink-0"
                  />
                </div>

                {/* Badges Row */}
                <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                  {/* Sets Badge */}
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 text-[11px] font-black border border-emerald-500/20 tabular-nums">
                    <span>{isFa ? `${toPersianDigits(item.sets)} ست` : `${item.sets} sets`}</span>
                  </span>

                  {/* Reps Badge */}
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-3)] text-[var(--label-1)] text-[11px] font-bold tabular-nums">
                    <span>{isFa ? `${toPersianDigits(item.reps)} تکرار` : `${item.reps} reps`}</span>
                  </span>

                  {/* Weight if available */}
                  {item.weight != null && item.weight > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-3)] text-[var(--label-1)] text-[11px] font-bold tabular-nums">
                      <span>{isFa ? `${toPersianDigits(item.weight)} ک‌گ` : `${item.weight} kg`}</span>
                    </span>
                  )}

                  {/* Rest Time */}
                  {item.restSec && (
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[var(--label-2)] tabular-nums">
                      <Icon name="timer" size={11} className="text-[var(--label-3)]" />
                      <span>{fmtRest(item.restSec)}</span>
                    </span>
                  )}
                </div>

                {/* Target Muscle Tag */}
                {(item.tg || item.bp) && (
                  <div className="text-[10px] font-medium text-[var(--label-3)] mt-1 truncate">
                    <span>{isFa ? 'عضله هدف: ' : 'Target: '}</span>
                    <span className="text-[var(--label-2)] font-bold">{t(item.tg || item.bp)}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Sticky Bottom Action CTA Bar */}
      <div className="pt-3 mt-3 border-t border-[var(--sep)] px-1 flex items-center gap-2">
        <button
          type="button"
          onClick={handleStart}
          className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-600 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 active:scale-[0.98] transition-all cursor-pointer border-0"
        >
          <Icon name="bolt" size={17} />
          <span>{isFa ? 'شروع تمرین' : 'Start Workout'}</span>
          <Icon name="chevronRight" size={13} className="rtl:rotate-180" />
        </button>

        <button
          type="button"
          onClick={close}
          className="py-3 px-4 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] active:scale-[0.98] text-[var(--label)] font-bold text-xs transition-all cursor-pointer border border-[var(--sep)] shrink-0"
        >
          {isFa ? 'بستن' : 'Close'}
        </button>
      </div>
    </div>
  )
}
