import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { DAILY_MAX_SCORE } from '@domains/nutrition/lib/temptations/temptations-model.js'

export default function TemptationsTodayStatusCard({ todayLogs = [], todayScore = 0 }) {
  const count = todayLogs.length
  const pct = Math.min(100, Math.max(0, Math.round((todayScore / DAILY_MAX_SCORE) * 100)))

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-colors dark:border-white/10 dark:bg-slate-900/60 sm:p-5">
      {/* Header */}
      <div className="mb-3.5 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-white/5">
        <h2 className="text-base font-black text-slate-800 dark:text-slate-100 sm:text-lg">
          وضعیت امروز
        </h2>
      </div>

      {/* 2-Column Status Box */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Right (in RTL): Entries Count */}
        <div className="flex flex-col justify-between rounded-xl bg-slate-50/80 p-3.5 dark:bg-white/5 sm:p-4">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            تعداد ثبت‌های امروز
          </span>
          <span className="mt-3 text-2xl font-black text-slate-800 dark:text-slate-100 sm:text-3xl">
            {toPersianDigits(count)}
          </span>
        </div>

        {/* Left (in RTL): Today Score with Progress Bar */}
        <div className="flex flex-col justify-between rounded-xl bg-slate-50/80 p-3.5 dark:bg-white/5 sm:p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              امتیاز امروز
            </span>
          </div>

          <div className="mt-3">
            <div className="mb-1.5 flex items-baseline justify-end gap-1">
              <span className="text-xl font-black text-slate-800 dark:text-slate-100 sm:text-2xl">
                {toPersianDigits(todayScore)}
              </span>
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                / {toPersianDigits(DAILY_MAX_SCORE)}
              </span>
            </div>

            {/* Score progress bar */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-teal-600 transition-all duration-500 dark:bg-teal-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
