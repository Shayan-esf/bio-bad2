import { useStore } from '../../../../store/useStore.js'
import { workoutDetailSheet, calendarSheet, dayOverrideSheet, bwSheet, bwDeltaColor } from '../../../../sheets.jsx'
import { lastBW, streakWeeks, workoutDay } from '../../../../lib/history/history.js'
import { fmtNum } from '../../../../lib/i18n/format.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'
import Icon from '../../../../components/ui/Icon.jsx'
import Heatmap from '../../../../components/charts/Heatmap.jsx'

export default function ActivityHeatmapCard({ S, nav, workouts, monthW, bwDelta30 }) {
  const isFa = baseLang(getLang()) === 'fa'

  return <>
    <div className="home-metrics-grid" style={{ marginBottom: 16 }}>
      <div className="metric-stat-card" {...tappable(() => nav('/history'))} style={{ cursor: 'pointer' }}>
        <div className="metric-stat-top">
          <div className="metric-stat-icon-wrap blue">
            <Icon name="dumbbell" />
          </div>
          <span className="metric-stat-badge">{isFa ? 'کل جلسات' : t('Total')}</span>
        </div>
        <div className="metric-stat-body">
          <div className="metric-stat-val-row">
            <span className="metric-stat-num">{isFa ? toPersianDigits(workouts.length) : workouts.length}</span>
            <span className="metric-stat-unit">{isFa ? 'جلسه' : t('Workouts')}</span>
          </div>
          <span className="metric-stat-lbl">{isFa ? 'تمرین‌های کامل‌شده' : t('Workouts')}</span>
        </div>
      </div>

      <div className="metric-stat-card">
        <div className="metric-stat-top">
          <div className="metric-stat-icon-wrap green">
            <Icon name="calendar" />
          </div>
          <span className="metric-stat-badge">{isFa ? 'این ماه' : t('This month')}</span>
        </div>
        <div className="metric-stat-body">
          <div className="metric-stat-val-row">
            <span className="metric-stat-num">{isFa ? toPersianDigits(monthW) : monthW}</span>
            <span className="metric-stat-unit">{isFa ? 'جلسه' : t('Workouts')}</span>
          </div>
          <span className="metric-stat-lbl">{isFa ? 'جلسات ماه جاری' : t('This month')}</span>
        </div>
      </div>

      <div className="metric-stat-card">
        <div className="metric-stat-top">
          <div className="metric-stat-icon-wrap orange">
            <Icon name="flame" />
          </div>
          <span className="metric-stat-badge">{isFa ? 'پیوستگی' : t('Streak')}</span>
        </div>
        <div className="metric-stat-body">
          <div className="metric-stat-val-row">
            <span className="metric-stat-num">{isFa ? toPersianDigits(streakWeeks(S)) : streakWeeks(S)}</span>
            <span className="metric-stat-unit">{isFa ? 'هفته' : t('Weeks')}</span>
          </div>
          <span className="metric-stat-lbl">{isFa ? 'استریک متوالی تمرین' : t('Week streak')}</span>
        </div>
      </div>

      <div className="metric-stat-card" {...tappable(() => bwSheet())} style={{ cursor: 'pointer' }}>
        <div className="metric-stat-top">
          <div className="metric-stat-icon-wrap purple">
            <Icon name="scale" />
          </div>
          {bwDelta30 !== null ? (
            <span className="metric-stat-badge" style={{ color: bwDeltaColor(bwDelta30, (lastBW(S) || {}).w || 0) }}>
              {bwDelta30 > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(bwDelta30)) : fmtNum(bwDelta30)}
            </span>
          ) : (
            <span className="metric-stat-badge">{isFa ? '۳۰ روز' : '30d'}</span>
          )}
        </div>
        <div className="metric-stat-body">
          <div className="metric-stat-val-row">
            <span className="metric-stat-num" style={bwDelta30 !== null ? { color: bwDeltaColor(bwDelta30, (lastBW(S) || {}).w || 0) } : undefined}>
              {bwDelta30 === null ? '—' : (bwDelta30 > 0 ? '+' : '') + (isFa ? toPersianDigits(fmtNum(bwDelta30)) : fmtNum(bwDelta30))}
            </span>
            <span className="metric-stat-unit">{S.unit || 'kg'}</span>
          </div>
          <span className="metric-stat-lbl">{isFa ? 'تغییرات وزن ۳۰ روز گذشته' : t('Weight 30d')}</span>
        </div>
      </div>
    </div>

    <div className="card card-activity">
      <div className="card-header">
        <div className="card-title-wrap">
          <span className="card-icon-squircle mint">
            <Icon name="calendar" />
          </span>
          <div>
            <h2 style={{ margin: 0, fontSize: 17 }}>{isFa ? 'فعالیت سالانه (۵۲ هفته)' : t('Activity (last 12 months)')}</h2>
            <div className="muted small" style={{ marginTop: 2 }}>{isFa ? `${toPersianDigits(workouts.length)} تمرین ثبت‌شده` : `${workouts.length} ${t('Workouts')}`}</div>
          </div>
        </div>
      </div>
      <Heatmap
        S={S}
        metric={S.heatmapMetric === 'vol' ? 'vol' : 'time'}
        onMetricChange={metric => useStore.getState().update(s => { s.heatmapMetric = metric })}
        onDay={iso => { const ws = workouts.filter(w => workoutDay(w) === iso); if (ws.length === 1) workoutDetailSheet(ws[0]); else if (ws.length) calendarSheet(iso); else dayOverrideSheet(iso) }}
      />
    </div>
  </>
}
