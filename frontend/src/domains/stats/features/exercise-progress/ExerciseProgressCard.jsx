import { CardHeader } from '@shared/ui'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { exerciseRecordsOf } from '@domains/stats/lib/history-records.js'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import Icon from '@shared/ui/Icon.jsx'
import ProgressionSparkline from './ProgressionSparkline.jsx'

const RECENT_SESSIONS = 10
const RECORDS_ROUTE = '/history?tab=records'

function recentSessions(rec) {
  if (!rec) return []
  const byWeight = rec.bestWeight > 0
  return (rec.sessionHistory || [])
    .filter(s => (byWeight ? s.maxW > 0 : s.maxR > 0))
    .slice(-RECENT_SESSIONS)
}

/**
 * Exercise progress, on the stats page.
 *
 * Deliberately one screenful: how many lifts are tracked, the heaviest lift with its
 * record, and that lift's top-set curve. The metric switcher (weight / est. 1RM / volume),
 * the per-lift list and the 1RM calculator all live on /history?tab=records and
 * /history?tab=calculator — this card only opens them.
 */
export default function ExerciseProgressCard({ S, workouts = [], onShare }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const unit = S?.unit || 'kg'

  const records = useMemo(() => exerciseRecordsOf(S, workouts), [S, workouts])

  // Heaviest lift, not the best estimated 1RM: the badge states a weight, and a weight the
  // reader can recognise on the bar. Ties fall back to the most reps at that weight.
  // The curve follows the heaviest lift that already has two sessions, so a fresh PR on a
  // lift seen once does not leave the card without its trend.
  const [featured, trendLift] = useMemo(() => {
    const ranked = [...records].sort((a, b) =>
      (b.bestWeight || 0) - (a.bestWeight || 0)
      || (b.bestReps || 0) - (a.bestReps || 0)
      || (b.sessions || 0) - (a.sessions || 0))
    const heaviest = ranked[0] || null
    return [heaviest, ranked.find(r => recentSessions(r).length >= 2) || heaviest]
  }, [records])

  const trend = useMemo(() => {
    const sessions = recentSessions(trendLift)
    if (sessions.length < 2) return null
    const byWeight = trendLift.bestWeight > 0
    const points = sessions.map(s => ({ value: byWeight ? s.maxW : s.maxR, label: fmtDate(s.date) }))
    return { points, deltaUnit: byWeight ? unit : (isFa ? 'تکرار' : 'reps') }
  }, [trendLift, unit, isFa])

  const comparePair = trendLift === featured && trend?.points.length === 2
  const hasData = records.length > 0
  const num = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))

  const header = (
    <CardHeader
      title={isFa ? 'پیشرفت تمرینی' : t('Exercise progress')}
      subtitle={isFa ? 'رکوردها و اضافه‌بار تدریجی' : t('Records and progressive overload curve')}
      icon="dumbbell"
      tone="mint"
      openLabel={t('History')}
      onOpen={() => nav(RECORDS_ROUTE)}
    />
  )

  if (!hasData) {
    return (
      <div className="card card-activity card-spec trend-widget trend-widget-strength" {...tappable(() => nav('/'))} style={{ cursor: 'pointer' }}>
        {header}

        <div className="card-spec-empty">
          <div className="card-spec-empty-icon mint">
            <Icon name="dumbbell" />
          </div>
          <div className="card-spec-empty-title">
            {isFa ? 'هنوز رکوردی ثبت نشده است' : t('No exercise records yet')}
          </div>
          <div className="card-spec-empty-sub">
            {isFa
              ? 'با تکمیل اولین جلسه، بهترین وزنه‌ها و روند اضافه‌بار حرکات اینجا ساخته می‌شود.'
              : t('Complete your first workout to see best weights and the overload curve here.')}
          </div>
          <button
            type="button"
            className="card-spec-empty-btn"
            onClick={e => { e.stopPropagation(); nav('/') }}
          >
            <Icon name="play" />
            <span>{isFa ? 'رفتن به تمرین امروز' : t('Start workout')}</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="card card-activity card-spec trend-widget trend-widget-strength"
      {...tappable(() => nav(RECORDS_ROUTE))}
      style={{ cursor: 'pointer' }}
    >
      {header}

      <div className="flex items-center justify-between gap-3 px-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="min-w-0">
            <strong className="block text-base leading-6 text-[var(--label)] [overflow-wrap:anywhere]">{featured.name}</strong>
            <p className="m-0 text-xs font-medium text-[var(--label-2)]">
              {comparePair
                ? (isFa ? 'مقایسهٔ دو جلسه' : 'Two-session comparison')
                : (isFa ? 'بهترین رکورد' : 'Personal best')}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {!comparePair && (
            <bdi dir="ltr" className="flex shrink-0 items-baseline gap-1 text-[var(--label)]">
              <strong className="text-3xl font-black tabular-nums">{num(featured.bestWeight || featured.bestReps)}</strong>
              <span className="text-xs font-semibold text-[var(--label-2)]">{featured.bestWeight > 0 ? unit : (isFa ? 'تکرار' : 'reps')}</span>
            </bdi>
          )}
          <span className="shrink-0 whitespace-nowrap rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            {num(records.length)} {isFa ? 'حرکت' : t('exercises')}
          </span>
        </div>
      </div>

      {comparePair ? (
        <SessionComparison points={trend.points} unit={trend.deltaUnit} isFa={isFa} />
      ) : trend && (
        <ProgressionSparkline
          key={trendLift.id || trendLift.name}
          points={trend.points}
          unit={trend.deltaUnit}
          isFa={isFa}
          title={trendLift.bestWeight > 0 ? (isFa ? 'روند بیشینه وزنه' : 'Top-set weight') : (isFa ? 'روند بیشینه تکرار' : 'Top-set reps')}
          name={trendLift !== featured ? trendLift.name : null}
        />
      )}
    </div>
  )
}

