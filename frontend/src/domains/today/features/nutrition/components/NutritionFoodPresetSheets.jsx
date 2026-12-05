import { useState } from 'react'
import { FOOD_UNITS } from '@domains/nutrition/features/calories/calorie-data.js'
import { computeFoodNutrients } from '@domains/nutrition/features/calories/calorie-model.js'
import { toAsciiDigits, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

const fieldClass = 'mt-1 block min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-sm text-[var(--label)]'
const submitClass = 'min-h-11 w-full rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50'
const numberInput = value => {
  const text = toAsciiDigits(value).trim().replace('٫', '.')
  return /^\d*(?:\.\d+)?$/.test(text) ? Number(text) : NaN
}

function PortionNumberField({ label, value, onChange, required = false }) {
  return (
    <label className="block min-w-0 text-xs font-bold">
      {label}
      <input className={fieldClass} type="text" inputMode="decimal" value={value}
        onChange={event => onChange(event.target.value)} required={required} />
    </label>
  )
}

function foodUnits(food) {
  const units = new Map([['grams', FOOD_UNITS.grams]])
  for (const unit of Array.isArray(food.units) ? food.units : []) {
    if (unit.labelFa?.trim() === FOOD_UNITS.grams.labelFa) continue
    const id = unit.id || unit.labelFa
    const grams = Number(unit.gramEquivalent ?? unit.multiplier * 100)
    if (id && unit.labelFa && Number.isFinite(grams) && grams > 0 && !units.has(id)) {
      units.set(id, { id, labelFa: unit.labelFa, gramEquivalent: grams })
    }
  }
  return units
}

function PresetSheetHeader({ title, subtitle, onClose, showClose = true }) {
  return (
    <header className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-start gap-2.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-300">
          <Icon name="apple" size={18} />
        </span>
        <div className="min-w-0">
          <h2 className="m-0 text-base font-black">{title}</h2>
          {subtitle && <p className="m-0 mt-1 text-xs text-[var(--label-2)]">{subtitle}</p>}
        </div>
      </div>
      {onClose && showClose && <button type="button" aria-label="بستن" onClick={onClose}
        className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-blue-500/10">
        <Icon name="cross" size={16} />
      </button>}
    </header>
  )
}

export function NutritionFoodPortionSheet({
  food,
  onSave,
  onClose,
  initialEntry,
  subtitle = 'مقدار هر بار ثبت را انتخاب کنید.',
  submitLabel = 'ثبت مصرف امروز',
}) {
  const units = foodUnits(food)
  const defaultUnit = units.get(food.defaultUnit) || FOOD_UNITS.grams
  const defaultGrams = (food.defaultUnit === 'grams' && food.defaultAmount) || food.defaultGrams || 100
  const initialUnit = initialEntry && [...units.values()].find(unit => unit.id === initialEntry.unit || unit.labelFa === initialEntry.unit)
  const [unitId, setUnitId] = useState(initialUnit?.id || defaultUnit.id)
  const [amount, setAmount] = useState(String(initialEntry?.amount ?? (defaultUnit.id === 'grams' ? defaultGrams : food.defaultAmount || 1)))
  const unit = units.get(unitId)
  const quantity = numberInput(amount)
  const grams = quantity * unit.gramEquivalent
  const valid = Number.isFinite(grams) && grams > 0
  const nutrients = valid ? computeFoodNutrients(food, grams, 'grams') : null
  const name = food.nameFa || food.nameEn || food.name

  function submit(event) {
    event.preventDefault()
    if (valid) onSave({ quantity, unit, grams, nutrients })
  }

  return (
    <form role="dialog" aria-modal="true" aria-label={name} dir="rtl" className="space-y-3 px-4 pb-4" onSubmit={submit}>
      <PresetSheetHeader title={name} subtitle={subtitle} onClose={onClose} showClose={false} />
      <div className="grid grid-cols-2 gap-2">
        <PortionNumberField label="مقدار" value={amount} onChange={setAmount} required />
        <label className="block min-w-0 text-xs font-bold">
          واحد اندازه‌گیری
          <select className={fieldClass} value={unitId} onChange={event => {
            const nextUnit = event.target.value
            setUnitId(nextUnit)
            setAmount(String(nextUnit === 'grams' ? defaultGrams : 1))
          }}>
            {[...units.values()].map(option => <option key={option.id} value={option.id}>
              {option.labelFa}{option.id !== 'grams' && ` · ${toPersianDigits(option.gramEquivalent)} گرم`}
            </option>)}
          </select>
        </label>
      </div>
      {nutrients && (
        <div className="rounded-xl bg-[var(--surface-2)] px-3 py-2 text-xs" aria-live="polite">
          {unitId !== 'grams' && <p className="m-0 mb-1 font-bold">وزن انتخابی {toPersianDigits(Number(grams.toFixed(2)))} گرم</p>}
          <p className="m-0 text-[var(--label-2)]">
            {[
              ['kcalPer100g', nutrients.kcal, 'کیلوکالری'],
              ['proteinPer100g', nutrients.protein, 'گرم پروتئین'],
              ['carbsPer100g', nutrients.carbs, 'گرم کربوهیدرات'],
              ['fatPer100g', nutrients.fat, 'گرم چربی'],
            ].filter(([key]) => food[key] != null).map(([, value, label]) => `${toPersianDigits(value)} ${label}`).join(' · ')}
          </p>
        </div>
      )}
      <button type="submit" className={submitClass} disabled={!valid}>{submitLabel}</button>
    </form>
  )
}

export function NutritionFoodIntakePortionSheet({ food, onSave, onClose, initialEntry }) {
  return (
    <NutritionFoodPortionSheet
      food={food}
      initialEntry={initialEntry}
      onSave={onSave}
      onClose={onClose}
      subtitle={initialEntry ? 'مقدار مصرف ثبت‌شده را ویرایش کنید.' : 'مقدار مصرف را برای ثبت امروز انتخاب کنید.'}
      submitLabel={initialEntry ? 'ذخیره تغییرات' : 'ثبت مصرف امروز'}
    />
  )
}

export function NutritionFoodQuickPresetPortionSheet({ food, onSave, onClose }) {
  return (
    <NutritionFoodPortionSheet
      food={food}
      onSave={onSave}
      onClose={onClose}
      subtitle="مقدار پیش‌فرض برای افزودن به ثبت سریع را انتخاب کنید."
      submitLabel="افزودن به ثبت سریع"
    />
  )
}

function NutritionManualFoodSheet({ title, subtitle, submitLabel, onSave, onClose }) {
  const [foodTitle, setFoodTitle] = useState('')
  const [protein, setProtein] = useState('')
  const [creatine, setCreatine] = useState('')
  const proteinGrams = numberInput(protein)
  const creatineGrams = numberInput(creatine)
  const valid = foodTitle.trim() && Number.isFinite(proteinGrams) && Number.isFinite(creatineGrams)

  function submit(event) {
    event.preventDefault()
    if (valid) onSave({ title: foodTitle.trim(), proteinGrams, creatineGrams })
  }

  return (
    <form role="dialog" aria-modal="true" aria-label={title} dir="rtl" className="space-y-3 px-4 pb-4" onSubmit={submit}>
      <PresetSheetHeader title={title} subtitle={subtitle} onClose={onClose} />
      <label className="block text-xs font-bold">
        نام غذا یا نوشیدنی
        <input className={fieldClass} value={foodTitle} onChange={event => setFoodTitle(event.target.value)}
          placeholder="مثلاً شیک خانگی" maxLength={120} required autoFocus />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <PortionNumberField label="پروتئین (گرم)" value={protein} onChange={setProtein} />
        <PortionNumberField label="کراتین (گرم)" value={creatine} onChange={setCreatine} />
      </div>
      <button type="submit" className={submitClass} disabled={!valid}>{submitLabel}</button>
    </form>
  )
}

export function NutritionManualIntakeSheet({ onSave, onClose }) {
  return (
    <NutritionManualFoodSheet
      title="ثبت دستی مصرف امروز"
      subtitle="اطلاعات غذای مصرفی را برای ثبت امروز وارد کنید."
      submitLabel="ثبت مصرف امروز"
      onSave={onSave}
      onClose={onClose}
    />
  )
}

export function NutritionManualPresetSheet({ onSave, onClose }) {
  return (
    <NutritionManualFoodSheet
      title="تعریف دستی غذای ثبت سریع"
      subtitle="اطلاعات میان‌بر غذایی را وارد کنید."
      submitLabel="ذخیره در ثبت سریع"
      onSave={onSave}
      onClose={onClose}
    />
  )
}
