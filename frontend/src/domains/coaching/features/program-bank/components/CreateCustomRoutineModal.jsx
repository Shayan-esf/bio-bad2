import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { EXIDX, gifSrc, imgSrc, isVideoSrc, figureOf } from '@domains/exercises/lib/exercises.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { WorkoutSetSchemePicker } from '@domains/workout/index.js'
import { Thumb } from '@domains/media/index.js'
import { ExerciseDetail } from '@domains/exercises/index.js'
import { useStore } from '@store/core/useStore.js'
import { ensureTrainerState, setTrainerExerciseAlias, getTrainerExerciseAlias } from '../../../lib/trainer/trainer.js'
import BankOverlay from './BankOverlay.jsx'
import BankExercisePickerModal from './BankExercisePickerModal.jsx'

const fa = toPersianDigits

function ExerciseGifThumb({ exercise, onClick }) {
  const [hasError, setHasError] = useState(false)
  const videoRef = useRef(null)
  const body = useStore(s => figureOf(s?.S))
  const catEx = EXIDX[exercise.id] || exercise
  const mediaUrl = catEx ? gifSrc(catEx, body) : null
  const posterUrl = catEx ? imgSrc(catEx, body) : null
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
    <button
      type="button"
      onClick={onClick}
      title="مشاهده گیف، فرم و جزئیات حرکت"
      aria-label={`مشاهده جزئیات و گیف ${exercise.name || 'حرکت'}`}
      className="bank-lift group relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-[var(--sep)] bg-[var(--surface)] hover:border-amber-500/50 transition-all cursor-pointer shadow-2xs"
    >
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
            className="h-full w-full object-cover pointer-events-none"
            onError={() => setHasError(true)}
          />
        ) : (
          <img
            src={mediaUrl}
            alt={exercise.name}
            loading="lazy"
            className="h-full w-full object-cover pointer-events-none"
            onError={() => setHasError(true)}
          />
        )
      ) : (
        <Thumb ex={catEx} />
      )}
      <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
        <Icon name="info" size={13} className="text-white drop-shadow" />
      </div>
      <span className="absolute bottom-0.5 start-0.5 rounded bg-black/75 px-1 py-0.2 text-[8px] font-black text-amber-300 leading-none pointer-events-none">
        GIF
      </span>
    </button>
  )
}

const CATEGORIES = [
  { id: 'splits', label: 'اسپلیت‌ها و روزها' },
  { id: 'equipment', label: 'تجهیزات و محیط' },
  { id: 'goals', label: 'اهداف و مفاصل' },
]

const createDraft = () => ({
  title: '',
  desc: '',
  category: 'splits',
  days: [
    {
      dayId: 'day_seed',
      title: 'روز ۱: عضلات بالاتنه',
      targetMuscles: 'سینه، زیربغل، سرشانه',
      exercises: [
        {
          id: '0025',
          name: 'پرس سینه با هالتر',
          sets: 4,
          reps: '8-10',
          rpe: '8.5',
          restSec: 90,
          load: '70kg',
          setType: 'normal',
          cue: 'انقباض کامل',
        },
      ],
    },
  ],
})

const blankDay = index => ({
  dayId: `day_${Date.now()}_${index}`,
  title: `روز ${fa(index + 1)}: تمرین جدید`,
  targetMuscles: 'عضلات هدف',
  exercises: [],
})

const cloneDays = days => JSON.parse(JSON.stringify(days || []))

/* The designer is a page, not a dialog: it takes the whole viewport on every size so the day
 * tabs, the exercise search and the per-set controls have room on a phone keyboard-up screen.
 * Draft state is replaced on every open — before this, saving and reopening showed the last
 * routine's title and days as if they were already saved. An initialRoutine carrying an id is
 * an edit (save patches that record); without an id it is a duplicate prefill (save creates). */
