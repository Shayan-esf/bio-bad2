import CareArt from './CareArt.jsx'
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

      <div className="care-feature care-score">
        <div>
          <strong>{fmt(score)}</strong>
          <span>{isFa ? `از ${fmt(DAILY_MAX_SCORE)} امتیاز` : `of ${DAILY_MAX_SCORE} points`}</span>
          <div className="care-meter" role="progressbar" aria-valuenow={pct}
            aria-label={isFa ? 'امتیاز امروز' : 'Today’s score'}>
            <div style={{ width: `${pct}%` }} />
          </div>
          <small>{savedKcal > 0
            ? (isFa ? `حدود ${fmt(savedKcal)} کیلوکالری کمتر` : `About ${fmt(savedKcal)} kcal saved`)
            : (isFa ? 'هر بار مقاومتت رو ثبت کن' : 'Log a craving you resisted')}</small>
        </div>
        <CareArt kind="shield" />
      </div>
    </section>
  )
}
