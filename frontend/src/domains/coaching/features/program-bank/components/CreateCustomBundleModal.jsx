import { useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import BankOverlay from './BankOverlay.jsx'

const fa = toPersianDigits

const CATEGORIES = [
  { id: 'hypertrophy', label: 'حجم و هایپرتروفی', icon: 'arm', color: 'from-blue-600 to-indigo-600', tint: 'bg-blue-500/12 text-blue-600 dark:text-blue-300' },
  { id: 'cutting', label: 'کات و تفکیک', icon: 'flame', color: 'from-rose-600 to-orange-600', tint: 'bg-rose-500/12 text-rose-600 dark:text-rose-300' },
  { id: 'wellness', label: 'مفاصل و سلامت', icon: 'shield', color: 'from-emerald-600 to-teal-600', tint: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300' },
  { id: 'keto', label: 'کتوژنیک', icon: 'bolt', color: 'from-amber-600 to-yellow-600', tint: 'bg-amber-500/12 text-amber-600 dark:text-amber-300' },
]

const LEVELS = ['مبتدی', 'متوسط', 'پیشرفته', 'متوسط تا پیشرفته']

const emptyDraft = () => ({
  title: '',
  subtitle: '',
  badge: 'پکیج اختصاصی مربی',
  category: 'hypertrophy',
  level: 'متوسط',
  duration: '۸ هفته',
  workoutId: '',
  dietId: '',
  stackId: '',
})

const pickId = (options, wanted) => (options.some(option => option.id === wanted) ? wanted : options[0]?.id || '')

const findOption = (options, id) => options.find(option => option.id === id) || options[0] || null

const draftFromBundle = (bundle, workouts, diets, stacks) => {
  if (!bundle) {
    return {
      ...emptyDraft(),
      workoutId: pickId(workouts, ''),
      dietId: pickId(diets, ''),
      stackId: pickId(stacks, ''),
    }
  }
  const payload = bundle.payload || bundle
  const byTitle = (options, title) => options.find(option => option.title === title)?.id || ''
  return {
    title: bundle.title || payload.title || '',
    subtitle: bundle.subtitle || payload.subtitle || '',
    badge: payload.badge || 'پکیج اختصاصی مربی',
    category: payload.category || 'hypertrophy',
    level: payload.level || 'متوسط',
    duration: payload.duration || '۸ هفته',
    workoutId: pickId(workouts, payload.workoutId || byTitle(workouts, payload.workout?.splitTitle)),
    dietId: pickId(diets, payload.dietId || byTitle(diets, payload.nutrition?.title)),
    stackId: pickId(stacks, payload.stackId || byTitle(stacks, payload.supplements?.title)),
  }
}

/* The builder creates a bundle from records the coach already owns: one workout split (starter or
 * custom), one diet preset (public or custom) and one supplement stack. Saving writes a `bundle`
 * record into the synced coach bank, so the package is ready to reuse on any trainee afterwards. */
export default function CreateCustomBundleModal({
  isOpen,
  onClose,
  onSave,
  initialBundle = null,
  workouts = [],
  diets = [],
  stacks = [],
}) {
  const [draft, setDraft] = useState(emptyDraft)
  const [error, setError] = useState('')

  const isEdit = Boolean(initialBundle?.id)

  useEffect(() => {
    if (!isOpen) return
    setDraft(draftFromBundle(initialBundle, workouts, diets, stacks))
    setError('')
  }, [isOpen, initialBundle, workouts, diets, stacks])

  const category = CATEGORIES.find(item => item.id === draft.category) || CATEGORIES[0]
  const workout = findOption(workouts, draft.workoutId)
  const diet = findOption(diets, draft.dietId)
  const stack = findOption(stacks, draft.stackId)
  const canSave = Boolean(draft.title.trim() && workout && diet && stack)

  const summary = useMemo(
    () => [
      { icon: 'dumbbell', label: workout ? `${fa(workout.days?.length || 0)} روز تمرین` : 'بدون تمرین' },
      { icon: 'apple', label: diet ? `${fa(diet.kcal)} kcal` : 'بدون رژیم' },
      { icon: 'pill', label: stack ? `${fa(stack.items?.length || 0)} مکمل` : 'بدون مکمل' },
    ],
    [workout, diet, stack]
  )

  const patch = changes => setDraft(current => ({ ...current, ...changes }))

  const handleSubmit = event => {
    event.preventDefault()
    if (!draft.title.trim()) {
      setError('نام پکیج را وارد کن تا در بانک اختصاصی شما ذخیره شود.')
      return
    }
    if (!workout || !diet || !stack) {
      setError('برای هر سه بخش تمرین، رژیم و مکمل یک مورد انتخاب کن.')
      return
    }
    onSave?.({
      ...(isEdit ? { id: initialBundle.id } : {}),
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim() || 'باندل اختصاصی ۳۶۰ درجه مربی',
      payload: {
        badge: draft.badge.trim() || 'پکیج اختصاصی مربی',
        category: category.id,
        level: draft.level,
        duration: draft.duration.trim() || '۸ هفته',
        icon: category.icon,
        color: category.color,
        workoutId: workout.id,
        dietId: diet.id,
        stackId: stack.id,
        workout: {
          splitTitle: workout.title,
          daysCount: workout.days?.length || 0,
          desc: workout.desc || '',
          data: workout.days || [],
        },
        nutrition: {
          title: diet.title,
          targetKcal: diet.kcal,
          proteinG: diet.protein,
          carbsG: diet.carbs,
          fatG: diet.fat,
          desc: diet.desc || '',
        },
        supplements: {
          title: stack.title,
          items: stack.items || [],
        },
      },
    })
    onClose?.()
  }

  return (
    <BankOverlay open={isOpen} onClose={onClose} label={isEdit ? 'ویرایش پکیج ۳۶۰ درجه' : 'ساخت پکیج ۳۶۰ درجه'}>
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-[var(--sep)] bg-gradient-to-l from-indigo-500/12 via-transparent to-transparent px-4 pb-3 pt-[calc(var(--sat)+12px)] sm:px-5 sm:pt-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-300">
            <Icon name="layers" size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 truncate text-sm font-black text-[var(--label)]">
              {isEdit ? 'ویرایش پکیج اختصاصی' : 'ساخت پکیج اختصاصی ۳۶۰ درجه'}
            </h2>
            <p className="m-0 mt-0.5 truncate text-[11px] font-bold text-[var(--label-3)]">
              تمرین + رژیم + مکمل سفارشی خودت را در یک پکیج آماده جمع کن.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن فرم پکیج"
            className="bank-lift grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]"
          >
            <Icon name="xmark" size={14} />
          </button>
        </header>

        <div className="bank-scroll-y min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          <section className="space-y-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/50 p-3">
            <div>
              <label htmlFor="bundle-title" className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                نام پکیج *
              </label>
              <input
                id="bundle-title"
                type="text"
                value={draft.title}
                onChange={event => {
                  patch({ title: event.target.value })
                  setError('')
                }}
                placeholder="مثال: پکیج ۸ هفته‌ای حجم خشک اختصاصی شاگردان من"
                className="h-11 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-[13px] font-bold text-[var(--label)] outline-none transition-colors placeholder:font-medium placeholder:text-[var(--label-3)] focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label htmlFor="bundle-subtitle" className="mb-1 block text-[10.5px] font-bold text-[var(--label-3)]">
                  توضیح کوتاه
                </label>
                <input
                  id="bundle-subtitle"
                  type="text"
                  value={draft.subtitle}
                  onChange={event => patch({ subtitle: event.target.value })}
                  placeholder="مناسب چه سطحی و با چه هدفی؟"
                  className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-xs font-bold text-[var(--label)] outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="bundle-badge" className="mb-1 block text-[10.5px] font-bold text-[var(--label-3)]">
                  برچسب روی کارت
                </label>
                <input
                  id="bundle-badge"
                  type="text"
                  value={draft.badge}
                  onChange={event => patch({ badge: event.target.value })}
                  className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-xs font-bold text-[var(--label)] outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-[10.5px] font-bold text-[var(--label-3)]">دسته‌بندی</span>
              <div className="bank-scroll-x flex gap-1.5 overflow-x-auto pb-1">
                {CATEGORIES.map(item => {
                  const isActive = draft.category === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => patch({ category: item.id })}
                      aria-pressed={isActive}
                      className={`bank-lift flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                          : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                      }`}
                    >
                      <Icon name={item.icon} size={13} />
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="bundle-level" className="mb-1 block text-[10.5px] font-bold text-[var(--label-3)]">
                  سطح
                </label>
                <select
                  id="bundle-level"
                  value={draft.level}
                  onChange={event => patch({ level: event.target.value })}
                  className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2 text-[11px] font-bold text-[var(--label-2)] outline-none focus:border-indigo-500"
                >
                  {LEVELS.map(level => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="bundle-duration" className="mb-1 block text-[10.5px] font-bold text-[var(--label-3)]">
                  مدت دوره
                </label>
                <input
                  id="bundle-duration"
                  type="text"
                  value={draft.duration}
                  onChange={event => patch({ duration: event.target.value })}
                  placeholder="۸ هفته"
                  className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-xs font-bold text-[var(--label)] outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <section className="space-y-2 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-700 dark:text-amber-300">
                <Icon name="dumbbell" size={13} />
                <span>برنامه تمرینی</span>
              </div>
              <select
                aria-label="انتخاب برنامه تمرینی پکیج"
                value={draft.workoutId}
                onChange={event => patch({ workoutId: event.target.value })}
                className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2 text-[11px] font-bold text-[var(--label-2)] outline-none focus:border-amber-500"
              >
                {workouts.map(option => (
                  <option key={option.id} value={option.id}>
                    {option.source === 'custom' ? '★ ' : ''}{option.title}
                  </option>
                ))}
              </select>
              <div className="text-[10px] font-bold text-[var(--label-3)]">
                {fa(workout?.days?.length || 0)} روز در هفته
              </div>
            </section>

            <section className="space-y-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-emerald-700 dark:text-emerald-300">
                <Icon name="apple" size={13} />
                <span>رژیم تغذیه</span>
              </div>
              <select
                aria-label="انتخاب رژیم پکیج"
                value={draft.dietId}
                onChange={event => patch({ dietId: event.target.value })}
                className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2 text-[11px] font-bold text-[var(--label-2)] outline-none focus:border-emerald-500"
              >
                {diets.map(option => (
                  <option key={option.id} value={option.id}>
                    {option.source === 'custom' ? '★ ' : ''}{option.title}
                  </option>
                ))}
              </select>
              <div className="text-[10px] font-bold text-[var(--label-3)]">
                {diet ? `${fa(diet.kcal)} kcal · پروتئین ${fa(diet.protein)}g` : 'الگویی موجود نیست'}
              </div>
            </section>

            <section className="space-y-2 rounded-2xl border border-violet-500/20 bg-violet-500/5 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-violet-700 dark:text-violet-300">
                <Icon name="pill" size={13} />
                <span>استک مکمل</span>
              </div>
              <select
                aria-label="انتخاب استک مکمل پکیج"
                value={draft.stackId}
                onChange={event => patch({ stackId: event.target.value })}
                className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2 text-[11px] font-bold text-[var(--label-2)] outline-none focus:border-violet-500"
              >
                {stacks.map(option => (
                  <option key={option.id} value={option.id}>
                    {option.source === 'custom' ? '★ ' : ''}{option.title}
                  </option>
                ))}
              </select>
              <div className="text-[10px] font-bold text-[var(--label-3)]">
                {fa(stack?.items?.length || 0)} مکمل در این استک
              </div>
            </section>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2.5 text-[10.5px] font-black text-[var(--label-2)]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-2 py-0.5">
              <Icon name={category.icon} size={11} />
              {category.label}
            </span>
            {summary.map(item => (
              <span key={item.icon} className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-2 py-0.5">
                <Icon name={item.icon} size={11} />
                {item.label}
              </span>
            ))}
            <span className="ms-auto text-[10px] font-bold text-[var(--label-3)]">
              ★ = جنس اختصاصی خودت
            </span>
          </div>
        </div>

        <footer className="border-t border-[var(--sep)] bg-[var(--surface)]/95 px-4 pb-[calc(12px+var(--sab))] pt-3 backdrop-blur-md sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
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
              disabled={!canSave}
              className="bank-lift inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-indigo-600 px-5 text-xs font-black text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <Icon name="check" size={15} />
              <span>{isEdit ? 'ذخیره تغییرات پکیج' : 'ذخیره در بانک پکیج‌های من'}</span>
            </button>
          </div>
        </footer>
      </form>
    </BankOverlay>
  )
}
