import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function Glp1ProteinProgress({ grams, target }) {
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="text-xs font-semibold text-(--label-2)">پروتئین ثبت‌شده امروز</span>
        <span className="text-sm font-bold tabular-nums text-(--label)">
          {toPersianDigits(grams)}{target ? ` از ${toPersianDigits(target)}` : ''} گرم
        </span>
      </div>
      {target > 0 && (
        <div
          role="progressbar"
          aria-label="پروتئین ثبت‌شده امروز"
          aria-valuenow={Math.min(grams, target)}
          aria-valuemax={target}
          aria-valuetext={`${toPersianDigits(grams)} از ${toPersianDigits(target)} گرم`}
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-blue-500/15"
        >
          <div className="h-full rounded-full bg-blue-600 dark:bg-blue-400" style={{ width: `${Math.min(100, (grams / target) * 100)}%` }} />
        </div>
      )}
    </div>
  )
}
