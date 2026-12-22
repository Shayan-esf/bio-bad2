import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { exerciseHistorySheet } from '@app/sheets.jsx'
import { EXIDX, exOr } from '@domains/exercises/lib/exercises.js'
import { Thumb } from '@domains/media/index.js'
import { recentStrengthInsights, strengthBalanceSummary, weightedPersonalRecords, workoutWeekSummary } from '@domains/stats/features/exercise-progress/progress-summary.js'
import { DAYS, DAYN, fmtDate, fmtDateRange, SATURDAY, SUNDAY, todayISO, weekStartOf } from '@shared/lib/i18n/format.js'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'
import { useStore } from '@store/core/useStore.js'
import './exercise-progress.css'

const FA_DAYS = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش']

export function WeeklyProgressCard({ records, isFa, num, onSelectExercise }) {
  const state = useStore(s => s.S)
  const [weeksBack, setWeeksBack] = useState(0)
  const today = todayISO()
  const weekStart = isFa && state.weekStart !== SUNDAY ? SATURDAY : weekStartOf(state)
  const { days, total, sessions, priorSets, start, end, hasOlderWeeks } = useMemo(
    () => workoutWeekSummary(state.workouts || [], today, weekStart, weeksBack),
    [state.workouts, today, weekStart, weeksBack],
  )
  const { push, pull, gain } = useMemo(() => recentStrengthInsights(state, records, today), [state, records, today])
  const max = Math.max(1, ...days.map(day => day.sets))
  const splitLabel = isFa
    ? `۴ هفتهٔ اخیر · ${num(push)} ست فشاری و ${num(pull)} ست کششی`
    : `Last 4 weeks · ${push} push sets and ${pull} pull sets`

  return (
    <section className="card blue exercise-progress-panel" data-tone="blue">
      <CardHeader
        title={t("Weekly progress")}
        icon="workoutProgression"
        tone="blue"
        showOpen={false}
        actions={
          <span className="text-xs font-bold tabular-nums text-[var(--label-2)]">
            {num(total)} {t("working sets")}
          </span>
        }
      />
      <div className="exercise-week-navigation">
        <button type="button" className="exercise-progress-icon" disabled={!hasOlderWeeks} aria-label={t("Previous week")} onClick={() => setWeeksBack(weeksBack + 1)}>
          <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} size={15} />
        </button>
        <span aria-live="polite">
          <strong>{weeksBack === 0 ? (t("This week")) : (t("Selected week"))}</strong>
          <small>{fmtDateRange(start, end)}</small>
        </span>
        <button type="button" className="exercise-progress-icon" disabled={weeksBack === 0} aria-label={t("Next week")} onClick={() => setWeeksBack(weeksBack - 1)}>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={15} />
        </button>
      </div>
      <ol className="exercise-week-bars">
        {days.map(({ date, sets }, index) => {
          const weekday = (weekStart + index) % 7
          return (
            <li key={date} aria-current={date === today ? 'date' : undefined}>
              <span className="sr-only">{t(DAYN[weekday])}</span>
              <div className="exercise-week-track">
                <span className="exercise-week-bar" data-active={sets > 0} style={{ height: `max(4px, ${sets / max * 100}%)` }}>
                  <span className={sets ? '' : 'sr-only'}>{num(sets)}</span>
                </span>
              </div>
              <span aria-hidden="true">{isFa ? FA_DAYS[weekday] : t(DAYS[weekday])}</span>
            </li>
          )
        })}
      </ol>
      <div className="exercise-week-summary">
        <span>{num(sessions)} {t("logged sessions")}</span>
        <span>{t("Same period last week")} · {num(priorSets)} {t("sets")}</span>
      </div>
      {!total && <p className="exercise-progress-muted">{t("No working sets logged in this period.")}</p>}
      {weeksBack === 0 && (push > 0 || pull > 0) && (
        <p className="exercise-progress-insight" title={t("Based on the primary muscle of upper-body exercises")}>
          <Icon name="scale" size={16} />
          <span>{splitLabel}</span>
        </p>
      )}
      {weeksBack === 0 && gain && (
        <button type="button" className="exercise-progress-insight exercise-progress-action" onClick={() => onSelectExercise(gain.id)}>
          <Icon name="arrowUp" size={16} />
          <span>{isFa ? `${gain.name} · ${num(gain.percent)}٪ افزایش تخمین قدرت نسبت به ۴ هفتهٔ قبل` : `${gain.name} · estimated strength up ${gain.percent}% compared with the prior 4 weeks`}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
        </button>
      )}
    </section>
  )
}

