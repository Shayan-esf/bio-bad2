import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardHeader from '@shared/ui/CardHeader.jsx'

export function CaffeineStatsOverviewCard({ periodStats, isFa = true }) {
  if (!periodStats) return null
  const num = n => (isFa ? toPersianDigits(String(n)) : String(n))

  return (
    <section className="card coffee p-4">
      <CardHeader title={isFa ? 'آمار ۳۰ روزه' : '30-Day Stats'} icon="trophy" tone="coffee" size="sm" className="!mb-3" />

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {t("Window Adherence")}
          </div>
          <div className="mt-1 text-sm font-black tabular-nums text-emerald-600 dark:text-emerald-400">
            {num(periodStats.adherencePct)}٪
          </div>
        </div>

        <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {t("Avg per Drink")}
          </div>
          <div className="mt-1 text-sm font-black tabular-nums text-[#A77450]">
            {num(periodStats.avgPerDrinkMg)} mg
          </div>
        </div>

        <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {t("Peak Single Day")}
          </div>
          <div className="mt-1 text-sm font-black tabular-nums text-(--label)">
            {num(periodStats.peakMg)} mg
          </div>
        </div>

        <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {t("Zero-Caffeine Days")}
          </div>
          <div className="mt-1 text-sm font-black tabular-nums text-(--label)">
            {num(periodStats.zeroDays)} {t("days")}
          </div>
        </div>
      </div>
    </section>
  )
}