function SessionComparison({ points, unit, isFa }) {
  const [previous, latest] = points
  const change = Math.round((latest.value - previous.value) * 100) / 100
  const format = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 2 })
  const best = change < 0 ? previous : latest
  const reading = point => (
    <div className="flex min-w-0 flex-col items-center gap-1">
      <span className="text-xs font-medium text-[var(--label-2)]">{point.label}</span>
      <bdi dir="ltr" className="flex flex-wrap items-baseline justify-center gap-x-1">
        <strong className="text-[clamp(1.25rem,6.5cqi,1.875rem)] font-black leading-tight">{format.format(point.value)}</strong>
        <span className="text-xs text-[var(--label-2)]">{unit}</span>
      </bdi>
      <span className="text-[11px] font-semibold text-[var(--label-2)]">
        {change !== 0 && point === best
          ? (isFa ? 'بهترین رکورد' : 'Personal best')
          : point === previous ? (isFa ? 'جلسهٔ قبل' : 'Previous') : (isFa ? 'آخرین جلسه' : 'Latest')}
      </span>
    </div>
  )

  return (
    <div dir={isFa ? 'rtl' : 'ltr'} className="@container grid grid-cols-[1fr_auto_1fr] items-center gap-1 rounded-2xl bg-linear-to-l from-[var(--surface-2)] to-emerald-500/10 px-2 py-3 text-[var(--label)] tabular-nums ltr:bg-linear-to-r">
      {reading(previous)}
      <div className="flex flex-col items-center gap-1">
        <bdi dir="ltr" className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${change > 0 ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300' : 'bg-[var(--surface)] text-[var(--label)]'}`}>
          {change === 0 ? (isFa ? 'بدون تغییر' : 'No change') : `${change > 0 ? '+' : ''}${format.format(change)} ${unit}`}
        </bdi>
        <svg aria-hidden="true" viewBox="0 0 56 12" className="h-3 w-14 text-[var(--label-2)] rtl:rotate-180" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 6h51m-5-5 5 5-5 5" />
        </svg>
      </div>
      {reading(latest)}
    </div>
  )
}
