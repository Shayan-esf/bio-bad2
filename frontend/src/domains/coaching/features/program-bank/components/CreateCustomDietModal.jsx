import { useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SPORTS_DIET_PRESETS } from '@domains/nutrition/lib/diet/sports-diet-presets.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { DIET_MEAL_SLOTS, DIET_GOAL_TAGS, emptyDietMeals } from '../lib/public-program-bank.js'
import BankOverlay from './BankOverlay.jsx'
import BankFoodPickerModal from './BankFoodPickerModal.jsx'

const fa = toPersianDigits

const createDraft = () => ({
  title: '',
  badgeFa: '',
  tag: 'hypertrophy',
  descriptionFa: '',
  targetKcalAvg: 2200,
  proteinAvg: 160,
  carbsAvg: 220,
  fatAvg: 60,
  meals: emptyDietMeals(),
  published: true,
})

const cloneMeals = meals => JSON.parse(JSON.stringify(meals || emptyDietMeals()))

const blankItem = slotId => ({
  id: `food_${slotId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  name: '',
  amount: '',
  kcal: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
})

const MACRO_FIELDS = [
  { id: 'targetKcalAvg', label: 'کالری روزانه', unit: 'kcal', tone: 'text-[var(--label)]' },
  { id: 'proteinAvg', label: 'پروتئین', unit: 'g', tone: 'text-blue-600 dark:text-blue-400' },
  { id: 'carbsAvg', label: 'کربوهیدرات', unit: 'g', tone: 'text-amber-600 dark:text-amber-400' },
  { id: 'fatAvg', label: 'چربی', unit: 'g', tone: 'text-rose-600 dark:text-rose-400' },
]

/* The diet designer is a page like the routine designer: full viewport on every size. The same
 * component authors the coach's private diet (mode 'coach') and the admin's public template
 * (mode 'admin', with the publish switch); the parent owns saving and closing in both. */
export default function CreateCustomDietModal({
  isOpen,
  onClose,
  onSave,
  initialItem = null,
  mode = 'coach',
  saving = false,
}) {
  const [draft, setDraft] = useState(createDraft)
  const [error, setError] = useState('')
  const [activePickerSlot, setActivePickerSlot] = useState(null)

  const isEdit = Boolean(initialItem?.id)
  const isAdmin = mode === 'admin'

  useEffect(() => {
    if (!isOpen) return
    setDraft(
      initialItem
        ? { ...createDraft(), ...initialItem, meals: cloneMeals(initialItem.meals) }
        : createDraft()
    )
    setError('')
  }, [isOpen, initialItem])

  const totalItems = useMemo(
    () => DIET_MEAL_SLOTS.reduce((sum, slot) => sum + (draft.meals[slot.id]?.length || 0), 0),
    [draft.meals]
  )
  const mealsKcal = useMemo(
    () => DIET_MEAL_SLOTS.reduce(
      (sum, slot) => sum + (draft.meals[slot.id] || []).reduce((slotSum, item) => slotSum + (Number(item.kcal) || 0), 0),
      0
    ),
    [draft.meals]
  )
  const mealsProtein = useMemo(
    () => DIET_MEAL_SLOTS.reduce(
      (sum, slot) => sum + (draft.meals[slot.id] || []).reduce((s, it) => s + (Number(it.protein) || 0), 0),
      0
    ),
    [draft.meals]
  )
  const mealsCarbs = useMemo(
    () => DIET_MEAL_SLOTS.reduce(
      (sum, slot) => sum + (draft.meals[slot.id] || []).reduce((s, it) => s + (Number(it.carbs) || 0), 0),
      0
    ),
    [draft.meals]
  )
  const mealsFat = useMemo(
    () => DIET_MEAL_SLOTS.reduce(
      (sum, slot) => sum + (draft.meals[slot.id] || []).reduce((s, it) => s + (Number(it.fat) || 0), 0),
      0
    ),
    [draft.meals]
  )

  const handleSyncTargetsWithMeals = () => {
    setDraft(current => ({
      ...current,
      targetKcalAvg: mealsKcal || current.targetKcalAvg,
      proteinAvg: Math.round(mealsProtein) || current.proteinAvg,
      carbsAvg: Math.round(mealsCarbs) || current.carbsAvg,
      fatAvg: Math.round(mealsFat) || current.fatAvg,
    }))
  }

  const patchItem = (slotId, index, patch) =>
    setDraft(current => ({
      ...current,
      meals: {
        ...current.meals,
        [slotId]: current.meals[slotId].map((item, i) => (i === index ? { ...item, ...patch } : item)),
      },
    }))

  const handleAddItem = slotId =>
    setDraft(current => ({
      ...current,
      meals: { ...current.meals, [slotId]: [...current.meals[slotId], blankItem(slotId)] },
    }))

  const handleSelectFood = foodItem => {
    if (!activePickerSlot) return
    setDraft(current => ({
      ...current,
      meals: {
        ...current.meals,
        [activePickerSlot]: [...(current.meals[activePickerSlot] || []), foodItem],
      },
    }))
  }

  const handleNameChange = (slotId, index, newName) => {
    const trimmed = (newName || '').trim()
    const matched = FOOD_DATABASE.find(
      f => f.nameFa === trimmed || f.nameEn?.toLowerCase() === trimmed.toLowerCase()
    )
    if (matched) {
      patchItem(slotId, index, {
        name: matched.nameFa || newName,
        amount: `${fa(matched.defaultAmount || 100)} گرم`,
        kcal: matched.kcalPer100g || 0,
        protein: matched.proteinPer100g || 0,
        carbs: matched.carbsPer100g || 0,
        fat: matched.fatPer100g || 0,
        icon: matched.icon || '🍲',
      })
    } else {
      patchItem(slotId, index, { name: newName })
    }
  }

  const handleRemoveItem = (slotId, index) =>
    setDraft(current => ({
      ...current,
      meals: { ...current.meals, [slotId]: current.meals[slotId].filter((_, i) => i !== index) },
    }))

  const handleLoadTemplate = presetId => {
    const preset = SPORTS_DIET_PRESETS.find(p => p.id === presetId)
    if (!preset) return
    const dayMeals = preset.generatePlan?.('مربی بیوپاد')?.weeklyDays?.[0]?.meals || emptyDietMeals()
    setDraft(current => ({
      ...current,
      title: current.title.trim() ? current.title : preset.nameFa,
      badgeFa: current.badgeFa.trim() ? current.badgeFa : preset.badgeFa,
      tag: preset.tag || 'hypertrophy',
      descriptionFa: current.descriptionFa.trim() ? current.descriptionFa : preset.descriptionFa,
      targetKcalAvg: preset.targetKcalAvg,
      proteinAvg: preset.proteinAvg,
      carbsAvg: preset.carbsAvg,
      fatAvg: preset.fatAvg,
      meals: cloneMeals(dayMeals),
    }))
    setError('')
  }

  const handleSubmit = event => {
    event.preventDefault()
    if (saving) return
    const title = draft.title.trim()
    if (!title) {
      setError('نام رژیم را وارد کنید تا در بانک ذخیره شود.')
      return
    }
    if (!Number(draft.targetKcalAvg)) {
      setError('کالری روزانه رژیم را وارد کنید.')
      return
    }
    if (totalItems === 0) {
      setError('حداقل یک ماده غذایی به وعده‌ها اضافه کنید.')
      return
    }
    onSave?.({ ...draft, title, ...(isEdit ? { id: initialItem.id } : {}) })
  }

  return (
    <BankOverlay open={isOpen} onClose={onClose} label={isEdit ? 'ویرایش رژیم غذایی' : 'طراحی رژیم غذایی جدید'} full>
      <form onSubmit={handleSubmit} className="flex h-full min-h-0 flex-col">
        <header className="flex items-center gap-3 border-b border-[var(--sep)] bg-gradient-to-l from-emerald-500/12 via-transparent to-transparent px-4 pb-3 pt-[calc(var(--sat)+12px)] sm:px-6">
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
              {isEdit
                ? isAdmin ? 'ویرایش رژیم عمومی' : 'ویرایش رژیم سفارشی مربی'
                : isAdmin ? 'طراحی رژیم عمومی جدید' : 'طراحی رژیم غذایی جدید مربی'}
            </h2>
            <p className="m-0 mt-0.5 truncate text-[11px] font-bold text-[var(--label-3)]">
              {fa(draft.targetKcalAvg)} kcal · {fa(totalItems)} ماده غذایی ·{' '}
              {isAdmin ? 'بانک عمومی رژیم ادمین' : 'ذخیره در بانک رژیم مربی'}
            </p>
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-black text-emerald-700 dark:text-emerald-300 sm:inline-flex">
            <Icon name="sparkles" size={12} />
            پیش‌نویس زنده
          </span>
        </header>

        <div className="bank-scroll-y min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-4 sm:px-6 sm:py-6">
            <section className="bank-rise space-y-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-black text-[var(--label)]">
                <span className="grid h-7 w-7 place-items-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                  <Icon name="bookmark" size={14} />
                </span>
                <span>شناسنامه رژیم</span>
              </div>

              <div>
                <label htmlFor="diet-title" className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                  نام رژیم *
                </label>
                <input
                  id="diet-title"
                  type="text"
                  value={draft.title}
                  onChange={event => {
                    setDraft(current => ({ ...current, title: event.target.value }))
                    setError('')
                  }}
                  placeholder="مثال: رژیم حجم خشک با پروتئین بالا (۷ روزه)"
                  className="h-11 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[13px] font-bold text-[var(--label)] outline-none transition-colors placeholder:font-medium placeholder:text-[var(--label-3)] focus:border-emerald-500"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-[11px] font-bold text-[var(--label-2)]">هدف رژیم</span>
                <div className="bank-scroll-x flex gap-1.5 overflow-x-auto pb-1">
                  {DIET_GOAL_TAGS.map(tag => {
                    const isActive = draft.tag === tag.id
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => setDraft(current => ({ ...current, tag: tag.id }))}
                        aria-pressed={isActive}
                        className={`bank-lift h-9 shrink-0 rounded-xl px-3 text-[11px] font-bold ${
                          isActive
                            ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                            : 'border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                        }`}
                      >
                        {tag.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="diet-badge" className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                    نشان روی کارت
                  </label>
                  <input
                    id="diet-badge"
                    type="text"
                    value={draft.badgeFa}
                    onChange={event => setDraft(current => ({ ...current, badgeFa: event.target.value }))}
                    placeholder="مثال: حجم خشک ۲.۲g/kg"
                    className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-xs font-bold text-[var(--label)] outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label htmlFor="diet-desc" className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                    توضیحات و پروتکل
                  </label>
                  <input
                    id="diet-desc"
                    type="text"
                    value={draft.descriptionFa}
                    onChange={event => setDraft(current => ({ ...current, descriptionFa: event.target.value }))}
                    placeholder="توضیح کوتاه پیرامون متدولوژی و زمان‌بندی وعده‌ها..."
                    className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-xs text-[var(--label)] outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {!isEdit && (
                <div className="rounded-2xl border border-dashed border-emerald-500/35 bg-emerald-500/5 p-3">
                  <label htmlFor="diet-template" className="mb-1.5 flex items-center gap-1.5 text-[11px] font-black text-emerald-700 dark:text-emerald-300">
                    <Icon name="bolt" size={13} />
                    <span>شروع سریع از رژیم پایه</span>
                  </label>
                  <select
                    id="diet-template"
                    value=""
                    onChange={event => handleLoadTemplate(event.target.value)}
                    className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label-2)] outline-none focus:border-emerald-500"
                  >
                    <option value="">یک رژیم آماده را به‌عنوان پیش‌نویس بارگذاری کنید…</option>
                    {SPORTS_DIET_PRESETS.map(preset => (
                      <option key={preset.id} value={preset.id}>
                        {preset.nameFa}
                      </option>
                    ))}
                  </select>
                  <p className="m-0 mt-1.5 text-[10px] leading-4 text-[var(--label-3)]">
                    ماکروها و وعده‌های رژیم انتخابی در پیش‌نویس کپی می‌شود؛ سپس آزادانه ویرایش کنید.
                  </p>
                </div>
              )}

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setDraft(current => ({ ...current, published: !(current.published !== false) }))}
                  aria-pressed={draft.published !== false}
                  className={`bank-lift flex w-full items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 text-start ${
                    draft.published !== false
                      ? 'border-emerald-500/35 bg-emerald-500/8'
                      : 'border-[var(--sep)] bg-[var(--surface-2)]'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block text-[11px] font-black text-[var(--label)]">انتشار عمومی برای همه مربیان</span>
                    <span className="mt-0.5 block text-[10px] text-[var(--label-3)]">
                      {draft.published !== false ? 'در بانک عمومی رژیم همه مربیان دیده می‌شود.' : 'پیش‌نویس؛ فقط در پنل ادمین دیده می‌شود.'}
                    </span>
                  </span>
                  <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${draft.published !== false ? 'bg-emerald-600' : 'bg-[var(--sep)]'}`}>
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${draft.published !== false ? 'start-[22px]' : 'start-0.5'}`} />
                  </span>
                </button>
              )}
            </section>

            <section className="bank-rise space-y-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-sm" style={{ animationDelay: '60ms' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black text-[var(--label)]">
                  <span className="grid h-7 w-7 place-items-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                    <Icon name="flame" size={14} />
                  </span>
                  <span>اهداف ماکرو روزانه</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${mealsKcal > Number(draft.targetKcalAvg) ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400' : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'}`}>
                    جمع وعده‌ها: {fa(mealsKcal)} kcal
                  </span>
                  {mealsKcal > 0 && (
                    <button
                      type="button"
                      onClick={handleSyncTargetsWithMeals}
                      title="تنظیم خودکار اهداف بر اساس جمع مواد غذایی واردشده"
                      className="bank-lift inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-black text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                    >
                      <Icon name="check" size={11} />
                      <span>تنظیم اهداف با جمع اقلام</span>
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {MACRO_FIELDS.map(field => (
                  <div key={field.id} className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 p-2.5">
                    <label htmlFor={`diet-macro-${field.id}`} className={`block text-[10px] font-black ${field.tone}`}>
                      {field.label} <span className="font-bold text-[var(--label-3)]">({field.unit})</span>
                    </label>
                    <input
                      id={`diet-macro-${field.id}`}
                      type="number"
                      min="0"
                      step="any"
                      inputMode="decimal"
                      value={draft[field.id]}
                      onChange={event => setDraft(current => ({ ...current, [field.id]: Number(event.target.value) || 0 }))}
                      className="mt-1 h-9 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2 text-sm font-black text-[var(--label)] outline-none focus:border-emerald-500"
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="bank-rise space-y-3" style={{ animationDelay: '120ms' }}>
              <div className="flex items-center gap-2 text-xs font-black text-[var(--label)]">
                <span className="grid h-7 w-7 place-items-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                  <Icon name="utensils" size={14} />
                </span>
                <span>وعده‌های روزانه ({fa(totalItems)} ماده غذایی)</span>
              </div>

              {DIET_MEAL_SLOTS.map(slot => {
                const items = draft.meals[slot.id] || []
                const slotKcal = items.reduce((sum, item) => sum + (Number(item.kcal) || 0), 0)
                return (
                  <div key={slot.id} className="space-y-2 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[11px] font-black text-[var(--label)]">
                        {slot.label}
                        <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-3)]">
                          {fa(items.length)} مورد · {fa(slotKcal)} kcal
                        </span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActivePickerSlot(slot.id)}
                          className="bank-lift inline-flex h-8 items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-2.5 text-[10px] font-black text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
                        >
                          <Icon name="apple" size={12} />
                          <span>انتخاب از بانک غذا</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddItem(slot.id)}
                          className="bank-lift inline-flex h-8 items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[10px] font-black text-[var(--label)] hover:border-emerald-500/30"
                        >
                          <Icon name="plus" size={11} />
                          <span>افزودن ماده غذایی</span>
                        </button>
                      </div>
                    </div>

                    {items.length === 0 ? (
                      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/30 py-4 text-center">
                        <p className="m-0 text-[11px] font-bold text-[var(--label-3)]">
                          هنوز ماده‌ای برای {slot.label} ثبت نشده است.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActivePickerSlot(slot.id)}
                          className="mt-2 inline-flex items-center gap-1.5 text-xs font-black text-emerald-600 hover:underline dark:text-emerald-400"
                        >
                          <Icon name="apple" size={13} />
                          <span>جستجو و انتخاب از بانک جامع غذاها</span>
                        </button>
                      </div>
                    ) : (
                      items.map((item, index) => (
                        <div key={item.id} className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/50 p-2.5">
                          <div className="flex items-center gap-2">
                            {item.icon ? (
                              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[var(--surface)] text-base shadow-2xs">
                                {item.icon}
                              </span>
                            ) : (
                              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[var(--surface)] text-[10px] font-black text-[var(--label-2)]">
                                {fa(index + 1)}
                              </span>
                            )}
                            <input
                              type="text"
                              list="diet-food-suggestions"
                              value={item.name}
                              onChange={event => handleNameChange(slot.id, index, event.target.value)}
                              placeholder="نام ماده غذایی (مثال: سینه مرغ گریل‌شده)"
                              aria-label={`نام ماده غذایی ${slot.label} ${index + 1}`}
                              className="h-9 min-w-0 flex-1 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-none focus:border-emerald-500"
                            />
                            <input
                              type="text"
                              value={item.amount}
                              onChange={event => patchItem(slot.id, index, { amount: event.target.value })}
                              placeholder="مقدار"
                              aria-label={`مقدار ${item.name || slot.label} ${index + 1}`}
                              className="h-9 w-20 shrink-0 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2 text-[11px] text-[var(--label)] outline-none focus:border-emerald-500 sm:w-24"
                            />
                            <button
                              type="button"
                              onClick={() => setActivePickerSlot(slot.id)}
                              title="جستجو در بانک غذا"
                              aria-label={`جستجوی ماده غذایی برای ${slot.label}`}
                              className="bank-lift grid h-8 w-8 shrink-0 place-items-center rounded-xl text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
                            >
                              <Icon name="search" size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(slot.id, index)}
                              aria-label={`حذف ${item.name || `ماده ${index + 1}`} از ${slot.label}`}
                              className="bank-lift grid h-8 w-8 shrink-0 place-items-center rounded-xl text-rose-500 hover:bg-rose-500/10"
                            >
                              <Icon name="trash" size={13} />
                            </button>
                          </div>
                          <div className="mt-2 grid grid-cols-4 gap-1.5">
                            {[
                              { id: 'kcal', label: 'kcal' },
                              { id: 'protein', label: 'پروتئین' },
                              { id: 'carbs', label: 'کربو' },
                              { id: 'fat', label: 'چربی' },
                            ].map(field => (
                              <label key={field.id} className="block">
                                <span className="mb-0.5 block text-center text-[9px] font-bold text-[var(--label-3)]">{field.label}</span>
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  inputMode="decimal"
                                  value={item[field.id]}
                                  onChange={event => patchItem(slot.id, index, { [field.id]: Number(event.target.value) || 0 })}
                                  aria-label={`${field.label} ${item.name || slot.label} ${index + 1}`}
                                  className="h-8 w-full rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-1.5 text-center text-[11px] font-bold text-[var(--label)] outline-none focus:border-emerald-500"
                                />
                              </label>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )
              })}
            </section>
          </div>
        </div>

        {/* Datalist for instant food name suggestions */}
        <datalist id="diet-food-suggestions">
          {FOOD_DATABASE.slice(0, 80).map((f, i) => (
            <option key={`${f.id}_${i}`} value={f.nameFa}>
              {f.categoryFa ? `[${f.categoryFa}] ` : ''}{f.kcalPer100g} kcal/100g
            </option>
          ))}
        </datalist>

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
              disabled={saving}
              className="bank-lift inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-5 text-xs font-black text-white shadow-md shadow-emerald-600/25 hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <Icon name={saving ? 'clock' : 'check'} size={15} />
              <span>
                {saving
                  ? 'در حال ذخیره…'
                  : isEdit
                    ? 'ذخیره تغییرات رژیم'
                    : isAdmin ? 'ذخیره در بانک عمومی رژیم' : 'ذخیره در بانک رژیم‌ها'}
              </span>
            </button>
          </div>
        </footer>
      </form>

      {/* Bank Food Picker Modal connected to FOOD_DATABASE & fetchFoods */}
      <BankFoodPickerModal
        isOpen={Boolean(activePickerSlot)}
        onClose={() => setActivePickerSlot(null)}
        slotId={activePickerSlot || 'breakfast'}
        slotLabel={DIET_MEAL_SLOTS.find(s => s.id === activePickerSlot)?.label || 'وعده'}
        onSelectFood={handleSelectFood}
        onAddBlank={() => {
          if (activePickerSlot) handleAddItem(activePickerSlot)
        }}
      />
    </BankOverlay>
  )
}