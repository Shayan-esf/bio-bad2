import { useState, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { bwDeltaColor, weighInsSheet } from '@app/sheets.jsx'
import { lastBW, streakWeeks, workoutAt } from '../../../workout/lib/history/history.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { Segmented } from '@shared/ui/controls.jsx'
import Heatmap from '@shared/ui/charts/Heatmap.jsx'
import ActivityStatsDetailModal from '../../dialogs/ActivityStatsDetailModal.jsx'

export default function ActivityHeatmapCard({ S, nav, workouts, monthW, bwDelta30 }) {
  const isFa = baseLang(getLang()) === 'fa'
  const metric = S.heatmapMetric === 'vol' ? 'vol' : 'time'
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
        label: isFa ? 'کل جلسات' : t('Total'),
        value: num(workouts.length),
        unit: isFa ? 'جلسه' : t('Workouts'),
        action: isFa ? 'مشاهده تحلیل و راهنمای کل جلسات' : 'View total workouts analysis',
      },
      {
        key: 'month',
        label: isFa ? 'ماه جاری' : t('This month'),
        value: num(monthW),
        unit: isFa ? 'جلسه' : t('Workouts'),
        action: isFa ? 'مشاهده تحلیل جلسات ماه جاری' : 'View this month workouts analysis',
      },
      {
        key: 'adherence',
        label: isFa ? 'پیوستگی' : t('Streak'),
        value: num(streak),
        unit: isFa ? 'هفته' : t('Weeks'),
        sub: `${num(adherence.score)}٪`,
        action: isFa ? 'مشاهده تحلیل پیوستگی و وفاداری' : 'View adherence analysis',
      },
      {
        key: 'weight',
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
      <section className="card blue card-spec min-w-0" aria-labelledby="annual-activity-title">
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="calendar" tone="blue" size="md" className="self-center" aria-hidden="true" />
            <div className="min-w-0">
              <h2 id="annual-activity-title" className="card-spec-title" style={{ margin: 0 }}>
                {isFa ? 'تمرین در یک سال' : 'Year in training'}
              </h2>
              <div className="card-spec-sub">
                {isFa ? '۵۲ هفتهٔ اخیر' : 'Last 52 weeks'}
              </div>
            </div>
          </div>
          <Segmented
            className="ms-auto shrink-0 whitespace-nowrap !rounded-xl !border !border-[var(--sep)] [&_button]:min-h-9 [&_button]:!px-3 [&_button]:!text-xs [&_.on]:!text-blue-700 dark:[&_.on]:!text-blue-300 [&_.seg-sel]:!rounded-lg [&_.seg-sel]:!bg-blue-500/10 [&_.seg-sel]:!shadow-none"
            value={metric}
            onChange={next => useStore.getState().update(s => { s.heatmapMetric = next })}
            options={[
              { value: 'time', label: isFa ? 'زمان' : t('Time') },
              { value: 'vol', label: isFa ? 'حجم' : 'Volume', 'aria-label': isFa ? 'حجم تمرین' : 'Training volume' },
            ]}
          />
        </div>

        <div className="mt-4 min-w-0 rounded-2xl border border-[var(--sep)] bg-[var(--surface-card)] px-3 py-3 sm:px-4">
          <Heatmap
            S={S}
            metric={metric}
            compact
            footerAction={
              <button
                type="button"
                className="inline-flex min-h-9 min-w-0 items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2 text-xs font-semibold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)] focus-visible:outline-2 focus-visible:outline-blue-500"
                aria-label={isFa ? 'تاریخچهٔ تمرین' : 'Workout history'}
                onClick={() => nav('/history')}
              >
                <Icon name="calendar" size={14} className="shrink-0" />
                <span className="truncate">{t('History')}</span>
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} className="hidden shrink-0 sm:block" />
              </button>
            }
          />
        </div>

        <div className="mt-2 grid grid-cols-4 divide-x divide-[var(--sep)] rtl:divide-x-reverse border-y border-[var(--sep)] text-center">
          {statChips.map(chip => (
            <button
              key={chip.key}
              type="button"
              className="min-w-0 px-1 py-1.5 hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-blue-500"
              onClick={() => setDetailStatKey(chip.key)}
              title={chip.action}
            >
              <span className="block text-[10px] font-medium leading-tight text-[var(--label-2)]">{chip.label}</span>
              <span className="mt-0.5 flex flex-wrap items-baseline justify-center gap-x-1 leading-tight tabular-nums">
                <span className="text-sm font-bold text-[var(--label)]" style={chip.valueStyle}>{chip.value}</span>
                {chip.unit && <span className="text-[10px] text-[var(--label-2)]">{chip.unit}</span>}
                {chip.sub && <span className="text-[10px] font-semibold text-[var(--label-2)]">{chip.sub}</span>}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-[var(--label-2)]">
          <Icon name="sparkles" className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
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
      </section>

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



