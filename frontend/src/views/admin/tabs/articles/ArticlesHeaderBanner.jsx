import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ArticlesHeaderBanner({
  articles,
  cmsCount,
  inAppCount,
  totalViews,
  viewMode,
  inAppPageFilter,
  openFormModal,
}) {
  return (
    <section className="rounded-3xl p-5 bg-gradient-to-br from-indigo-500/[0.08] via-[var(--surface-1)] to-[var(--surface-1)] border border-black/8 dark:border-white/8 shadow-xs">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-black/5 dark:border-white/5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <Icon name="note" size={16} />
            </span>
            <h2 className="text-lg font-black text-[var(--label)] m-0">
              مرکز محتوا و پایگاه دانش (CMS)
            </h2>
          </div>
          <p className="text-xs text-[var(--label-2)] m-0 leading-relaxed max-w-2xl">
            انتشار مقالات علمی، پادکست‌های صوتی و کاروسل‌های آموزشی انتهای صفحات فیزیولوژیک (آمادگی، خواب، تغذیه، کافئین و هیدراتاسیون).
          </p>
        </div>

        <button
          type="button"
          onClick={() => openFormModal(null, viewMode === 'in_app' ? (inAppPageFilter !== 'all' ? inAppPageFilter : 'readiness') : 'article')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--ink-primary,#0a090a)] dark:bg-white text-white dark:text-black font-bold text-xs shadow-md hover:opacity-95 active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <Icon name="plus" size={14} />
          <span>{viewMode === 'in_app' ? 'افزودن آموزش جدید به صفحه' : 'انتشار محتوای جدید'}</span>
        </button>
      </div>

      {/* KPI Tiles Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-4">
        <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/4 dark:border-white/4 text-center">
          <span className="text-[11px] font-semibold text-[var(--label-3)] block mb-0.5">کل محتواها</span>
          <span className="text-base font-black text-[var(--label)] tabular-nums">
            {toPersianDigits(articles.length)}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/4 dark:border-white/4 text-center">
          <span className="text-[11px] font-semibold text-[var(--label-3)] block mb-0.5">مقالات و پادکست‌ها</span>
          <span className="text-base font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
            {toPersianDigits(cmsCount)}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/4 dark:border-white/4 text-center">
          <span className="text-[11px] font-semibold text-[var(--label-3)] block mb-0.5">آموزش‌های پایین صفحات</span>
          <span className="text-base font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
            {toPersianDigits(inAppCount)}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/4 dark:border-white/4 text-center">
          <span className="text-[11px] font-semibold text-[var(--label-3)] block mb-0.5">مجموع بازدیدها</span>
          <span className="text-base font-black text-sky-600 dark:text-sky-400 tabular-nums">
            {toPersianDigits(totalViews)}
          </span>
        </div>
      </div>
    </section>
  )
}