import React from 'react'
import CardHeader from '@shared/ui/CardHeader.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  TEMPTATION_ITEMS,
  calcTotalCounts,
  buildWeeklyTemptationTrend,
  calcTemptationInsights,
} from '@domains/nutrition/lib/temptations/temptations-model.js'

export default function TemptationsAllTimeStatsCard({ allLogs = [], todayIso }) {
  const counts = calcTotalCounts(allLogs)
  const maxItemCount = Math.max(1, ...TEMPTATION_ITEMS.map(item => counts[item.id] || 0))
  const weeklyTrend = buildWeeklyTemptationTrend(allLogs, todayIso)
  const insights = calcTemptationInsights(allLogs)

  return (
    <section
      className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 shadow-sm space-y-4"
      data-tone="emerald"
      aria-label="تجربه‌های تاکنون"
    >
      <CardHeader
        title="تجربه‌های تاکنون"
        icon="chart"
        tone="emerald"
        size="sm"
        className="!mb-0"
      />

      {/* 2-Column All-Time KPI Summary */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-emerald-500/[0.06] p-3 text-center">
          <span className="block text-[11px] font-bold text-[var(--label-2)]">مجموع مقاومت</span>
          <strong className="mt-1 block text-xl font-black tabular-nums text-[var(--label)]">
            {toPersianDigits(counts.totalCount)}
          </strong>
        </div>
        <div className="rounded-2xl bg-emerald-500/[0.06] p-3 text-center">
          <span className="block text-[11px] font-bold text-[var(--label-2)]">کالری صرفه‌جویی</span>
          <strong className="mt-1 block text-xl font-black tabular-nums text-emerald-700 dark:text-emerald-300">
            {toPersianDigits(insights.totalSavedKcal)}
          </strong>
        </div>
      </div>

      {/* 7-Day Trend Strip */}
      {todayIso && (
        <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.05] p-3">
          <div className="mb-2.5 flex items-center justify-between text-[11px]">
            <span className="font-extrabold text-[var(--label)]">روند ۷ روز اخیر</span>
            <span className="text-[10.5px] font-semibold text-[var(--label-2)]">امتیاز روزانه از ۶۰</span>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {weeklyTrend.map(day => (
              <div key={day.date} className="flex flex-col items-center gap-1">
                <div className="flex h-14 w-full items-end justify-center rounded-xl bg-[var(--surface-1)] p-1">
                  <div
                    className={`w-full rounded-lg transition-all duration-300 ${
                      day.score > 0
                        ? day.isToday
                          ? 'bg-emerald-600 dark:bg-emerald-400'
                          : 'bg-emerald-500/65 dark:bg-emerald-500/75'
                        : 'bg-emerald-500/12'
                    }`}
                    style={{ height: `${Math.max(14, day.pct)}%` }}
                    title={`${toPersianDigits(day.score)} امتیاز`}
                  />
                </div>
                <span className={`text-[10px] font-bold ${day.isToday ? 'text-emerald-700 dark:text-emerald-300' : 'text-[var(--label-3)]'}`}>
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pattern Insights */}
      {insights.totalResistedCount > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {insights.topItem && (
            <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/70 p-2.5">
              <span className="block text-[10px] font-semibold text-[var(--label-3)]">بیشترین مقاومت</span>
              <strong className="mt-1 block truncate text-[11.5px] font-black text-[var(--label)]">
                {insights.topItem.label}
              </strong>
            </div>
          )}
          {insights.peakWindowLabel && (
            <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/70 p-2.5">
              <span className="block text-[10px] font-semibold text-[var(--label-3)]">ساعت پرچالش</span>
              <strong className="mt-1 block truncate text-[11.5px] font-black text-[var(--label)]">
                {insights.peakWindowLabel}
              </strong>
            </div>
          )}
          {insights.topTrigger && (
            <div className="col-span-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/70 p-2.5 sm:col-span-1">
              <span className="block text-[10px] font-semibold text-[var(--label-3)]">محرک اصلی</span>
              <strong className="mt-1 block truncate text-[11.5px] font-black text-[var(--label)]">
                {insights.topTrigger.label}
              </strong>
            </div>
          )}
        </div>
      )}

      {/* 2-Column Stats Grid */}
      <div className="grid grid-cols-2 gap-2">
        {TEMPTATION_ITEMS.map(item => {
          const itemCount = counts[item.id] || 0
          const barPct = itemCount > 0 ? Math.max(12, Math.round((itemCount / maxItemCount) * 100)) : 0
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/70 p-3"
            >
              {/* Item Title & Count */}
              <div className="flex items-start justify-between gap-1.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    className="size-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate text-[11.5px] font-bold text-[var(--label)]">
                    {item.label}
                  </span>
                </div>
                <span className="shrink-0 text-sm font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                  {toPersianDigits(itemCount)}
                </span>
              </div>

              {/* Relative Bar */}
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-emerald-500/12">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-400"
                  style={{ width: `${barPct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