export function StrengthBalanceSummaryCard({ isFa, num, weight, displayUnit }) {
  const state = useStore(s => s.S)
  const [showAll, setShowAll] = useState(false)
  const { template, rows, reached, assessed } = useMemo(() => strengthBalanceSummary(state), [state])
  const balanced = t("On target")
  const visibleRows = showAll ? rows : rows.slice(0, 3)
  const shownDifferences = visibleRows.some(row => row.difference != null)
  return (
    <section className="card blue exercise-progress-panel" data-tone="blue">
      <CardHeader
        title={t("Strength balance")}
        icon="workoutVolume"
        tone="blue"
        openLabel={t("Strength balance details")}
        openButtonProps={{ as: Link, to: '/structural-balance' }}
      />
      <p className="exercise-balance-summary">
        {assessed
          ? (isFa ? `${num(reached)} از ${num(assessed)} حرکت به نسبت هدف رسیده‌اند.` : `${reached} of ${assessed} assessed movements meet the target ratio.`)
          : (t("More data from the reference lifts is needed for a comparison."))}
      </p>
      <ul className="exercise-balance-list">
        {visibleRows.map(row => {
          const id = row.mappedExerciseId || row.configuredExerciseId
          const direction = Math.sign(row.difference)
          const span = Math.min(50, Math.abs(row.relative) * 100)
          const value = row.difference == null
            ? (t("Insufficient data"))
            : direction === 0
              ? balanced
              : `${direction > 0 ? '+' : '−'}${weight(Math.abs(row.difference))} ${row.measure === 'reps' ? (t("reps")) : displayUnit}`
          return (
            <li key={row.roleId}>
              <div className="exercise-progress-heading">
                <div>
                  <strong>{EXIDX[id] ? exerciseNameFor(EXIDX[id]) : t(row.label)}</strong>
                  {row.needsAnchor && <small className="exercise-balance-hint">{t("Log the reference lift to compare")}</small>}
                  {row.needsBodyweight && <small className="exercise-balance-hint">{t("Log your body weight to compare")}</small>}
                </div>
                <bdi data-direction={direction}>{value}</bdi>
              </div>
              {row.difference != null && (
                <div className="exercise-balance-track" aria-hidden="true" dir="ltr">
                  <span data-direction={direction} style={{ width: `${span}%`, left: `${direction < 0 ? 50 - span : 50}%` }} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {shownDifferences && <div className="exercise-balance-scale" dir="ltr">
        <span>{t("Below target")}</span>
        <span>{t("Above target")}</span>
      </div>}
      {rows.length > 3 && (
        <button type="button" className="exercise-progress-text-button" aria-expanded={showAll} onClick={() => setShowAll(value => !value)}>
          {showAll ? (t("Show fewer")) : (t("All template movements"))}
        </button>
      )}
    </section>
  )
}

export function PersonalRecordsCard({ records, isFa, num, weight, displayUnit }) {
  const state = useStore(s => s.S)
  const ranked = useMemo(() => weightedPersonalRecords(state, records), [records, state])
  const [showAll, setShowAll] = useState(false)
  const [sortBy, setSortBy] = useState('weight')
  const sorted = useMemo(() => sortBy === 'recent'
    ? [...ranked].sort((a, b) => b.recordDate.localeCompare(a.recordDate))
    : ranked, [ranked, sortBy])
  const visible = showAll ? sorted : sorted.slice(0, 3)

  return (
    <section className="card amber exercise-progress-panel" data-tone="amber">
      <CardHeader
        title={t("Personal records")}
        icon="trophy"
        tone="amber"
        showOpen={false}
        actions={
          <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[var(--label-2)]">
            {num(ranked.length)}
          </span>
        }
      />
      {ranked.length > 1 && (
        <div className="exercise-progress-metrics" role="group" aria-label={t("Sort records")}>
          <button type="button" aria-pressed={sortBy === 'weight'} onClick={() => setSortBy('weight')}>{t("Heaviest")}</button>
          <button type="button" aria-pressed={sortBy === 'recent'} onClick={() => setSortBy('recent')}>{t("Most recent")}</button>
        </div>
      )}
      {!ranked.length && <p className="exercise-progress-muted">{t("No loaded working-set records yet.")}</p>}
      <ul className="exercise-progress-lifts">
        {visible.map(record => (
          <li key={record.id}>
            <button type="button" className="exercise-lift-row exercise-progress-action" onClick={() => exerciseHistorySheet(record.id)}>
              <Thumb ex={exOr(record.id)} />
              <span className="exercise-lift-name">
                <strong>{record.name}</strong>
                {record.best1rm > 0 && <small>{t("Est. 1RM")} · {weight(record.best1rm)} {displayUnit}</small>}
                {record.recordDate && <small><time dateTime={record.recordDate}>{fmtDate(record.recordDate, false, true)}</time></small>}
              </span>
              <bdi className="exercise-record-value">{weight(record.load)} <small>{displayUnit}</small></bdi>
            </button>
          </li>
        ))}
      </ul>
      {ranked.length > 3 && (
        <button type="button" className="exercise-progress-text-button" aria-expanded={showAll} onClick={() => setShowAll(value => !value)}>
          {showAll ? (t("Show fewer")) : (t("View all records"))}
        </button>
      )}
    </section>
  )
}
