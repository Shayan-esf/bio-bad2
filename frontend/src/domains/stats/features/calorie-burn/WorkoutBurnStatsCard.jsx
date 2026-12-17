import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { CardHeader } from '@shared/ui'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang, t } from '@shared/lib/i18n/i18n.js'
import { computeWorkoutBurnAnalytics } from './workout-burn-analytics.js'

/**
 * Workout calorie burn overview, on the stats page.
 *
 * Deliberately one concise glance: 4-week total burn, week-over-week delta,
 * and a clean 4-week bar preview. Range switching (4w/8w/12w), interactive
 * weekly inspection, MET category breakdown and per-session history live on
 * /workout-burn — this card only opens it.
 */
export default function WorkoutBurnStatsCard({ S, workouts = [], nav: navProp }) {
  const navigate = useNavigate()
  const nav = navProp || navigate
  const isFa = baseLang(getLang()) === 'fa'

  const num = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))
  const pct = v => (isFa ? `${toPersianDigits(fmtNum(v))}٪` : `${fmtNum(v)}%`)

  const analytics = useMemo(
    () => computeWorkoutBurnAnalytics(workouts, S, { weeksCount: 4, isFa }),
    [workouts, S, isFa],
  )

  if (!workouts.length) return null

  const openDetail = () => nav('/workout-burn')
  const displayBuckets = isFa ? [...analytics.buckets].reverse() : analytics.buckets

  return (
    <section
      className="card card-energy card-spec trend-widget trend-widget-weight relative overflow-hidden cursor-pointer select-none text-start"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'تحلیل کالری‌سوزی و شدت تمرینات' : 'Workout calorie burn overview'}
      {...tappable(openDetail)}
    >
      <CardHeader
        title={isFa ? 'کالری‌سوزی تمرینات' : 'Workout Calorie Burn'}
        subtitle={isFa ? 'مجموع ۴ هفته اخیر' : 'Last 4 weeks'}
        icon="flame"
        tone="peach"
        openLabel={isFa ? 'جزئیات' : t('Open')}
        onOpen={openDetail}
      />

      {/* Hero Metric Row */}
      <div className="card-spec-metric-row justify-between">
        <div className="card-spec-metric-val flex items-baseline gap-1.5">
          <span className="card-spec-num tabular-nums">
            {num(analytics.totalGross)}
          </span>
          <span className="card-spec-unit text-[13px] text-[var(--label-3)]">
            {isFa ? 'کیلوکالری' : 'kcal'}
          </span>
        </div>

        {analytics.wowDeltaPct != null ? (
          <div className="card-spec-badge orange">
            <span aria-hidden="true">{analytics.wowDeltaPct >= 0 ? '▲' : '▼'}</span>
            <bdi dir="ltr">
              {analytics.wowDeltaPct > 0 ? `+${pct(analytics.wowDeltaPct)}` : pct(analytics.wowDeltaPct)}
            </bdi>
            <span>{isFa ? 'هفته جاری' : 'WoW'}</span>
          </div>
        ) : (
          <div className="card-spec-badge orange">
            <span>{isFa ? `${num(analytics.totalSessions)} جلسه` : `${analytics.totalSessions} sessions`}</span>
          </div>
        )}
      </div>

      {/* Minimal 4-Week Bar Preview */}
      <div
        className="grid grid-cols-4 items-end gap-2 h-12 pt-1 px-0.5"
        aria-hidden="true"
      >
        {displayBuckets.map(b => {
          const hPct = b.grossKcal > 0
            ? Math.max(20, Math.round((b.grossKcal / analytics.maxWeekKcal) * 100))
            : 10
          return (
            <div key={b.startIso} className="flex h-full flex-col items-center justify-end gap-1.5">
              <div className="flex w-full flex-1 items-end justify-center">
                <span
                  className={`block w-full max-w-[36px] rounded-t-md transition-all ${
                    b.grossKcal === 0
                      ? 'bg-slate-300/40 dark:bg-white/10'
                      : b.isCurrent
                        ? 'bg-gradient-to-t from-orange-600 to-amber-400'
                        : 'bg-orange-400/45 dark:bg-orange-500/35'
                  }`}
                  style={{ height: `${hPct}%` }}
                />
              </div>
              <span className={`text-[9.5px] sm:text-[10px] leading-none whitespace-nowrap text-center ${
                b.isCurrent ? 'font-extrabold text-orange-600 dark:text-orange-300' : 'font-medium text-[var(--label-3)]'
              }`}>
                {b.label}
              </span>
            </div>
          )
        })}
      </div>

      {/* Supporting Stats (matched to FatBurnStatsCard) */}
      <div className="flex items-center gap-3 mt-3.5 relative z-10">
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-semibold text-slate-400 mb-0.5">
            {isFa ? 'میانگین هر جلسه' : 'Avg / session'}
          </div>
          <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
            {analytics.avgPerSession > 0 ? (
              <>
                {num(analytics.avgPerSession)}{' '}
                <span className="text-[9px] font-normal text-slate-400">
                  {isFa ? 'کالری' : 'kcal'}
                </span>
              </>
            ) : '--'}
          </div>
        </div>

        <div className="w-px self-stretch bg-slate-200/70 dark:bg-white/10" />

        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-semibold text-slate-400 mb-0.5">
            {isFa ? 'میانگین شدت' : 'Avg intensity'}
          </div>
          <div className="text-sm font-black text-orange-600 dark:text-orange-400 tabular-nums">
            {analytics.avgMet > 0 ? (
              <bdi dir="ltr">
                {num(analytics.avgMet)}{' '}
                <span className="text-[9px] font-normal text-slate-400">MET</span>
              </bdi>
            ) : '--'}
          </div>
        </div>
      </div>
    </section>
  )
}
