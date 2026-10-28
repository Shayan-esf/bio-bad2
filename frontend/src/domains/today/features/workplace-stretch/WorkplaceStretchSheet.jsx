import React, { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { t, baseLang, getLang, exerciseNameFor } from '../../../../lib/i18n/i18n.js'
import { EXIDX, gifSrc, imgSrc, isVideoSrc, figureOf } from '../../../../lib/exercise/exercises.js'
import { exerciseDetailSheet } from '../../../../sheets.jsx'
import { useStore } from '../../../../store/core/useStore.js'
import { beep, chime } from '../../../../lib/app/sound.js'
import { DeskWorkerMascotSvg, MorningMascotSvg } from './MascotDeskAvatars.jsx'

/**
 * Animated GIF/Video thumbnail with live playback, poster fallback and catalog tags
 */
export function ExerciseGifPreview({ def, figure, name, index, isFa, size = 'sm' }) {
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

  const isLg = size === 'lg'
  const boxClasses = isLg
    ? 'w-full max-w-[280px] h-[190px] sm:h-[210px] rounded-3xl'
    : 'w-15 h-15 sm:w-16 sm:h-16 rounded-2xl'

  return (
    <div
      className={`relative ${boxClasses} overflow-hidden bg-[var(--surface-3)] shrink-0 flex items-center justify-center border border-black/8 dark:border-white/10 shadow-2xs select-none`}
    >
      {/* Index Badge */}
      {index != null && !isLg && (
        <span className="absolute top-1 start-1 z-10 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-xs text-[9px] font-black text-white tabular-nums border border-white/15 leading-none">
          {isFa ? toPersianDigits(index + 1) : `#${index + 1}`}
        </span>
      )}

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
            alt={name || ''}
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
          alt={name || ''}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-[var(--label-3)]">
          <Icon name="dumbbell" style={{ fontSize: isLg ? 36 : 22 }} />
        </div>
      )}

      {/* GIF Pulse Indicator */}
      <div className="absolute bottom-1 end-1 z-10 px-1 py-0.5 rounded-sm bg-black/70 backdrop-blur-xs text-[8px] font-black text-white/95 flex items-center gap-1 pointer-events-none border border-white/10">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="tracking-tighter">GIF</span>
      </div>
    </div>
  )
}

