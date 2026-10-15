import { useState } from 'react'
import { toPersianDigits } from '../../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../../lib/i18n/i18n.js'
import CardIcon from '../../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../../components/ui/Icon.jsx'

export default function NutritionQuickFillGrid({ presets, onAddPreset, onAddCustom }) {
  const isFa = baseLang(getLang()) === 'fa'

  const [showCustomForm, setShowCustomForm] = useState(false)
  const [customTitle, setCustomTitle] = useState('')
  const [customProtein, setCustomProtein] = useState('')
  const [customCreatine, setCustomCreatine] = useState('')

  const handleCustomSubmit = e => {
    e.preventDefault()
    const p = parseFloat(customProtein) || 0
    const c = parseFloat(customCreatine) || 0
    const title = customTitle.trim() || (isFa ? 'وعده اختصاصی' : 'Custom Meal')

    if (p <= 0 && c <= 0) return

    onAddCustom({
      title,
      proteinGrams: p,
      creatineGrams: c,
      type: p > 0 ? 'protein' : 'creatine',
    })

    setCustomTitle('')
    setCustomProtein('')
    setCustomCreatine('')
    setShowCustomForm(false)
  }

  return (
    <div className="card p-5 mb-5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <CardIcon name="cup" tone="blue" size="md" />
          <div>
            <h3 className="m-0 text-[15px] font-bold text-[var(--label)]">
              {isFa ? 'ثبت سریع منابع و مکمل‌ها' : 'Quick Presets & Log'}
            </h3>
            <p className="m-0 text-[12px] text-[var(--label-2)]">
              {isFa ? 'با یک کلیک پروتئین یا کراتین وعده خود را ثبت کنید' : 'Tap to log instantly'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCustomForm(v => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[12px] font-semibold text-[var(--label)] border border-black/5 dark:border-white/5 transition-colors cursor-pointer"
        >
          <Icon name={showCustomForm ? 'cross' : 'plus'} style={{ fontSize: 12 }} />
          <span>{showCustomForm ? (isFa ? 'بستن فرم' : 'Close') : (isFa ? 'ثبت دستی' : 'Custom')}</span>
        </button>
      </div>

      {/* Quick Presets Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-3">
        {presets.map(preset => {
          const isCreatine = preset.type === 'creatine'
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onAddPreset(preset)}
              className="p-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 flex flex-col items-start gap-1 text-right transition-all cursor-pointer group active:scale-[0.98]"
            >
              <div className="w-full flex items-center justify-between gap-1">
                <span className="text-[13px] font-bold text-[var(--label)] group-hover:text-amber-500 transition-colors truncate">
                  {preset.title}
                </span>
                <span className="w-5 h-5 rounded-lg bg-black/5 dark:bg-white/10 flex items-center justify-center text-amber-500 text-[12px] font-bold">
                  +
                </span>
              </div>
              <span className="text-[11px] text-[var(--label-2)] font-medium">
                {isCreatine
                  ? `${toPersianDigits(preset.creatineGrams)} ${isFa ? 'گرم کراتین' : 'g creatine'}`
                  : `${toPersianDigits(preset.proteinGrams)} ${isFa ? 'گرم پروتئین' : 'g protein'}`}
              </span>
            </button>
          )
        })}
      </div>

      {/* Optional Custom Form Drawer */}
      {showCustomForm && (
        <form onSubmit={handleCustomSubmit} className="mt-4 p-4 rounded-xl bg-[var(--surface-2)] border border-amber-500/20 flex flex-col gap-3">
          <span className="text-[13px] font-bold text-[var(--label)]">
            {isFa ? 'ثبت وعده یا مکمل دلخواه:' : 'Add custom intake:'}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] text-[var(--label-2)] mb-1">
                {isFa ? 'عنوان غذا / مکمل' : 'Title'}
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={e => setCustomTitle(e.target.value)}
                placeholder={isFa ? 'مثال: پنیر پروبیوتیک ۵۰ گرم' : 'e.g. Cottage cheese'}
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-black/10 dark:border-white/10 text-[13px] text-[var(--label)] outline-hidden focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--label-2)] mb-1">
                {isFa ? 'پروتئین (گرم)' : 'Protein (g)'}
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={customProtein}
                onChange={e => setCustomProtein(e.target.value)}
                placeholder="25"
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-black/10 dark:border-white/10 text-[13px] text-[var(--label)] outline-hidden focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--label-2)] mb-1">
                {isFa ? 'کراتین (گرم)' : 'Creatine (g)'}
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={customCreatine}
                onChange={e => setCustomCreatine(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-black/10 dark:border-white/10 text-[13px] text-[var(--label)] outline-hidden focus:border-amber-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-1">
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="px-3 py-1.5 rounded-lg text-[12px] font-medium text-[var(--label-2)] hover:bg-[var(--surface)]"
            >
              {isFa ? 'انصراف' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-black font-bold text-[12px] shadow-xs cursor-pointer transition-colors"
            >
              {isFa ? 'افزودن به لاگ امروز' : 'Add to today'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
