import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ProfileBox } from './ProfileShared.jsx'

/**
 * Yearly Training History card (mirrors GymMane's _year widget):
 * - 3 hero metrics (Workouts, Lifted volume, Active months / 12)
 * - 12-month animated vertical bar chart highlighting the current month
 * - Best month footer
 */
export default function YearlyHistoryCard({
  stats,
  onOpenHistory,
  isFa = true,
}) {
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))
  const {
    sessionsThisYear,
    liftedYearSpan,
    monthsTrainedThisYear,
    sessionsByMonth,
    peakMonthCount,
    currentMonth,
    monthInitials,
    bestMonthName,
    totalSessions,
  } = stats

  return (
    <ProfileBox
      title={isFa ? 'تاریخچهٔ سال' : 'Year in review'}
      count={totalSessions > 0 ? fmt(totalSessions) : null}
      onMore={totalSessions > 0 ? onOpenHistory : null}
      moreLabel={isFa ? 'مشاهده همه' : 'See all'}
      glowColor="rgba(249, 115, 22, 0.14)"
    >
      {/* Top 3 Hero Stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1">
            <span className="text-[25px] font-black text-[var(--label)] leading-none tabular-nums">
              {fmt(sessionsThisYear)}
            </span>
          </div>
          <div className="mt-1.5 text-[10px] font-bold text-[var(--label-3)] truncate">
            {isFa ? 'تمرین امسال' : 'WORKOUTS'}
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-baseline gap-1">
            <span className="text-[25px] font-black text-[var(--label)] leading-none tabular-nums">
              {liftedYearSpan.value}
            </span>
            <span className="text-[11.5px] font-bold text-[var(--label-2)]">
              {liftedYearSpan.unit}
            </span>
          </div>
          <div className="mt-1.5 text-[10px] font-bold text-[var(--label-3)] truncate">
            {isFa ? 'حجم کل' : 'LIFTED'}
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex items-baseline gap-0.5">
            <span className="text-[25px] font-black text-[var(--label)] leading-none tabular-nums">
              {fmt(monthsTrainedThisYear)}
            </span>
            <span className="text-[12px] font-bold text-[var(--label-3)] tabular-nums">
              /{fmt(12)}
            </span>
          </div>
          <div className="mt-1.5 text-[10px] font-bold text-[var(--label-3)] truncate">
            {isFa ? 'ماه‌های فعال' : 'MONTHS'}
          </div>
        </div>
      </div>

      {/* 12-Month Bar Chart */}
      <div className="mt-5">
        <div className="h-[62px] flex items-end gap-[5px]">
          {sessionsByMonth.map((count, idx) => {
            const monthNum = idx + 1
            const isCurrent = monthNum === currentMonth
            const ratio = peakMonthCount > 0 ? count / peakMonthCount : 0
            const barHeight = Math.round(7 + 54 * ratio)

            return (
              <button
                key={monthNum}
                type="button"
                disabled={count === 0}
                onClick={count > 0 ? onOpenHistory : undefined}
                title={`${stats.monthNames[idx]}: ${fmt(count)}`}
                className="flex-1 h-full flex items-end justify-center group disabled:cursor-default cursor-pointer"
              >
                <div
                  style={{ height: `${barHeight}px` }}
                  className={`w-full rounded-[6px] transition-all duration-500 ${
                    isCurrent
                      ? 'bg-[#F97316] shadow-[0_3px_10px_rgba(249,115,22,0.35)]'
                      : count > 0
                        ? 'bg-[var(--label-2)]/70 group-hover:bg-[var(--label)]'
                        : 'bg-black/[0.06] dark:bg-white/[0.08]'
                  }`}
                />
              </button>
            )
          })}
        </div>

        {/* Month Labels */}
        <div className="mt-2 flex items-center gap-[5px]">
          {monthInitials.map((lbl, idx) => {
            const isCurrent = idx + 1 === currentMonth
            return (
              <span
                key={idx}
                className={`flex-1 text-center text-[9.5px] font-bold ${
                  isCurrent ? 'text-[var(--label)]' : 'text-[var(--label-3)]'
                }`}
              >
                {lbl}
              </span>
            )
          })}
        </div>
      </div>

      {/* Best Month Footer */}
      {bestMonthName && (
        <div className="mt-4 pt-3 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center gap-1.5 text-[12px]">
          <span className="font-medium text-[var(--label-3)]">
            {isFa ? 'بهترین ماه' : 'Best month'} ·
          </span>
          <span className="font-extrabold text-[var(--label)]">{bestMonthName}</span>
        </div>
      )}
    </ProfileBox>
  )
}
