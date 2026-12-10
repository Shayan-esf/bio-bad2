import { Link } from 'react-router-dom'
import { CardHeader } from '@shared/ui'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  DAILY_MAX_SCORE,
  calcSavedCalories,
  calcTodayScore,
  getTodayTemptationLogs,
} from '@domains/nutrition/index.js'

export default function TemptationsCareCard({ S, todayISO, isFa }) {
  const logs = S?.temptations?.logs || []
  const todayLogs = getTodayTemptationLogs(logs, todayISO).filter(l => l.itemId !== 'no_refusal')
  const score = calcTodayScore(todayLogs)
  const savedKcal = Math.round(calcSavedCalories(todayLogs))
  const pct = Math.min(100, Math.round((score / Math.max(1, DAILY_MAX_SCORE)) * 100))
  const fmt = v => (isFa ? toPersianDigits(String(Math.round(v))) : String(Math.round(v)))

  return (
    <section
      className="card emerald relative isolate mb-4 overflow-hidden p-4"
      data-tone="emerald"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'مدیریت وسوسه و انتخاب آگاهانه' : 'Craving & Temptation Control'}
    >
      <CardHeader
        title={isFa ? 'مدیریت وسوسه' : 'Craving Control'}
        subtitle={todayLogs.length > 0
          ? (isFa ? `${fmt(todayLogs.length)} مقاومت موفق امروز` : `${todayLogs.length} resisted today`)
          : (isFa ? 'کنترل وسوسه‌های غذایی' : 'Mindful refusals')}
        icon="shieldCheck"
        tone="emerald"
        openLabel={isFa ? 'مدیریت وسوسه' : 'Open'}
        openButtonProps={{ as: Link, to: '/temptations' }}
      />

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-emerald-500/[0.08] p-3">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'امتیاز انضباط امروز' : 'Today’s Discipline Score'}
          </p>
          <p className="m-0 mt-1.5 flex items-baseline gap-1 tabular-nums">
            <strong className="text-2xl font-black text-emerald-700 dark:text-emerald-300">
              {fmt(score)}
            </strong>
            <span className="text-xs font-bold text-[var(--label-3)]">
              / {fmt(DAILY_MAX_SCORE)} ({fmt(pct)}٪)
            </span>
          </p>
        </div>
        <div className="rounded-2xl bg-emerald-500/[0.08] p-3">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'کالری صرفه‌جویی‌شده' : 'Calories Saved'}
          </p>
          <p className="m-0 mt-1.5 flex items-baseline gap-1 tabular-nums">
            <strong className="text-2xl font-black text-[var(--label)]">
              ~{fmt(savedKcal)}
            </strong>
            <span className="text-xs font-bold text-[var(--label-2)]">
              {isFa ? 'کیلوکالری' : 'kcal'}
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
