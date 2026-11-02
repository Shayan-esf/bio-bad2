import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ChangelogKpis({ totalReleases, activeRelease, totalAddedFeatures, totalComingFeatures }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
        <div className="flex items-center gap-2 text-[var(--label-3)] text-xs font-bold mb-1">
          <Icon name="sparkles" size={14} className="text-sky-500" />
          <span>نسخه‌های ثبت‌شده</span>
        </div>
        <div className="text-xl font-black text-[var(--label)]">
          {toPersianDigits(totalReleases)}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
        <div className="flex items-center gap-2 text-[var(--label-3)] text-xs font-bold mb-1">
          <Icon name="check" size={14} className="text-emerald-500" />
          <span>نسخه فعال فعلی</span>
        </div>
        <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
          {activeRelease ? toPersianDigits(activeRelease.version) : '—'}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
        <div className="flex items-center gap-2 text-[var(--label-3)] text-xs font-bold mb-1">
          <Icon name="star" size={14} className="text-amber-500" />
          <span>امکانات اضافه‌شده</span>
        </div>
        <div className="text-xl font-black text-[var(--label)]">
          {toPersianDigits(totalAddedFeatures)} مورد
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
        <div className="flex items-center gap-2 text-[var(--label-3)] text-xs font-bold mb-1">
          <Icon name="activity" size={14} className="text-purple-500" />
          <span>نقشه راه و به‌زودی</span>
        </div>
        <div className="text-xl font-black text-purple-600 dark:text-purple-400">
          {toPersianDigits(totalComingFeatures)} قابلیت
        </div>
      </div>
    </div>
  )
}
