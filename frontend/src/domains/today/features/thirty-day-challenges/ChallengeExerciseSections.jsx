import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { vibrate } from '@app/lib/sound.js'
import ChallengeExerciseRow from './ChallengeExerciseRow.jsx'

function SectionToggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors duration-200 ${
        checked ? 'bg-[var(--accent)]' : 'bg-[var(--label-4)]'
      }`}
    >
      <span
        className={`block h-5 w-5 rounded-full transition-transform duration-200 ${
          checked
            ? '-translate-x-5 bg-[var(--on-acc)]'
            : 'translate-x-0 bg-[var(--surface)] shadow-xs'
        }`}
      />
    </button>
  )
}

function SectionHeading({ icon, tone, title, count, toggle }) {
  return (
    <div className="flex items-center justify-between gap-2 px-1">
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${tone}`}
          aria-hidden="true"
        >
          <Icon name={icon} style={{ fontSize: 13 }} />
        </span>
        <h3 className="m-0 truncate text-[13.5px] font-black text-[var(--label)]">{title}</h3>
        {toggle}
      </div>
      <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--label-2)]">
        {count}
      </span>
    </div>
  )
}

function EmptyNotice({ children }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)]/60 p-3.5 text-center">
      <p className="m-0 text-[11.5px] font-bold leading-relaxed text-[var(--label-2)]">{children}</p>
    </div>
  )
}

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
  const renderRows = (listKey, exercises) =>
    exercises.map((ex, idx) => (
      <ChallengeExerciseRow
        key={ex.id}
        exercise={ex}
        isEditMode={isEditMode}
        onSwap={() => handleSwap(listKey, idx)}
        onMoveUp={idx > 0 ? () => moveExercise(listKey, idx, -1) : null}
        onMoveDown={idx < exercises.length - 1 ? () => moveExercise(listKey, idx, 1) : null}
      />
    ))

  return (
    <>
      {/* Hint + edit switch */}
      <section className="mb-3 flex items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-bold leading-snug text-[var(--label-2)]">
          {isEditMode
            ? 'با فلش‌ها ترتیب رو عوض کن یا حرکت رو جایگزین کن'
            : 'روی هر حرکت بزن تا جزئیاتش رو ببینی'}
        </span>

        <button
          type="button"
          onClick={() => {
            vibrate?.(20)
            setIsEditMode(!isEditMode)
          }}
          aria-pressed={isEditMode}
          className={`flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-[11.5px] font-black shadow-2xs transition-colors ${
            isEditMode
              ? 'bg-[var(--accent)] text-[var(--on-acc)]'
              : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--label)]'
          }`}
        >
          <Icon name={isEditMode ? 'check' : 'note'} style={{ fontSize: 12 }} />
          <span>{isEditMode ? 'تمومه' : 'ویرایش'}</span>
        </button>
      </section>

      {/* 1. Warm-up Section */}
      <section className="mb-4 space-y-2.5">
        <SectionHeading
          icon="flame"
          tone="bg-orange-500/12 text-orange-600 dark:text-orange-400"
          title="گرم‌کردن"
          count={
            warmupEnabled
              ? `${toPersianDigits(plan.warmupExercises.length)} حرکت`
              : 'خاموش'
          }
          toggle={
            <SectionToggle
              checked={warmupEnabled}
              onChange={() => {
                vibrate?.(20)
                setWarmupEnabled(!warmupEnabled)
              }}
              label="گرم‌کردن"
            />
          }
        />

        {warmupEnabled ? (
          <div className="space-y-2">{renderRows('warmupExercises', plan.warmupExercises)}</div>
        ) : (
          <EmptyNotice>
            {plan.isRestDay
              ? 'امروز روز ریکاوری است؛ گرم‌کردن لازم نیست.'
              : 'گرم‌کردن خاموش شد؛ مستقیم می‌ریم سراغ تمرین.'}
          </EmptyNotice>
        )}
      </section>

      {/* 2. Main Workout Section */}
      <section className="mb-4 space-y-2.5">
        <SectionHeading
          icon="dumbbell"
          tone="bg-violet-500/12 text-violet-600 dark:text-violet-400"
          title="تمرین"
          count={`${toPersianDigits(plan.roundsCount)} دور · ${toPersianDigits(plan.mainExercises.length)} حرکت`}
        />
        <div className="space-y-2">{renderRows('mainExercises', plan.mainExercises)}</div>
      </section>

      {/* 3. Cool-down Section */}
      <section className="mb-6 space-y-2.5">
        <SectionHeading
          icon="stretch"
          tone="bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
          title="سردکردن"
          count={
            cooldownEnabled
              ? `${toPersianDigits(plan.cooldownExercises.length)} حرکت`
              : 'خاموش'
          }
          toggle={
            <SectionToggle
              checked={cooldownEnabled}
              onChange={() => {
                vibrate?.(20)
                setCooldownEnabled(!cooldownEnabled)
              }}
              label="سردکردن"
            />
          }
        />

        {cooldownEnabled ? (
          <div className="space-y-2">{renderRows('cooldownExercises', plan.cooldownExercises)}</div>
        ) : (
          <EmptyNotice>سردکردن خاموش شد؛ بعد از تمرین بهترین موقع برای کششه.</EmptyNotice>
        )}
      </section>
    </>
  )
}