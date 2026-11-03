import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { vibrate } from '@app/lib/sound.js'
import ChallengeExerciseRow from './ChallengeExerciseRow.jsx'

export default function ChallengeExerciseSections({
  plan,
  isEditMode,
  setIsEditMode,
  warmupEnabled,
  setWarmupEnabled,
  cooldownEnabled,
  setCooldownEnabled,
  moveExercise,
  handleSwap,
}) {
  return (
    <>
      {/* Instruction Hint & Edit Switch Bar */}
      <section className="flex items-center justify-between gap-2 mb-4 px-1">
        <span className="text-xs font-bold text-[var(--label-2)]">
          {isEditMode
            ? 'بکش تا جابه‌جا شن، یا جایگزینشون کن'
            : 'روی هر حرکت بزن تا جزئیاتش رو ببینی'}
        </span>

        <button
          type="button"
          onClick={() => {
            vibrate?.(20)
            setIsEditMode(!isEditMode)
          }}
          className={`px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
            isEditMode
              ? 'bg-black text-white dark:bg-white dark:text-black'
              : 'bg-white dark:bg-zinc-800 text-[var(--label)] border border-black/5 dark:border-white/10'
          }`}
        >
          {isEditMode ? (
            <span>تموم ✓</span>
          ) : (
            <>
              <Icon name="note" style={{ fontSize: 12 }} />
              <span>ویرایش</span>
            </>
          )}
        </button>
      </section>

      {/* 1. Warm-up Section */}
      <section className="mb-6 space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            {/* Toggle switch for Warm-up */}
            <div
              onClick={() => {
                vibrate?.(20)
                setWarmupEnabled(!warmupEnabled)
              }}
              className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer p-0.5 ${
                warmupEnabled ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-zinc-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform ${
                  warmupEnabled ? '-translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
            <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-1.5">
              <span>گرم‌کردن</span>
              <span>🔥</span>
            </h3>
          </div>
        </div>

        {warmupEnabled ? (
          <div className="space-y-2">
            {plan.warmupExercises.map((ex, idx) => (
              <ChallengeExerciseRow
                key={ex.id}
                exercise={ex}
                isEditMode={isEditMode}
                onSwap={() => handleSwap('warmupExercises', idx)}
                onMoveUp={idx > 0 ? () => moveExercise('warmupExercises', idx, -1) : null}
                onMoveDown={
                  idx < plan.warmupExercises.length - 1
                    ? () => moveExercise('warmupExercises', idx, 1)
                    : null
                }
              />
            ))}
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-800/60 border border-black/5 dark:border-white/5 text-center text-xs font-bold text-[var(--label-2)]">
            گرم کردی؟ باشه، مستقیم می‌ریم سراغ تمرین.
          </div>
        )}
      </section>

      {/* 2. Main Workout Section */}
      <section className="mb-6 space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-1.5">
            <span>تمرین</span>
            <span>🏋️</span>
          </h3>

          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5">
            {toPersianDigits(plan.roundsCount)} دور
          </span>
        </div>

        <div className="space-y-2">
          {plan.mainExercises.map((ex, idx) => (
            <ChallengeExerciseRow
              key={ex.id}
              exercise={ex}
              isEditMode={isEditMode}
              onSwap={() => handleSwap('mainExercises', idx)}
              onMoveUp={idx > 0 ? () => moveExercise('mainExercises', idx, -1) : null}
              onMoveDown={
                idx < plan.mainExercises.length - 1
                  ? () => moveExercise('mainExercises', idx, 1)
                  : null
              }
            />
          ))}
        </div>
      </section>

      {/* 3. Cool-down Section */}
      <section className="mb-6 space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            {/* Toggle switch for Cool-down */}
            <div
              onClick={() => {
                vibrate?.(20)
                setCooldownEnabled(!cooldownEnabled)
              }}
              className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer p-0.5 ${
                cooldownEnabled ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-zinc-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform ${
                  cooldownEnabled ? '-translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
            <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-1.5">
              <span>سردکردن</span>
              <span>🌿</span>
            </h3>
          </div>
        </div>

        {cooldownEnabled ? (
          <div className="space-y-2">
            {plan.cooldownExercises.map((ex, idx) => (
              <ChallengeExerciseRow
                key={ex.id}
                exercise={ex}
                isEditMode={isEditMode}
                onSwap={() => handleSwap('cooldownExercises', idx)}
                onMoveUp={idx > 0 ? () => moveExercise('cooldownExercises', idx, -1) : null}
                onMoveDown={
                  idx < plan.cooldownExercises.length - 1
                    ? () => moveExercise('cooldownExercises', idx, 1)
                    : null
                }
              />
            ))}
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-800/60 border border-black/5 dark:border-white/5 text-center text-xs font-bold text-[var(--label-2)]">
            سردکردن غیرفعال شد.
          </div>
        )}
      </section>
    </>
  )
}