import { useState, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { workoutDetailSheet, calendarSheet, dayOverrideSheet, bwDeltaColor, weighInsSheet } from '@app/sheets.jsx'
import { lastBW, streakWeeks, workoutDay, workoutAt } from '../../../workout/lib/history/history.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import Icon from '@shared/ui/Icon.jsx'
import Heatmap from '@shared/ui/charts/Heatmap.jsx'
import ActivityStatsDetailModal from '../../dialogs/ActivityStatsDetailModal.jsx'

export default function ActivityHeatmapCard({ S, nav, workouts, monthW, bwDelta30 }) {
  const isFa = baseLang(getLang()) === 'fa'
  const streak = streakWeeks(S)
  const [detailStatKey, setDetailStatKey] = useState(null)

  // Split Adherence & Consistency Score (Last 28 Days)
  const adherence = useMemo(() => {
    const now = Date.now()
    const ms28 = 28 * 86400000
    const recentWorkouts = (workouts || []).filter(w => {
      const ts = workoutAt(w) || (w.d ? new Date(w.d).getTime() : 0)
      return ts >= now - ms28
    })
    const plannedDays = S?.weeklyPlan?.days ? Object.values(S.weeklyPlan.days).filter(Boolean).length : 0
    const targetWeekly = plannedDays > 0 ? plannedDays : (S?.routines?.length ? Math.min(S.routines.length, 5) : 3)
    const targetMonthly = targetWeekly * 4
    const score = targetMonthly > 0 ? Math.min(100, Math.round((recentWorkouts.length / targetMonthly) * 100)) : 100
    return {
      score,
      done: recentWorkouts.length,
      target: targetMonthly,
      weeklyAvg: Math.round((recentWorkouts.length / 4) * 10) / 10,
    }
  }, [workouts, S])

  return (
    <>
      {/* 4 Summary Stat Tiles */}
      <div className="home-metrics-grid" style={{ marginBottom: 16 }}>
        <div
          className="metric-stat-card cursor-pointer select-none active:scale-[0.98] transition-transform"
          onClick={() => setDetailStatKey('total')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setDetailStatKey('total')
            }
          }}
          role="button"
          tabIndex={0}
          style={{ cursor: 'pointer' }}
          title={isFa ? 'مشاهده تحلیل و راهنمای کل جلسات' : t('Workouts')}
          aria-label={isFa ? 'مشاهده تحلیل و راهنمای کل جلسات' : 'View total workouts analysis'}
        >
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

        <div
          className="metric-stat-card cursor-pointer select-none active:scale-[0.98] transition-transform"
          onClick={() => setDetailStatKey('month')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setDetailStatKey('month')
            }
          }}
          role="button"
          tabIndex={0}
          style={{ cursor: 'pointer' }}
          title={isFa ? 'مشاهده تحلیل جلسات ماه جاری' : t('This month')}
          aria-label={isFa ? 'مشاهده تحلیل جلسات ماه جاری' : 'View this month workouts analysis'}
        >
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

        <div
          className="metric-stat-card cursor-pointer select-none active:scale-[0.98] transition-transform"
          onClick={() => setDetailStatKey('adherence')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setDetailStatKey('adherence')
            }
          }}
          role="button"
          tabIndex={0}
          style={{ cursor: 'pointer' }}
          title={isFa ? 'مشاهده تحلیل پیوستگی و وفاداری' : 'View adherence analysis'}
          aria-label={isFa ? 'مشاهده تحلیل پیوستگی و وفاداری' : 'View adherence analysis'}
        >
          <div className="metric-stat-top">
            <div className="metric-stat-icon-wrap orange">
              <Icon name="flame" />
            </div>
            <span className="metric-stat-badge">{isFa ? `${toPersianDigits(adherence.score)}٪ وفاداری` : `${adherence.score}% Split`}</span>
          </div>
          <div className="metric-stat-body">
            <div className="metric-stat-val-row">
              <span className="metric-stat-num">{isFa ? toPersianDigits(streak) : streak}</span>
              <span className="metric-stat-unit">{isFa ? 'هفته' : t('Weeks')}</span>
            </div>
            <span className="metric-stat-lbl">{isFa ? `پیوستگی · ${toPersianDigits(adherence.score)}٪ پایبندی اسپلیت` : `Streak · ${adherence.score}% Adherence`}</span>
          </div>
        </div>

        <div
          className="metric-stat-card cursor-pointer select-none active:scale-[0.98] transition-transform"
          onClick={() => setDetailStatKey('weight')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setDetailStatKey('weight')
            }
          }}
          role="button"
          tabIndex={0}
          style={{ cursor: 'pointer' }}
          title={isFa ? 'مشاهده تحلیل تغییرات وزن' : t('All weigh-ins')}
          aria-label={isFa ? 'مشاهده تحلیل تغییرات وزن' : 'View weight analysis'}
        >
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

      {/* 3D Multi-State Character & Activity Stats Insights Modal */}
      <ActivityStatsDetailModal
        isOpen={Boolean(detailStatKey)}
        initialStatKey={detailStatKey || 'total'}
        workouts={workouts}
        monthW={monthW}
        adherence={adherence}
        streak={streak}
        bwDelta30={bwDelta30}
        unit={S.unit || 'kg'}
        onClose={() => setDetailStatKey(null)}
        onNavigateHistory={() => nav('/history')}
        onOpenWeighIns={() => weighInsSheet()}
      />

      {/* 52-week Activity Heatmap Card */}
      <div className="card card-activity card-spec">
        <div className="card-spec-header">
          <div className="card-spec-header-right">
            <span className="card-icon-squircle mint">
              <Icon name="calendar" />
            </span>
            <div>
              <h2 className="card-spec-title" style={{ margin: 0 }}>
                {isFa ? 'فعالیت سالانه (۵۲ هفته)' : t('Activity (last 12 months)')}
              </h2>
              <div className="card-spec-sub">
                {isFa
                  ? `${toPersianDigits(workouts.length)} تمرین ثبت‌شده در ۱۲ ماه اخیر`
                  : `${workouts.length} workouts completed across last 12 months`}
              </div>
            </div>
          </div>
          <button
            className="card-circle-open-btn"
            onClick={() => nav('/history')}
            aria-label={t('History')}
            type="button"
            title={isFa ? 'مشاهده تاریخچه کامل' : t('History')}
          >
            <span className="sr-only">{t('History')}</span>
            <Icon name="chevronRight" />
          </button>
        </div>

        <div className="card-spec-metric-row flex flex-wrap items-center gap-2">
          <div className="card-spec-metric-val">
            {isFa ? toPersianDigits(monthW) : monthW}
            <span className="card-spec-metric-max"> / {isFa ? 'ماه جاری' : 'this month'}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="card-spec-badge green">
              <span className="card-spec-dot" />
              <span>
                {streak > 0
                  ? (isFa ? `${toPersianDigits(streak)} هفته مداوم` : `${streak} wk streak`)
                  : (isFa ? 'شروع زنجیره جدید' : 'New streak')}
              </span>
            </div>
            <div className="card-spec-badge blue">
              <span className="card-spec-dot" style={{ backgroundColor: 'var(--accent, #3b82f6)' }} />
              <span>
                {isFa
                  ? `پایبندی: ${toPersianDigits(adherence.score)}٪ (${toPersianDigits(adherence.done)}/${toPersianDigits(adherence.target)} جلسه)`
                  : `Adherence: ${adherence.score}% (${adherence.done}/${adherence.target})`}
              </span>
            </div>
          </div>
        </div>

        <div className="my-1">
          <Heatmap
            S={S}
            metric={S.heatmapMetric === 'vol' ? 'vol' : 'time'}
            onMetricChange={metric => useStore.getState().update(s => { s.heatmapMetric = metric })}
            onDay={iso => {
              const ws = workouts.filter(w => workoutDay(w) === iso)
              if (ws.length === 1) workoutDetailSheet(ws[0])
              else if (ws.length) calendarSheet(iso)
              else dayOverrideSheet(iso)
            }}
          />
        </div>

        {/* Heatmap Coaching Insight */}
        <div className="card-spec-insight">
          <Icon name="sparkles" />
          <span>
            {streak >= 3
              ? (isFa
                  ? `عالی است! پیوستگی ${toPersianDigits(streak)} هفته‌ای شما پایه‌ای قوی برای سازگاری عصبی-عضلانی و پیشرفت بلندمدت است.`
                  : `Great consistency! Your ${streak}-week streak ensures solid neuromuscular adaptations and progressive gains.`)
              : (isFa
                  ? 'پیوستگی منظم در تمرین هفتگی حتی با جلسات کوتاه‌تر، نتایج بهتری نسبت به تمرینات سنگین نامنظم دارد.'
                  : t('Consistency in weekly training drives far better adaptations than sporadic high-volume sessions.'))}
          </span>
        </div>
      </div>
    </>
  )
}
