import { useNavigate } from 'react-router-dom'
import { bwSheet, goalSheet } from '@app/sheets.jsx'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import Icon from '@shared/ui/Icon.jsx'
import WeightSparkline from './WeightSparkline.jsx'

/**
 * Weight trend, on the stats page.
 *
 * Deliberately one screenful: current weight, the change since the last weigh-in,
 * the goal and a sparkline. Weekly averages, the weigh-in log and the coaching
 * note live on /weight-trend — this card only opens it.
 */
export default function WeightTrendCard({ S, nav: navProp }) {
  const navigate = useNavigate()
  const nav = navProp || navigate
  const isFa = baseLang(getLang()) === 'fa'
  const list = S?.bodyweight || []
  const hasData = list.length > 0
  const unit = S?.unit || 'kg'

  const latest = hasData ? list[list.length - 1] : null
  const prev = list.length > 1 ? list[list.length - 2] : null
  const deltaLast = latest && prev ? Math.round((latest.w - prev.w) * 10) / 10 : null
  const targetW = S?.targetW ? Number(S.targetW) : null

  const num = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))

  const openDetail = () => nav('/weight-trend')

  const header = (
    <div className="card-spec-header">
      <div className="card-spec-header-right">
        <span className="card-icon-squircle peach">
          <Icon name="scale" />
        </span>
        <div style={{ minWidth: 0 }}>
          <h2 className="card-spec-title" style={{ margin: 0 }}>
            {isFa ? 'روند و تغییرات وزن بدن' : t('Body weight')}
          </h2>
          <div className="card-spec-sub">
            {isFa ? 'پایش نوسانات وزنی، میانگین هفتگی و فاصله تا هدف' : t('Weight fluctuations, weekly average, and target gap')}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          className="card-circle-open-btn"
          onClick={e => { e.stopPropagation(); hasData ? openDetail() : bwSheet() }}
          aria-label={hasData ? t('All weigh-ins') : t('Log body weight')}
          type="button"
          title={isFa ? (hasData ? 'مشاهده صفحه تفصیلی روند وزن' : 'ثبت وزن') : (hasData ? t('All weigh-ins') : t('Log body weight'))}
        >
          <span className="sr-only">{hasData ? t('All weigh-ins') : t('Log body weight')}</span>
          <Icon name={hasData ? (isFa ? 'chevronLeft' : 'chevronRight') : 'plus'} />
        </button>
      </div>
    </div>
  )

  if (!hasData) {
    return (
      <div className="card card-energy card-spec trend-widget trend-widget-weight" {...tappable(() => bwSheet())} style={{ cursor: 'pointer' }}>
        {header}
        <div className="card-spec-empty">
          <div className="card-spec-empty-icon peach">
            <Icon name="scale" />
          </div>
          <div className="card-spec-empty-title">
            {isFa ? 'هنوز وزنی ثبت نشده است' : t('No weigh-ins yet')}
          </div>
          <div className="card-spec-empty-sub">
            {isFa
              ? 'با ثبت وزن روزانه یا هفتگی، نمودار روند و وضعیت هدف بدنی شما پایش می‌شود.'
              : t('Log your weight to start the curve, track weekly averages, and reach your target.')}
          </div>
          <button
            type="button"
            className="card-spec-empty-btn"
            onClick={e => { e.stopPropagation(); bwSheet() }}
          >
            <Icon name="plus" />
            <span>{isFa ? 'ثبت اولین وزن‌کشی' : t('Log body weight')}</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="card card-energy card-spec trend-widget trend-widget-weight"
      {...tappable(openDetail)}
      style={{ cursor: 'pointer' }}
    >
      {header}

      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val" style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span className="card-spec-num">
            {num(latest.w)}
          </span>
          <span className="card-spec-unit" style={{ fontSize: 13, color: 'var(--label-3)' }}>
            {unit}
          </span>
        </div>

        {deltaLast != null && (
          <div className={`card-spec-badge ${deltaLast === 0 ? 'gray' : deltaLast > 0 ? 'orange' : 'green'}`}>
            <span>{isFa ? 'از ثبت قبل' : 'Since last'}</span>
            <span dir="ltr">
              {deltaLast > 0 ? '+' : ''}{num(deltaLast)} {unit}
            </span>
          </div>
        )}

        {targetW != null && (
          <button
            type="button"
            className="card-spec-badge blue"
            onClick={e => { e.stopPropagation(); goalSheet() }}
            title={isFa ? 'تغییر وزن هدف' : t('Goal')}
          >
            <Icon name="target" style={{ fontSize: 11 }} />
            <span>{isFa ? `هدف: ${num(targetW)}` : `${t('Goal')}: ${num(targetW)}`}</span>
          </button>
        )}
      </div>

      <div className="space-y-1">
        <div className="trend-caption">
          <span>{isFa ? 'وزن‌های ثبت‌شده' : 'Weight readings'}</span>
          <span>{isFa ? `${num(Math.min(list.length, 14))} ثبت اخیر` : `Last ${Math.min(list.length, 14)} readings`}</span>
        </div>
        <WeightSparkline unit={unit} list={list} targetW={targetW} isFa={isFa} />
      </div>
    </div>
  )
}
