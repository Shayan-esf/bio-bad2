import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { formatWaterVolume } from '@domains/nutrition/lib/hydration/hydration-model.js'

export function HydrationWeeklyChartCard({
  weeklyTrend,
  streak,
  selectedIso,
  onSelectIso,
  isFa,
}) {
  const maxVal = Math.max(
    2500,
    ...weeklyTrend.days.map(d => Math.max(d.total, d.target))
  )

  return (
    <section className="card blue mb-4 p-4" data-tone="blue">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <CardIcon name="chart" tone="blue" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'روند ۷ روز اخیر' : 'Past 7 Days Trend'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa ? 'برای مشاهدهٔ جزئیات هر روز، روی ستون آن بزن' : 'Tap any bar to inspect that day'}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-sky-500/12 px-2.5 py-1 text-[11px] font-extrabold tabular-nums text-sky-700 dark:text-sky-300">
          {isFa ? `پایبندی ${toPersianDigits(weeklyTrend.adherencePct)}٪` : `${weeklyTrend.adherencePct}% met`}
        </span>
      </div>

      {/* 3 KPI Tiles */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-black/5 bg-(--surface-2) p-2.5 text-center dark:border-white/5">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'میانگین ۷ روز' : '7d Average'}
          </div>
          <div className="mt-1 text-sm font-black tabular-nums text-(--label)">
            {formatWaterVolume(weeklyTrend.avgDailyMl, isFa)}
          </div>
        </div>
        <div className="rounded-xl border border-black/5 bg-(--surface-2) p-2.5 text-center dark:border-white/5">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'استریک فعلی' : 'Current Streak'}
          </div>
          <div className="mt-1 flex items-center justify-center gap-1 text-sm font-black tabular-nums text-emerald-600 dark:text-emerald-400">
            <Icon name="flame" size={13} />
            <span>
              {toPersianDigits(streak)} {isFa ? 'روز' : 'd'}
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-black/5 bg-(--surface-2) p-2.5 text-center dark:border-white/5">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'روزهای کامل' : 'Goals Met'}
          </div>
          <div className="mt-1 text-sm font-black tabular-nums text-sky-600 dark:text-sky-400">
            {isFa
              ? `${toPersianDigits(weeklyTrend.metDaysCount)} از ۷`
              : `${weeklyTrend.metDaysCount}/7`}
          </div>
        </div>
      </div>

      {/* 7-Day Interactive Bars */}
      <div className="grid h-32 grid-cols-7 items-end gap-2 border-b border-black/5 pb-2 pt-3 dark:border-white/10">
        {weeklyTrend.days.map(d => {
          const barH = Math.max(6, Math.round((d.total / maxVal) * 86))
          const isSelected = d.date === selectedIso
          const barColor = isSelected
            ? 'bg-sky-600'
            : d.isMet
              ? 'bg-emerald-500/80'
              : d.isDeficit && d.total > 0
                ? 'bg-amber-500/75'
                : d.total > 0
                  ? 'bg-sky-500/50'
                  : 'bg-black/10 dark:bg-white/10'

          return (
            <button
              key={d.date}
              type="button"
              onClick={() => onSelectIso(d.date)}
              className="flex cursor-pointer flex-col items-center gap-1 border-0 bg-transparent p-0"
            >
              <span className="text-[9.5px] font-bold tabular-nums text-(--label-2)">
                {d.total > 0 ? toPersianDigits((d.total / 1000).toFixed(1).replace('.0', '')) : '۰'}
              </span>
              <div
                className={`w-full max-w-[26px] rounded-t-lg transition-all duration-200 ${barColor}`}
                style={{ height: barH }}
              />
              <span
                className={`text-[10px] tabular-nums ${
                  isSelected
                    ? 'font-black text-sky-600 dark:text-sky-400'
                    : 'font-semibold text-(--label-2)'
                }`}
              >
                {toPersianDigits(d.dayNum)}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-2.5 flex items-center justify-center gap-4 text-[10.5px] text-(--label-2)">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          {isFa ? 'هدف کامل' : 'Goal met'}
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-sky-500/60" />
          {isFa ? 'در مسیر' : 'Partial'}
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          {isFa ? 'کم‌آب' : 'Deficit'}
        </span>
      </div>
    </section>
  )
}
