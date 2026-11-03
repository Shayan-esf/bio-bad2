import React from 'react'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { DeskWorkerMascotSvg, MorningMascotSvg } from './MascotDeskAvatars.jsx'
import { useStretchRunner } from './useStretchRunner.js'
import StretchOverviewView from './StretchOverviewView.jsx'
import StretchRunnerView from './StretchRunnerView.jsx'
import StretchCompletedView from './StretchCompletedView.jsx'

export { ExerciseGifPreview } from './ExerciseGifPreview.jsx'

export default function WorkplaceStretchSheet({ routine, close, initialAutoStart = false }) {
  if (!routine) return null

  const {
    isFa,
    figure,
    catalogExercises,
    mode,
    setMode,
    currentIndex,
    secondsLeft,
    isRunning,
    setIsRunning,
    soundEnabled,
    setSoundEnabled,
    currentEx,
    progressRatio,
    handleStartRunner,
    handleNext,
    handlePrev,
    handleOpenDetail,
  } = useStretchRunner({ routine, initialAutoStart })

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
            <StretchOverviewView
              routine={routine}
              catalogExercises={catalogExercises}
              figure={figure}
              isFa={isFa}
              handleStartRunner={handleStartRunner}
              handleOpenDetail={handleOpenDetail}
            />
          )}

          {mode === 'runner' && (
            <StretchRunnerView
              catalogExercises={catalogExercises}
              currentIndex={currentIndex}
              currentEx={currentEx}
              figure={figure}
              isFa={isFa}
              secondsLeft={secondsLeft}
              progressRatio={progressRatio}
              isRunning={isRunning}
              setIsRunning={setIsRunning}
              setMode={setMode}
              handlePrev={handlePrev}
              handleNext={handleNext}
              handleOpenDetail={handleOpenDetail}
            />
          )}

          {mode === 'completed' && (
            <StretchCompletedView
              catalogExercises={catalogExercises}
              routine={routine}
              close={close}
            />
          )}
        </div>
      </motion.div>
    </div>
  )
}