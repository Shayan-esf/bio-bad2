// Moved verbatim out of src/app/sheets.jsx (P4). Bodyweight, weigh-ins and the legacy goal sheet.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { fmtDate, fmtNum, todayISO, weekStartOf } from '@shared/lib/i18n/format.js'
import { lastBW } from '@domains/workout/lib/history/history.js'
import { t, tn } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import { GoalSettingSheet, WeeklyPaceSelector } from '@domains/goals/index.js'
import LineChart from '@shared/ui/charts/LineChart.jsx'
import Icon from '@shared/ui/Icon.jsx'
import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import { isFaLang } from '@shared/lib/i18n/persian-date.js'
import { Button, Slider, NumberField } from '@shared/ui/controls.jsx'
import { WheelColumn } from '@shared/ui/DurationWheel.jsx'
import { weeklyWeights } from '@domains/workout/lib/history/bodyweight.js'
import { confirmSheet } from '@app/sheets.jsx'
import { useUI } from '@store/ui/useUI.js'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

export const W_LO = 1

export const wHi = unit => (unit === 'lb' ? 660 : 300)

export const bwMax = unit => (unit === 'lb' ? 1500 : 700)

export const bwTooHeavy = (n, unit) => {
  if (n <= bwMax(unit)) return false
  toast(t('That looks too heavy. Keep it at {0} or less.', fmtNum(bwMax(unit)) + ' ' + unit))
  return true
}

