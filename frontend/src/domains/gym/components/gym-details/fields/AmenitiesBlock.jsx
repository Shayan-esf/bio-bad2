import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Block } from '../GymDetailsPrimitives.jsx'
import { PREDEFINED_AMENITIES_CATALOG } from '@data/admin/admin-labels.js'

export default function AmenitiesBlock({
  currentFeatures,
  toggleAmenity,
  customAmenity,
  setCustomAmenity,
  handleAddCustomAmenity,
  removeCustomAmenity,
}) {
  return (
    <Block
      icon="sparkles"
      title="امکانات و خدمات قابل پشتیبانی مجموعه"
      hint="چک‌لیست استانداردهای سالن؛ امکانات انتخاب‌شده با آیکون اختصاصی در پروفایل باشگاه نمایش داده می‌شوند."
      tone="amber"
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PREDEFINED_AMENITIES_CATALOG.map(item => {
            const checked = currentFeatures.includes(item.name)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleAmenity(item.name)}
                aria-pressed={checked}
                className={`p-2.5 rounded-xl border text-start flex items-center gap-2 cursor-pointer transition-all ${
                  checked
                    ? 'border-amber-500/50 bg-amber-500/15 text-[var(--label)] shadow-xs'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:border-[var(--sep)]/80 hover:bg-[var(--surface-3)]'
                }`}
              >
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  checked ? 'bg-amber-500 text-stone-950 font-bold' : 'bg-[var(--surface-3)] text-[var(--label-3)]'
                }`}>
                  <Icon name={item.icon} size={13} />
                </span>
                <span className="text-[11px] font-bold truncate flex-1">{item.name}</span>
                {checked && <Icon name="check" size={12} className="text-amber-600 dark:text-amber-400 shrink-0" />}
              </button>
            )
          })}
        </div>

        {/* Custom Amenities tags */}
        <div className="pt-2 border-t border-[var(--sep)] space-y-2">
          <label className="block text-[10px] font-bold text-[var(--label-2)]">امکانات اختصاصی اضافه شده</label>
          <div className="flex flex-wrap gap-1.5">
            {currentFeatures
              .filter(f => !PREDEFINED_AMENITIES_CATALOG.some(c => c.name === f))
              .map((f, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[10.5px] font-bold text-[var(--label)]"
                >
                  <span>{f}</span>
                  <button
                    type="button"
                    onClick={() => removeCustomAmenity(f)}
                    aria-label={`حذف ${f}`}
                    className="text-[var(--label-3)] hover:text-rose-500 cursor-pointer"
                  >
                    <Icon name="xmark" size={11} />
                  </button>
                </span>
              ))}
          </div>

          <div className="flex items-center gap-2 mt-1">
            <input
              type="text"
              value={customAmenity}
              onChange={e => setCustomAmenity(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddCustomAmenity(e)
                }
              }}
              placeholder="افزودن امکان دلخواه جدید (تایپ و اینتر)..."
              className="flex-1 px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-amber-500/50"
            />
            <button
              type="button"
              onClick={handleAddCustomAmenity}
              className="px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold text-xs hover:bg-amber-500/25 cursor-pointer flex items-center gap-1"
            >
              <Icon name="plus" size={12} />
              <span>افزودن</span>
            </button>
          </div>
        </div>
      </div>
    </Block>
  )
}