export default function WorkplaceStretchSheet({ routine, close, initialAutoStart = false }) {
  if (!routine) return null

  const S = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'
  const figure = useMemo(() => figureOf(S), [S?.exFigure, S?.body])

  // Map raw routine exercises to official catalog definitions from EXIDX
  const catalogExercises = useMemo(() => {
    return (routine.exercises || []).map(item => {
      const def = EXIDX[item.exerciseId]
      const name = def ? exerciseNameFor(def) : (item.name || item.exerciseId)
      const target = def?.tg ? t(def.tg) : (def?.bp ? t(def.bp) : 'عضلات هدف')
      return {
        ...item,
        def,
        name,
        target,
        bodyPart: def?.bp ? t(def.bp) : null,
      }
    })
  }, [routine.exercises])

  const [mode, setMode] = useState(initialAutoStart ? 'runner' : 'overview')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(catalogExercises[0]?.durationSec || 45)
  const [isRunning, setIsRunning] = useState(initialAutoStart)
  const [soundEnabled, setSoundEnabled] = useState(true)

  const currentEx = catalogExercises[currentIndex] || catalogExercises[0]
  const totalDurationSec = currentEx?.durationSec || 45
  const progressRatio = totalDurationSec > 0 ? (totalDurationSec - secondsLeft) / totalDurationSec : 0

  // Hide floating dock / navigation while stretch modal is active
  useEffect(() => {
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [])

  // Interval timer for runner mode
  useEffect(() => {
    if (mode !== 'runner' || !isRunning) return

    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          if (soundEnabled) chime(true)

          if (currentIndex < catalogExercises.length - 1) {
            const nextIdx = currentIndex + 1
            setCurrentIndex(nextIdx)
            return catalogExercises[nextIdx]?.durationSec || 45
          } else {
            setMode('completed')
            return 0
          }
        }

        // 3-2-1 beep countdown
        if (prev <= 4 && prev > 1 && soundEnabled) {
          beep(true, 700, 0.08)
        }

        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [mode, isRunning, currentIndex, catalogExercises, soundEnabled])

  const handleStartRunner = (startIdx = 0) => {
    setCurrentIndex(startIdx)
    setSecondsLeft(catalogExercises[startIdx]?.durationSec || 45)
    setIsRunning(true)
    setMode('runner')
  }

  const handleNext = () => {
    if (currentIndex < catalogExercises.length - 1) {
      const nextIdx = currentIndex + 1
      setCurrentIndex(nextIdx)
      setSecondsLeft(catalogExercises[nextIdx]?.durationSec || 45)
      setIsRunning(true)
    } else {
      setMode('completed')
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1
      setCurrentIndex(prevIdx)
      setSecondsLeft(catalogExercises[prevIdx]?.durationSec || 45)
      setIsRunning(true)
    }
  }

  const handleOpenDetail = (e, def) => {
    e.stopPropagation()
    if (def) {
      exerciseDetailSheet(def)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs select-none"
      onClick={close}
      dir="rtl"
    >
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.98 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg max-h-[92vh] overflow-hidden bg-[var(--surface-1)] rounded-t-3xl sm:rounded-3xl border border-black/10 dark:border-white/10 shadow-2xl flex flex-col text-start"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Handle */}
        <div className="w-12 h-1.5 rounded-full bg-[var(--sep-2)] mx-auto mt-3 mb-1 opacity-60 sm:hidden" />

        {/* Header Bar */}
        <header className="px-5 py-3.5 border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-3 bg-[var(--surface-card)]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center bg-sky-500/10 ring-1 ring-black/5 dark:ring-white/10">
              {routine.avatarType === 'desk' ? (
                <DeskWorkerMascotSvg size={44} />
              ) : (
                <MorningMascotSvg size={44} />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-[var(--label)] m-0 truncate">
                  {routine.title}
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                  {toPersianDigits(routine.durationMin)} دقیقه
                </span>
              </div>
              <p className="text-[11px] text-[var(--label-2)] m-0 truncate">
                {routine.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {mode === 'runner' && (
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-colors cursor-pointer"
                title={soundEnabled ? 'صدا فعال' : 'بی‌صدا'}
                aria-label={soundEnabled ? 'صدا فعال' : 'بی‌صدا'}
              >
                <Icon name={soundEnabled ? 'speakerWave' : 'speakerMute'} size={15} />
              </button>
            )}

            <button
              type="button"
              onClick={close}
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="بستن"
              title="بستن"
            >
              <Icon name="xmark" size={13} />
            </button>
          </div>
        </header>

        {/* Content Body based on Mode */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {mode === 'overview' && (
            <div className="space-y-4">
              {/* Highlight Info Box */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-500/10 via-blue-500/5 to-transparent border border-sky-500/20 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 text-sm font-bold mt-0.5">
                  <Icon name="sparkles" size={16} />
                </div>
                <div className="text-xs space-y-1">
                  <span className="font-extrabold text-[var(--label)] block">
                    {routine.suitableTimeLabel} • حرکات رسمی کاتالوگ
                  </span>
                  <p className="text-[var(--label-2)] leading-relaxed m-0">
                    {routine.desc}
                  </p>
                </div>
              </div>

              {/* Start Guided Stretch Action Button */}
              <button
                type="button"
                onClick={() => handleStartRunner(0)}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-700 hover:to-sky-600 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98"
              >
                <Icon name="play" size={16} />
                <span>شروع کشش هدایت‌شده با گیف و تایمر ({toPersianDigits(routine.durationMin)} دقیقه)</span>
              </button>

              {/* Catalog Exercise Cards with Live GIF/Video previews */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between text-xs text-[var(--label-3)] px-1 font-bold">
                  <span>حرکات کاتالوگ ({toPersianDigits(catalogExercises.length)} حرکت)</span>
                  <span>لمس هر حرکت برای مشاهده و شروع</span>
                </div>

                {catalogExercises.map((ex, idx) => (
                  <div
                    key={ex.exerciseId || idx}
                    onClick={() => handleStartRunner(idx)}
                    className="group p-3 rounded-2xl bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] border border-black/5 dark:border-white/5 transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs hover:shadow-xs"
                  >
                    {/* Animated GIF/Video thumbnail from Catalog */}
                    <div className="flex items-center gap-3 min-w-0">
                      <ExerciseGifPreview
                        def={ex.def}
                        figure={figure}
                        name={ex.name}
                        index={idx}
                        isFa={isFa}
                      />

                      <div className="min-w-0">
                        <div className="font-extrabold text-xs sm:text-[13.5px] text-[var(--label)] truncate group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                          {ex.name}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-[var(--label-3)] mt-0.5 truncate">
                          <span>هدف: {ex.target}</span>
                          {ex.bodyPart && (
                            <span className="opacity-75">• {ex.bodyPart}</span>
                          )}
                        </div>
                        {ex.customTipFa && (
                          <div className="text-[11px] text-[var(--label-2)] truncate mt-1 opacity-90">
                            {ex.customTipFa}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-full whitespace-nowrap">
                        {toPersianDigits(ex.durationSec)} ثانیه
                      </span>

                      {/* Info Button for Full Exercise Sheet */}
                      {ex.def && (
                        <button
                          type="button"
                          onClick={e => handleOpenDetail(e, ex.def)}
                          className="w-7 h-7 rounded-full bg-[var(--surface-3)] hover:bg-sky-500 hover:text-white flex items-center justify-center text-xs text-[var(--label-2)] transition-colors cursor-pointer"
                          title="اطلاعات حرکت در کاتالوگ"
                          aria-label="اطلاعات حرکت"
                        >
                          <Icon name="info" size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === 'runner' && (
            <div className="space-y-4 text-center py-1">
              {/* Segmented Step Progress Bar */}
              <div className="flex items-center gap-1.5 px-1">
                {catalogExercises.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full flex-1 transition-all duration-300 ${
                      i < currentIndex
                        ? 'bg-sky-500'
                        : i === currentIndex
                        ? 'bg-sky-500/90 ring-2 ring-sky-500/25'
                        : 'bg-[var(--surface-3)]'
                    }`}
                  />
                ))}
              </div>

              {/* Progress Header */}
              <div className="flex items-center justify-between text-xs font-black text-[var(--label-2)] px-1">
                <span>
                  حرکت {toPersianDigits(currentIndex + 1)} از {toPersianDigits(catalogExercises.length)}
                </span>
                <span className="text-sky-600 dark:text-sky-400 font-bold">
                  {currentEx.repsText || `${toPersianDigits(currentEx.durationSec)} ثانیه`}
                </span>
              </div>

              {/* Large Live Catalog GIF / Video Animation Frame */}
              <div className="flex justify-center">
                <ExerciseGifPreview
                  def={currentEx.def}
                  figure={figure}
                  name={currentEx.name}
                  isFa={isFa}
                  size="lg"
                />
              </div>

              {/* Title & Target Details */}
              <div className="space-y-1 px-2">
                <div className="flex items-center justify-center gap-2">
                  <h4 className="text-base sm:text-lg font-black text-[var(--label)] m-0">
                    {currentEx.name}
                  </h4>
                  {currentEx.def && (
                    <button
                      type="button"
                      onClick={e => handleOpenDetail(e, currentEx.def)}
                      className="text-[var(--label-3)] hover:text-sky-500 transition-colors"
                      title="اطلاعات کاتالوگ"
                    >
                      <Icon name="info" size={14} />
                    </button>
                  )}
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 text-xs font-bold">
                  <span>تمرکز: {currentEx.target}</span>
                </div>
              </div>

              {/* Countdown Gauge with Seconds */}
              <div className="relative w-28 h-28 mx-auto flex items-center justify-center select-none">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="currentColor"
                    className="text-[var(--surface-3)]"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="8"
                    strokeDasharray={276.46}
                    strokeDashoffset={276.46 * (1 - progressRatio)}
                    strokeLinecap="round"
                    className="transition-all duration-300 ease-linear"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-[var(--label)] tabular-nums tracking-tight">
                    {toPersianDigits(secondsLeft)}
                  </span>
                  <span className="text-[10px] font-extrabold text-[var(--label-3)] uppercase tracking-wider">
                    ثانیه
                  </span>
                </div>
              </div>

              {/* Instruction Tip */}
              {currentEx.customTipFa && (
                <div className="p-3 rounded-2xl bg-[var(--surface-2)]/70 border border-black/5 dark:border-white/5 text-start text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-sky-600 dark:text-sky-400">
                    <Icon name="sparkles" size={13} />
                    <span>نکته اجرا:</span>
                  </div>
                  <p className="text-[var(--label-2)] leading-relaxed m-0 font-medium">
                    {currentEx.customTipFa}
                  </p>
                </div>
              )}

              {/* Controls Row (Prev / Pause-Play / Next) - LTR Media Transport standard */}
              <div dir="ltr" className="flex items-center justify-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    currentIndex === 0
                      ? 'opacity-30 cursor-not-allowed bg-[var(--surface-2)] text-[var(--label-3)]'
                      : 'bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] active:scale-90 shadow-2xs'
                  }`}
                  aria-label="حرکت قبلی"
                  title="حرکت قبلی"
                >
                  <Icon name="skipBack" size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsRunning(!isRunning)}
                  className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-700 hover:to-sky-600 text-white font-black text-lg flex items-center justify-center shadow-md hover:shadow-lg transition-transform active:scale-95 cursor-pointer"
                  aria-label={isRunning ? 'مکث' : 'ادامه'}
                  title={isRunning ? 'مکث' : 'ادامه'}
                >
                  <Icon name={isRunning ? 'pause' : 'play'} size={20} />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="w-11 h-11 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-2xs"
                  aria-label="حرکت بعدی"
                  title="حرکت بعدی"
                >
                  <Icon name="skipForward" size={17} />
                </button>
              </div>

              {/* Switch back to overview list */}
              <div>
                <button
                  type="button"
                  onClick={() => setMode('overview')}
                  className="text-xs text-[var(--label-3)] hover:text-[var(--label)] font-bold transition-colors cursor-pointer"
                >
                  مشاهده لیست تمام حرکات
                </button>
              </div>
            </div>
          )}

          {mode === 'completed' && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto text-3xl shadow-xs">
                ✨
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-black text-[var(--label)] m-0">
                  خسته نباشی قهرمان!
                </h3>
                <p className="text-xs sm:text-sm text-[var(--label-2)] m-0 max-w-xs mx-auto leading-relaxed">
                  حرکات کششی کاتالوگ با موفقیت انجام شد. خشکی و گرفتگی نشستن رها شد و بدنت سبک و آماده ادامه‌س.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 max-w-xs mx-auto text-xs font-bold text-[var(--label)] flex items-center justify-around">
                <div>
                  <span className="block text-[10px] text-[var(--label-3)]">حرکات کاتالوگ</span>
                  <span>{toPersianDigits(catalogExercises.length)} حرکت</span>
                </div>
                <div className="w-px h-6 bg-[var(--sep-2)]" />
                <div>
                  <span className="block text-[10px] text-[var(--label-3)]">مدت زمان</span>
                  <span className="text-emerald-600 dark:text-emerald-400">~{toPersianDigits(routine.durationMin)} دقیقه</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={close}
                  className="py-3 px-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer active:scale-95"
                >
                  عالی بود، بازگشت به روزمرگی
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