export function WeightInput({ value, setValue, unit, baseWeight }) {
  const hasBase = typeof baseWeight === 'number' && !isNaN(baseWeight) && baseWeight > 0
  const W_HI = wHi(unit)
  const SPAN = unit === 'lb' ? 10 : 5

  const min = hasBase ? Math.max(W_LO, Math.min(value, Math.round((baseWeight - SPAN) * 10) / 10)) : W_LO
  const max = hasBase ? Math.min(W_HI, Math.max(value, Math.round((baseWeight + SPAN) * 10) / 10)) : W_HI
  const step = hasBase ? 0.1 : 0.5

  const clamp = x => Math.max(W_LO, Math.min(W_HI, Math.round((x || 0) * 10) / 10))
  const sv = Math.max(min, Math.min(max, value))
  const [nonce, setNonce] = useState(0)

  const onSlide = v => {
    setValue(clamp(v))
    setNonce(n => n + 1)
  }
  const onType = v => {
    setValue(v)
    setNonce(n => n + 1)
  }

  // Hold-to-repeat for +/- buttons
  const live = useRef({ value, onSlide })
  live.current = { value, onSlide }
  const hold = useRef({ delay: null, tick: null, count: 0, repeated: false })
  const bump = dir => {
    const { value, onSlide } = live.current
    onSlide((+value || 0) + dir * 0.1)
  }
  const stopHold = () => {
    const h = hold.current
    if (h.delay) clearTimeout(h.delay)
    if (h.tick) clearInterval(h.tick)
    h.delay = h.tick = null
  }
  const startHold = dir => {
    stopHold()
    const h = hold.current
    h.repeated = false
    h.count = 0
    h.delay = setTimeout(() => {
      const run = () => {
        h.repeated = true
        h.count++
        bump(dir)
        if (h.count === 15) {
          clearInterval(h.tick)
          h.tick = setInterval(run, 40)
        }
      }
      h.tick = setInterval(run, 80)
    }, 350)
  }
  const click = dir => {
    if (hold.current.repeated) {
      hold.current.repeated = false
      return
    }
    bump(dir)
  }
  useEffect(() => stopHold, [])
  const holdProps = dir => ({
    onPointerDown: e => {
      if (e.button === 0 || e.button == null) startHold(dir)
    },
    onPointerUp: stopHold,
    onPointerCancel: stopHold,
    onPointerLeave: stopHold,
    onBlur: stopHold,
    onClick: () => click(dir),
  })

  const delta = hasBase ? Math.round((value - baseWeight) * 10) / 10 : 0

  const numVal = typeof value === 'number' && !isNaN(value) ? value : (parseFloat(value) || 70)
  const clamped = clamp(numVal)
  const intVal = Math.floor(clamped)
  const decVal = Math.max(0, Math.min(9, Math.round((clamped - intVal) * 10)))

  const minInt = W_LO
  const maxInt = W_HI
  const intCount = maxInt - minInt + 1
  const intIndex = Math.max(0, Math.min(intCount - 1, intVal - minInt))
  const decIndex = Math.max(0, Math.min(9, decVal))

  const onPickInt = i => {
    const newInt = i + minInt
    const next = Math.round((newInt + decVal / 10) * 10) / 10
    setValue(clamp(next))
    setNonce(n => n + 1)
  }

  const onPickDec = i => {
    const next = Math.round((intVal + i / 10) * 10) / 10
    setValue(clamp(next))
    setNonce(n => n + 1)
  }

  return <>
    <div className="bwstep">
      <button type="button" className="bw-pm" {...holdProps(-1)} aria-label={t('Decrease by {0}', fmtNum(0.1))}><Icon name="minus" /></button>
      <label className="bw-read">
        <NumberField fit value={value} onChange={onType} aria-label={t('Weight ({0})', unit)} enterKeyHint="done"
          onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} />
        <span className="u">{unit}</span>
      </label>
      <button type="button" className="bw-pm" {...holdProps(1)} aria-label={t('Increase by {0}', fmtNum(0.1))}><Icon name="plus" /></button>
    </div>

    <div className="chips" style={{ justifyContent: 'center', margin: '6px 0 10px', direction: 'ltr' }}>
      <button type="button" className="chip" onClick={() => onSlide(value - 1)}>−1</button>
      <button type="button" className="chip" onClick={() => onSlide(value - 0.5)}>−0.5</button>
      <button type="button" className="chip" onClick={() => onSlide(value + 0.5)}>+0.5</button>
      <button type="button" className="chip" onClick={() => onSlide(value + 1)}>+1</button>
    </div>

    {/* 2-Column Vertical Drum Wheel Picker */}
    <div className="weight-wheel" data-nodrag="" dir="ltr">
      <span className="dw-band" aria-hidden="true" />
      <WheelColumn
        count={intCount}
        index={intIndex}
        nonce={nonce}
        onPick={onPickInt}
        label={t('Weight')}
        format={i => fmtNum(i + minInt)}
      />
      <span className="weight-wheel-sep" aria-hidden="true">.</span>
      <WheelColumn
        count={10}
        index={decIndex}
        nonce={nonce}
        onPick={onPickDec}
        label={t('Decimal')}
        unit={unit}
        format={i => fmtNum(i)}
      />
    </div>

    {hasBase && (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 2, marginBottom: 8 }}>
        <button
          type="button"
          className="bw-range-anchor"
          onClick={() => onSlide(baseWeight)}
          title={t('Reset to last weight')}
          style={{ padding: '6px 14px', borderRadius: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <span style={{ fontSize: 12, color: 'var(--label-2)' }}>{t('Baseline')}:</span>
          <b style={{ fontSize: 13 }}>{fmtNum(baseWeight)} {unit}</b>
          {delta !== 0 && (
            <span className={`bw-delta-tag ${delta > 0 ? 'up' : 'down'}`} style={{ fontSize: 11 }}>
              {delta > 0 ? `+${fmtNum(delta)}` : fmtNum(delta)}
            </span>
          )}
        </button>
      </div>
    )}

    {/* Hidden slider maintains DOM compatibility with test suite */}
    <div style={{ display: 'none' }} aria-hidden="true">
      <Slider className="bw-slider" value={sv} min={min} max={max} step={step} onChange={onSlide} />
    </div>
  </>
}

