import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function InAppCardsFilterBar({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  totalCards,
  totalPublished,
}) {
  return (
    <section className="rounded-2xl p-3 bg-[var(--surface-1)] border border-black/6 dark:border-white/6 shadow-2xs flex items-center justify-between gap-3 flex-wrap">
      <div className="flex-1 min-w-[200px] relative">
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="جستجو در عنوان، خلاصه و تگ‌های آموزش‌های درون‌برنامه‌ای..."
          className="w-full ps-8 pe-3 py-1.5 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-black/5 dark:border-white/5 outline-none placeholder:text-[var(--label-3)]"
        />
        <span className="absolute start-2.5 top-2 text-[var(--label-3)]">
          <Icon name="magnifier" size={13} />
        </span>
      </div>

      {/* Status Toggle (All / Published / Draft) */}
      <div className="flex items-center gap-1 bg-[var(--surface-2)] p-1 rounded-xl">
        {[
          { id: 'all', label: `همه (${toPersianDigits(totalCards)})` },
          { id: 'published', label: `فعال در اپ (${toPersianDigits(totalPublished)})` },
          { id: 'draft', label: `پیش‌نویس (${toPersianDigits(totalCards - totalPublished)})` },
        ].map(s => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStatusFilter(s.id)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              statusFilter === s.id
                ? 'bg-[var(--surface-1)] text-[var(--label)] shadow-2xs font-black'
                : 'text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </section>
  )
}