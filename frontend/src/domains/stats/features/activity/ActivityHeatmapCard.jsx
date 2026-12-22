import { useState, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { weighInsSheet } from '@app/sheets.jsx'
import { workoutAt, workoutDay } from '../../../workout/lib/history/history.js'
import { calculateTargetStreak } from '@domains/today/features/streak/streak-calc.js'
import { computePlannedSessionsPerWeek } from '@domains/today/features/week-strip/lib/routine-substitution.js'
import { isoOf, SATURDAY, todayISO, weekDayOffset, weekStartOf } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import { Segmented } from '@shared/ui/controls.jsx'
import Heatmap from '@shared/ui/charts/Heatmap.jsx'
import ActivityStatsDetailModal from '../../dialogs/ActivityStatsDetailModal.jsx'
import ActivityDayModal from '../../dialogs/ActivityDayModal.jsx'
import { getConsistencyCardInsight } from '../../lib/activity-stats-insights.js'
import './activity-heatmap.css'

export default function ActivityHeatmapCard({ S, nav, workouts, monthW, bwDelta30 }) {
  const isFa = baseLang(getLang()) === 'fa'
  const metric = S.heatmapMetric === 'vol' ? 'vol' : 'time'
  const [detailStatKey, setDetailStatKey] = useState(null)
  const [modalDayKey, setModalDayKey] = useState(null)
  const todayIso = todayISO()

  // Split Adherence & Consistency Score (Last 28 Days) and Weekly Target
  const { adherence, weeklyTarget } = useMemo(() => {
    const now = Date.now()
    const ms28 = 28 * 86400000
    const recentWorkouts = (workouts || []).filter(w => {
      const ts = workoutAt(w) || (w.d ? new Date(w.d).getTime() : 0)
      return ts >= now - ms28
    })
    const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
    const today = new Date()
    today.setHours(12, 0, 0, 0)
    const wkStartDate = new Date(today)
    wkStartDate.setDate(today.getDate() - weekDayOffset(today.getDay(), ws))

    const targetWeekly = computePlannedSessionsPerWeek(S, wkStartDate) || 4
    const targetMonthly = targetWeekly * 4
    const score = targetMonthly > 0 ? Math.min(100, Math.round((recentWorkouts.length / targetMonthly) * 100)) : 100

    return {
      adherence: {
        score,
        done: recentWorkouts.length,
        target: targetMonthly,
        weeklyAvg: Math.round((recentWorkouts.length / 4) * 10) / 10,
      },
      weeklyTarget: targetWeekly,
    }
  }, [workouts, S, isFa])

  const streakData = useMemo(() => calculateTargetStreak({
    S,
    today: new Date(`${todayIso}T12:00:00`),
    plannedPerWeek: weeklyTarget,
  }), [S, todayIso, weeklyTarget, isFa])
  const streak = streakData.streakWeeks
  const frozenDays = useMemo(() => new Set(streakData.frozenDays), [streakData.frozenDays])

  const consistencyInsight = useMemo(() => getConsistencyCardInsight({
    workouts,
    adherence,
    streakData,
    weeklyTarget,
    isFa,
  }), [workouts, adherence, streakData, weeklyTarget, isFa])

  const num = (n) => (isFa ? toPersianDigits(n) : n)

  const resolvedMonthW = isFa ? streakData.doneThisMonth : monthW

  const statChips = useMemo(() => {
    return [
      {
        key: 'total',
        label: t("Total"),
        value: num(workouts.length),
        unit: t("Workouts"),
        action: t("View total workouts analysis"),
      },
      {
        key: 'month',
        label: t("This month"),
        value: num(resolvedMonthW),
        unit: t("Workouts"),
        action: t("View this month workouts analysis"),
      },
      {
        key: 'adherence',
        label: t("28d adherence"),
        value: num(adherence.score),
        unit: t("%"),
        action: t("View adherence analysis"),
      },
    ]
  }, [isFa, workouts.length, resolvedMonthW, adherence.score])

  return (
    <>
      <section className="card blue card-spec min-w-0" aria-labelledby="annual-activity-title">
        <CardHeader
          title={t("Consistency")}
          subtitle={t("Last 52 weeks")}
          icon="calendar"
          tone="blue"
          showOpen={false}
          actions={
            <Segmented
              className="shrink-0 whitespace-nowrap !rounded-xl !border !border-[var(--sep)] [&_button]:min-h-9 [&_button]:!px-2.5 [&_button]:!text-xs [&_.on]:!text-blue-700 dark:[&_.on]:!text-blue-300 [&_.seg-sel]:!rounded-lg [&_.seg-sel]:!bg-blue-500/10 [&_.seg-sel]:!shadow-none"
              value={metric}
              onChange={next => useStore.getState().update(s => { s.heatmapMetric = next })}
              options={[
                { value: 'time', label: t("Time") },
                { value: 'vol', label: isFa ? 'حجم' : t("Volume"), 'aria-label': t("Training volume") },
              ]}
            />
          }
        />

        <div className="min-w-0 rounded-2xl border border-[var(--sep)] bg-[var(--surface-card)] px-3.5 py-3.5 sm:px-4">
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
                aria-label={t("Workout history")}
                onClick={() => nav('/history')}
              >
                <Icon name="calendar" size={13} className="shrink-0" />
                <span className="truncate">{t('History')}</span>
              </button>
            }
          />

          {/* Consistency Footer: Streak & History */}
          <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-[color-mix(in_srgb,var(--sep)_45%,transparent)] pt-2.5 text-xs font-semibold text-[var(--label-2)]">
            <div className="flex items-center gap-1.5 tabular-nums">
              <Icon name="flame" size={14} className="shrink-0 text-current" />
              <span>
                {isFa ? `${num(streak)} هفته پیوسته` : `${streak}-week streak`}
              </span>
            </div>
            <div className="flex items-center gap-2 tabular-nums">
              <button
                type="button"
                onClick={() => nav('/history')}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-[var(--label-2)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--label)] active:scale-95"
                aria-label={t("Workout history")}
              >
                <span>{t('History')}</span>
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} className="text-current" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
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

        <div className="card-spec-insight !flex !items-center !gap-2.5 !rounded-xl !border-0 !bg-[var(--surface-2)] !px-3 !py-2.5">
          <Icon
            name={consistencyInsight.icon}
            size={16}
            className={`shrink-0 !m-0 ${
              consistencyInsight.tone === 'emerald'
                ? '!text-emerald-600 dark:!text-emerald-400'
                : consistencyInsight.tone === 'blue'
                  ? '!text-blue-600 dark:!text-blue-400'
                  : '!text-amber-500 dark:!text-amber-400'
            }`}
          />
          <p className="m-0 min-w-0 flex-1 text-[11.5px] leading-5 text-[var(--label-2)]">
            {consistencyInsight.parts.map((part, idx) =>
              part.bold ? (
                <strong key={idx} className="font-bold text-[var(--label)]">
                  {part.text}
                </strong>
              ) : (
                <span key={idx}>{part.text}</span>
              )
            )}
          </p>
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
        monthW={resolvedMonthW}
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