export function BwSheet({ required, onDone, close, entryDate, allowPastDate = false }) {
  const st = useStore(s => s.S)
  const unit = st.unit
  const bw = lastBW(st)
  const isFa = isFaLang()
  const dateEnabled = !required && (allowPastDate || Boolean(entryDate))
  const source = st.bodyweight.find(entry => entry.d === (entryDate || todayISO()))
  const [date, setDate] = useState(entryDate || todayISO())
  const [note, setNote] = useState(source?.note || '')
  const [v, setV] = useState(source?.w ?? bw?.w ?? 70)
  const save = () => {
    const n = Math.round((v || 0) * 10) / 10
    if (!Number.isFinite(n) || n <= 0) { toast(t('Enter a valid weight')); return }
    if (bwTooHeavy(n, unit)) return
    const iso = dateEnabled ? date : todayISO()
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso > todayISO()) { toast(t('Choose a valid date')); return }
    let conflict = false
    update(s => {
      const current = s.bodyweight.find(b => b.d === (entryDate || iso))
      if (dateEnabled && iso !== entryDate && s.bodyweight.some(b => b.d === iso)) {
        conflict = true
        return
      }
      const next = { ...current, d: iso, w: n, t: Date.now() }
      if (!current || Number(current.w) !== n) next.source = 'manual'
      if (dateEnabled) next.note = note.trim()
      s.bodyweight = s.bodyweight.filter(b => b.d !== (entryDate || iso))
      s.bodyweight.push(next)
      s.bodyweight.sort((a, b) => a.d.localeCompare(b.d))
    })
    if (conflict) {
      toast(isFa ? 'برای این تاریخ وزن ثبت شده است. همان ثبت را ویرایش کنید.' : 'This date already has a weigh-in. Edit the existing entry.')
      return
    }
    close()
    if (onDone) onDone(n); else toast(t('Weight saved'))
  }
  const recent = [...st.bodyweight].reverse().slice(0, 3)
  return <>
    {/* This sheet opens `locked` — swipe/backdrop/Escape/Android-back all no-op on it (see
        Modals.jsx) so an accidental tap on "Start" can't be walked back by reflex the way
        every other sheet in the app can. The two buttons below already cover leaving it
        deliberately; this is the same close a normal sheet gets everywhere else, just
        opted back in explicitly instead of by omission. Plain close() — no onDone, no
        nav — so it's a true no-op: the screen underneath is exactly where you left it. */}
    {required
      ? <div className="row between" style={{ marginBottom: 14 }}>
          <h3 style={{ marginBottom: 0 }}>{t('Quick check-in')}</h3>
          <button className="iconbtn" aria-label={t('Cancel')} onClick={() => close()}><Icon name="xmark" /></button>
        </div>
      : <h3>{t('Log body weight')}</h3>}
    {!dateEnabled && <div className="muted small">{required ? t('Slide or tap to set your weight. We ask before every workout so your curve stays honest.') : t('Today') + ', ' + fmtDate(todayISO(), true)}</div>}
    {dateEnabled && (
      <div className="mb-3">
        {isFa ? (
          <PersianDateField value={date} max={todayISO()} onChange={event => setDate(event.target.value)} aria-label="تاریخ ثبت وزن" />
        ) : (
          <input type="date" value={date} max={todayISO()} onChange={event => setDate(event.target.value)} aria-label="Weigh-in date" />
        )}
      </div>
    )}
    <WeightInput value={v} setValue={setV} unit={unit} baseWeight={bw ? bw.w : undefined} />
    {dateEnabled && (
      <label className="mt-3 grid gap-1">
        <span>{isFa ? 'یادداشت (اختیاری)' : 'Note (optional)'}</span>
        <input value={note} maxLength={160} onChange={event => setNote(event.target.value)} />
      </label>
    )}
    <div style={{ height: 14 }} />
    <Button variant="primary" onClick={save}>{required ? t('Save & start workout') : t('Save')}</Button>
    {required && <>
      <div style={{ height: 8 }} /><Button variant="ghost" className="dim" onClick={() => { close(); onDone && onDone(null) }}>{t('Start without weighing in')}</Button>
      <div style={{ height: 2 }} /><Button variant="ghost" className="dim" icon="swap" onClick={() => closeThenNav(close, '/workout')}>{t('Choose a different workout')}</Button>
    </>}
    {!required && !dateEnabled && recent.length > 0 && <>
      <h4 className="sec">{t('Recent weigh-ins')}</h4>
      <div className="list" style={{ gap: 0 }}>
        {recent.map(b => <WeighInRow key={b.d} b={b} unit={unit} />)}
      </div>
      {st.bodyweight.length > recent.length && <div className="row" style={{ justifyContent: 'flex-end', marginTop: 6 }}>
        <Button size="sm" variant="ghost" trailingIcon="chevronRight" onClick={weighInsSheet}>{t('All weigh-ins')}</Button>
      </div>}
    </>}
  </>
}

