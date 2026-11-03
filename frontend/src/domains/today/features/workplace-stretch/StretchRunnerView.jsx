import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ExerciseGifPreview } from './ExerciseGifPreview.jsx'

export default function StretchRunnerView({
  catalogExercises,
  currentIndex,
  currentEx,
  figure,
  isFa,
  secondsLeft,
  progressRatio,
  isRunning,
  setIsRunning,
  setMode,
  handlePrev,
  handleNext,
  handleOpenDetail,
}) {
  return (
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
  )
}