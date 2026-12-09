import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ProfileBox } from './ProfileShared.jsx'

/**
 * Weekly Goal & Streak Card:
 * - Streak badge + Weekly progress denominator (e.g. ۳ / ۴ جلسه)
 * - Segmented pill progress bar
 * - 7-day strip (Sat..Fri) highlighting trained days & today
 */
export default function WeeklyStreakCard({
  streak = 0,
  weeklyProgress,
  onOpenWorkout,
  isFa = true,
}) {
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))
  const { days = [], doneCount = 0, goalCount = 4 } = weeklyProgress || {}
  const goalMet = doneCount >= goalCount
  const segCount = Math.max(goalCount, 7)
  const filledSegs = Math.min(segCount, Math.round((doneCount / Math.max(1, goalCount)) * segCount))

  return (
    <ProfileBox
      title={isFa ? 'استمرار و هدف هفتگی' : 'Streak & Weekly Goal'}
      onMore={onOpenWorkout}
      moreLabel={isFa ? 'شروع تمرین' : 'Train'}
      glowColor="rgba(34, 197, 94, 0.14)"
    >
      {/* Top Hero Row */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[30px] font-black text-[var(--label)] leading-none tabular-nums">
              {fmt(doneCount)}
            </span>
            <span className="text-[14px] font-semibold text-[var(--label-3)] tabular-nums">
              / {fmt(goalCount)} {isFa ? 'جلسه این هفته' : 'this week'}
            </span>
          </div>
          <div className="mt-1.5 text-[11px] font-semibold text-[var(--label-2)]">
            {goalMet
              ? (isFa ? 'هدف هفتگی با موفقیت تکمیل شد!' : 'Weekly target reached!')
              : (isFa
                  ? `${fmt(goalCount - doneCount)} جلسه تا تکمیل هدف هفته`
                  : `${goalCount - doneCount} more to hit weekly goal`)}
          </div>
        </div>

        {/* Streak Pill */}
        <div
          className={`shrink-0 px-2.5 py-1.5 rounded-full flex items-center gap-1.5 text-[11.5px] font-extrabold ${
            streak > 0
              ? 'bg-[#EAF9F1] dark:bg-emerald-500/15 text-[#15803D] dark:text-emerald-300'
              : 'bg-[var(--surface-3)] text-[var(--label-2)]'
          }`}
        >
          <Icon name="flame" style={{ fontSize: 13 }} />
          <span className="tabular-nums">
            {isFa ? `${fmt(streak)} روز زنجیره` : `${streak}d streak`}
          </span>
        </div>
      </div>

      {/* Segmented Pill Progress Bar (Ever Health Design System standard) */}
      <div className="mt-3.5 flex items-center gap-1.5">
        {Array.from({ length: segCount }, (_, i) => (
          <div
            key={i}
            className={`h-2 flex-1 rounded-full transition-colors duration-300 ${
              i < filledSegs
                ? 'bg-[#22C55E]'
                : 'bg-black/[0.07] dark:bg-white/[0.1]'
            }`}
          />
        ))}
      </div>

      {/* 7-Day Strip */}
      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {days.map((d, i) => (
          <div
            key={d.iso || i}
            className={`rounded-2xl py-2 flex flex-col items-center gap-1.5 border transition-colors ${
              d.isToday
                ? 'bg-[var(--surface-card)] border-[#0284C7]/35 shadow-2xs'
                : 'bg-[var(--surface-card)]/60 border-black/[0.03] dark:border-white/[0.05]'
            }`}
          >
            <span
              className={`text-[10.5px] font-bold ${
                d.isToday ? 'text-[#0284C7]' : 'text-[var(--label-3)]'
              }`}
            >
              {d.label}
            </span>
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center ${
                d.trained
                  ? 'bg-[#22C55E] text-white shadow-[0_2px_8px_rgba(34,197,94,0.35)]'
                  : d.isToday
                    ? 'border-2 border-dashed border-[#0284C7]/50'
                    : 'bg-black/[0.05] dark:bg-white/[0.07]'
              }`}
            >
              {d.trained && <Icon name="check" style={{ fontSize: 12 }} />}
            </span>
          </div>
        ))}
      </div>
    </ProfileBox>
  )
}
