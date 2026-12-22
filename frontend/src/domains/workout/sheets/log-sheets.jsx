import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import { timeSheet } from '@shared/ui/pickers/TimePicker24Wheel.jsx'
// Moved verbatim out of src/app/sheets.jsx (P4). Calendar, workout rows and the flows that start, repeat or backfill a session.
import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { fmtDate, fmtDayNum, fmtNum, fmtVol, fmtDur, durPart, todayISO, isoOf, uid, exCount, DAYS, weekOrder, weekStartOf, weekDayOffset, MONTHS_LONG } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { estimateWorkoutBurnLocal } from '@domains/workout/lib/mets-burn.js'
import { effectiveRoutineIds, workoutDay, setsDone } from '@domains/workout/lib/history/history.js'
import { t, tn, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { closeThenNav, navToWorkout } from '@app/lib/nav.js'
import { workoutMediaCount } from '@domains/media/index.js'
import { workoutMediaOf } from '@domains/media/lib/media-refs.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import RoutineIllustration, { ROUTINE_ILLUSTRATIONS } from '@shared/ui/RoutineIllustration.jsx'
import WorkoutChoiceSheet from '@shared/ui/WorkoutChoiceSheet.jsx'
import { Button, SelectRow, Row, Stepper } from '@shared/ui/controls.jsx'
import { glyphOf } from '@app/lib/glyphs.js'
import { repeatSessionEntries } from '@domains/workout/lib/session-repeat.js'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { buildSessionEntries } from '@domains/workout/lib/session-start.js'
import { joinSessionNoProg } from '@domains/workout/lib/session-noprog.js'
import { buildCombinedEntries, deriveSessionName } from '@domains/workout/lib/session-merge.js'
import { workoutsOn, backfillStart, historyAsOf, sessionHistory, markAllSetsDone } from '@domains/workout/lib/history/backfill.js'
import { MAX_DURATION_MIN, endsInFuture } from '@domains/workout/lib/workout-date.js'
import { pinState } from '@domains/sync/lib/queue.js'
import { DAY_NOTE_LABEL, DAY_NOTE_ICON, dayNoteOf, dayNoteLine } from '@domains/workout/lib/day-notes.js'
import { bwSheet } from '@domains/weight/sheets/index.js'
import { dayNoteSheet, dayOverrideSheet } from '@domains/workout/sheets/index.js'
import { workoutDetailSheet } from '@domains/workout/sheets/index.js'
import { doFinishWorkout } from './finish-sheets.jsx'
import './past-workout-sheet.css'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

export function Calendar({ start, close }) {
  const st = useStore(s => s.S)
  const [cur, setCur] = useState(() => { const d = start ? new Date(start) : new Date(); d.setDate(1); return d })
  const y = cur.getFullYear(), mo = cur.getMonth()
  const byDay = {}
  st.workouts.forEach(w => {
    const day = workoutDay(w)
    if (day) (byDay[day] = byDay[day] || []).push(w)
  })
  // Which column the 1st sits in, and therefore how many blanks come before it.
  const ws = weekStartOf(st)
  const startOffset = weekDayOffset(new Date(y, mo, 1).getDay(), ws)
  const daysIn = new Date(y, mo + 1, 0).getDate()
  const monthWs = st.workouts.filter(w => workoutDay(w)?.startsWith(y + '-' + String(mo + 1).padStart(2, '0')))
  const monthVol = monthWs.reduce((a, w) => a + (w.vol || 0), 0)
  const monthMs = monthWs.reduce((a, w) => a + Math.max(0, (w.end || w.start) - w.start), 0)
  const cells = []
  for (let i = 0; i < startOffset; i++) cells.push(<div key={'e' + i} />)
  for (let d = 1; d <= daysIn; d++) {
    const iso = y + '-' + String(mo + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0')
    // A fulfilled pin (a coach session pinned here and since done) reads as no override, as it does everywhere else.
    const ws = byDay[iso], planned = effectiveRoutineIds(st, iso).length > 0, ovr = st.dayPlan[iso] !== undefined && pinState(st, st.dayPlan[iso]) !== 'done'
    // A day off with a note on it (#261) shows the note's dot instead of the plan's, and its
    // note as the tooltip; tapping it opens the day sheet, where the note is.
    const note = !ws && dayNoteOf(st, iso)
    const dotCls = ws ? 'done' : note ? 'noted' : ovr && planned ? 'ovr' : planned ? 'plan' : ''
    cells.push(<button key={d} className={'cal-d' + (ws ? ' has' : '') + (note ? ' noted' : '') + (iso === todayISO() ? ' today' : '')}
      title={note ? dayNoteLine(note, t) : undefined} onClick={() => {
      if (!ws) { close(); dayOverrideSheet(iso); return }
      if (ws.length === 1) { close(); workoutDetailSheet(ws[0]); return }
      close(); ui().openSheet(c2 => <><h3>{fmtDate(iso, true)}</h3><div className="list">{ws.map(w => <WorkoutRow key={w.id} w={w} onClick={() => { c2(); workoutDetailSheet(w) }} />)}</div></>)
    }}><span>{fmtDayNum(new Date(y, mo, d))}</span><i className={dotCls} /></button>)
  }
  const isFa = baseLang(getLang()) === 'fa'
  return <>
    <div className="row between" style={{ marginBottom: 2 }}>
      <button className="iconbtn" onClick={() => setCur(new Date(y, mo - 1, 1))} aria-label={t('Previous month')}><Icon name={isFa ? 'chevronRight' : 'chevronLeft'} /></button>
      <h3 style={{ margin: 0 }}>{isFa ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long', year: 'numeric' }).format(cur) : `${t(MONTHS_LONG[mo])} ${y}`}</h3>
      <button className="iconbtn" onClick={() => setCur(new Date(y, mo + 1, 1))} aria-label={t('Next month')}><Icon name={isFa ? 'chevronLeft' : 'chevronRight'} /></button>
    </div>
    <div className="small muted" style={{ textAlign: 'center' }}>{monthWs.length ? `${tn('{0} workout', '{0} workouts', monthWs.length)} · ${fmtDur(monthMs)} · ${fmtVol(monthVol, st.unit)}` : t('No workouts this month')}</div>
    <div className="cal-grid">{weekOrder(ws).map(d => <div key={d} className="cal-h">{t(DAYS[d])}</div>)}{cells}</div>
    <div className="cal-legend">
      <span><i style={{ background: 'var(--acc)' }} />{t('Trained')}</span>
      <span><i style={{ background: 'var(--label-3)' }} />{t('Planned')}</span>
      <span><i style={{ background: 'var(--orange)' }} />{t('Rescheduled')}</span>
      {Object.keys(st.dayNotes || {}).some(k => k.startsWith(y + '-' + String(mo + 1).padStart(2, '0')) && dayNoteOf(st, k)) &&
        <span><i style={{ background: 'var(--indigo)' }} />{t('Day note')}</span>}
    </div>
    <div className="small dim" style={{ textAlign: 'center', marginTop: 10 }}>{t('Tap a trained day for details · tap any other day to plan a session')}</div>
  </>
}

export const calendarSheet = start => ui().openSheet(close => <Calendar start={start} close={close} />)

export function WorkoutRow({ w, onClick }) {
  const st = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'
  const glyph = glyphOf((st.routines?.find(r => (w.routineIds && w.routineIds.includes(r.id)) || r.id === w.routineId) || {}).emoji)
  const iconName = glyph || 'dumbbell'
  const mediaN = workoutMediaCount(w)
  const setN = setsDone(w)
  const dur = durPart(w.end - w.start)[0]
  const burn = estimateWorkoutBurnLocal(w, st)
  return (
    <div className="item workout-card-row" {...tappable(onClick)}>
      <div className="wrow-top">
        <span className="card-icon-squircle mini blue wrow-squircle">
          {ROUTINE_ILLUSTRATIONS.includes(iconName)
            ? <RoutineIllustration name={iconName} size={24} />
            : <IllustratedIcon name={iconName} />}
        </span>
        <div className="grow" style={{ minWidth: 0 }}>
          {/* Title + date stacked */}
          <div className="wrow-head">
            <div className="tt wrow-title" title={w.name}>{w.name}</div>
            <div className="dim small wrow-date">
              <Icon name="calendar" style={{ fontSize: 10, opacity: 0.6 }} />
              {fmtDate(w.d, true)}
            </div>
          </div>
        </div>
        <Icon name="chevronRight" className="chev" />
      </div>
      {/* Metric pills */}
      <div className="ss wrow-metrics">
        {dur && <span className="wrow-pill"><IllustratedIcon name="workoutDuration" size={16} />{dur}</span>}
        <span className="wrow-pill"><IllustratedIcon name="workoutSets" size={16} />{tn('{0} set', '{0} sets', setN)}</span>
        {burn?.grossKcal > 0 && (
          <span
            className="wrow-pill"
            style={{
              background: 'color-mix(in srgb, #f97316 12%, transparent)',
              color: 'var(--orange, #c2410c)',
              borderColor: 'color-mix(in srgb, #f97316 24%, transparent)',
            }}
            title={`${burn.effectiveAvgMet} MET`}
          >
            <Icon name="flame" style={{ fontSize: 11 }} />
            <span dir="ltr">{isFa ? toPersianDigits(fmtNum(burn.grossKcal)) : fmtNum(burn.grossKcal)} kcal</span>
          </span>
        )}
        <span className="wrow-pill accent"><IllustratedIcon name="workoutVolume" size={16} />{fmtVol(w.vol, st.unit)}</span>
        {w.prs && w.prs.length > 0 && (
          <span className="wrow-pill pr-pill" title={`${w.prs.length} PR`}>
            🏆 {w.prs.length} PR
          </span>
        )}
        {mediaN > 0 && (
          <span
            className="wrow-pill wrow-media"
            title={tn('{0} photo or video', '{0} photos or videos', mediaN)}
            aria-label={tn('{0} photo or video', '{0} photos or videos', mediaN)}
          >
            <Icon name="image" style={{ fontSize: 11 }} />{mediaN}
          </span>
        )}
      </div>
    </div>
  )
}

export function DayNoteRow({ iso, note }) {
  return <div className="item day-note-row" {...tappable(() => dayNoteSheet(iso))}>
    <span className="lrow-i" style={{ width: 34, height: 34, borderRadius: 8, fontSize: 19, background: 'var(--surface-3)' }}><Icon name={note.tag ? DAY_NOTE_ICON[note.tag] : 'note'} /></span>
    <div className="grow"><div className="tt">{note.tag ? t(DAY_NOTE_LABEL[note.tag]) : t('Day note')}</div>
      <div className="ss">{[fmtDate(iso, true), note.text].filter(Boolean).join(' · ')}</div></div>
    <Icon name="chevronRight" className="chev" />
  </div>
}

export function startFlow(routineIds, selectEntries, sessionMeta) {
  // The weigh-in is a setting (Settings → During a workout, issue #137): off goes straight
  // into the session with no body weight on it, same as "Start without weighing in".
  if (S().weighIn === false) { beginWorkout(routineIds, null, selectEntries, sessionMeta); return }
  bwSheet({ required: true, onDone: bw => beginWorkout(routineIds, bw, selectEntries, sessionMeta) })
}

export function beginWorkout(routineIds, bw, selectEntries, sessionMeta) {
  const st = S()
  if (selectEntries && st.active) { toast(t('Finish the current workout first.')); return }
  const { entries, routineIds: rids, routines } = buildCombinedEntries(st, routineIds)
  const sessionEntries = selectEntries ? selectEntries(entries, st) : entries
  if (selectEntries && !sessionEntries.length) return
  const startedIds = selectEntries ? rids.filter(id => sessionEntries.some(entry => entry.rid === id)) : rids
  update(s => {
    s.active = {
      id: uid(), d: todayISO(), start: Date.now(),
      // A session tracks its routines as a list; per-entry `rid` carries which one each
      // exercise came from. No top-level `excludeFromProgression` — per-entry `noProg` does it.
      routineIds: startedIds,
      name: sessionMeta?.name || deriveSessionName(routines.filter(r => startedIds.includes(r.id)).map(r => r.name)) || t('Freestyle'),
      ...(sessionMeta?.challenge ? { challenge: sessionMeta.challenge } : {}),
      bw: bw || null, cur: 0, entries: sessionEntries,
      // Snapshot the layout at start so the header ⋮ can change it for this session only —
      // changing the saved default (Settings → Workout view) mid-session leaves it alone.
      workoutView: st.workoutView || 'cards',
    }
  })
  useUI.getState().stopRest()
  navToWorkout()
}

export function repeatWorkout(w, close) {
  const st = S()
  if (st.active) { toast(t('Finish the current workout first.')); return }
  const { entries, skipped } = repeatSessionEntries(st, w)
  if (!entries.length) { toast(t('Nothing to repeat. Its exercises no longer exist.')); return }
  const go = bw => {
    if (S().active) { toast(t('Finish the current workout first.')); return }
    update(s => {
      s.active = {
        id: uid(), d: todayISO(), start: Date.now(), routineIds: [],
        name: w.name || t('Freestyle'), bw: bw || null, cur: 0, entries,
        workoutView: s.workoutView || 'cards',
      }
    })
    useUI.getState().stopRest()
    if (close) closeThenNav(close, '/workout'); else navToWorkout()
    if (skipped) toast(tn('{0} exercise no longer exists and was left out.', '{0} exercises no longer exist and were left out.', skipped))
  }
  if (st.weighIn === false) { go(null); return }
  if (close) close()
  bwSheet({ required: true, onDone: go })
}

export const PLANNED_DAY = '__planned-day'

export function LogPastWorkout({ initial, close }) {
  const st = useStore(s => s.S)
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
  const planned = [].concat(initial?.routineIds || []).map(id => st.routines.find(r => r.id === id)).filter(Boolean)
  const [date, setDate] = useState(initial?.iso || isoOf(yesterday))
  const [time, setTime] = useState('18:00')
  const [dur, setDur] = useState(60)
  const [routineId, setRoutineId] = useState(planned.length > 1 ? PLANNED_DAY : planned[0]?.id || '')
  const today = todayISO()
  const options = [
    { value: '', label: t('Freestyle') },
    ...(planned.length > 1 ? [{ value: PLANNED_DAY, label: deriveSessionName(planned.map(r => r.name)) }] : []),
    ...st.routines.map(r => ({ value: r.id, label: r.name })),
  ]
  const hasRoutine = Boolean(routineId)
  const durations = (st.workouts || []).map(workout => Math.round((workout.end - workout.start) / 60000))
    .filter(minutes => Number.isFinite(minutes) && minutes > 0 && minutes <= MAX_DURATION_MIN)
  const averageDuration = durations.length ? Math.round(durations.reduce((sum, minutes) => sum + minutes, 0) / durations.length) : null
  const durationChoices = averageDuration
    ? [...new Set([Math.max(1, averageDuration - 15), averageDuration, Math.min(MAX_DURATION_MIN, averageDuration + 15), 120])]
    : [30, 45, 60, 120]
  const durationError = !(dur >= 1)
    ? t('Enter how long it took (at least 1 minute).')
    : dur > MAX_DURATION_MIN ? t('That’s more than a day. Keep it to 24 hours or less.') : null

  const go = (replaceId, mode = 'direct') => {
    close()
    const routineIds = routineId === PLANNED_DAY ? planned.map(r => r.id) : routineId ? [routineId] : []
    if (mode === 'direct' && routineIds.length > 0) {
      completePastWorkoutDirectly({ iso: date, time, durationMin: Math.max(1, dur), routineIds, replaceId })
    } else {
      beginBackfill({ iso: date, time, durationMin: Math.max(1, dur), routineIds, replaceId })
    }
  }
  const submit = (mode = 'direct') => {
    if (!date || date > today) { toast(t('Pick a day up to today')); return }
    if (durationError) { toast(durationError); return }
    if (endsInFuture(date, time, dur)) { toast(t('That’s still in the future. Try an earlier start.')); return }
    const existing = workoutsOn(st, date)
    if (!existing.length) { go(null, mode); return }
    ui().openSheet(c => <SameDayChoice iso={date} existing={existing} close={c}
      onReplace={id => { c(); go(id, mode) }} onAdd={() => { c(); go(null, mode) }} />, { kind: 'center' })
  }

  return (
    <WorkoutChoiceSheet
      title={t('Log a past workout')}
      subtitle={t('Logged on the usual workout screen, without timers.')}
      icon="history"
      tone="blue"
      close={close}
    >
      <div className="past-workout">
        <div className="past-workout__timing">
          <Row iconNode={<IllustratedIcon name="calendar" size={28} />} title={t('Date')}>
            <PersianDateField className="timef past-workout__date" aria-label={t('Date')} value={date} max={today} onChange={e => setDate(e.target.value)} />
          </Row>
          <Row iconNode={<IllustratedIcon name="clock" size={28} />} iconTint="var(--purple)" title={t('Start time')}>
            <button type="button" className="timef past-workout__time" dir="ltr" aria-label={t('Start time')}
              aria-haspopup="dialog" onClick={() => timeSheet({ title: t('Start time'), value: time, isFa: baseLang() === 'fa', onDone: setTime })}>
              {baseLang() === 'fa' ? toPersianDigits(time) : time}
            </button>
          </Row>
        </div>
        <Row className="past-workout__duration" iconNode={<IllustratedIcon name="workoutDuration" size={29} />} iconTint="var(--orange)" title={t('Duration')}>
          <Stepper unit={t('min')} value={dur} step={5} min={0} decimal={false} invalid={Boolean(durationError)} onChange={v => setDur(Math.round(v))} />
          {durationError && <p className="past-workout__error">{durationError}</p>}
          <div className="past-workout__presets" aria-label={baseLang() === 'fa' ? 'مدت‌های پیشنهادی' : 'Suggested durations'}>
            {durationChoices.map(minutes => (
              <button key={minutes} type="button" aria-pressed={dur === minutes} onClick={() => setDur(minutes)}>
                {baseLang() === 'fa' ? toPersianDigits(minutes) : minutes} {t('min')}
              </button>
            ))}
          </div>
        </Row>
        <SelectRow iconNode={<IllustratedIcon name="workoutLibrary" size={29} />} iconTint="var(--green)" title={t('Routine')} value={routineId} options={options} onChange={setRoutineId} />
        <div className="past-workout__actions">
          {hasRoutine && (
            <Button variant="primary" icon="check" onClick={() => submit('direct')}>
              {t('Log as completed (all sets done)')}
            </Button>
          )}
          <Button variant={hasRoutine ? 'secondary' : 'primary'} icon={hasRoutine ? 'edit' : undefined} onClick={() => submit('edit')}>
            {t('Continue')}
          </Button>
        </div>
      </div>
    </WorkoutChoiceSheet>
  )
}

export function SameDayChoice({ iso, existing, onReplace, onAdd, close }) {
  return <div style={{ textAlign: 'center', padding: '4px 0' }}>
    <h3 style={{ marginBottom: 8 }}>{fmtDate(iso, true)}</h3>
    <div className="muted" style={{ marginBottom: 18, lineHeight: 1.5 }}>{t('There is already a workout on that day.')}</div>
    {existing.map(w => {
      // Replacing re-logs the sets; the photos and videos move to the new record (completeBackfill).
      const n = workoutMediaOf(w, Infinity).length
      return <div key={w.id} style={{ marginBottom: 8 }}>
        <button className="btn danger" onClick={() => onReplace(w.id)}>{existing.length > 1 ? t('Replace') + ' · ' + w.name : t('Replace')}</button>
        {n > 0 && <div className="small dim samed-media" style={{ marginTop: 4 }}>{tn('Its photo or video moves to the new workout.', 'Its {0} photos or videos move to the new workout.', n)}</div>}
      </div>
    })}
    <button className="btn primary" onClick={onAdd}>{t('Add as second workout')}</button>
    <div style={{ height: 8 }} />
    <Button variant="ghost" className="dim" onClick={close}>{t('Cancel')}</Button>
  </div>
}

export function logPastWorkoutSheet(initial) {
  if (S().active) { toast(t('Finish the current workout first.')); return }
  const from = typeof initial?.iso === 'string' ? initial : null
  ui().openSheet(close => <LogPastWorkout initial={from} close={close} />, { cls: 'workout-choice-sheet past-workout-sheet' })
}

export function beginBackfill({ iso, time, durationMin, routineIds, replaceId }) {
  const st = S()
  const start = backfillStart(iso, time)
  const past = historyAsOf(st, { d: iso, start, replaceId })
  const { entries, routineIds: rids, routines } = buildCombinedEntries(past, routineIds || [])
  update(s => {
    s.active = {
      id: uid(), d: iso, start,
      routineIds: rids,
      name: routines.length ? deriveSessionName(routines.map(r => r.name)) : t('Freestyle'),
      bw: null, cur: 0, entries,
      backfill: { durationMin, replaceId: replaceId || null },
      // Same layout snapshot as a live session (see beginWorkout).
      workoutView: st.workoutView || 'cards',
    }
  })
  useUI.getState().stopRest()
  navToWorkout()
}

export function completePastWorkoutDirectly({ iso, time, durationMin, routineIds, replaceId }) {
  const st = S()
  const start = backfillStart(iso, time)
  const past = historyAsOf(st, { d: iso, start, replaceId })
  const { entries, routineIds: rids, routines } = buildCombinedEntries(past, routineIds || [])
  if (!entries.length) {
    toast(t('Nothing to log. No exercises in this routine.')); return
  }
  const doneEntries = markAllSetsDone(entries)
  update(s => {
    s.active = {
      id: uid(), d: iso, start,
      routineIds: rids,
      name: routines.length ? deriveSessionName(routines.map(r => r.name)) : t('Freestyle'),
      bw: null, cur: 0, entries: doneEntries,
      backfill: { durationMin, replaceId: replaceId || null },
      workoutView: st.workoutView || 'cards',
    }
  })
  useUI.getState().stopRest()
  doFinishWorkout()
}

export function AddRoutineToSession({ close }) {
  const st = useStore(s => s.S)
  const active = st.active
  if (!active) return null
  const inSession = new Set([].concat(active.routineIds || []))
  const add = r => {
    const entries = buildSessionEntries(sessionHistory(st), r).map(e => ({ ...e, rid: r.id }))
    update(s => {
      if (!s.active) return
      // A session kept out of progression as a whole (the header ⋮) keeps the routine's
      // exercises out too, the same as an exercise added on its own.
      s.active.entries.push(...entries.map(e => joinSessionNoProg(s.active, e)))
      s.active.routineIds = [...[].concat(s.active.routineIds || []), r.id]
      if (!s.active.customName) {
        s.active.name = deriveSessionName(s.active.routineIds.map(id => s.routines.find(x => x.id === id)?.name).filter(Boolean))
      }
    })
    close()
    toast(t('{0} added ({1})', r.name, exCount(r.ex.length)))
  }
  return <>
    <h3>{t('Add routine')}</h3>
    <div className="list">
      {st.routines.map(r => {
        const already = inSession.has(r.id)
        const empty = !(r.ex || []).length
        const disabled = already || empty
        return <div key={r.id} className={'item' + (disabled ? ' disabled' : '')} aria-disabled={disabled || undefined}
          {...tappable(disabled ? null : () => add(r))}>
          <span className="lrow-i"><Icon name={glyphOf(r.emoji)} /></span>
          <div className="grow"><div className="tt">{r.name}</div><div className="ss">{exCount(r.ex.length)}</div></div>
          {already ? <span className="tag">{t('already added')}</span> : empty ? <span className="tag">{t('no exercises')}</span> : <Icon name="chevronRight" className="chev" />}
        </div>
      })}
    </div>
  </>
}

export function addRoutineToSessionSheet() {
  if (!S().active) return
  ui().openSheet(close => <AddRoutineToSession close={close} />)
}
