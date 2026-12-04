import { useState } from 'react'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import WeightInteractiveLineChart from './WeightInteractiveLineChart.jsx'
import { WeightWeeklyInsight } from '../weight-overview/WeightTrackingExtras.jsx'

export default function WeightChartSection({ chartPoints, comparison, targetW, range, setRange, displayUnit, isFa }) {
  const [showAverage, setShowAverage] = useState(true)
  const [showGoal, setShowGoal] = useState(false)
  const count = chartPoints.length
  const delta = count > 1 ? Math.round((chartPoints.at(-1).y - chartPoints[0].y) * 10) / 10 : null
  const num = value => isFa ? toPersianDigits(fmtNum(value)) : fmtNum(value)
  const ranges = [
    [30, isFa ? '۳۰ روز' : '30 days'],
    [90, isFa ? '۹۰ روز' : '90 days'],
    [180, isFa ? '۶ ماه' : '6 months'],
  ]

  return (
    <section className="card card-energy text-start" aria-labelledby="weight-chart-title">
      <div className="weight-detail-chart-header">
        <div className="weight-detail-heading">
          <CardIcon name="chartLine" tone="peach" size="md" />
          <div className="min-w-0">
            <h2 id="weight-chart-title">{isFa ? 'روند وزن' : 'Weight trend'}</h2>
            <p>{isFa ? 'تغییرات وزن در بازه' : 'Weight changes over time'}</p>
          </div>
        </div>
        <div className="weight-detail-tabs weight-detail-ranges" role="group" aria-label={isFa ? 'بازهٔ نمودار' : 'Chart range'}>
          {ranges.map(([value, label]) => (
            <button type="button" key={value} aria-pressed={range === value} onClick={() => setRange(value)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {count ? (
        <>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-[var(--label-2)]">
            <span>{isFa ? `${num(count)} ثبت در این بازه` : `${num(count)} in this range`}</span>
            {delta != null && (
              <span>{isFa ? 'تغییر بازه' : 'Period change'} <strong className="ms-1 text-[var(--label)]"><bdi>{delta > 0 ? '+' : ''}{num(delta)}</bdi> {displayUnit}</strong></span>
            )}
          </div>
          <div className="mt-2">
            <WeightInteractiveLineChart
              key={range}
              points={chartPoints}
              targetW={targetW}
              displayUnit={displayUnit}
              isFa={isFa}
              h={184}
              showMa7={count >= 4 && showAverage}
              showGoal={showGoal}
              color="var(--weight-accent)"
              maColor="var(--weight-average)"
            />
          </div>
          <div className="weight-detail-legend">
            <span><i className="weight-detail-dot" />{isFa ? 'وزن ثبت‌شده' : 'Recorded weight'}</span>
            {count >= 4 && (
              <button type="button" className="weight-detail-average" aria-pressed={showAverage} onClick={() => setShowAverage(value => !value)}>
                {isFa ? 'میانگین ۷ روزه' : '7-day average'}
              </button>
            )}
            {targetW != null && (
              <button type="button" className="weight-detail-target" aria-pressed={showGoal} onClick={() => setShowGoal(value => !value)}>
                {isFa ? 'خط وزن هدف' : 'Target line'}
              </button>
            )}
          </div>
        </>
      ) : (
        <p role="status" className="weight-detail-chart-empty">
          {isFa ? 'در این بازه وزنی ثبت نشده است.' : 'No weigh-ins in this range.'}
        </p>
      )}
      {comparison && <WeightWeeklyInsight comparison={comparison} displayUnit={displayUnit} isFa={isFa} />}
    </section>
  )
}
