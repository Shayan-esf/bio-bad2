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
      className="flex h-11 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full"
    >
      <span
        dir="ltr"
        className={`flex h-7 w-12 items-center rounded-full p-0.5 transition-colors duration-200 ${
          checked ? 'bg-blue-600' : 'bg-[var(--label-4)]'
        }`}
      >
        <span className={`h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ${checked ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  )
}

function SectionHeading({ icon, title, count, toggle }) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-3 px-1">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--label)]"
          aria-hidden="true"
        >
          <Icon name={icon} style={{ fontSize: 21 }} />
        </span>
        <div className="min-w-0">
          <h3 className="m-0 text-base font-black leading-snug text-[var(--label)]">{title}</h3>
          <p className="m-0 mt-0.5 text-xs font-bold leading-snug text-[var(--label-2)]">{count}</p>
        </div>
      </div>
      {toggle}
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
        rounds={listKey === 'mainExercises' && plan.layout !== 'sets' ? plan.roundsCount : 1}
        isEditMode={isEditMode}
        onSwap={() => handleSwap(listKey, idx)}
        onMoveUp={idx > 0 ? () => moveExercise(listKey, idx, -1) : null}
        onMoveDown={idx < exercises.length - 1 ? () => moveExercise(listKey, idx, 1) : null}
      />
    ))

  if (plan.isRestDay && plan.restKind) {
    if (plan.restKind !== 'recovery') return <EmptyNotice>امروز استراحت کن و برای جلسه بعدی آماده شو.</EmptyNotice>
    return (
      <section className="space-y-2.5">
        <div>
          <h3 className="m-0 text-base font-black text-[var(--label)]">ریکاوری اختیاری</h3>
          <p className="m-0 mt-1 text-xs text-[var(--label-2)]">این فعالیت‌ها اختیاری‌اند و در تکمیل روزهای تمرین حساب نمی‌شوند.</p>
        </div>
        <div className="space-y-2">{renderRows('mainExercises', plan.mainExercises)}</div>
      </section>
    )
  }
  return (
    <>
      {/* Hint + edit switch */}
      <section className="mb-3 flex items-center justify-between gap-2 px-1">
        <span className="text-xs font-bold leading-snug text-[var(--label-2)]">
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
          className={`flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-[11.5px] font-black transition-colors ${
            isEditMode
              ? 'bg-black text-white dark:bg-white dark:text-black'
              : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)] hover:text-[var(--label)]'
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
          title="گرم‌کردن"
          count={`${toPersianDigits(plan.warmupExercises.length)} حرکت`}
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
          title="تمرین"
          count={plan.layout === 'sets' ? `${toPersianDigits(plan.mainExercises.length)} حرکت · ست‌های مستقل` : `${toPersianDigits(plan.roundsCount)} دور · ${toPersianDigits(plan.mainExercises.length)} حرکت`}
        />
        <div className="space-y-2">{renderRows('mainExercises', plan.mainExercises)}</div>
      </section>

      {/* 3. Cool-down Section */}
      <section className="mb-6 space-y-2.5">
        <SectionHeading
          icon="stretch"
          title="سردکردن"
          count={`${toPersianDigits(plan.cooldownExercises.length)} حرکت`}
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
