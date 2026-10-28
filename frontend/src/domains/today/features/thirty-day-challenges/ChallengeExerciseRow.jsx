import React, { useState } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { EXIDX, exOr, imgSrc } from '../../../../lib/exercise/exercises.js'
import { exerciseDetailSheet } from '../../../../sheets.jsx'

/**
 * 3-bar signal indicator for exercise difficulty
 */
function DifficultySignalBars({ difficulty = 'light' }) {
  const isLight = difficulty === 'light'
  const isMedium = difficulty === 'medium'
  const isHard = difficulty === 'hard'

  const activeColor = isLight ? '#10B981' : isMedium ? '#F59E0B' : '#EF4444'

  return (
    <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
      <span
        className="w-1 rounded-full transition-colors"
        style={{ height: 6, backgroundColor: activeColor }}
      />
      <span
        className="w-1 rounded-full transition-colors"
        style={{
          height: 10,
          backgroundColor: isMedium || isHard ? activeColor : 'rgba(156, 163, 175, 0.3)',
        }}
      />
      <span
        className="w-1 rounded-full transition-colors"
        style={{
          height: 14,
          backgroundColor: isHard ? activeColor : 'rgba(156, 163, 175, 0.3)',
        }}
      />
    </div>
  )
}

export default function ChallengeExerciseRow({
  exercise,
  isEditMode = false,
  onSwap = () => {},
  onMoveUp = null,
  onMoveDown = null,
}) {
  const [imgError, setImgError] = useState(false)
  const def = exOr(exercise.exId)
  const poster = def?.img ? imgSrc(def) : null

  const handleRowClick = () => {
    if (isEditMode) return
    if (typeof exerciseDetailSheet === 'function') {
      exerciseDetailSheet(def)
    }
  }

  const durationOrRepsText =
    exercise.type === 'time'
      ? `${toPersianDigits(exercise.timeSec)} ثانیه`
      : `${toPersianDigits(exercise.reps)} تکرار`

  return (
    <div
      onClick={handleRowClick}
      className={`group relative rounded-2xl bg-[var(--surface-1)] hover:bg-[var(--surface-2)] active:scale-[0.99] border border-black/5 dark:border-white/5 p-3 flex items-center justify-between gap-3 shadow-2xs transition-all ${
        isEditMode ? 'cursor-default' : 'cursor-pointer'
      }`}
      dir="rtl"
    >
      {/* Exercise Information (Right side in RTL) */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Media Thumbnail with Play Indicator */}
        <div
          onClick={(e) => {
            e.stopPropagation()
            handleRowClick()
          }}
          className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-slate-100 dark:bg-zinc-800 shrink-0 flex items-center justify-center overflow-hidden border border-black/5 dark:border-white/10 shadow-2xs cursor-pointer group-hover:scale-105 transition-transform"
        >
          {poster && !imgError ? (
            <img
              src={poster}
              alt={exercise.name}
              className="w-full h-full object-cover pointer-events-none"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full bg-blue-500/15 flex items-center justify-center text-blue-500">
              <Icon name="dumbbell" style={{ fontSize: 18 }} />
            </div>
          )}

          {/* Floating Dark Play Button */}
          <div className="absolute bottom-0 end-0 w-4.5 h-4.5 rounded-full bg-black/85 flex items-center justify-center text-white border border-white/20 shadow-xs">
            <span className="text-[7.5px] translate-x-[-0.5px]">▶</span>
          </div>
        </div>

        {/* Text Titles */}
        <div className="min-w-0">
          <h4 className="text-sm sm:text-[14.5px] font-black text-[var(--label)] leading-snug truncate m-0">
            {exercise.name}
          </h4>
          <span className="text-xs font-bold text-[var(--label-3)] mt-0.5 block">
            {durationOrRepsText}
          </span>
        </div>
      </div>

      {/* Trailing Controls (Left side in RTL) */}
      <div className="flex items-center gap-2.5 shrink-0">
        {!isEditMode ? (
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center justify-center">
              <DifficultySignalBars difficulty={exercise.difficulty} />
              <span className="text-[10px] font-bold text-[var(--label-3)] mt-0.5">
                {exercise.difficultyLabel || 'سبک'}
              </span>
            </div>

            <button
              type="button"
              className="w-6 h-6 rounded-full flex items-center justify-center text-[var(--label-3)] group-hover:text-[var(--label)] transition-colors"
              aria-label="مشاهده جزئیات حرکت"
            >
              <span className="text-xs">‹</span>
            </button>
          </div>
        ) : (
          /* Edit Mode Controls: Reorder Up/Down & Swap */
          <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
            {/* Swap Button */}
            <button
              type="button"
              onClick={onSwap}
              className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-blue-500 flex items-center justify-center transition-colors cursor-pointer border border-black/5 dark:border-white/5"
              title="تعویض حرکت"
              aria-label="تعویض حرکت"
            >
              <Icon name="arrowsRepeat" style={{ fontSize: 13 }} />
            </button>

            {/* Move Up */}
            {onMoveUp && (
              <button
                type="button"
                onClick={onMoveUp}
                className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] flex items-center justify-center transition-colors cursor-pointer"
                title="انتقال به بالا"
                aria-label="انتقال به بالا"
              >
                ▲
              </button>
            )}

            {/* Move Down */}
            {onMoveDown && (
              <button
                type="button"
                onClick={onMoveDown}
                className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] flex items-center justify-center transition-colors cursor-pointer"
                title="انتقال به پایین"
                aria-label="انتقال به پایین"
              >
                ▼
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