export default function CreateCustomRoutineModal({
  isOpen,
  onClose,
  onSaveRoutine,
  initialRoutine = null,
  starterSplits = [],
}) {
  const [draft, setDraft] = useState(createDraft)
  const [activeDayIdx, setActiveDayIdx] = useState(0)
  const [searchExQuery, setSearchExQuery] = useState('')
  const [isExercisePickerOpen, setIsExercisePickerOpen] = useState(false)
  const [error, setError] = useState('')
  const [detailExercise, setDetailExercise] = useState(null)
  const [editingExKey, setEditingExKey] = useState(null)
  const [editingName, setEditingName] = useState('')
  const trainer = useStore(s => s?.S?.trainer)

  const isEdit = Boolean(initialRoutine?.id)

  useEffect(() => {
    if (!isOpen) return
    setDraft(
      initialRoutine
        ? {
            title: initialRoutine.title || '',
            desc: initialRoutine.desc || '',
            category: initialRoutine.category || 'splits',
            days: cloneDays(initialRoutine.days || initialRoutine.workoutDays),
          }
        : createDraft()
    )
    setActiveDayIdx(0)
    setSearchExQuery('')
    setError('')
  }, [isOpen, initialRoutine])

  const days = draft.days
  const currentDay = days[Math.min(activeDayIdx, days.length - 1)]
  const currentDayIdx = days.indexOf(currentDay)
  const totalExercises = days.reduce((sum, day) => sum + day.exercises.length, 0)

  const exerciseSearchResults = useMemo(() => {
    const q = searchExQuery.trim().toLowerCase()
    if (q.length < 2) return []
    return Object.keys(EXIDX)
      .filter(id => {
        const item = EXIDX[id]
        if (!item) return false
        const nameFa = exerciseNameFor(item)?.toLowerCase() || ''
        const nameEn = (item.n || '').toLowerCase()
        return nameFa.includes(q) || nameEn.includes(q)
      })
      .slice(0, 8)
  }, [searchExQuery])

  const patchDay = (index, patch) =>
    setDraft(current => ({
      ...current,
      days: current.days.map((day, i) => (i === index ? { ...day, ...patch } : day)),
    }))

  const patchExercise = (dayIndex, exIndex, patch) =>
    setDraft(current => ({
      ...current,
      days: current.days.map((day, i) =>
        i === dayIndex
          ? { ...day, exercises: day.exercises.map((ex, j) => (j === exIndex ? { ...ex, ...patch } : ex)) }
          : day
      ),
    }))

  const handleAddDay = () => {
    setDraft(current => ({ ...current, days: [...current.days, blankDay(current.days.length + 1)] }))
    setActiveDayIdx(days.length)
    setSearchExQuery('')
  }

  const handleRemoveDay = index => {
    if (days.length <= 1) return
    setDraft(current => ({ ...current, days: current.days.filter((_, i) => i !== index) }))
    setActiveDayIdx(Math.max(0, index - 1))
  }

  const handleMoveDay = dir => {
    const target = currentDayIdx + dir
    if (target < 0 || target >= days.length) return
    setDraft(current => {
      const next = [...current.days]
      ;[next[currentDayIdx], next[target]] = [next[target], next[currentDayIdx]]
      return { ...current, days: next }
    })
    setActiveDayIdx(target)
  }

  const handleDuplicateDay = () => {
    if (!currentDay) return
    const copy = JSON.parse(JSON.stringify(currentDay))
    copy.dayId = `day_${Date.now()}_copy`
    copy.title = `${currentDay.title || `روز ${fa(currentDayIdx + 1)}`} (کپی)`
    setDraft(current => {
      const next = [...current.days]
      next.splice(currentDayIdx + 1, 0, copy)
      return { ...current, days: next }
    })
    setActiveDayIdx(currentDayIdx + 1)
    setSearchExQuery('')
  }

  const handleLoadTemplate = splitId => {
    const split = starterSplits.find(item => item.id === splitId)
    if (!split || !split.days?.length) return
    setDraft(current => ({
      ...current,
      title: current.title.trim() ? current.title : split.title,
      desc: current.desc.trim() ? current.desc : split.desc || '',
      category: 'splits',
      days: cloneDays(split.days),
    }))
    setActiveDayIdx(0)
    setSearchExQuery('')
    setError('')
  }

  const handleAddExercise = exerciseId => {
    const catalogItem = EXIDX[exerciseId]
    if (!catalogItem || !currentDay) return
    const coachAlias = getTrainerExerciseAlias(trainer, exerciseId)
    const exName = coachAlias || exerciseNameFor(catalogItem)
    const newExercise = {
      id: exerciseId,
      name: exName,
      customName: coachAlias || undefined,
      sets: 3,
      reps: '10-12',
      rpe: '8',
      restSec: 60,
      load: '',
      setType: 'normal',
      cue: catalogItem.instructions?.[0] || 'دامنه کامل حرکتی',
    }
    patchDay(currentDayIdx, { exercises: [...currentDay.exercises, newExercise] })
    setSearchExQuery('')
  }

  const handleStartEditExerciseName = (exIndex, currentName) => {
    setEditingExKey(exIndex)
    setEditingName(currentName || '')
  }

  const handleSaveExerciseName = exIndex => {
    const trimmed = (editingName || '').trim()
    if (!trimmed || !currentDay) {
      setEditingExKey(null)
      return
    }
    const next = [...currentDay.exercises]
    const currentEx = next[exIndex]
    if (!currentEx) return
    next[exIndex] = {
      ...currentEx,
      name: trimmed,
      customName: trimmed,
    }
    patchDay(currentDayIdx, { exercises: next })
    setEditingExKey(null)

    useStore.getState().update?.(draft => {
      ensureTrainerState(draft)
      setTrainerExerciseAlias(draft.trainer, currentEx.id, trimmed)
    })
  }

  const handleResetExerciseName = exIndex => {
    if (!currentDay) return
    const next = [...currentDay.exercises]
    const currentEx = next[exIndex]
    if (!currentEx) return
    const catItem = EXIDX[currentEx.id]
    const defaultName = catItem ? exerciseNameFor(catItem) : currentEx.name
    next[exIndex] = {
      ...currentEx,
      name: defaultName,
      customName: undefined,
    }
    patchDay(currentDayIdx, { exercises: next })
    setEditingExKey(null)

    useStore.getState().update?.(draft => {
      ensureTrainerState(draft)
      setTrainerExerciseAlias(draft.trainer, currentEx.id, null)
    })
  }

  const handleRemoveExercise = exIndex => {
    if (!currentDay) return
    patchDay(currentDayIdx, {
      exercises: currentDay.exercises.filter((_, i) => i !== exIndex),
    })
  }

  const handleMoveExercise = (exIndex, dir) => {
    if (!currentDay) return
    const target = exIndex + dir
    if (target < 0 || target >= currentDay.exercises.length) return
    const next = [...currentDay.exercises]
    ;[next[exIndex], next[target]] = [next[target], next[exIndex]]
    patchDay(currentDayIdx, { exercises: next })
  }

  const handleSubmit = event => {
    event.preventDefault()
    const title = draft.title.trim()
    if (!title) {
      setError('نام برنامه را وارد کنید تا در بانک ذخیره شود.')
      return
    }
    if (totalExercises === 0) {
      setError('حداقل یک حرکت به روزهای تمرینی اضافه کنید.')
      return
    }

    onSaveRoutine?.({
      ...(isEdit ? { id: initialRoutine.id } : {}),
      title,
      desc: draft.desc.trim() || 'الگوی تمرینی سفارشی مربی',
      category: draft.category,
      isCustom: true,
      createdAt: new Date().toISOString(),
      days,
    })
    onClose?.()
  }

  return (
    <BankOverlay open={isOpen} onClose={onClose} label={isEdit ? 'ویرایش روتین تمرینی' : 'طراحی روتین تمرینی جدید'} full>
      <form onSubmit={handleSubmit} className="flex h-full min-h-0 flex-col">
        <header className="flex items-center gap-3 border-b border-[var(--sep)] bg-gradient-to-l from-amber-500/12 via-transparent to-transparent px-4 pb-3 pt-[calc(var(--sat)+12px)] sm:px-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن صفحه طراحی"
            className="bank-lift grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]"
          >
            <Icon name="xmark" size={16} />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 truncate text-sm font-black text-[var(--label)] sm:text-base">
              {isEdit ? 'ویرایش الگوی روتین مربی' : 'طراحی و افزودن الگوی روتین جدید مربی'}
            </h2>
            <p className="m-0 mt-0.5 truncate text-[11px] font-bold text-[var(--label-3)]">
              {fa(days.length)} روز · {fa(totalExercises)} حرکت ·{' '}
              {isEdit ? 'ویرایش الگوی ذخیره‌شده در بانک مربی' : 'ذخیره در بانک روتین‌های مربی'}
            </p>
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[10px] font-black text-amber-700 dark:text-amber-300 sm:inline-flex">
            <Icon name="sparkles" size={12} />
            پیش‌نویس زنده
          </span>
        </header>

        <div className="bank-scroll-y min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-4 sm:px-6 sm:py-6">
            <section className="bank-rise space-y-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-black text-[var(--label)]">
                <span className="grid h-7 w-7 place-items-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
                  <Icon name="bookmark" size={14} />
                </span>
                <span>شناسنامه برنامه</span>
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="routine-title" className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                    نام برنامه / اسپلیت *
                  </label>
                  <input
                    id="routine-title"
                    type="text"
                    value={draft.title}
                    onChange={event => {
                      setDraft(current => ({ ...current, title: event.target.value }))
                      setError('')
                    }}
                    placeholder="مثال: اسپلیت ۴ روزه هایپرتروفی مربی (Upper/Lower)"
                    className="h-11 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[13px] font-bold text-[var(--label)] outline-none transition-colors placeholder:font-medium placeholder:text-[var(--label-3)] focus:border-amber-500"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-[11px] font-bold text-[var(--label-2)]">دسته‌بندی</span>
                  <div className="bank-scroll-x flex gap-1.5 overflow-x-auto pb-1">
                    {CATEGORIES.map(category => {
                      const isActive = draft.category === category.id
                      return (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => setDraft(current => ({ ...current, category: category.id }))}
                          aria-pressed={isActive}
                          className={`bank-lift h-9 shrink-0 rounded-xl px-3 text-[11px] font-bold ${
                            isActive
                              ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/25'
                              : 'border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                          }`}
                        >
                          {category.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="routine-desc" className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                    توضیحات و اهداف روتین
                  </label>
                  <input
                    id="routine-desc"
                    type="text"
                    value={draft.desc}
                    onChange={event => setDraft(current => ({ ...current, desc: event.target.value }))}
                    placeholder="توضیح کوتاه پیرامون متدولوژی، سیستم تمرینی و سطح ورزشکار..."
                    className="h-11 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-xs text-[var(--label)] outline-none transition-colors placeholder:text-[var(--label-3)] focus:border-amber-500"
                  />
                </div>

                {!isEdit && starterSplits.length > 0 && (
                  <div className="rounded-2xl border border-dashed border-amber-500/35 bg-amber-500/5 p-3">
                    <label htmlFor="starter-template" className="mb-1.5 flex items-center gap-1.5 text-[11px] font-black text-amber-700 dark:text-amber-300">
                      <Icon name="bolt" size={13} />
                      <span>شروع سریع از اسپلیت پایه</span>
                    </label>
                    <select
                      id="starter-template"
                      value=""
                      onChange={event => handleLoadTemplate(event.target.value)}
                      className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label-2)] outline-none focus:border-amber-500"
                    >
                      <option value="">یک اسپلیت آماده را به‌عنوان پیش‌نویس بارگذاری کنید…</option>
                      {starterSplits.map(split => (
                        <option key={split.id} value={split.id}>
                          {split.title}
                        </option>
                      ))}
                    </select>
                    <p className="m-0 mt-1.5 text-[10px] leading-4 text-[var(--label-3)]">
                      روزها و حرکات اسپلیت انتخابی در پیش‌نویس کپی می‌شود؛ سپس آزادانه ویرایش کنید.
                    </p>
                  </div>
                )}
              </div>
            </section>

            <section className="bank-rise space-y-3" style={{ animationDelay: '70ms' }}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black text-[var(--label)]">
                  <span className="grid h-7 w-7 place-items-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
                    <Icon name="dumbbell" size={14} />
                  </span>
                  <span>روزهای تمرینی ({fa(days.length)} روز)</span>
                </div>
                <button
                  type="button"
                  onClick={handleAddDay}
                  className="bank-lift inline-flex h-9 items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 text-[11px] font-black text-amber-700 dark:text-amber-300"
                >
                  <Icon name="plus" size={13} />
                  <span>افزودن روز</span>
                </button>
              </div>

              <div className="bank-scroll-x -mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 pb-1">
                {days.map((day, index) => {
                  const isActive = index === activeDayIdx
                  return (
                    <div
                      key={day.dayId}
                      className={`flex shrink-0 snap-start items-center gap-1 rounded-2xl p-1 transition-colors ${
                        isActive
                          ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/25'
                          : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveDayIdx(index)
                          setSearchExQuery('')
                        }}
                        aria-pressed={isActive}
                        className="max-w-[11rem] truncate px-2 py-1 text-[11px] font-bold"
                      >
                        {day.title || `روز ${fa(index + 1)}`}
                      </button>
                      {days.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveDay(index)}
                          aria-label={`حذف ${day.title || `روز ${index + 1}`}`}
                          className={`grid h-5 w-5 place-items-center rounded-full ${
                            isActive ? 'bg-white/20 text-white' : 'bg-[var(--surface-2)] text-[var(--label-3)]'
                          }`}
                        >
                          <Icon name="xmark" size={10} />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>

              {currentDay && (
                <div className="space-y-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 px-2.5 py-2">
                    <span className="text-[10px] font-black text-[var(--label-2)]">
                      روز {fa(currentDayIdx + 1)} از {fa(days.length)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveDay(-1)}
                        disabled={currentDayIdx === 0}
                        aria-label="انتقال این روز به قبل"
                        title="انتقال به روز قبل"
                        className="bank-lift grid h-7 w-7 place-items-center rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Icon name="chevronRight" size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveDay(1)}
                        disabled={currentDayIdx === days.length - 1}
                        aria-label="انتقال این روز به بعد"
                        title="انتقال به روز بعد"
                        className="bank-lift grid h-7 w-7 place-items-center rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Icon name="chevronLeft" size={12} />
                      </button>
                      <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-[var(--sep)]" />
                      <button
                        type="button"
                        onClick={handleDuplicateDay}
                        aria-label="تکثیر این روز"
                        className="bank-lift inline-flex h-7 items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 text-[10px] font-black text-amber-700 dark:text-amber-300"
                      >
                        <Icon name="copy" size={11} />
                        <span>تکثیر روز</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="day-title" className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">
                        عنوان روز
                      </label>
                      <input
                        id="day-title"
                        type="text"
                        value={currentDay.title}
                        onChange={event => patchDay(currentDayIdx, { title: event.target.value })}
                        className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-xs font-bold text-[var(--label)] outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="day-muscles" className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">
                        عضلات هدف
                      </label>
                      <input
                        id="day-muscles"
                        type="text"
                        value={currentDay.targetMuscles}
                        onChange={event => patchDay(currentDayIdx, { targetMuscles: event.target.value })}
                        className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-xs font-bold text-[var(--label)] outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="exercise-search" className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">
                      جستجوی سریع در کاتالوگ بیوپاد
                    </label>
                    <div className="relative">
                      <Icon
                        name="magnifier"
                        size={15}
                        className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
                      />
                      <input
                        id="exercise-search"
                        type="text"
                        value={searchExQuery}
                        onChange={event => setSearchExQuery(event.target.value)}
                        placeholder="پرس سینه، اسکوات، دمبل... (حداقل ۲ حرف)"
                        className="h-11 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] pe-3 ps-9 text-xs font-bold text-[var(--label)] outline-none focus:border-amber-500"
                      />
                    </div>

                    {exerciseSearchResults.length > 0 && (
                      <div className="bank-bump mt-1.5 max-h-56 space-y-0.5 overflow-y-auto rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-1 shadow-lg">
                        {exerciseSearchResults.map(id => {
                          const item = EXIDX[id]
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => handleAddExercise(id)}
                              className="bank-lift flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-start text-xs font-bold text-[var(--label)] hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300"
                            >
                              <span className="truncate">{exerciseNameFor(item)}</span>
                              <span className="flex shrink-0 items-center gap-1 text-[10px] font-medium text-[var(--label-3)]">
                                <Icon name="plus" size={11} />
                                افزودن
                              </span>
                            </button>
                          )
                        })}
                        <button
                          type="button"
                          onClick={() => setIsExercisePickerOpen(true)}
                          className="bank-lift flex w-full items-center justify-center gap-1.5 rounded-xl border-t border-[var(--sep)] px-2.5 py-2 text-center text-xs font-black text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                        >
                          <Icon name="magnifier" size={12} />
                          <span>مشاهده همه نتایج در کاتالوگ بیوپاد</span>
                        </button>
                      </div>
                    )}

                    {searchExQuery.trim().length >= 2 && exerciseSearchResults.length === 0 && (
                      <div className="mt-1.5 flex items-center justify-between rounded-xl bg-[var(--surface-2)] px-3 py-2 text-[11px] font-bold text-[var(--label-3)]">
                        <span>حرکتی با این نام پیدا نشد.</span>
                        <button
                          type="button"
                          onClick={() => setIsExercisePickerOpen(true)}
                          className="text-amber-600 dark:text-amber-400 hover:underline"
                        >
                          جستجو در بانک کامل حرکات
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-black text-[var(--label)]">
                      <div className="flex items-center gap-1.5">
                        <span>حرکات این جلسه</span>
                        <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-3)]">
                          {fa(currentDay.exercises.length)} حرکت
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsExercisePickerOpen(true)}
                        className="bank-lift inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-black text-slate-950 shadow-xs shadow-amber-500/20 hover:bg-amber-400"
                      >
                        <Icon name="plus" size={13} />
                        <span>افزودن حرکت از کاتالوگ</span>
                      </button>
                    </div>

                    {currentDay.exercises.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 px-4 py-8 text-center">
                        <div className="mx-auto mb-2.5 grid h-12 w-12 place-items-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                          <Icon name="dumbbell" size={24} />
                        </div>
                        <p className="m-0 text-xs font-bold text-[var(--label-2)]">هنوز حرکتی برای این روز ثبت نشده است</p>
                        <p className="m-0 mt-1 text-[11px] text-[var(--label-3)]">
                          نام حرکت را در کادر بالا جستجو کنید یا دکمه زیر را برای انتخاب از بانک جامع کاتالوگ بزنید.
                        </p>
                        <button
                          type="button"
                          onClick={() => setIsExercisePickerOpen(true)}
                          className="bank-lift mt-3.5 inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-5 py-2.5 text-xs font-black text-slate-950 shadow-md shadow-amber-500/20 hover:bg-amber-400"
                        >
                          <Icon name="plus" size={14} />
                          <span>افزودن حرکت از کاتالوگ بیوپاد</span>
                        </button>
                      </div>
                    ) : (
                      currentDay.exercises.map((exercise, exIndex) => (
                        <div
                          key={`${exercise.id}_${exIndex}`}
                          className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/50 p-3"
                        >
                          <div className="flex items-start gap-2">
                            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[var(--surface)] text-[11px] font-black text-[var(--label-2)]">
                              {fa(exIndex + 1)}
                            </span>
                            <ExerciseGifThumb
                              exercise={exercise}
                              onClick={() => setDetailExercise(EXIDX[exercise.id] || exercise)}
                            />
                            <div className="min-w-0 flex-1">
                              {editingExKey === exIndex ? (
                                <div className="flex items-center gap-1.5 py-0.5">
                                  <input
                                    type="text"
                                    value={editingName}
                                    onChange={e => setEditingName(e.target.value)}
                                    onKeyDown={e => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault()
                                        handleSaveExerciseName(exIndex)
                                      } else if (e.key === 'Escape') {
                                        setEditingExKey(null)
                                      }
                                    }}
                                    autoFocus
                                    placeholder="نام دلخواه حرکت..."
                                    className="w-full rounded-lg border border-amber-500/50 bg-[var(--surface)] px-2 py-1 text-xs font-bold text-[var(--label)] outline-none focus:ring-1 focus:ring-amber-500"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSaveExerciseName(exIndex)}
                                    title="ذخیره نام دلخواه"
                                    aria-label="ذخیره نام دلخواه"
                                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-amber-500 text-white hover:bg-amber-600 transition-colors cursor-pointer"
                                  >
                                    <Icon name="check" size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingExKey(null)}
                                    title="انصراف"
                                    aria-label="انصراف از تغییر نام"
                                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--surface)] text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
                                  >
                                    <Icon name="xmark" size={13} />
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <div className="flex items-center gap-1.5">
                                    <div className="truncate text-xs font-black text-[var(--label)]">
                                      {exercise.name}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleStartEditExerciseName(exIndex, exercise.name)}
                                      title="ویرایش نام حرکت برای شما و شاگرد"
                                      aria-label={`ویرایش نام ${exercise.name}`}
                                      className="grid h-5 w-5 shrink-0 place-items-center rounded text-[var(--label-3)] hover:bg-[var(--surface)] hover:text-amber-500 transition-colors cursor-pointer"
                                    >
                                      <Icon name="edit" size={11} />
                                    </button>
                                    {exercise.customName && (
                                      <span className="shrink-0 rounded bg-amber-500/10 px-1 py-0.2 text-[9px] font-black text-amber-500">
                                        نام مربی
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[var(--label-3)]">
                                    <span className="truncate">
                                      {EXIDX[exercise.id]?.target || EXIDX[exercise.id]?.cat || 'حرکت کاتالوگ بیوپاد'}
                                    </span>
                                    {exercise.customName && (
                                      <button
                                        type="button"
                                        onClick={() => handleResetExerciseName(exIndex)}
                                        className="shrink-0 text-amber-600 dark:text-amber-400 hover:underline text-[9px] font-bold"
                                        title="بازنشانی به نام پیش‌فرض کاتالوگ"
                                      >
                                        (نام اصلی: {EXIDX[exercise.id]?.fa || EXIDX[exercise.id]?.nameFa || EXIDX[exercise.id]?.n || 'اصلی'})
                                      </button>
                                    )}
                                  </div>
                                </>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => handleMoveExercise(exIndex, -1)}
                                disabled={exIndex === 0}
                                aria-label={`جابجایی ${exercise.name} به بالا`}
                                title="جابجایی به بالا"
                                className="bank-lift grid h-7 w-7 place-items-center rounded-lg text-[var(--label-3)] hover:bg-[var(--surface)] hover:text-[var(--label)] disabled:cursor-not-allowed disabled:opacity-25"
                              >
                                <Icon name="chevronUp" size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveExercise(exIndex, 1)}
                                disabled={exIndex === currentDay.exercises.length - 1}
                                aria-label={`جابجایی ${exercise.name} به پایین`}
                                title="جابجایی به پایین"
                                className="bank-lift grid h-7 w-7 place-items-center rounded-lg text-[var(--label-3)] hover:bg-[var(--surface)] hover:text-[var(--label)] disabled:cursor-not-allowed disabled:opacity-25"
                              >
                                <Icon name="chevronDown" size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveExercise(exIndex)}
                                aria-label={`حذف ${exercise.name}`}
                                className="bank-lift grid h-7 w-7 place-items-center rounded-lg text-rose-500 hover:bg-rose-500/10"
                              >
                                <Icon name="trash" size={13} />
                              </button>
                            </div>
                          </div>

                          <div className="mt-2 grid grid-cols-2 gap-2">
                            <div className="flex items-center justify-between gap-1 rounded-xl bg-[var(--surface)] px-2 py-1.5 text-[11px] text-[var(--label-2)]">
                              <span className="font-bold text-[var(--label-3)]">ست</span>
                              <WorkoutSetSchemePicker
                                mode="input"
                                type="number"
                                value={exercise.sets}
                                onChange={value => patchExercise(currentDayIdx, exIndex, { sets: value })}
                                onSelect={scheme =>
                                  patchExercise(currentDayIdx, exIndex, { sets: scheme.sets, reps: scheme.reps })
                                }
                                inputWidth="w-12"
                              />
                            </div>
                            <div className="flex items-center justify-between gap-1 rounded-xl bg-[var(--surface)] px-2 py-1.5 text-[11px] text-[var(--label-2)]">
                              <span className="font-bold text-[var(--label-3)]">تکرار</span>
                              <WorkoutSetSchemePicker
                                mode="input"
                                value={exercise.reps}
                                onChange={value => patchExercise(currentDayIdx, exIndex, { reps: value })}
                                onSelect={scheme =>
                                  patchExercise(currentDayIdx, exIndex, { sets: scheme.sets, reps: scheme.reps })
                                }
                                inputWidth="w-16"
                              />
                            </div>
                          </div>
                        </div>
                      ))
                    )}

                    {currentDay.exercises.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setIsExercisePickerOpen(true)}
                        className="bank-lift flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-amber-500/30 bg-amber-500/5 py-3 text-xs font-black text-amber-700 dark:text-amber-300 hover:border-amber-500/50 hover:bg-amber-500/10"
                      >
                        <Icon name="plus" size={14} />
                        <span>افزودن حرکت دیگر از کاتالوگ بیوپاد</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        <footer className="border-t border-[var(--sep)] bg-[var(--surface)]/95 px-4 pb-[calc(12px+var(--sab))] pt-3 backdrop-blur-md sm:px-6">
          <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-2">
            {error && (
              <p role="alert" className="m-0 me-auto w-full text-[11px] font-bold text-rose-500 sm:w-auto">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={onClose}
              className="bank-lift h-11 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-xs font-bold text-[var(--label-2)]"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="bank-lift inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-amber-600 px-5 text-xs font-black text-white shadow-md shadow-amber-600/25 hover:bg-amber-500 sm:flex-none"
            >
              <Icon name="check" size={15} />
              <span>{isEdit ? 'ذخیره تغییرات الگو' : 'ذخیره در بانک روتین‌ها'}</span>
            </button>
          </div>
        </footer>
      </form>

      <BankExercisePickerModal
        isOpen={isExercisePickerOpen}
        onClose={() => setIsExercisePickerOpen(false)}
        dayTitle={currentDay?.title || 'این جلسه'}
        existingExerciseIds={currentDay?.exercises?.map(e => e.id) || []}
        onSelectExercise={handleAddExercise}
      />

      {detailExercise && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[10010] flex items-center justify-center p-3 sm:p-6"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={() => setDetailExercise(null)}
          />
          <div className="relative z-10 flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[var(--sep)] bg-[var(--surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--sep)] px-4 py-3">
              <span className="text-xs font-black text-[var(--label)]">جزئیات و آموزش اجرای حرکت</span>
              <button
                type="button"
                onClick={() => setDetailExercise(null)}
                aria-label="بستن پنجره جزئیات حرکت"
                className="grid h-8 w-8 place-items-center rounded-xl text-[var(--label-2)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
              >
                <Icon name="xmark" size={16} />
              </button>
            </div>
            <div className="overflow-y-auto p-4 max-h-[calc(92vh-60px)]">
              <ExerciseDetail
                ex={detailExercise}
                close={() => setDetailExercise(null)}
              />
            </div>
          </div>
        </div>
      )}
    </BankOverlay>
  )
}