export function bwSheet(opts = {}) {
  const cleanOpts = (opts && typeof opts === 'object' && !('nativeEvent' in opts) && !('_reactName' in opts) && typeof opts.preventDefault !== 'function') ? opts : {}
  const h = ui().openSheet(close => <BwSheet {...cleanOpts} close={close} />, { locked: !!cleanOpts.required })
  return h
}

export function WeighInRow({ b, unit, confirm = false }) {
  const delEntry = () => update(s => { s.bodyweight = s.bodyweight.filter(x => x.d !== b.d) })
  const ask = () => confirmSheet({
    title: t('Delete weigh-in?'), message: `${fmtDate(b.d, true)} · ${fmtNum(b.w)} ${unit}`,
    confirmText: t('Delete'), danger: true, onConfirm: delEntry,
  })
  return <div className="row between" style={{ padding: '9px 2px', borderBottom: '1px solid var(--sep)' }}>
    <span className="small muted">{fmtDate(b.d, true)}</span>
    <span className="row" style={{ gap: 12 }}><b>{fmtNum(b.w)} {unit}</b>
      <button className="iconbtn" style={{ width: 32, height: 30, borderRadius: 8, fontSize: 15, color: 'var(--red)' }} onClick={confirm ? ask : delEntry} aria-label={t('Delete weigh-in')}><Icon name="trash" /></button></span>
  </div>
}

export function WeighIns() {
  const st = useStore(s => s.S)
  const ws = weekStartOf(st)
  const weeks = useMemo(() => weeklyWeights(st.bodyweight, ws), [st.bodyweight, ws])
  const points = useMemo(() => [...weeks].reverse()
    .map(w => ({ t: new Date(w.key + 'T12:00:00').getTime(), y: Math.round(w.avg * 100) / 100, d: w.key })), [weeks])
  const n = weeks.reduce((sum, w) => sum + w.n, 0)
  if (!n) return <>
    <h3>{t('Weigh-ins')}</h3>
    <div className="empty"><div className="ico"><Icon name="scale" /></div>{t('No weigh-ins yet. Log your weight to start the curve.')}</div>
  </>
  return <>
    <h3 style={{ marginBottom: 2 }}>{t('Weigh-ins')}</h3>
    <div className="muted small" style={{ marginBottom: 10 }}>{tn('{0} weigh-in', '{0} weigh-ins', n)}</div>
    <div className="chart"><LineChart points={points} h={140} unit={st.unit} goal={st.targetW} /></div>
    <div className="small dim" style={{ marginTop: 6 }}>{t('Weekly average')}</div>
    {weeks.map(w => {
      // Only a change the display can show: at one decimal, 0.02 kg is "0", and an arrow over a
      // zero says something moved when, as far as the screen goes, nothing did.
      const moved = w.delta != null && fmtNum(Math.abs(w.delta)) !== fmtNum(0)
      return <div key={w.key} data-week={w.key}>
        <div className="row between" style={{ margin: '16px 2px 4px', gap: 8 }}>
          <span className="small" style={{ fontWeight: 600 }}>{t('Week of {0}', fmtDate(w.key))}</span>
          <span className="small row" style={{ gap: 8 }}>
            {moved && <span className="row" style={{ gap: 2, fontWeight: 500, color: bwDeltaColor(w.delta, w.avg) }}>
              <Icon name={w.delta > 0 ? 'arrowUp' : 'arrowDown'} style={{ fontSize: 12 }} />{fmtNum(Math.abs(w.delta))}
            </span>}
            <span className="muted" style={{ whiteSpace: 'nowrap' }}>{t('Average {0}', fmtNum(w.avg) + ' ' + st.unit)}</span>
          </span>
        </div>
        <div className="list" style={{ gap: 0 }}>{w.entries.map(b => <WeighInRow key={b.d} b={b} unit={st.unit} confirm />)}</div>
      </div>
    })}
  </>
}

export const weighInsSheet = () => ui().openSheet(close => <WeighIns close={close} />)

