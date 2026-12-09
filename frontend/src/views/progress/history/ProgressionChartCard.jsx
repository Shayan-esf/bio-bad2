import { useMemo, useState } from 'react'
import { exerciseHistorySheet } from '@app/sheets.jsx'
import { EXIDX, exOr, matchExercise } from '@domains/exercises/lib/exercises.js'
import { Thumb } from '@domains/media/index.js'
import { chartPointsInRange } from '@domains/stats/features/exercise-progress/progress-summary.js'
import { bodyweightKgOf } from '@domains/workout/lib/progression/structuralBalance.js'
import { convertBodyWeight } from '@domains/workout/lib/progression/units.js'
import { fmtDate, todayISO } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import LineChart from '@shared/ui/charts/LineChart.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'

function ExercisePicker({ records, selectedId, isFa, num, onSelect, close }) {
  const [query, setQuery] = useState('')
  const visible = records.filter(record => matchExercise(EXIDX[record.id] || { id: record.id, n: record.name }, query))
  return (
    <div className="exercise-progress-picker" dir={isFa ? 'rtl' : 'ltr'}>
      <header className="exercise-progress-heading">
        <h2>{isFa ? 'انتخاب حرکت برای نمودار قدرت' : 'Select an exercise for the strength chart'}</h2>
        <button type="button" className="exercise-progress-icon" onClick={close} aria-label={isFa ? 'بستن' : 'Close'}>
          <Icon name="xmark" size={16} />
        </button>
      </header>
      {records.length > 6 && (
        <input type="search" className="exercise-progress-search" value={query} onChange={event => setQuery(event.target.value)} aria-label={isFa ? 'جست‌وجوی حرکت' : 'Search exercises'} placeholder={isFa ? 'جست‌وجوی حرکت' : 'Search exercises'} />
      )}
      <ul className="exercise-progress-lifts">
        {visible.map(record => (
          <li key={record.id}>
            <button type="button" className="exercise-lift-row exercise-progress-action" aria-pressed={record.id === selectedId} onClick={() => { onSelect(record.id); close() }}>
              <Thumb ex={exOr(record.id)} />
              <span className="exercise-lift-name">
                <strong>{record.name}</strong>
                <small>{num(record.completedSessions)} {isFa ? 'جلسه' : 'sessions'}</small>
              </span>
              {record.id === selectedId && <Icon name="check" size={16} />}
            </button>
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p className="exercise-progress-muted">{isFa ? 'حرکتی پیدا نشد.' : 'No exercises match your search.'}</p>}
    </div>
  )
}

export default function ProgressionChartCard({
  currentChartEx, records, setSelectedExId, isFa, chartMetric, setChartMetric,
  historyData, chartPoints, displayUnit, unit, num, weight,
}) {
  const state = useStore(s => s.S)
  const openSheet = useUI(s => s.openSheet)
  const [rangeDays, setRangeDays] = useState(0)
  const today = todayISO()
  const visiblePoints = useMemo(() => chartPointsInRange(chartPoints, rangeDays, today), [chartPoints, rangeDays, today])
  const strength = chartMetric === 'e1rm'
  const first = visiblePoints[0]
  const last = visiblePoints.at(-1)
  const bestInRange = visiblePoints.reduce((best, point) => !best || point.y >= best.y ? point : best, null)
  const delta = last && first ? Math.round((last.y - first.y) * 10) / 10 : 0
  const peak = currentChartEx?.best1rm
  const pctOfBest = last && peak > 0 ? Math.min(100, Math.round(last.y / peak * 100)) : null
  const bodyWeight = strength ? convertBodyWeight(bodyweightKgOf(state), 'kg', unit) : null
  const baseMetric = ({
    reps: [isFa ? 'تکرار' : 'Reps', isFa ? 'تکرار' : 'reps'],
    min: [isFa ? 'زمان' : 'Time', isFa ? 'دقیقه' : 'min'],
    sec: [isFa ? 'زمان' : 'Time', isFa ? 'ثانیه' : 'sec'],
  })[historyData?.metric] || [isFa ? 'وزنه' : 'Weight', displayUnit]
  const metricUnit = chartMetric === 'weight' ? baseMetric[1] : displayUnit
  const metrics = [
    { id: 'e1rm', title: isFa ? '۱RM' : '1RM', available: historyData?.e1rmPoints.length > 0 },
    { id: 'weight', title: baseMetric[0], available: true },
    { id: 'volume', title: isFa ? 'حجم' : 'Volume', available: historyData?.mode === 'reps' },
  ]
  const selectExercise = () => openSheet(close => (
    <ExercisePicker
      records={records}
      isFa={isFa}
      num={num}
      selectedId={currentChartEx.id}
      onSelect={setSelectedExId}
      close={close}
    />
  ))

  return (
    <section className="card exercise-progress-panel">
      <header className="exercise-progress-heading">
        <h2>{isFa ? 'روند قدرت' : 'Strength trend'}</h2>
        <span>{strength ? (isFa ? 'تخمین بیشینهٔ یک تکرار' : 'Estimated one-rep max') : metrics.find(metric => metric.id === chartMetric)?.title}</span>
      </header>
      {currentChartEx ? (
        <>
          <button type="button" className="exercise-lift-row exercise-lift-select exercise-progress-action" aria-haspopup="dialog" onClick={selectExercise}>
            <Thumb ex={exOr(currentChartEx.id)} />
            <strong className="exercise-lift-name">{currentChartEx.name}</strong>
            <span className="exercise-progress-icon"><Icon name="chevronDown" size={15} /></span>
          </button>
          <div className="exercise-progress-metrics" role="group" aria-label={isFa ? 'شاخص نمودار' : 'Chart metric'}>
            {metrics.filter(metric => metric.available).map(metric => (
              <button key={metric.id} type="button" aria-pressed={metric.id === chartMetric} onClick={() => setChartMetric(metric.id)}>{metric.title}</button>
            ))}
          </div>
          <div className="exercise-progress-metrics exercise-progress-range" role="group" aria-label={isFa ? 'بازهٔ نمودار' : 'Chart date range'}>
            {[30, 90, 0].map(days => (
              <button key={days} type="button" aria-pressed={days === rangeDays} onClick={() => setRangeDays(days)}>
                {days ? `${num(days)} ${isFa ? 'روز' : 'days'}` : (isFa ? 'همهٔ جلسات' : 'All sessions')}
              </button>
            ))}
          </div>
          {last ? (
            <>
              <div className="exercise-progress-heading exercise-strength-value">
                <bdi>{weight(last.y)} <small>{metricUnit}</small></bdi>
                {visiblePoints.length > 1 && (
                  <bdi className="exercise-strength-delta" data-direction={Math.sign(delta)} title={isFa ? 'تغییر از اولین جلسهٔ نمودار' : 'Change since the first session on this chart'}>
                    {delta === 0 ? (isFa ? 'بدون تغییر' : 'No change') : `${delta > 0 ? '+' : '−'}${weight(Math.abs(delta))} ${metricUnit}`}
                  </bdi>
                )}
              </div>
              {strength && pctOfBest != null && (
                <div className="exercise-peak">
                  <div className="exercise-progress-heading">
                    {bodyWeight > 0 && <span>{(last.y / bodyWeight).toLocaleString(isFa ? 'fa-IR' : undefined, { maximumFractionDigits: 2 })}× {isFa ? 'وزن بدن' : 'body weight'}</span>}
                    <span>{num(pctOfBest)}{isFa ? '٪ رکورد شخصی' : '% of personal best'}</span>
                  </div>
                  <progress max={100} value={pctOfBest} aria-label={isFa ? 'نسبت به رکورد شخصی' : 'Relative to personal best'} />
                </div>
              )}
              <div className="exercise-progress-chart" dir="ltr">
                <LineChart points={visiblePoints} h={120} unit={metricUnit} showDateTicks={false} color="var(--brand-blue, #2563eb)" />
                <div className="exercise-chart-caption">
                  <time dateTime={first.d}>{first.d ? fmtDate(first.d) : ''}</time>
                  <span>{num(visiblePoints.length)} {isFa ? 'جلسه' : 'sessions'}</span>
                  <time dateTime={last.d}>{last.d !== first.d && last.d ? fmtDate(last.d) : ''}</time>
                </div>
              </div>
              {visiblePoints.length > 1 && (
                <div className="exercise-week-summary">
                  <span>{isFa ? 'بهترین مقدار این بازه' : 'Best in this period'}</span>
                  <strong>{weight(bestInRange.y)} {metricUnit}{bestInRange.d ? ` · ${fmtDate(bestInRange.d)}` : ''}</strong>
                </div>
              )}
            </>
          ) : (
            <p className="exercise-progress-muted">
              {isFa ? 'برای این شاخص در بازهٔ انتخاب‌شده داده‌ای ثبت نشده است.' : 'No data recorded for this metric in the selected period.'}
            </p>
          )}
          <button type="button" className="exercise-progress-text-button" onClick={() => exerciseHistorySheet(currentChartEx.id)}>
            {isFa ? 'تاریخچهٔ این حرکت' : 'Exercise history'}
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
          </button>
        </>
      ) : <p className="exercise-progress-muted">{isFa ? 'با ثبت اولین تمرین، نمودار حرکت اینجا نمایش داده می‌شود.' : 'Log a workout to see your exercise trend here.'}</p>}
    </section>
  )
}
