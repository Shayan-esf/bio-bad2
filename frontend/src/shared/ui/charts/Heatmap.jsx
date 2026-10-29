import { useEffect, useRef, useState } from 'react'
import { fmtVol, isoOf, todayISO, MONTHS, weekStartOf, weekDayOffset, fmtDate, fmtDur, fmtNum } from '../../lib/i18n/format.js'
import { workoutDay, workoutDuration, workoutVolume } from '@domains/workout/lib/history/history.js'
import { t, tn } from '../../lib/i18n/i18n.js'
import { tappable } from '../../hooks/use-sheet-keyboard.js'
import { Segmented } from '../controls.jsx'
import { dayNoteOf, dayNoteLine } from '@domains/workout/lib/day-notes.js'
import {
  isFaLang,
  getPersianDate,
  formatPersianDateLong,
  toPersianDigits,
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
export default function Heatmap({ S, onDay, metric: selectedMetric, onMetricChange }) {
  const wrapRef = useRef(null)
  const [localMetric, setLocalMetric] = useState(() => normalizeMetric(selectedMetric ?? S?.heatmapMetric))
  useEffect(() => {
    if (wrapRef.current) {
      wrapRef.current.scrollLeft = wrapRef.current.scrollWidth
      const raf = requestAnimationFrame(() => {
        if (wrapRef.current) wrapRef.current.scrollLeft = wrapRef.current.scrollWidth
      })
      return () => cancelAnimationFrame(raf)
    }
  }, [])

  const metric = normalizeMetric(selectedMetric ?? localMetric)
  const metricValue = metric === 'vol' ? 'vol' : 'min'
  const changeMetric = value => {
    const next = normalizeMetric(value)
    if (selectedMetric == null) setLocalMetric(next)
    onMetricChange?.(next)
  }

  const isFa = isFaLang()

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

  const activeDays = Object.keys(agg).length
  const totalMinutes = Object.values(agg).reduce((sum, a) => sum + (a.min || 0), 0)
  const totalVolume = Object.values(agg).reduce((sum, a) => sum + (a.vol || 0), 0)

  // Selected day inspector
  const [selectedDayKey, setSelectedDayKey] = useState(() => todayISO())

  const today = new Date()
  today.setHours(12, 0, 0, 0)

  // In Persian/Farsi, week always starts on Saturday (SATURDAY = 6)
  const ws = isFa ? 6 : weekStartOf(S)
  const end = new Date(today)
  end.setDate(today.getDate() - weekDayOffset(today.getDay(), ws))
  const start = new Date(end)
  start.setDate(end.getDate() - 52 * 7)

  const dayLabels = Array(7).fill(null)
  if (isFa) {
    dayLabels[0] = 'ش'
    dayLabels[2] = 'د'
    dayLabels[4] = 'چ'
    dayLabels[6] = 'ج'
  } else {
    dayLabels[weekDayOffset(1, ws)] = 'Mon'
    dayLabels[weekDayOffset(3, ws)] = 'Wed'
    dayLabels[weekDayOffset(5, ws)] = 'Fri'
  }

  const months = [],
    cols = []
  let lastMonth = -1
  for (let wk = 0; wk <= 52; wk++) {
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
      if (firstDayP && wk < 51) {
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
      const showM = mo !== lastMonth && colStart.getDate() <= 7 && wk < 51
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
      const isToday = key === todayISO()
      const isSelected = key === selectedDayKey
      const cls =
        'hm-c l' +
        level(a) +
        (note ? ' noted' : '') +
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
          : '')

      cells.push(
        <div
          key={d}
          className={cls}
          title={tooltip}
          onMouseEnter={() => setSelectedDayKey(key)}
          {...tappable(() => {
            setSelectedDayKey(key)
            if (a || note) {
              onDay?.(key)
            }
          })}
        />
      )
    }
    cols.push(
      <div key={wk} className={'hm-col' + (isMonthStart ? ' hm-col-mstart' : '')}>
        {cells}
      </div>
    )
  }

  // Selected Day Details for Inspector
  const selAgg = agg[selectedDayKey]
  const selNote = !selAgg && dayNoteOf(S, selectedDayKey)
  const selIsToday = selectedDayKey === todayISO()
  const selDateTitle = isFa ? formatPersianDateLong(selectedDayKey) : fmtDate(selectedDayKey, true, true)

  return (
    <>
      <Segmented
        value={metric}
        onChange={changeMetric}
        options={[
          { value: 'time', label: t('Time') },
          { value: 'vol', label: t('Volume') },
        ]}
      />

      <div className="hm-summary-bar">
        <div className="hm-sum-tile">
          <div className="hm-sum-val">{isFa ? toPersianDigits(activeDays) : fmtNum(activeDays)}</div>
          <div className="hm-sum-lbl">{t('Active days')}</div>
        </div>
        <div className="hm-sum-tile">
          <div className="hm-sum-val">{fmtDur(totalMinutes * 60000)}</div>
          <div className="hm-sum-lbl">{t('Total time')}</div>
        </div>
        {totalVolume > 0 && (
          <div className="hm-sum-tile">
            <div className="hm-sum-val">{fmtVol(totalVolume, S.unit)}</div>
            <div className="hm-sum-lbl">{t('Total volume')}</div>
          </div>
        )}
      </div>

      <div className="hm-layout">
        <div className="hm-days-col">
          <div className="hm-days-spacer" />
          <div className="hm-days">
            {dayLabels.map((lbl, i) => (
              <span key={i}>{lbl ? (isFa ? lbl : t(lbl)) : ''}</span>
            ))}
          </div>
        </div>
        <div className="hm-wrap" ref={wrapRef}>
          <div className="hm-months">{months}</div>
          <div className="hm-grid">{cols}</div>
        </div>
      </div>

      <div className="hm-inspector">
        <div className="hm-insp-header">
          <div className="hm-insp-date">
            <span className="hm-insp-date-title">{selDateTitle}</span>
            {selIsToday && <span className="hm-insp-badge today">{t('Today')}</span>}
          </div>
          <button
            className="hm-insp-action"
            type="button"
            onClick={() => onDay?.(selectedDayKey)}
          >
            {selAgg ? t('View details') : selNote ? t('Day note') : t('Log')}
            <Icon name="chevronRight" />
          </button>
        </div>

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
      </div>

      <div className="hm-legend">
        {t(metric === 'vol' ? 'Less volume' : 'Less time')}{' '}
        <div className="hm-c l0" />
        <div className="hm-c l1" />
        <div className="hm-c l2" />
        <div className="hm-c l3" />
        <div className="hm-c l4" />{' '}
        {t(metric === 'vol' ? 'More volume' : 'More time')}
      </div>
      <div className="hm-caption">{t('Tap any day to inspect and view details')}</div>
    </>
  )
}