/* ============================ target weight ============================ */
export function bwDeltaColor(delta, currentW) {
  if (!delta) return 'var(--label-2)'
  if (!S().targetW) return 'var(--label)'
  const up = S().targetW > currentW
  return (delta > 0) === up ? 'var(--acc)' : 'var(--red)'
}

export function GoalSheet({ close }) {
  const st = S()
  const bw = lastBW(st)
  const currentW = bw ? bw.w : (st.profile?.weightKg ? Number(st.profile.weightKg) : 70)
  const [v, setV] = useState(st.targetW || currentW)
  const [weeklyPace, setWeeklyPace] = useState(st.goals?.macro?.weeklyPace || 0.5)

  const numTarget = typeof v === 'number' && !isNaN(v) ? v : (parseFloat(v) || currentW)
  const diff = Math.round((numTarget - currentW) * 10) / 10
  const isLoss = diff < 0

  const save = () => {
    const n = Math.round((v || 0) * 10) / 10
    if (!n || n <= 0) { toast(t('Enter a valid weight')); return }
    if (bwTooHeavy(n, st.unit)) return
    update(s => {
      s.targetW = n
      if (!s.goals) s.goals = {}
      if (!s.goals.macro) s.goals.macro = {}
      s.goals.macro.weeklyPace = weeklyPace
    })
    close()
    const b = lastBW(S())
    toast(t('Goal set: {0}', fmtNum(n) + ' ' + st.unit) + (b ? ' (' + t('{0} to go', fmtNum(Math.abs(n - b.w))) + ')' : ''))
  }

  return <>
    <div className="row between" style={{ marginBottom: 4 }}>
      <h3 style={{ margin: 0 }}>{t('Target weight')}</h3>
      <span className="small muted">
        {t('Current')}: <b style={{ color: 'var(--label)' }}>{fmtNum(currentW)} {st.unit}</b>
      </span>
    </div>
    <div className="muted small" style={{ marginBottom: 12 }}>
      {t('Set your target weight to see your progress curve and estimated timeline.')}
    </div>

    <WeightInput value={v} setValue={setV} unit={st.unit} baseWeight={currentW} />

    {/* Goal Direction & Distance Badge */}
    {diff !== 0 && (
      <div style={{ display: 'flex', justifyContent: 'center', margin: '4px 0 14px' }}>
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black"
          style={{
            backgroundColor: isLoss ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)',
            color: isLoss ? '#059669' : '#D97706',
            border: `1px solid ${isLoss ? 'rgba(16, 185, 129, 0.25)' : 'rgba(245, 158, 11, 0.25)'}`,
          }}
        >
          <Icon name={isLoss ? 'arrowDown' : 'arrowUp'} style={{ fontSize: 11 }} />
          <span>
            {isLoss
              ? `${fmtNum(Math.abs(diff))} ${st.unit} ${t('weight loss')}`
              : `${fmtNum(Math.abs(diff))} ${st.unit} ${t('weight gain')}`}
          </span>
        </span>
      </div>
    )}

    {/* Weekly Pace Shortcuts & ETA Forecast */}
    <div style={{ margin: '12px 0 16px' }}>
      <WeeklyPaceSelector
        weeklyPace={weeklyPace}
        onSelectPace={setWeeklyPace}
        startWeight={currentW}
        targetWeight={numTarget}
        isLoss={isLoss}
      />
    </div>

    <Button variant="primary" onClick={save}>{t('Save goal')}</Button>
    {st.targetW && (
      <>
        <div style={{ height: 8 }} />
        <Button variant="danger" onClick={() => { update(s => { s.targetW = null }); close(); toast(t('Goal removed')) }}>
          {t('Remove goal')}
        </Button>
      </>
    )}
  </>
}

export const goalSheet = () => ui().openSheet(close => <GoalSheet close={close} />)

export const goalHubSheet = (opts = {}) => ui().openSheet(close => <GoalSettingSheet close={close} initialTab={typeof opts?.initialTab === 'string' ? opts.initialTab : 'macro'} />)

export const legacyGoalSheet = () => ui().openSheet(close => <GoalSheet close={close} />)
