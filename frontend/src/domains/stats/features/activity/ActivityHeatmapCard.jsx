import { useState, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { weighInsSheet } from '@app/sheets.jsx'
import { streakWeeks, workoutAt, workoutDay } from '../../../workout/lib/history/history.js'
import { calculateTargetStreak } from '@domains/today/features/streak/streak-calc.js'
import { isoOf, todayISO, weekDayOffset, weekStartOf } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { Segmented } from '@shared/ui/controls.jsx'
import Heatmap from '@shared/ui/charts/Heatmap.jsx'
import ActivityStatsDetailModal from '../../dialogs/ActivityStatsDetailModal.jsx'
import ActivityDayModal from '../../dialogs/ActivityDayModal.jsx'
import './activity-heatmap.css'

export default function ActivityHeatmapCard({ S, nav, workouts, monthW, bwDelta30 }) {
  const isFa = baseLang(getLang()) === 'fa'
  const metric = S.heatmapMetric === 'vol' ? 'vol' : 'time'
  const streak = streakWeeks(S)
  const [detailStatKey, setDetailStatKey] = useState(null)
  const [modalDayKey, setModalDayKey] = useState(null)
  const todayIso = todayISO()
  const frozenDays = useMemo(() => new Set(calculateTargetStreak({
    S,
    today: new Date(`${todayIso}T12:00:00`),
  }).frozenDays), [S, todayIso, isFa])

  // Split Adherence & Consistency Score (Last 28 Days) and Current Week Progress
  const { adherence, thisWeekCount, weeklyTarget } = useMemo(() => {
    const now = Date.now()
    const ms28 = 28 * 86400000
    const recentWorkouts = (workouts || []).filter(w => {
      const ts = workoutAt(w) || (w.d ? new Date(w.d).getTime() : 0)
      return ts >= now - ms28
    })
    const plannedDays = S?.weeklyPlan?.days ? Object.values(S.weeklyPlan.days).filter(Boolean).length : 0
    const targetWeekly = plannedDays > 0 ? plannedDays : (S?.routines?.length ? Math.min(S.routines.length, 5) : 4)
    const targetMonthly = targetWeekly * 4
    const score = targetMonthly > 0 ? Math.min(100, Math.round((recentWorkouts.length / targetMonthly) * 100)) : 100

    const ws = isFa ? 6 : weekStartOf(S)
    const today = new Date()
    today.setHours(12, 0, 0, 0)
    const wkStart = new Date(today)
    wkStart.setDate(today.getDate() - weekDayOffset(today.getDay(), ws))
    const wkStartIso = isoOf(wkStart)
    const todayIso = todayISO()
    const weekDone = (workouts || []).filter(w => {
      const d = workoutDay(w)
      return d && d >= wkStartIso && d <= todayIso
    }).length

    return {
      adherence: {
        score,
        done: recentWorkouts.length,
        target: targetMonthly,
        weeklyAvg: Math.round((recentWorkouts.length / 4) * 10) / 10,
      },
      thisWeekCount: weekDone,
      weeklyTarget: targetWeekly,
    }
  }, [workouts, S, isFa])

  const num = (n) => (isFa ? toPersianDigits(n) : n)

  const statChips = useMemo(() => {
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
        action: isFa ? 'مشاهده تحلیل پیوستگی و وفاداری' : 'View adherence analysis',
      },
    ]
  }, [isFa, workouts, monthW, streak])

  return (
    <>
      <section className="card blue card-spec min-w-0" aria-labelledby="annual-activity-title">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="calendar" tone="blue" size="md" className="self-center" aria-hidden="true" />
            <div className="min-w-0">
              <h2 id="annual-activity-title" className="card-spec-title" style={{ margin: 0 }}>
                {isFa ? 'پیوستگی تمرین' : 'Consistency'}
              </h2>
              <div className="card-spec-sub">
                {isFa ? '۵۲ هفتهٔ اخیر · برای جزئیات روی هر روز بزنید' : 'Last 52 weeks · Tap any day for details'}
              </div>
            </div>
          </div>

          <div className="ms-auto flex shrink-0 items-center gap-2">
            <Segmented
              className="shrink-0 whitespace-nowrap !rounded-xl !border !border-[var(--sep)] [&_button]:min-h-9 [&_button]:!px-2.5 [&_button]:!text-xs [&_.on]:!text-blue-700 dark:[&_.on]:!text-blue-300 [&_.seg-sel]:!rounded-lg [&_.seg-sel]:!bg-blue-500/10 [&_.seg-sel]:!shadow-none"
              value={metric}
              onChange={next => useStore.getState().update(s => { s.heatmapMetric = next })}
              options={[
                { value: 'time', label: isFa ? 'زمان' : t('Time') },
                { value: 'vol', label: isFa ? 'حجم' : 'Volume', 'aria-label': isFa ? 'حجم تمرین' : 'Training volume' },
              ]}
            />
          </div>
        </div>

        <div className="mt-3.5 min-w-0 rounded-2xl border border-[var(--sep)] bg-[var(--surface-card)] px-3.5 py-3.5 sm:px-4">
          <Heatmap
            S={S}
            metric={metric}
            compact
            weeks={52}
            showAllDayLabels
            largeCells
            hideInspector
            hideLegend
            allowEmptyDayClick
            frozenDays={frozenDays}
            onDay={setModalDayKey}
            footerAction={
              <button
                type="button"
                className="inline-flex min-h-8 min-w-0 items-center gap-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 text-[11px] font-semibold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)] focus-visible:outline-2 focus-visible:outline-blue-500"
                aria-label={isFa ? 'تاریخچهٔ تمرین' : 'Workout history'}
                onClick={() => nav('/history')}
              >
                <Icon name="calendar" size={13} className="shrink-0" />
                <span className="truncate">{t('History')}</span>
              </button>
            }
          />

          {/* Consistency Footer: Streak & Weekly Progress */}
          <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-[color-mix(in_srgb,var(--sep)_45%,transparent)] pt-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[var(--label)]">
              <Icon name="flame" size={15} className="shrink-0 text-amber-500" />
              <span>
                {isFa ? `${num(streak)} هفته پیوستگی` : `${streak}-week streak`}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[var(--label-2)] tabular-nums">
              <span>
                {isFa
                  ? `${num(thisWeekCount)} از ${num(weeklyTarget)} این هفته`
                  : `${thisWeekCount} of ${weeklyTarget} this week`}
              </span>
              <span className="h-3.5 w-px bg-[var(--sep)]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => nav('/history')}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-[var(--label-2)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--label)] active:scale-95"
                aria-label={isFa ? 'تاریخچهٔ تمرین' : 'Workout history'}
              >
                <span>{t('History')}</span>
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} className="opacity-75" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2">
          {statChips.map(chip => (
            <button
              key={chip.key}
              type="button"
              className="min-w-0 rounded-xl border border-[color-mix(in_srgb,var(--sep)_35%,transparent)] bg-[var(--surface-2)] px-2.5 py-2 text-center transition-colors hover:bg-[var(--surface-3)] focus-visible:outline-2 focus-visible:outline-blue-500"
              onClick={() => setDetailStatKey(chip.key)}
              title={chip.action}
            >
              <span className="block text-[11px] font-medium leading-tight text-[var(--label-2)]">{chip.label}</span>
              <span className="mt-1 flex flex-wrap items-baseline justify-center gap-x-1 gap-y-0.5 leading-tight tabular-nums">
                <span className="text-sm font-bold text-[var(--label)]">{chip.value}</span>
                {chip.unit && <span className="text-[11px] text-[var(--label-2)]">{chip.unit}</span>}
              </span>
            </button>
          ))}
        </div>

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
      </section>

      <ActivityDayModal
        isOpen={Boolean(modalDayKey)}
        dayKey={modalDayKey}
        isFrozen={frozenDays.has(modalDayKey)}
        S={S}
        workouts={workouts}
        onClose={() => setModalDayKey(null)}
      />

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
