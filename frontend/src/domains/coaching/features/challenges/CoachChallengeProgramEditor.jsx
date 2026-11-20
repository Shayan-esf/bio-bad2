import React, { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import BankExercisePickerModal from '../program-bank/components/BankExercisePickerModal.jsx'

const fa = toPersianDigits
const MAX_DAYS = 7

const blankDay = index => ({
  id: `day_${Date.now()}_${index}`,
  title: '',
  targetMuscles: '',
  rest: false,
  rounds: 2,
  exercises: [],
  note: ''
})

const fieldClass =
  'h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden transition-colors focus:border-amber-500'

/**
 * The coach's weekly programme for the challenge. Each tab is one day of the cycle; the day view
 * repeats the cycle across the challenge duration, so a 4-day week yields a different session on
 * days 1-4 and starts over on day 5.
 */
export default function CoachChallengeProgramEditor({ program, onChange }) {
  const days = Array.isArray(program?.days) ? program.days : []
  const [activeIndex, setActiveIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [pickerOpen, setPickerOpen] = useState(false)

  const safeIndex = Math.min(activeIndex, Math.max(0, days.length - 1))
  const day = days[safeIndex]
  const totalExercises = days.reduce((sum, item) => sum + (item.exercises?.length || 0), 0)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return []
    return Object.keys(EXIDX)
      .filter(id => {
        const item = EXIDX[id]
        if (!item) return false
        const nameFa = exerciseNameFor(item)?.toLowerCase() || ''
        const nameEn = (item.n || '').toLowerCase()
        return nameFa.includes(q) || nameEn.includes(q)
      })
      .slice(0, 6)
  }, [query])

  const updateDays = nextDays => onChange({ ...program, days: nextDays })

  const patchDay = patch => {
    if (!day) return
    updateDays(days.map((item, index) => (index === safeIndex ? { ...item, ...patch } : item)))
  }

  const addExercise = exId => {
    const item = EXIDX[exId]
    if (!item || !day) return
    if (day.exercises.some(exercise => exercise.exId === exId)) return
    patchDay({
      exercises: [
        ...day.exercises,
        {
          exId,
          name: exerciseNameFor(item),
          type: 'reps',
          reps: 12,
          timeSec: 30
        }
      ]
    })
    setQuery('')
  }

  const patchExercise = (index, patch) => {
    if (!day) return
    patchDay({
      exercises: day.exercises.map((exercise, i) => (i === index ? { ...exercise, ...patch } : exercise))
    })
  }

  const removeExercise = index => {
    if (!day) return
    patchDay({ exercises: day.exercises.filter((_, i) => i !== index) })
  }

  const moveExercise = (index, direction) => {
    if (!day) return
    const target = index + direction
    if (target < 0 || target >= day.exercises.length) return
    const next = [...day.exercises]
    ;[next[index], next[target]] = [next[target], next[index]]
    patchDay({ exercises: next })
  }

  const addDay = () => {
    if (days.length >= MAX_DAYS) return
    const next = [...days, blankDay(days.length + 1)]
    updateDays(next)
    setActiveIndex(next.length - 1)
    setQuery('')
  }

  const removeDay = index => {
    if (days.length <= 1) return
    const next = days.filter((_, i) => i !== index)
    updateDays(next)
    setActiveIndex(Math.max(0, index - 1))
  }

  if (!day) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border)] p-3 text-[11px] font-bold text-[var(--label-3)]">
        هنوز روزی برای برنامه تعریف نشده است.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11.5px] font-black text-[var(--label)]">
          <span className="grid h-7 w-7 place-items-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-300">
            <Icon name="dumbbell" size={14} />
          </span>
          <span>برنامه تمرینی چالش</span>
        </div>
        <span className="rounded-full bg-[var(--surface)] px-2 py-1 text-[10px] font-bold text-[var(--label-3)]">
          {fa(days.length)} روز · {fa(totalExercises)} حرکت
        </span>
      </div>

      <p className="m-0 text-[10px] font-medium leading-relaxed text-[var(--label-3)]">
        هر روز را جدا بساز؛ این چرخه در طول چالش تکرار می‌شود. اگر برنامه را خالی بگذاری، برنامه
        خودکار از روی دستهٔ انتخابی ساخته می‌شود.
      </p>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {days.map((item, index) => {
          const active = index === safeIndex
          return (
            <div key={item.id || index} className="flex shrink-0 items-center">
              <button
                type="button"
                onClick={() => {
                  setActiveIndex(index)
                  setQuery('')
                }}
                aria-pressed={active}
                className={`inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 text-[11px] font-black transition-colors ${
                  active
                    ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/25'
                    : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
                }`}
              >
                {item.rest && <Icon name="moon" size={11} />}
                <span>{item.title || `روز ${fa(index + 1)}`}</span>
              </button>
              {days.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeDay(index)}
                  aria-label={`حذف روز ${index + 1}`}
                  className={`ms-1 grid h-6 w-6 place-items-center rounded-full ${
                    active ? 'bg-amber-700/40 text-white' : 'bg-[var(--surface-2)] text-[var(--label-3)]'
                  }`}
                >
                  <Icon name="xmark" size={10} />
                </button>
              )}
            </div>
          )
        })}
        {days.length < MAX_DAYS && (
          <button
            type="button"
            onClick={addDay}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-dashed border-amber-500/40 px-2.5 text-[11px] font-black text-amber-700 dark:text-amber-300"
          >
            <Icon name="plus" size={12} />
            <span>روز</span>
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] font-black text-[var(--label-2)]">
            روز {fa(safeIndex + 1)} از {fa(days.length)}
          </span>
          <button
            type="button"
            onClick={() => patchDay({ rest: !day.rest })}
            aria-pressed={day.rest}
            className={`inline-flex h-8 items-center gap-1 rounded-xl px-2.5 text-[10.5px] font-black transition-colors ${
              day.rest
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]'
            }`}
          >
            <Icon name={day.rest ? 'check' : 'moon'} size={12} />
            <span>روز استراحت</span>
          </button>
        </div>

        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">عنوان روز</span>
            <input
              type="text"
              value={day.title}
              onChange={event => patchDay({ title: event.target.value })}
              placeholder="مثال: سینه و پشت"
              maxLength={80}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">عضلات هدف</span>
            <input
              type="text"
              value={day.targetMuscles}
              onChange={event => patchDay({ targetMuscles: event.target.value })}
              placeholder="سینه، زیربغل، شکم"
              maxLength={80}
              className={fieldClass}
            />
          </label>
        </div>

        {!day.rest && (
          <>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-[10.5px] font-bold text-[var(--label-2)]">
                <span>تعداد دور</span>
                <input
                  type="number"
                  min="1"
                  max="6"
                  value={day.rounds}
                  onChange={event => patchDay({ rounds: event.target.value })}
                  className="h-8 w-16 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2 text-center text-[11px] font-black text-[var(--label)] outline-hidden focus:border-amber-500"
                />
              </label>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex h-8 items-center gap-1 rounded-xl bg-amber-500/15 px-2.5 text-[10.5px] font-black text-amber-700 dark:text-amber-300"
              >
                <Icon name="plus" size={12} />
                <span>انتخاب از کاتالوگ</span>
              </button>
            </div>

            <div className="relative mt-2.5">
              <Icon
                name="magnifier"
                size={14}
                className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
              />
              <input
                type="text"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="جستجوی حرکت (حداقل ۲ حرف)"
                className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] pe-8 ps-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-amber-500"
              />
            </div>

            {results.length > 0 && (
              <div className="mt-1 space-y-0.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-1">
                {results.map(id => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => addExercise(id)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-start text-[11px] font-bold text-[var(--label)] hover:bg-amber-500/10"
                  >
                    <span className="truncate">{exerciseNameFor(EXIDX[id])}</span>
                    <Icon name="plus" size={11} className="shrink-0 text-amber-600" />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-2 space-y-1.5">
              {day.exercises.length === 0 ? (
                <p className="m-0 rounded-xl border border-dashed border-[var(--border)] px-3 py-4 text-center text-[10.5px] font-bold text-[var(--label-3)]">
                  هنوز حرکتی برای این روز انتخاب نشده است.
                </p>
              ) : (
                day.exercises.map((exercise, index) => (
                  <div
                    key={`${exercise.exId}_${index}`}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-[11px] font-black text-[var(--label)]">{exercise.name}</div>
                        <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">
                          {EXIDX[exercise.exId]?.target || 'حرکت کاتالوگ'}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => moveExercise(index, -1)}
                          disabled={index === 0}
                          aria-label="انتقال به بالا"
                          className="grid h-6 w-6 place-items-center rounded-lg text-[var(--label-3)] disabled:opacity-30"
                        >
                          <Icon name="chevronUp" size={11} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveExercise(index, 1)}
                          disabled={index === day.exercises.length - 1}
                          aria-label="انتقال به پایین"
                          className="grid h-6 w-6 place-items-center rounded-lg text-[var(--label-3)] disabled:opacity-30"
                        >
                          <Icon name="chevronDown" size={11} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeExercise(index)}
                          aria-label={`حذف ${exercise.name}`}
                          className="grid h-6 w-6 place-items-center rounded-lg text-rose-500 hover:bg-rose-500/10"
                        >
                          <Icon name="trash" size={11} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-1.5 flex items-center gap-1.5">
                      <div className="flex overflow-hidden rounded-lg border border-[var(--border)]">
                        {[
                          { id: 'reps', label: 'تکرار' },
                          { id: 'time', label: 'زمان' }
                        ].map(mode => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => patchExercise(index, { type: mode.id })}
                            aria-pressed={exercise.type === mode.id}
                            className={`h-7 px-2 text-[10px] font-black ${
                              exercise.type === mode.id
                                ? 'bg-amber-600 text-white'
                                : 'bg-[var(--surface)] text-[var(--label-2)]'
                            }`}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>
                      <input
                        type="number"
                        min="1"
                        max={exercise.type === 'time' ? 600 : 100}
                        value={exercise.type === 'time' ? exercise.timeSec : exercise.reps}
                        onChange={event => patchExercise(index, {
                          [exercise.type === 'time' ? 'timeSec' : 'reps']: event.target.value
                        })}
                        className="h-7 w-16 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-center text-[10.5px] font-black text-[var(--label)] outline-hidden focus:border-amber-500"
                      />
                      <span className="text-[9.5px] font-bold text-[var(--label-3)]">
                        {exercise.type === 'time' ? 'ثانیه' : 'تکرار'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        <label className="mt-2.5 block">
          <span className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">یادداشت این روز</span>
          <textarea
            rows={2}
            value={day.note}
            onChange={event => patchDay({ note: event.target.value })}
            placeholder="نکته تغذیه، ریکاوری یا تکنیک این روز…"
            maxLength={300}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-2 text-[10.5px] font-medium leading-relaxed text-[var(--label)] outline-hidden focus:border-amber-500"
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">یادداشت کلی برنامه</span>
        <textarea
          rows={2}
          value={program?.notes || ''}
          onChange={event => onChange({ ...program, notes: event.target.value })}
          placeholder="قواعد کلی چالش، توصیه‌های تغذیه‌ای یا نکات ایمنی…"
          maxLength={500}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-[10.5px] font-medium leading-relaxed text-[var(--label)] outline-hidden focus:border-amber-500"
        />
      </label>

      {pickerOpen && (
        <BankExercisePickerModal
          isOpen
          onClose={() => setPickerOpen(false)}
          dayTitle={day.title || `روز ${safeIndex + 1}`}
          existingExerciseIds={day.exercises.map(exercise => exercise.exId)}
          onSelectExercise={addExercise}
        />
      )}
    </div>
  )
}
