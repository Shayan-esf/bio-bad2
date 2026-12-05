import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'

export function CaffeineStatsOverviewCard({ periodStats, isFa = true }) {
  if (!periodStats) return null
  const num = n => (isFa ? toPersianDigits(String(n)) : String(n))

  return (
    <section className="card coffee p-4">
      <div className="mb-3 flex items-center gap-2.5">
        <CardIcon name="trophy" tone="coffee" size="sm" />
        <div>
          <h3 className="m-0 text-sm font-black text-(--label)">
            {isFa ? 'آمار و رکوردهای ۳۰ روز اخیر' : '30-Day Stats & Records'}
          </h3>
          <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
            {isFa
              ? `بر اساس ${num(periodStats.loggedDays)} روز ثبت‌شده`
              : `Based on ${periodStats.loggedDays} logged days`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {isFa ? 'پایبندی به سقف و کات‌آف' : 'Window Adherence'}
          </div>
          <div className="mt-1 text-sm font-black tabular-nums text-emerald-600 dark:text-emerald-400">
            {num(periodStats.adherencePct)}٪
          </div>
        </div>

        <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {isFa ? 'میانگین هر نوبت' : 'Avg per Drink'}
          </div>
          <div className="mt-1 text-sm font-black tabular-nums text-[#A77450]">
            {num(periodStats.avgPerDrinkMg)} mg
          </div>
        </div>

        <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {isFa ? 'بیشترین مصرف یک روز' : 'Peak Single Day'}
          </div>
          <div className="mt-1 text-sm font-black tabular-nums text-(--label)">
            {num(periodStats.peakMg)} mg
          </div>
        </div>

        <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {isFa ? 'روزهای پاکِ بدون کافئین' : 'Zero-Caffeine Days'}
          </div>
          <div className="mt-1 text-sm font-black tabular-nums text-(--label)">
            {num(periodStats.zeroDays)} {isFa ? 'روز' : 'days'}
          </div>
        </div>
      </div>
    </section>
  )
}
