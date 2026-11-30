import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { exerciseRecordsOf } from '@domains/stats/lib/history-records.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import Icon from '@shared/ui/Icon.jsx'
import ProgressionSparkline from './ProgressionSparkline.jsx'

const RECENT_SESSIONS = 10
const RECORDS_ROUTE = '/history?tab=records'

/** Heaviest set of each of the last sessions — the shape of the curve, not its labels. */
function sessionValues(rec) {
  if (!rec) return []
  const byWeight = rec.bestWeight > 0
  return (rec.sessionHistory || [])
    .filter(s => (byWeight ? s.maxW > 0 : s.maxR > 0))
    .slice(-RECENT_SESSIONS)
    .map(s => (byWeight ? s.maxW : s.maxR))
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
    return [heaviest, ranked.find(r => sessionValues(r).length >= 2) || heaviest]
  }, [records])

  const trend = useMemo(() => {
    const values = sessionValues(trendLift)
    if (values.length < 2) return null

    const delta = Math.round((values[values.length - 1] - values[0]) * 10) / 10
    return { values, delta, deltaUnit: trendLift.bestWeight > 0 ? unit : (isFa ? 'تکرار' : 'reps') }
  }, [trendLift, unit, isFa])

  const hasData = records.length > 0
  const num = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))

  const recordText = featured
    ? featured.bestWeight > 0
      ? `${num(featured.bestWeight)} ${unit}`
      : `${num(featured.bestReps)} ${isFa ? 'تکرار' : 'reps'}`
    : ''

  const header = (
    <div className="card-spec-header">
      <div className="card-spec-header-right">
        <span className="card-icon-squircle mint">
          <Icon name="dumbbell" />
        </span>
        <div style={{ minWidth: 0 }}>
          <h2 className="card-spec-title" style={{ margin: 0 }}>
            {isFa ? 'پیشرفت تمرینی' : t('Exercise progress')}
          </h2>
          <div className="card-spec-sub">
            {isFa ? 'روند رکوردها و اضافه‌بار تدریجی حرکات' : t('Records and progressive overload curve')}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
     
        <button
          type="button"
          className="card-circle-open-btn"
          onClick={e => { e.stopPropagation(); nav(RECORDS_ROUTE) }}
          aria-label={t('History')}
          title={isFa ? 'مشاهدهٔ پیشرفت و رکوردها' : t('History')}
        >
          <span className="sr-only">{t('History')}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} />
        </button>
      </div>
    </div>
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

      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val" style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span className="card-spec-num">
            {num(records.length)}
          </span>
          <span className="card-spec-unit" style={{ fontSize: 12.5, color: 'var(--label-3)' }}>
            {isFa ? 'حرکت پایش‌شده' : t('exercises tracked')}
          </span>
        </div>

        {featured && (
          <div className="card-spec-badge blue" title={featured.name}>
            <Icon name="trophy" style={{ fontSize: 11 }} />
            <span className="font-black" dir="ltr">{recordText}</span>
            <span className="truncate" style={{ maxWidth: 132, minWidth: 0 }}>{featured.name}</span>
          </div>
        )}
      </div>

      {trend && (
        <div className="flex flex-col gap-1">
          <div className="trend-caption">
            <span>
              {isFa ? 'روند بیشینه وزنه' : t('Top-set trend')}
              {trendLift !== featured && trendLift ? ` · ${trendLift.name}` : ''}
            </span>
            {trend.delta !== 0 && (
              <span
                className={trend.delta > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--label-2)]'}
                dir="ltr"
                title={isFa ? 'تغییر نسبت به اولین جلسهٔ این بازه' : 'Change since the first session in range'}
              >
                {trend.delta > 0 ? '↑ +' : '↓ '}{num(trend.delta)} {trend.deltaUnit}
              </span>
            )}
          </div>
          <ProgressionSparkline unit={trend.deltaUnit} values={trend.values} isFa={isFa} />
        </div>
      )}
    </div>
  )
}
