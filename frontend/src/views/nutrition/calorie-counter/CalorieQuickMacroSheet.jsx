import { useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { MEAL_SLOTS, toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import { MEAL_CONTEXT_TAGS } from '@domains/nutrition/features/calories/calorie-cross-sync.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function CalorieQuickMacroSheet({
  initialSlot = 'snack',
  fastingStatus = null,
  onClose,
  onSave,
}) {
  const [slotKey, setSlotKey] = useState(initialSlot)
  const [nameFa, setNameFa] = useState('')
  const [kcal, setKcal] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [contextTag, setContextTag] = useState(null)

  const numericKcal = Number(kcal) > 0
    ? Math.round(Number(kcal))
    : Math.round((Number(protein) || 0) * 4 + (Number(carbs) || 0) * 4 + (Number(fat) || 0) * 9)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (numericKcal <= 0) return
    onSave?.({
      slotKey,
      nameFa: nameFa.trim() || 'ثبت سریع کالری',
      kcal: numericKcal,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
      contextTag,
    })
    onClose?.()
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm select-none sm:items-center sm:p-4"
      style={{ direction: 'rtl' }}
      onClick={e => { if (e.target === e.currentTarget) onClose?.() }}
    >
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 32 }}
        onClick={e => e.stopPropagation()}
        className="card flex max-h-[90dvh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-t-3xl bg-(--surface) p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CardIcon name="bolt" tone="emerald" size="sm" />
            <div>
              <h3 className="m-0 text-sm font-black text-(--label)">ثبت سریع عدد آزاد</h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">ورود مستقیم کالری و ماکرو از روی برچسب یا تخمین</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="iconbtn cursor-pointer" aria-label="بستن">
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {fastingStatus?.isFasting && (
          <div className="flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-[11px] font-bold text-purple-800 dark:text-purple-200">
            <Icon name="clock" size={14} className="shrink-0" />
            <span>توجه: در حال فستینگ هستید؛ ثبت این مورد فست فعلی شما را می‌شکند.</span>
          </div>
        )}

        {/* Slot Picker */}
        <div className="grid grid-cols-4 gap-1.5">
          {['breakfast', 'lunch', 'dinner', 'snack'].map(s => (
            <button
              key={s}
              type="button"
              onClick={() => setSlotKey(s)}
              className={`min-h-9 cursor-pointer rounded-xl text-xs font-bold transition-colors ${
                slotKey === s
                  ? 'bg-emerald-600 text-white'
                  : 'border border-(--sep) bg-(--surface-2) text-(--label-2)'
              }`}
            >
              {MEAL_SLOTS[s].labelFa}
            </button>
          ))}
        </div>

        <label className="block">
          <span className="mb-1 block text-xs font-bold text-(--label-2)">عنوان (اختیاری)</span>
          <input
            type="text"
            placeholder="مثلاً غذای رستوران یا اسنک پروتئینی"
            value={nameFa}
            onChange={e => setNameFa(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-xs font-bold text-(--label) outline-none focus:border-emerald-500"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold text-(--label-2)">کالری کل (کیلوکالری)</span>
          <input
            type="number"
            min={1}
            max={5000}
            inputMode="numeric"
            placeholder={numericKcal > 0 ? String(numericKcal) : 'مثلاً 450'}
            value={kcal}
            onChange={e => setKcal(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-center text-base font-black tabular-nums text-(--label) outline-none focus:border-emerald-500"
          />
        </label>

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'پروتئین (g)', val: protein, set: setProtein },
            { label: 'کربوهیدرات (g)', val: carbs, set: setCarbs },
            { label: 'چربی (g)', val: fat, set: setFat },
          ].map(f => (
            <label key={f.label} className="block">
              <span className="mb-1 block text-[11px] font-bold text-(--label-2)">{f.label}</span>
              <input
                type="number"
                min={0}
                max={500}
                inputMode="decimal"
                placeholder="۰"
                value={f.val}
                onChange={e => f.set(e.target.value)}
                className="min-h-10 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-2 text-center text-sm font-black tabular-nums text-(--label) outline-none focus:border-emerald-500"
              />
            </label>
          ))}
        </div>

        {/* Context Tags */}
        <div>
          <span className="mb-1.5 block text-[11px] font-bold text-(--label-2)">برچسب موقعیت (اختیاری)</span>
          <div className="flex flex-wrap gap-1.5">
            {MEAL_CONTEXT_TAGS.map(tag => {
              const active = contextTag === tag.id
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => setContextTag(active ? null : tag.id)}
                  className={`inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-xl border px-2.5 text-[11px] font-bold transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-(--sep) bg-(--surface-2) text-(--label-2)'
                  }`}
                >
                  <Icon name={tag.icon} size={12} />
                  <span>{tag.labelFa}</span>
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={numericKcal <= 0}
          className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-sm font-black text-white shadow-md transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Icon name="check" size={16} />
          <span>ثبت سریع ({toFaNum(numericKcal)} کالری)</span>
        </button>
      </motion.form>
    </div>,
    document.body
  )
}
