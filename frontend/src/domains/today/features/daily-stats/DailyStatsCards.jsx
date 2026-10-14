import { useMemo } from 'react'
import { t } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum, fmtDur } from '../../../../lib/i18n/format.js'
import { workoutVolume, setsDone, workSetsDone, lastBW } from '../../../../lib/history/history.js'
import { bwDeltaColor, bwSheet, goalSheet, weighInsSheet } from '../../../../sheets.jsx'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'
import Icon from '../../../../components/ui/Icon.jsx'
import LineChart from '../../../../components/charts/LineChart.jsx'

export default function DailyStatsCards({ S, nav, thisWeekStats, bwPoints, bw, delta }) {
  return (
    <>
      {/* 2-Column Metrics */}
      <div className="home-metrics-grid">
        <div className="metric-stat-card">
          <div className="metric-stat-top">
            <div className="metric-stat-icon-wrap blue">
              <Icon name="dumbbell" />
            </div>
            <span className="metric-stat-badge">این هفته</span>
          </div>
          <div className="metric-stat-body">
            <div className="metric-stat-val-row">
              <span className="metric-stat-num">{toPersianDigits(thisWeekStats.sets)}</span>
              <span className="metric-stat-unit">ست</span>
            </div>
            <span className="metric-stat-lbl">مجموع ست‌های تمرین‌شده</span>
          </div>
        </div>

        <div className="metric-stat-card">
          <div className="metric-stat-top">
            <div className="metric-stat-icon-wrap green">
              <Icon name="flame" />
            </div>
            <span className="metric-stat-badge">تنـاژ</span>
          </div>
          <div className="metric-stat-body">
            <div className="metric-stat-val-row">
              <span className="metric-stat-num">
                {toPersianDigits(Math.round(thisWeekStats.volume).toLocaleString('fa-IR'))}
              </span>
              <span className="metric-stat-unit">{S.unit || 'kg'}</span>
            </div>
            <span className="metric-stat-lbl">کل حجم تمرینی هفته</span>
          </div>
        </div>
      </div>

      {/* Bodyweight Trend Card */}
      <div className="card card-energy" style={{ marginBottom: 12 }}>
        <div className="row between bw-head" style={{ marginBottom: 10, alignItems: 'center' }}>
          <div className="row" style={{ gap: 14, alignItems: 'center' }}>
            <span className="card-icon-squircle peach">
              <Icon name="scale" />
            </span>
            <div>
              <h2 style={{ margin: 0, fontSize: 16 }}>تغییرات وزن بدن</h2>
              <div className="muted small" style={{ marginTop: 2 }}>
                {bw ? `${toPersianDigits(fmtNum(bw.w))} ${S.unit || 'kg'}` : 'ثبت منظم وزن'}
                {delta !== null && (
                  <span style={{ marginInlineStart: 8, color: bwDeltaColor(delta, bw.w) }}>
                    ({delta > 0 ? '+' : ''}{toPersianDigits(fmtNum(delta))})
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="row" style={{ gap: 6 }}>
            <button className="iconbtn sm" onClick={goalSheet} title={t('Goal')} aria-label={t('Goal')}>
              <Icon name="target" />
            </button>
            <button className="iconbtn sm" onClick={bwSheet} title={t('Log')} aria-label={t('Log')}>
              <Icon name="plus" />
            </button>
          </div>
        </div>

        {bwPoints.length > 1 ? (
          <div className="chart" style={{ height: 110 }}>
            <LineChart points={bwPoints} h={110} unit={S.unit} goal={S.targetW} />
          </div>
        ) : (
          <div className="muted small" style={{ padding: '16px 0', textAlign: 'center' }}>
            {bwPoints.length === 1 ? 'یک وزن ثبت شده؛ برای دیدن نمودار وزن جدید ثبت کنید.' : 'هنوز وزنی ثبت نشده است.'}
          </div>
        )}
      </div>
    </>
  )
}
