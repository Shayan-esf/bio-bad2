import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import ExerciseDifficulty from '@shared/ui/ExerciseDifficulty.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { exOr, imgSrc } from '../../../exercises/lib/exercises.js'
import { exerciseDetailSheet } from '@app/sheets.jsx'

function ChallengeExerciseRow({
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
      role={isEditMode ? undefined : 'button'}
      tabIndex={isEditMode ? undefined : 0}
      onKeyDown={e => {
        if (!isEditMode && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          handleRowClick()
        }
      }}
      aria-label={isEditMode ? undefined : `جزئیات ${exercise.name}، ${durationOrRepsText}`}
      className={`group relative rounded-2xl bg-[var(--surface-1)] hover:bg-[var(--surface-2)] active:scale-[0.99] border border-black/5 dark:border-white/5 p-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs transition-all ${
        isEditMode ? 'cursor-default' : 'cursor-pointer'
      }`}
      dir="rtl"
    >
      {/* Exercise Information (Right side in RTL) */}
      <div className="flex flex-1 items-center gap-3 min-w-0">
        {/* Media Thumbnail with Play Indicator */}
        <div
          onClick={(e) => {
            e.stopPropagation()
            handleRowClick()
          }}
          className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-slate-100 dark:bg-zinc-800 shrink-0 flex items-center justify-center overflow-hidden border border-black/5 dark:border-white/10 shadow-2xs cursor-pointer group-hover:scale-105 transition-transform"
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
            <div className="w-full h-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)]">
              <Icon name="dumbbell" style={{ fontSize: 18 }} />
            </div>
          )}
        </div>

        {/* Text Titles */}
        <div className="min-w-0">
          <h4 className="text-sm sm:text-[14.5px] font-black text-[var(--label)] leading-snug truncate m-0">
            {exercise.name}
          </h4>
          <span className="text-xs font-bold text-[var(--label-3)] mt-0.5 block">
            {exercise.setCount ? `${toPersianDigits(exercise.setCount)} ست · ` : ''}{durationOrRepsText}{exercise.perSide ? ' در مجموع دو سمت' : ''}{exercise.restSec > 0 ? ` · استراحت ${toPersianDigits(exercise.restSec)} ثانیه` : ''}
          </span>
        </div>
      </div>

      {/* Trailing Controls (Left side in RTL) */}
      <div className="flex items-center gap-2.5 shrink-0">
        {!isEditMode ? (
          <div className="flex items-center gap-3">
            <ExerciseDifficulty level={exercise.difficulty || def?.difficulty} />

            {/* Purely decorative: the whole row already opens the details sheet */}
            <Icon
              name="chevronLeft"
              style={{ fontSize: 14 }}
              className="text-[var(--label-3)] transition-colors group-hover:text-[var(--label)]"
              aria-hidden="true"
            />
          </div>
        ) : (
          /* Edit Mode Controls: Reorder Up/Down & Swap */
          <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
            {/* Swap Button */}
            <button
              type="button"
              onClick={onSwap}
              className="w-10 h-10 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-colors cursor-pointer"
              title="تعویض حرکت"
              aria-label="تعویض حرکت"
            >
              <Icon name="swap" style={{ fontSize: 16 }} aria-hidden="true" />
            </button>

            {/* Move Up */}
            {onMoveUp && (
              <button
                type="button"
                onClick={onMoveUp}
                className="w-10 h-10 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] flex items-center justify-center transition-colors cursor-pointer"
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
                className="w-10 h-10 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] flex items-center justify-center transition-colors cursor-pointer"
                title="انتقال به پایین"
                aria-label="انتقال به پایین"
              >
                ▼
              </button>
            )}
          </div>
        )}
      </div>
      {(exercise.cue || exercise.alternative) && (
        <div className="basis-full border-t border-[var(--border)] pt-2.5 text-xs leading-relaxed">
          {exercise.cue && <p className="m-0 text-[var(--label-2)]">{exercise.cue}</p>}
          {exercise.alternative && <p className={`m-0 text-[var(--label-3)] ${exercise.cue ? 'mt-1.5' : ''}`}><span className="font-bold">ساده‌تر:</span> {exercise.alternative}</p>}
        </div>
      )}
    </div>
  )
}

export default React.memo(ChallengeExerciseRow)
