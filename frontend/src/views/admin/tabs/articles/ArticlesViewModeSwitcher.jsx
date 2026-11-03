import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ArticlesViewModeSwitcher({
  viewMode,
  setViewMode,
  cmsCount,
  inAppCount,
  articles,
}) {
  return (
    <div className="flex items-center justify-between gap-3 flex-wrap">
      <div className="flex items-center p-1 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
        <button
          type="button"
          onClick={() => setViewMode('cms')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'cms'
              ? 'bg-[var(--surface-1)] text-[var(--label)] shadow-xs font-black'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="note" size={13} />
          <span>مقالات و پادکست‌های جامع</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-black/5 dark:bg-white/10 tabular-nums">
            {toPersianDigits(cmsCount)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('in_app')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'in_app'
              ? 'bg-[var(--surface-1)] text-[var(--label)] shadow-xs font-black'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="heart" size={13} className="text-emerald-500" />
          <span>آموزش‌های پایین صفحات (In-App)</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-black/5 dark:bg-white/10 tabular-nums">
            {toPersianDigits(inAppCount)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('all')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'all'
              ? 'bg-[var(--surface-1)] text-[var(--label)] shadow-xs font-black'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          <span>همه</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-black/5 dark:bg-white/10 tabular-nums">
            {toPersianDigits(articles.length)}
          </span>
        </button>
      </div>

      {/* Quick Add Button in sub-tab context */}
      {viewMode === 'in_app' && (
        <span className="text-xs text-[var(--label-3)] font-semibold hidden md:inline-block">
          مدیریت محتوای کاروسل کارت‌های ReadinessBlogCard و سایر صفحات
        </span>
      )}
    </div>
  )
}