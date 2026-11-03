import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function WeekProgressBar({
  isFa,
  plannedPerWeek,
  doneThisWeek,
  weekGoalPct,
}) {
  return (
    plannedPerWeek > 0 && (
      <div className="mb-3.5 p-2.5 rounded-xl bg-gradient-to-r from-[var(--surface-2)] to-[var(--surface-3)]/40 border border-black/5 dark:border-white/5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--label-2)]">
            {isFa ? 'پیشرفت برنامه هفتگی' : t('Weekly Progress')}
          </span>
          <span className="font-black text-[var(--label)]">
            {isFa
              ? `${toPersianDigits(doneThisWeek)} از ${toPersianDigits(plannedPerWeek)} جلسه (${toPersianDigits(weekGoalPct)}٪)`
              : `${doneThisWeek} of ${plannedPerWeek} sessions (${weekGoalPct}%)`}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
          <div
            className={`h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none ${
              doneThisWeek >= plannedPerWeek
                ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.35)]'
                : 'bg-gradient-to-r from-[#155dfc] via-blue-500 to-indigo-500 shadow-[0_0_8px_rgba(21,93,252,0.3)]'
            }`}
            style={{ width: `${weekGoalPct}%` }}
          />
        </div>
      </div>
    )
  )
}