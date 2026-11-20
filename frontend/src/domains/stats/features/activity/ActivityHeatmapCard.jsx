import { useState, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { workoutDetailSheet, calendarSheet, dayOverrideSheet, bwDeltaColor, weighInsSheet } from '@app/sheets.jsx'
import { lastBW, streakWeeks, workoutDay, workoutAt } from '../../../workout/lib/history/history.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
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

  const statChips = useMemo(() => {
    const num = (n) => (isFa ? toPersianDigits(n) : n)
    const bwDeltaValue = bwDelta30 === null ? null : `${bwDelta30 > 0 ? '+' : ''}${num(fmtNum(bwDelta30))}`
    const bwStyle = bwDelta30 !== null
      ? { color: bwDeltaColor(bwDelta30, (lastBW(S) || {}).w || 0) }
      : undefined
    return [
      {
        key: 'total',
        color: 'blue',
        icon: 'dumbbell',
        label: isFa ? 'کل جلسات' : t('Total'),
        value: num(workouts.length),
        unit: isFa ? 'جلسه' : t('Workouts'),
        action: isFa ? 'مشاهده تحلیل و راهنمای کل جلسات' : 'View total workouts analysis',
      },
      {
        key: 'month',
        color: 'green',
        icon: 'calendar',
        label: isFa ? 'ماه جاری' : t('This month'),
        value: num(monthW),
        unit: isFa ? 'جلسه' : t('Workouts'),
        action: isFa ? 'مشاهده تحلیل جلسات ماه جاری' : 'View this month workouts analysis',
      },
      {
        key: 'adherence',
        color: 'orange',
        icon: 'flame',
        label: isFa ? 'پیوستگی' : t('Streak'),
        value: num(streak),
        unit: isFa ? 'هفته' : t('Weeks'),
        sub: `${num(adherence.score)}٪`,
        action: isFa ? 'مشاهده تحلیل پیوستگی و وفاداری' : 'View adherence analysis',
      },
      {
        key: 'weight',
        color: 'purple',
        icon: 'scale',
        label: isFa ? 'وزن ۳۰ روز' : t('Weight 30d'),
        value: bwDeltaValue ?? '—',
        unit: bwDeltaValue === null ? null : (S.unit || 'kg'),
        valueStyle: bwStyle,
        action: isFa ? 'مشاهده تحلیل تغییرات وزن' : 'View weight analysis',
      },
    ]
  }, [isFa, workouts, monthW, streak, adherence.score, bwDelta30, S])

  return (
    <>
      {/* 52-week Activity Heatmap + compact stat strip */}
      <div className="card card-activity card-spec">
        <div className="card-spec-header">
          <div className="card-spec-header-right">
            <span className="card-icon-squircle mint">
              <Icon name="calendar" />
            </span>
            <div>
              <h2 className="card-spec-title" style={{ margin: 0 }}>
                {isFa ? 'فعالیت سالانه' : t('Activity')}
              </h2>
              <div className="card-spec-sub">
                {isFa ? '۵۲ هفته · ۱۲ ماه اخیر' : '52 weeks · last 12 months'}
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
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} />
          </button>
        </div>

        <div className="act-stat-strip">
          {statChips.map((chip) => (
            <div
              key={chip.key}
              className="act-stat-chip"
              onClick={() => setDetailStatKey(chip.key)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setDetailStatKey(chip.key)
                }
              }}
              role="button"
              tabIndex={0}
              title={chip.action}
              aria-label={chip.action}
            >
              <div className="act-chip-head">
                <span className={`act-chip-icon metric-stat-icon-wrap ${chip.color}`}>
                  <Icon name={chip.icon} />
                </span>
                <span className="act-chip-label">{chip.label}</span>
              </div>
              <div className="act-chip-val-row">
                <span className="act-chip-val" style={chip.valueStyle}>{chip.value}</span>
                {chip.unit && <span className="act-chip-unit">{chip.unit}</span>}
                {chip.sub && <span className="act-chip-sub">{chip.sub}</span>}
              </div>
            </div>
          ))}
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

      {/* 4-Stat Detail Modal */}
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
    </>
  )
}
