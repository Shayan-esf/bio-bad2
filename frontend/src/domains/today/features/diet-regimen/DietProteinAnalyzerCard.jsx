import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function DietProteinAnalyzerCard({
  dayTotals,
  targetProtein,
  proteinProgress,
  proteinGap,
  onFixGap,
}) {
  return (
    <section
      className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 space-y-3"
      data-tone="emerald"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
            <Icon name={proteinGap > 0 ? 'bolt' : 'checkCircle'} size={19} />
          </span>
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-[var(--label)]">پوشش پروتئین روز</h3>
            <p className="m-0 mt-0.5 text-[11px] font-semibold tabular-nums text-[var(--label-2)]">
              {toPersianDigits(dayTotals.protein)} از {toPersianDigits(targetProtein)} گرم ({toPersianDigits(proteinProgress)}٪)
            </p>
          </div>
        </div>

        {proteinGap > 0 ? (
          <button
            type="button"
            onClick={onFixGap}
            className="flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 text-[11px] font-extrabold text-white transition-colors hover:bg-emerald-700"
          >
            <Icon name="plus" size={13} />
            <span>تامین کسری</span>
          </button>
        ) : (
          <span className="shrink-0 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[10.5px] font-extrabold text-emerald-700 dark:text-emerald-300">
            تکمیل شده
          </span>
        )}
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-emerald-500/12">
        <div
          className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-400"
          style={{ width: `${Math.min(100, proteinProgress)}%` }}
        />
      </div>

      <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
        {proteinGap > 0
          ? `${toPersianDigits(proteinGap)} گرم تا رسیدن به هدف پروتئین امروز باقی مانده است.`
          : 'هدف پروتئین روزانه در وعده‌های این روز به‌طور کامل پوشش داده شده است.'}
      </p>
    </section>
  )
}
