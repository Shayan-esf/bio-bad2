import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { TEMPTATION_ITEMS, calcTotalCounts } from '@domains/nutrition/lib/temptations/temptations-model.js'

export default function TemptationsAllTimeStatsCard({ allLogs = [] }) {
  const counts = calcTotalCounts(allLogs)

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-colors dark:border-white/10 dark:bg-slate-900/60 sm:p-5">
      {/* Header */}
      <div className="mb-3.5 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-white/5">
        <h2 className="text-base font-black text-slate-800 dark:text-slate-100 sm:text-lg">
          تجربه‌های تاکنون
        </h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300">
          تعداد کل: {toPersianDigits(counts.totalCount)}
        </span>
      </div>

      {/* 2-Column Stats Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {TEMPTATION_ITEMS.map(item => {
          const itemCount = counts[item.id] || 0
          return (
            <div
              key={item.id}
              className="flex min-h-[72px] flex-col justify-between rounded-xl bg-slate-50/80 p-3 transition-colors dark:bg-white/5 sm:p-3.5"
            >
              {/* Item Title */}
              <div className="flex items-center gap-1.5">
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 sm:text-sm">
                  {item.label}
                </span>
              </div>

              {/* Item Count */}
              <div className="mt-2 flex items-baseline justify-end">
                <span className="text-base font-black text-slate-800 dark:text-slate-100 sm:text-lg">
                  {toPersianDigits(itemCount)}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
