import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../../lib/i18n/i18n.js'
import CardIcon from '../../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../../components/ui/Icon.jsx'
import { calcNutritionStats } from '../../../../../lib/nutrition/nutrition.js'

export default function NutritionAnalyticsSection({ nutritionState, targetProtein, currentIso }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [range, setRange] = useState(14) // 7, 14, 30 days
  const [hoveredDay, setHoveredDay] = useState(null)

  const stats = useMemo(() => {
    return calcNutritionStats(nutritionState, targetProtein, currentIso, range)
  }, [nutritionState, targetProtein, currentIso, range])

  const maxProtein = useMemo(() => {
    const highestLogged = Math.max(...stats.days.map(d => d.protein), 0)
    return Math.max(targetProtein * 1.25, highestLogged, 100)
  }, [stats.days, targetProtein])

  return (
    <div className="flex flex-col gap-5">
      {/* KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="card p-3.5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
          <span className="text-[11px] text-[var(--label-2)]">{isFa ? 'میانگین پروتئین' : 'Avg Protein'}</span>
          <div className="my-1 text-[20px] font-extrabold text-[var(--label)]">
            {toPersianDigits(stats.avgProtein)} <span className="text-[12px] font-normal text-[var(--label-3)]">{isFa ? 'گرم/روز' : 'g/day'}</span>
          </div>
          <span className="text-[10px] text-amber-500 font-semibold">{isFa ? `هدف: ${toPersianDigits(targetProtein)} گرم` : `Goal: ${targetProtein}g`}</span>
        </div>

        <div className="card p-3.5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
          <span className="text-[11px] text-[var(--label-2)]">{isFa ? 'نرخ پایبندی به هدف' : 'Adherence Rate'}</span>
          <div className="my-1 text-[20px] font-extrabold text-emerald-500">
            {toPersianDigits(stats.adherencePct)}٪
          </div>
          <span className="text-[10px] text-[var(--label-3)]">
            {isFa ? `${toPersianDigits(stats.successDaysCount)} از ${toPersianDigits(stats.daysCount)} روز موفق` : `${stats.successDaysCount} of ${stats.daysCount} days`}
          </span>
        </div>

        <div className="card p-3.5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
          <span className="text-[11px] text-[var(--label-2)]">{isFa ? 'زنجیره پیوسته کراتین' : 'Creatine Streak'}</span>
          <div className="my-1 text-[20px] font-extrabold text-blue-500 flex items-center gap-1">
            <span>{toPersianDigits(stats.creatineStreak)}</span>
            <span className="text-[12px] font-normal text-[var(--label-3)]">{isFa ? 'روز' : 'days'}</span>
          </div>
          <span className="text-[10px] text-[var(--label-3)]">{isFa ? 'مصرف مداوم روزانه' : 'Consecutive days'}</span>
        </div>

        <div className="card p-3.5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col justify-between">
          <span className="text-[11px] text-[var(--label-2)]">{isFa ? 'مجموع پروتئین دوره' : 'Total Protein'}</span>
          <div className="my-1 text-[20px] font-extrabold text-[var(--label)]">
            {toPersianDigits(Math.round(stats.totalProtein))} <span className="text-[12px] font-normal text-[var(--label-3)]">{isFa ? 'گرم' : 'g'}</span>
          </div>
          <span className="text-[10px] text-[var(--label-3)]">{isFa ? `در ${toPersianDigits(range)} روز گذشته` : `Last ${range} days`}</span>
        </div>
      </div>

      {/* Main Trends Chart Card */}
      <div className="card p-5 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <CardIcon name="chart" tone="amber" size="md" />
            <div>
              <h3 className="m-0 text-[15px] font-bold text-[var(--label)]">
                {isFa ? 'نمودار روند مصرف پروتئین و کراتین' : 'Intake Trends Chart'}
              </h3>
              <p className="m-0 text-[12px] text-[var(--label-2)]">
                {isFa ? 'خط‌چین نشان‌دهنده حد هدف روزانه است' : 'Dashed line indicates daily target'}
              </p>
            </div>
          </div>

          {/* Range Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
            {[7, 14, 30].map(r => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  range === r
                    ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {toPersianDigits(r)} {isFa ? 'روز' : 'd'}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Bar Chart */}
        <div className="pt-4 pb-2">
          {/* Target Reference Line Note */}
          <div className="flex items-center justify-between text-[11px] text-[var(--label-3)] mb-2">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t border-dashed border-amber-500" />
              {isFa ? `خط هدف روزانه: ${toPersianDigits(targetProtein)} گرم` : `Target: ${targetProtein}g`}
            </span>
            {hoveredDay && (
              <span className="font-bold text-[var(--label)]">
                {hoveredDay.iso}: {toPersianDigits(hoveredDay.protein)} {isFa ? 'گرم پروتئین' : 'g'} • {toPersianDigits(hoveredDay.creatine)} {isFa ? 'گ کراتین' : 'g creatine'}
              </span>
            )}
          </div>

          {/* Bar Chart Container */}
          <div className="h-44 flex items-end gap-1.5 sm:gap-2 pt-6 pb-2 border-b border-black/10 dark:border-white/10 relative">
            {/* Target Dashed Line */}
            <div
              className="absolute left-0 right-0 border-b border-dashed border-amber-500/60 pointer-events-none z-10"
              style={{ bottom: `${(targetProtein / maxProtein) * 100}%` }}
            />

            {stats.days.map((d, idx) => {
              const heightPct = Math.min(100, Math.round((d.protein / maxProtein) * 100))
              const isHit = d.protein >= targetProtein
              const hasCreatine = d.creatine >= 3

              return (
                <div
                  key={d.iso}
                  className="flex-1 h-full flex flex-col justify-end items-center group relative cursor-pointer"
                  onMouseEnter={() => setHoveredDay(d)}
                  onMouseLeave={() => setHoveredDay(null)}
                >
                  {/* Bar */}
                  <div
                    className={`w-full rounded-t-md transition-all duration-300 ${
                      isHit
                        ? 'bg-emerald-500 group-hover:bg-emerald-400'
                        : d.protein > 0
                          ? 'bg-amber-500/80 group-hover:bg-amber-400'
                          : 'bg-black/5 dark:bg-white/5'
                    }`}
                    style={{ height: `${Math.max(4, heightPct)}%` }}
                  />

                  {/* Creatine Indicator Dot */}
                  <div className="mt-1.5 flex items-center justify-center">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        hasCreatine ? 'bg-blue-500' : 'bg-transparent'
                      }`}
                      title={hasCreatine ? (isFa ? 'کراتین مصرف شد' : 'Creatine taken') : ''}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          {/* Chart Legend */}
          <div className="flex items-center justify-center gap-4 mt-3 text-[11px] text-[var(--label-2)]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              {isFa ? 'تحقق هدف (۱۰۰٪+)' : 'Target Met'}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/80" />
              {isFa ? 'مصرف کمتر از هدف' : 'Partial'}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              {isFa ? 'نقطه آبی: مصرف کراتین' : 'Blue dot: Creatine'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
