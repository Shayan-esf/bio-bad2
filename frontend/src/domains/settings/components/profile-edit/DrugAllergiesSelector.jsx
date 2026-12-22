import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { DRUG_ALLERGY_OPTIONS } from '@shared/lib/profile/health-options.js'

export default function DrugAllergiesSelector({
  selected = [],
  onChange,
  otherText = '',
  onOtherTextChange,
  title = 'حساسیت‌های دارویی',
  subtitle = 'گروه‌های دارویی که به آن‌ها حساسیت دارید را مشخص کنید.',
}) {
  const currentSelected = Array.isArray(selected) ? selected : []
  const isNoneSelected = currentSelected.includes('none')
  const isOtherSelected = currentSelected.includes('other')

  const toggleOption = (id) => {
    if (!onChange) return

    if (id === 'none') {
      onChange(isNoneSelected ? [] : ['none'])
      return
    }

    const withoutNone = currentSelected.filter(item => item !== 'none')
    if (withoutNone.includes(id)) {
      onChange(withoutNone.filter(item => item !== id))
    } else {
      onChange([...withoutNone, id])
    }
  }

  const noneOption = DRUG_ALLERGY_OPTIONS.find(o => o.id === 'none')
  const regularOptions = DRUG_ALLERGY_OPTIONS.filter(o => o.id !== 'none')

  return (
    <div className="space-y-3.5 text-start" dir="rtl">
      {title && (
        <div>
          <h3 className="text-[15px] font-black text-[var(--label)]">{title}</h3>
          {subtitle && (
            <p className="text-[11.5px] text-[var(--label-2)] mt-0.5">{subtitle}</p>
          )}
        </div>
      )}

      {noneOption && (
        <div
          role="button"
          tabIndex={0}
          onClick={() => toggleOption('none')}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleOption('none') } }}
          className={`p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
            isNoneSelected
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-950 dark:text-emerald-200 shadow-sm'
              : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-3)]'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                isNoneSelected
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'border-slate-300 dark:border-white/20 bg-white dark:bg-white/5'
              }`}
            >
              {isNoneSelected && <Icon name="check" style={{ fontSize: 13 }} />}
            </div>
            <div className="min-w-0">
              <span className="text-[13.5px] font-black block truncate">{noneOption.labelFa}</span>
              {noneOption.descFa && (
                <span className="text-[10.5px] text-[var(--label-2)] block truncate">{noneOption.descFa}</span>
              )}
            </div>
          </div>
          {isNoneSelected && (
            <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 shrink-0">
              بسته شده
            </span>
          )}
        </div>
      )}

      {!isNoneSelected ? (
        <div className="space-y-2 max-h-80 overflow-y-auto pe-1">
          {regularOptions.map(opt => {
            const active = currentSelected.includes(opt.id)
            return (
              <div
                key={opt.id}
                role="button"
                tabIndex={0}
                onClick={() => toggleOption(opt.id)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleOption(opt.id) } }}
                className={`p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                  active
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-950 dark:text-rose-100'
                    : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-3)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                      active
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'border-slate-300 dark:border-white/20 bg-white dark:bg-white/5'
                    }`}
                  >
                    {active && <Icon name="check" style={{ fontSize: 13 }} />}
                  </div>
                  <div className="min-w-0">
                    <span className="text-[13px] font-black block truncate">{opt.labelFa}</span>
                    {opt.descFa && (
                      <span className="text-[10.5px] text-[var(--label-2)] block truncate">{opt.descFa}</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}

          {isOtherSelected && (
            <div className="pt-2 pb-1 space-y-1.5 bg-rose-50/50 dark:bg-rose-950/20 p-3 rounded-2xl border border-rose-200/60 dark:border-rose-900/40">
              <label className="text-[12px] font-bold text-rose-900 dark:text-rose-200 block">
                نام داروی حساسیت‌زا را بنویسید (با ویرگول جدا کنید):
              </label>
              <input
                type="text"
                value={otherText}
                onChange={e => onOtherTextChange?.(e.target.value)}
                placeholder="مثلاً: کلیندامایسین، استامینوفن، لیدوکائین..."
                className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-black/10 dark:border-white/10 text-[13px] font-medium text-[var(--label)] outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all"
              />
            </div>
          )}
        </div>
      ) : (
        <div className="p-3 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 text-[11.5px] text-[var(--label-2)] flex items-center gap-2">
          <Icon name="info" style={{ fontSize: 13 }} className="text-emerald-600 shrink-0" />
          <span>با انتخاب «حساسیت دارویی ندارم»، فهرست بسته شده است.</span>
        </div>
      )}
    </div>
  )
}
