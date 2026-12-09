import { useEffect, useRef, useState } from 'react'
import { fmtVol, isoOf, todayISO, MONTHS, weekStartOf, weekDayOffset, fmtDate, fmtDur } from '../../lib/i18n/format.js'
import { workoutDay, workoutDuration, workoutVolume } from '@domains/workout/lib/history/history.js'
import { t, tn } from '../../lib/i18n/i18n.js'
import { tappable } from '../../hooks/use-sheet-keyboard.js'
import { Segmented } from '../controls.jsx'
import { dayNoteOf, dayNoteLine } from '@domains/workout/lib/day-notes.js'
import {
  isFaLang,
  getPersianDate,
  formatPersianDateLong,
} from '../../lib/i18n/persian-date.js'
import Icon from '../Icon.jsx'

const normalizeMetric = value => (value === 'vol' ? 'vol' : 'time')

// Legacy records without entries only have the cached volume available. Current records are
// always recomputed from their completed sets so unit changes and warm-up/per-side rules stay
// authoritative.
const volumeOf = w => {
  if (Array.isArray(w?.entries)) return Math.max(0, Number(workoutVolume(w)) || 0)
  const volume = Number(w?.vol)
  return Number.isFinite(volume) ? Math.max(0, volume) : 0
}

// GitHub-style activity heatmap, shaded by the selected time or volume metric per day.
export default function Heatmap({
  S,
  onDay,
  compact = false,
  metric: selectedMetric,
  onMetricChange,
  footerAction,
  weeks = 52,
  showAllDayLabels = false,
  hideInspector = false,
  hideLegend = false,
  largeCells = false,
  allowEmptyDayClick = false,
  frozenDays,
}) {
  const wrapRef = useRef(null)
  const [localMetric, setLocalMetric] = useState(() => normalizeMetric(selectedMetric ?? S?.heatmapMetric))
  useEffect(() => {
    const scrollToLatest = () => {
      const el = wrapRef.current
      if (!el) return
      const isRtl = typeof getComputedStyle === 'function' && getComputedStyle(el).direction === 'rtl'
      el.scrollLeft = isRtl ? -el.scrollWidth : el.scrollWidth
    }
    scrollToLatest()
    const raf = requestAnimationFrame(scrollToLatest)
    return () => cancelAnimationFrame(raf)
  }, [weeks])

  const metric = normalizeMetric(selectedMetric ?? localMetric)
  const metricValue = metric === 'vol' ? 'vol' : 'min'
  const changeMetric = value => {
    const next = normalizeMetric(value)
    if (selectedMetric == null) setLocalMetric(next)
    onMetricChange?.(next)
  }

  const isFa = isFaLang()
  const frozenLabel = isFa ? 'فریز پیوستگی' : t('Streak freeze')

  const agg = {}
  ;(S.workouts || []).forEach(w => {
    const day = workoutDay(w)
    if (!day) return
    const a = (agg[day] = agg[day] || { n: 0, vol: 0, min: 0 })
    a.n++
    a.vol += volumeOf(w)
    a.min += Math.max(0, Math.round(workoutDuration(w) / 60000))
  })
  const values = Object.values(agg)
    .map(a => a[metricValue])
    .filter(v => v > 0)
    .sort((a, b) => a - b)
  const q = p => (values.length ? values[Math.min(values.length - 1, Math.floor(p * values.length))] : 0)
  const t1 = q(0.25),
    t2 = q(0.5),
    t3 = q(0.75)
  const level = a =>
    !a ? 0 : !a[metricValue] ? 1 : a[metricValue] >= t3 ? 4 : a[metricValue] >= t2 ? 3 : a[metricValue] >= t1 ? 2 : 1

  // Selected day inspector
  const [selectedDayKey, setSelectedDayKey] = useState(() => todayISO())

  const today = new Date()
  today.setHours(12, 0, 0, 0)

  // In Persian/Farsi, week always starts on Saturday (SATURDAY = 6)
  const ws = isFa ? 6 : weekStartOf(S)
  const end = new Date(today)
  end.setDate(today.getDate() - weekDayOffset(today.getDay(), ws))
  const totalWeeks = Math.max(1, Number(weeks) || 52)
  const start = new Date(end)
  start.setDate(end.getDate() - totalWeeks * 7)

  const dayLabels = Array(7).fill(null)
  if (isFa) {
    if (showAllDayLabels) {
      dayLabels[0] = 'ش'
      dayLabels[1] = 'ی'
      dayLabels[2] = 'د'
      dayLabels[3] = 'س'
      dayLabels[4] = 'چ'
      dayLabels[5] = 'پ'
      dayLabels[6] = 'ج'
    } else {
      dayLabels[0] = 'ش'
      dayLabels[2] = 'د'
      dayLabels[4] = 'چ'
      dayLabels[6] = 'ج'
    }
  } else {
    if (showAllDayLabels) {
      const letters = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
      for (let d = 0; d < 7; d++) {
        dayLabels[d] = letters[(ws + d) % 7]
      }
    } else {
      dayLabels[weekDayOffset(1, ws)] = 'Mon'
      dayLabels[weekDayOffset(3, ws)] = 'Wed'
      dayLabels[weekDayOffset(5, ws)] = 'Fri'
    }
  }

  const months = [],
    cols = []
  let lastMonth = -1
  for (let wk = 0; wk <= totalWeeks; wk++) {
    const colStart = new Date(start)
    colStart.setDate(start.getDate() + wk * 7)

    let isMonthStart = false
    let monthLabel = ''

    if (isFa) {
      let firstDayP = null
      for (let d = 0; d < 7; d++) {
        const dt = new Date(colStart)
        dt.setDate(colStart.getDate() + d)
        const p = getPersianDate(dt)
        if (p.day === 1) {
          firstDayP = p
          break
        }
      }
      if (!firstDayP && wk <= 1 && lastMonth === -1) {
        const p = getPersianDate(colStart)
        if (p.day <= 14) firstDayP = p
      }
      if (firstDayP && wk < totalWeeks - 1) {
        monthLabel = firstDayP.monthName
        isMonthStart = true
        lastMonth = firstDayP.month
      }
      months.push(
        <span key={wk} className={monthLabel ? 'hm-m-lbl hm-m-fa' : ''}>
          {monthLabel}
        </span>
      )
    } else {
      const mo = colStart.getMonth()
      const showM = mo !== lastMonth && colStart.getDate() <= 7 && wk < totalWeeks - 1
      isMonthStart = showM
      months.push(<span key={wk}>{showM ? t(MONTHS[mo]) : ''}</span>)
      if (colStart.getDate() <= 7) lastMonth = mo
    }

    const cells = []
    for (let d = 0; d < 7; d++) {
      const day = new Date(colStart)
      day.setDate(colStart.getDate() + d)
      const key = isoOf(day)
      const a = agg[key]
      const note = !a && dayNoteOf(S, key)
      const isFrozen = !a && day < today && frozenDays?.has(key)
      const isToday = key === todayISO()
      const isSelected = key === selectedDayKey
      const cls =
        'hm-c l' +
        level(a) +
        (note ? ' noted' : '') +
        (isFrozen ? ' frozen !bg-blue-500/15 !text-blue-600 ring-1 ring-inset ring-blue-500/40 dark:!bg-blue-500/20 dark:!text-blue-400 dark:ring-blue-400/40' : '') +
        (isToday ? ' today' : '') +
        (day > today ? ' future' : '') +
        (isSelected ? ' selected' : '')

      const faDateTooltip = isFa ? ` · ${formatPersianDateLong(key)}` : ''
      const tooltip =
        key +
        faDateTooltip +
        (a
          ? ` · ${tn('{0} workout', '{0} workouts', a.n)} · ${t('{0} min', a.min)} · ${fmtVol(a.vol, S.unit)}`
          : note
          ? ` · ${dayNoteLine(note, t)}`
          : '') +
        (isFrozen ? ` · ${frozenLabel}` : '')

      cells.push(
        <div
          key={d}
          className={cls}
          title={tooltip}
          onMouseEnter={day <= today ? () => setSelectedDayKey(key) : undefined}
          {...(day <= today ? tappable(() => {
            setSelectedDayKey(key)
            if (allowEmptyDayClick || a || note || isFrozen) {
              onDay?.(key)
            }
          }) : {})}
        >
          {isFrozen && <Icon name="snowflake" size={12} className="text-blue-600 dark:text-blue-400" />}
        </div>
      )
    }
    cols.push(
      <div key={wk} className={'hm-col' + (isMonthStart && !largeCells ? ' hm-col-mstart' : '')}>
        {cells}
      </div>
    )
  }

  // Selected Day Details for Inspector
  const selAgg = agg[selectedDayKey]
  const selNote = !selAgg && dayNoteOf(S, selectedDayKey)
  const selIsToday = selectedDayKey === todayISO()
  const selDateTitle = isFa ? formatPersianDateLong(selectedDayKey) : fmtDate(selectedDayKey, true, true)
  const metricControl = (
    <Segmented
      className={compact ? '!my-0 min-w-36 shrink-0 whitespace-nowrap [&_button]:!min-h-8 [&_button]:!px-2 [&_button]:!text-xs' : ''}
      value={metric}
      onChange={changeMetric}
      options={[
        { value: 'time', label: t('Time') },
        { value: 'vol', label: t('Volume') },
      ]}
    />
  )

  return (
    <>
      {!compact && metricControl}
      <div className={`hm-layout${compact ? ' !my-0' : ''}${largeCells ? ' hm-large' : ''}`}>
        <div className="hm-days-col">
          <div className="hm-days-spacer" />
          <div className="hm-days">
            {dayLabels.map((lbl, i) => (
              <span key={i}>{lbl ? (isFa ? lbl : t(lbl)) : ''}</span>
            ))}
          </div>
        </div>
        <div
          className="hm-wrap"
          ref={wrapRef}
          style={largeCells ? { '--hm-cols': totalWeeks + 1 } : undefined}
        >
          <div className="hm-months">{months}</div>
          <div className="hm-grid">{cols}</div>
        </div>
      </div>

      {!hideInspector && (compact ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-xs leading-relaxed" aria-live="polite">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--label)]">
            {selDateTitle}
            {selIsToday && <span className="hm-insp-badge today">{t('Today')}</span>}
          </span>
          <span className="text-[var(--label-2)]">
            {selAgg
              ? [tn('{0} workout', '{0} workouts', selAgg.n), fmtDur(selAgg.min * 60000), selAgg.vol > 0 && fmtVol(selAgg.vol, S.unit)].filter(Boolean).join(' · ')
              : selNote ? dayNoteLine(selNote, t) : `${t('Rest day')} · ${t('No workouts logged')}`}
          </span>
        </div>
      ) : <div className="hm-inspector">
        <div className="hm-insp-date">
          <span className="hm-insp-date-title">{selDateTitle}</span>
          {selIsToday && <span className="hm-insp-badge today">{t('Today')}</span>}
        </div>
        {onDay && <button
          className="hm-insp-action"
          type="button"
          onClick={() => onDay?.(selectedDayKey)}
        >
          {selAgg ? t('View details') : selNote ? t('Day note') : t('Log')}
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} />
        </button>}

        <div className="hm-insp-body">
          {selAgg ? (
            <div className="hm-insp-stats">
              <span className="hm-insp-stat">
                <Icon name="dumbbell" />
                {tn('{0} workout', '{0} workouts', selAgg.n)}
              </span>
              <span className="hm-insp-stat">
                <Icon name="clock" />
                {fmtDur(selAgg.min * 60000)}
              </span>
              {selAgg.vol > 0 && (
                <span className="hm-insp-stat">
                  <Icon name="scale" />
                  {fmtVol(selAgg.vol, S.unit)}
                </span>
              )}
            </div>
          ) : selNote ? (
            <div className="hm-insp-note">
              <Icon name="memo" />
              <span>{dayNoteLine(selNote, t)}</span>
            </div>
          ) : (
            <div className="hm-insp-rest">
              <span className="muted">{t('Rest day')} · {t('No workouts logged')}</span>
            </div>
          )}
        </div>
      </div>)}

      {!hideLegend && (
        <div className={compact ? 'mt-3 flex min-w-0 flex-nowrap items-center justify-between gap-2' : ''}>
          {compact && (footerAction ?? metricControl)}
          <div
            className={compact ? 'hm-legend !mt-0 shrink-0 !gap-1 whitespace-nowrap' : 'hm-legend'}
            role="group"
            aria-label={t(metric === 'vol' ? 'Volume' : 'Time')}
          >
            <span>{t(compact ? 'Less' : (metric === 'vol' ? 'Less volume' : 'Less time'))}</span>
            <div className="hm-c l0" aria-hidden="true" />
            <div className="hm-c l1" aria-hidden="true" />
            <div className="hm-c l2" aria-hidden="true" />
            <div className="hm-c l3" aria-hidden="true" />
            <div className="hm-c l4" aria-hidden="true" />
            <span>{t(compact ? 'More' : (metric === 'vol' ? 'More volume' : 'More time'))}</span>
          </div>
        </div>
      )}
      {!compact && !hideInspector && <div className="hm-caption">{t('Tap any day to inspect and view details')}</div>}
    </>
  )
}
