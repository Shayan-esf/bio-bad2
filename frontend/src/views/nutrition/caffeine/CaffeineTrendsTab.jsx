import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  CAFFEINE_KINDS,
  calcCaffeineWeeklyTrend,
  calcCaffeineTimingPattern,
  calcCaffeinePeriodStats,
  calcMonthlyCaffeineCalendar,
  calcCaffeineReactionInsights,
} from '@domains/nutrition/lib/caffeine/caffeine.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { CaffeineToleranceCard } from './CaffeineToleranceCard.jsx'
import { CaffeineTimingPatternCard } from './CaffeineTimingPatternCard.jsx'
import { CaffeineStatsOverviewCard } from './CaffeineStatsOverviewCard.jsx'
import { CaffeineCalendarCard } from './CaffeineCalendarCard.jsx'
import { CaffeineReactionInsightsCard } from './CaffeineReactionInsightsCard.jsx'

const RANGES = [
  { days: 7, fa: '۷ روز', en: '7d' },
  { days: 14, fa: '۱۴ روز', en: '14d' },
  { days: 30, fa: '۳۰ روز', en: '30d' },
]

export function CaffeineTrendsTab({
  caffeineState,
  dailyGoal = 200,
  taperStatus,
  weeklyTrend: initialWeeklyTrend,
  cleanStreak,
  sleepCorrelation,
  today,
  selectedIso,
  currentYm,
  onChangeYm,
  isFa,
  onSelectIso,
  onStartTaper,
  onStopTaper,
}) {
  const [rangeDays, setRangeDays] = useState(7)

  const activeTrend = useMemo(() => {
    if (rangeDays === 7 && initialWeeklyTrend) return initialWeeklyTrend
    return calcCaffeineWeeklyTrend(caffeineState || {}, selectedIso, rangeDays)
  }, [caffeineState, selectedIso, rangeDays, initialWeeklyTrend])

  const timingPattern = useMemo(
    () => calcCaffeineTimingPattern(caffeineState || {}, selectedIso, Math.max(14, rangeDays)),
    [caffeineState, selectedIso, rangeDays]
  )

  const periodStats = useMemo(
    () => calcCaffeinePeriodStats(caffeineState || {}, selectedIso, 30),
    [caffeineState, selectedIso]
  )

  const calendarData = useMemo(
    () => calcMonthlyCaffeineCalendar(caffeineState || {}, currentYm),
    [caffeineState, currentYm]
  )

  const reactionInsights = useMemo(
    () => calcCaffeineReactionInsights(caffeineState || {}, selectedIso, 30),
    [caffeineState, selectedIso]
  )

  const effectiveCap = taperStatus?.active ? taperStatus.effectiveGoal : dailyGoal
  const maxBar = Math.max(300, effectiveCap + 40, ...activeTrend.days.map(x => x.totalMg))
  const goalLineBottomPct = Math.min(96, Math.max(8, Math.round((effectiveCap / maxBar) * 100)))

  const activeKinds = Object.entries(activeTrend.kindTotals)
    .filter(([, mg]) => mg > 0)
    .sort((a, b) => b[1] - a[1])

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Multi-Range Trend Chart (7d / 14d / 30d) + Goal Line + 4 KPIs */}
      <section className="card coffee p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="chart" tone="coffee" size="sm" />
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-black text-(--label)">
                {isFa ? `روند مصرف ${toPersianDigits(rangeDays)} روز اخیر` : `Past ${rangeDays} Days Trend`}
              </h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
                {isFa
                  ? `میانگین روزانه: ${toPersianDigits(activeTrend.avgDailyMg)} mg`
                  : `Daily average: ${activeTrend.avgDailyMg} mg`}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 gap-1 rounded-xl bg-black/[0.04] p-1 dark:bg-white/[0.06]">
            {RANGES.map(r => (
              <button
                key={r.days}
                type="button"
                onClick={() => setRangeDays(r.days)}
                className={`cursor-pointer rounded-lg px-2 py-1 text-[10.5px] font-extrabold transition-colors ${
                  rangeDays === r.days
                    ? 'bg-[#A77450] text-white'
                    : 'text-(--label-2) hover:text-(--label)'
                }`}
              >
                {isFa ? r.fa : r.en}
              </button>
            ))}
          </div>
        </div>

        {/* 4 KPI Grid */}
        <div className="mb-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <div className="text-[10px] font-semibold text-(--label-2)">
              {isFa ? 'روزهای پاک بدون تداخل' : 'Sleep-Clean Days'}
            </div>
            <div className="mt-1 text-sm font-black tabular-nums text-emerald-600 dark:text-emerald-400">
              {toPersianDigits(activeTrend.cleanDaysCount)}{' '}
              {isFa ? `از ${toPersianDigits(rangeDays)}` : `of ${rangeDays}`}
            </div>
          </div>
          <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <div className="text-[10px] font-semibold text-(--label-2)">
              {isFa ? 'استریک خواب پاک' : 'Clean Sleep Streak'}
            </div>
            <div className="mt-1 flex items-center gap-1 text-sm font-black tabular-nums text-[#A77450]">
              <Icon name="flame" size={13} />
              <span>
                {toPersianDigits(cleanStreak)} {isFa ? 'روز' : 'days'}
              </span>
            </div>
          </div>
          <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <div className="text-[10px] font-semibold text-(--label-2)">
              {isFa ? 'کل کافئین دوره' : 'Period Total'}
            </div>
            <div className="mt-1 text-sm font-black tabular-nums text-(--label)">
              {toPersianDigits(activeTrend.totalPeriodMg)} mg
            </div>
          </div>
          <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <div className="text-[10px] font-semibold text-(--label-2)">
              {isFa ? 'روزهای مصرف دیرهنگام' : 'Late Days'}
            </div>
            <div
              className={`mt-1 text-sm font-black tabular-nums ${
                activeTrend.lateDaysCount > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {toPersianDigits(activeTrend.lateDaysCount)} {isFa ? 'روز' : 'days'}
            </div>
          </div>
        </div>

        {/* Interactive Bars with Horizontal Dashed Goal Line */}
        <div className="relative border-b border-black/5 pb-2 pt-4 dark:border-white/10">
          {effectiveCap > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 flex items-center border-t border-dashed border-[#A77450]/65"
              style={{ bottom: `calc(${goalLineBottomPct}% * 0.72 + 24px)` }}
            >
              <span className="rounded bg-[#A77450]/15 px-1.5 py-0.5 text-[9px] font-black tabular-nums text-[#8A5A38] dark:text-[#DFB494]">
                {isFa ? `سقف ${toPersianDigits(effectiveCap)}` : `Cap ${effectiveCap}`}
              </span>
            </div>
          )}

          <div
            className="relative grid h-28 items-end"
            style={{
              gridTemplateColumns: `repeat(${activeTrend.days.length}, minmax(0, 1fr))`,
              gap: rangeDays === 7 ? 8 : rangeDays === 14 ? 4 : 2,
            }}
          >
            {activeTrend.days.map((d, idx) => {
              const barHeight = Math.max(5, Math.round((d.totalMg / maxBar) * 86))
              const isSelected = d.date === selectedIso
              const isOverCap = effectiveCap > 0 && d.totalMg > effectiveCap
              const barBg = isSelected
                ? '#A77450'
                : d.hasLate || isOverCap
                  ? '#d97706'
                  : d.totalMg > 0
                    ? 'rgba(167, 116, 80, 0.48)'
                    : 'var(--surface-3)'
              const showLabel = rangeDays === 7 || (rangeDays === 14 && idx % 2 === 0) || (rangeDays === 30 && idx % 5 === 0)
              return (
                <button
                  key={d.date}
                  type="button"
                  onClick={() => onSelectIso(d.date)}
                  title={`${d.date}: ${d.totalMg}mg`}
                  className="flex cursor-pointer flex-col items-center gap-1 border-0 bg-transparent p-0"
                >
                  {rangeDays === 7 && (
                    <span
                      className={`text-[9.5px] font-bold tabular-nums ${
                        d.totalMg > 0 ? 'text-[#A77450]' : 'text-(--label-3)'
                      }`}
                    >
                      {d.totalMg > 0 ? toPersianDigits(d.totalMg) : '۰'}
                    </span>
                  )}
                  <div
                    className="w-full max-w-[26px] rounded-t-md transition-all duration-200"
                    style={{ height: barHeight, background: barBg }}
                  />
                  <span
                    className={`text-[9.5px] tabular-nums ${
                      isSelected ? 'font-black text-[#A77450]' : 'font-semibold text-(--label-2)'
                    }`}
                  >
                    {showLabel ? toPersianDigits(d.dayNum) : ''}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-center gap-4 text-[10.5px] text-(--label-2)">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#A77450]" />
            {isFa ? 'در پنجره مجاز' : 'Within window'}
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-600" />
            {isFa ? 'دیرهنگام / بالای سقف' : 'Late / Over cap'}
          </span>
        </div>
      </section>

      {/* 2. Monthly Caffeine Calendar */}
      <CaffeineCalendarCard
        calendarData={calendarData}
        today={today}
        selectedIso={selectedIso}
        onSelectIso={onSelectIso}
        currentYm={currentYm}
        onChangeYm={onChangeYm}
        isFa={isFa}
      />

      {/* 3. 14-Day Tolerance & 7-Day Taper Reset */}
      <CaffeineToleranceCard
        caffeineState={caffeineState}
        taperStatus={taperStatus}
        selectedIso={selectedIso}
        isFa={isFa}
        onStartTaper={onStartTaper}
        onStopTaper={onStopTaper}
      />

      {/* 4. Body Reaction & Jitter Threshold */}
      <CaffeineReactionInsightsCard reactionInsights={reactionInsights} isFa={isFa} />

      {/* 5. Time-of-Day Pattern */}
      <CaffeineTimingPatternCard timingPattern={timingPattern} isFa={isFa} />

      {/* 6. 30-Day Stats & Records */}
      <CaffeineStatsOverviewCard periodStats={periodStats} isFa={isFa} />

      {/* 7. Caffeine Sources Breakdown */}
      <section className="card coffee p-4">
        <div className="mb-3 flex items-center gap-2.5">
          <CardIcon name="coffee" tone="coffee" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? `توزیع منابع کافئین (${toPersianDigits(rangeDays)} روز)` : `Caffeine Sources (${rangeDays}d)`}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa ? 'سهم هر نوع نوشیدنی از کل مصرف دوره' : 'Share of each source in this period'}
            </p>
          </div>
        </div>

        {activeKinds.length === 0 ? (
          <div className="rounded-xl bg-(--surface-2) px-4 py-5 text-center text-xs text-(--label-2)">
            {isFa ? 'هنوز داده‌ای در این بازه ثبت نشده است.' : 'No caffeine sources logged in this range.'}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {activeKinds.map(([k, mg]) => {
              const meta = CAFFEINE_KINDS[k] || CAFFEINE_KINDS.other
              const pct = activeTrend.totalPeriodMg > 0 ? Math.round((mg / activeTrend.totalPeriodMg) * 100) : 0
              return (
                <div key={k}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-sm"
                        style={{ background: meta.color }}
                      />
                      <span className="font-bold text-(--label)">
                        {isFa ? meta.labelFa : meta.labelEn}
                      </span>
                    </div>
                    <span className="font-black tabular-nums text-(--label)">
                      {toPersianDigits(mg)} mg{' '}
                      <span className="text-[10.5px] font-bold text-(--label-2)">
                        ({toPersianDigits(pct)}٪)
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, background: meta.color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* 8. Caffeine × Sleep Correlation Card */}
      {sleepCorrelation && (
        <section className="card coffee p-4">
          <div className="mb-3 flex items-center gap-2.5">
            <CardIcon name="moon" tone="purple" size="sm" />
            <div>
              <h3 className="m-0 text-sm font-black text-(--label)">
                {isFa ? 'تأثیر واقعی کافئین بر خوابت (۱۴ روز)' : 'Caffeine × Sleep Impact (14d)'}
              </h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
                {isFa ? 'مقایسهٔ میانگین خواب در روزهای پاک در برابر مصرف دیرهنگام' : 'Sleep duration on clean vs late-caffeine days'}
              </p>
            </div>
          </div>

          {sleepCorrelation.hasEnoughData ? (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.08] p-2.5">
                  <div className="text-[10.5px] font-bold text-(--label-2)">
                    {isFa ? 'روزهای پاک کافئین' : 'Clean Days'}
                  </div>
                  <div className="mt-1 text-sm font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                    {toPersianDigits(Math.floor(sleepCorrelation.cleanAvgMin / 60))}h{' '}
                    {toPersianDigits(sleepCorrelation.cleanAvgMin % 60)}m
                  </div>
                </div>
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.08] p-2.5">
                  <div className="text-[10.5px] font-bold text-(--label-2)">
                    {isFa ? 'روزهای مصرف دیرهنگام' : 'Late Caffeine Days'}
                  </div>
                  <div className="mt-1 text-sm font-black tabular-nums text-amber-700 dark:text-amber-300">
                    {toPersianDigits(Math.floor(sleepCorrelation.lateAvgMin / 60))}h{' '}
                    {toPersianDigits(sleepCorrelation.lateAvgMin % 60)}m
                  </div>
                </div>
              </div>
              {sleepCorrelation.deltaMin != null && sleepCorrelation.deltaMin > 0 && (
                <p className="m-0 mt-2.5 rounded-xl bg-purple-500/[0.08] px-3 py-2 text-xs font-bold text-purple-800 dark:text-purple-200">
                  {isFa
                    ? `در روزهای بدون کافئین دیرهنگام، به‌طور میانگین ${toPersianDigits(sleepCorrelation.deltaMin)} دقیقه بیشتر خوابیده‌ای.`
                    : `On clean-caffeine days you slept ${sleepCorrelation.deltaMin} min longer on average.`}
                </p>
              )}
            </>
          ) : (
            <div className="rounded-xl bg-(--surface-2) px-3.5 py-4 text-center text-xs text-(--label-2)">
              {isFa
                ? 'با ثبت هم‌زمان خواب و کافئین در چند روز، تأثیر واقعی مصرف دیرهنگام بر مدت خوابت اینجا محاسبه می‌شود.'
                : 'Log both sleep and caffeine across a few days to unlock your personal sleep correlation.'}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
