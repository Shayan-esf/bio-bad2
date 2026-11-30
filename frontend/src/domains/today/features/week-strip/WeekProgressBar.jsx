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
      <div className="mb-3.5 rounded-2xl bg-blue-500/[0.07] p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
          <span className="font-semibold text-[var(--label-2)]">
            {isFa ? 'پیشرفت برنامه هفتگی' : t('Weekly Progress')}
          </span>
          <span className="font-black text-[var(--label)]">
            {isFa
              ? `${toPersianDigits(doneThisWeek)} از ${toPersianDigits(plannedPerWeek)} جلسه (${toPersianDigits(weekGoalPct)}٪)`
              : `${doneThisWeek} of ${plannedPerWeek} sessions (${weekGoalPct}%)`}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={isFa ? 'پیشرفت برنامه هفتگی' : 'Weekly Progress'}
          aria-valuenow={Math.max(0, Math.min(100, weekGoalPct))}
          className="h-2 w-full overflow-hidden rounded-full bg-blue-950/10 dark:bg-blue-100/15"
        >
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
