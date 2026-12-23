import { useEffect } from 'react'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { completedWorkoutAt } from '../lib/finish-workout.js'
import { REST_MAX } from '../lib/progression/duration.js'
import RestRulerSheet from './RestRulerSheet.jsx'
import { Button } from '@shared/ui/controls.jsx'
import Elapsed from '@shared/ui/Elapsed.jsx'
import Icon from '@shared/ui/Icon.jsx'
import './RestTimer.css'

const clock = sec => Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0')
const TICK_COUNT = 32

// The clock is a button: a tap opens the wheel at the time that is left, for a rest that wants
// to be a round 2:00 rather than eight taps of +15. 0:00 ends the rest, like Skip. What is left
// is read again at Done, since the rest kept counting while the wheel was open. Done on a wheel
// nobody turned changes nothing: the rest keeps the seconds it counted down meanwhile, and one
// that ran out (or a switch-sides pause that ended) is not started again.
export function adjustRestSheet() {
  const ui = useUI.getState()
  const tm = ui.timer
  if (!tm) return
  const opened = tm.ready ? 0 : Math.min(tm.left, REST_MAX)
  ui.openSheet(close => (
    <RestRulerSheet
      initialSec={opened || tm.total || 60}
      onApply={v => applyRestLeft(v, opened)}
      onSkip={() => useUI.getState().stopRest()}
      close={close}
    />
  ))
}

// What the wheel's Done does to the rest as it is by then: a new time left, the rest ended at
// 0:00, or a fresh rest when the old one has run out (Ready) or was skipped meanwhile.
export function applyRestLeft(v, opened) {
  if (opened !== undefined && v === opened) return
  const ui = useUI.getState()
  const now = ui.timer
  if (!now) { if (v > 0) ui.startRest(v); return }
  if (v <= 0) { ui.stopRest(); return }
  if (now.ready) { ui.startRest(v, now.forIdx); return }
  if (v !== now.left) ui.addRest(v - now.left)
}

function sessionSetCounts(active) {
  const entries = active?.entries
  if (!Array.isArray(entries) || !entries.length) return { done: 0, total: 0 }
  let done = 0
  let total = 0
  for (const entry of entries) {
    const sets = entry?.sets
    if (!Array.isArray(sets)) continue
    for (const s of sets) {
      total++
      if (s?.done) done++
    }
  }
  return { done, total }
}

export default function RestTimer({ inline = false }) {
  const timer = useUI(s => s.timer)
  const work = useUI(s => s.work)
  const addRest = useUI(s => s.addRest)
  const stopRest = useUI(s => s.stopRest)
  const pauseRest = useUI(s => s.pauseRest)
  const resumeRest = useUI(s => s.resumeRest)
  const finishWorkEarly = useUI(s => s.finishWorkEarly)
  const stopWork = useUI(s => s.stopWork)
  const S = useStore(s => s.S)
  const on = work || timer
  const isFa = baseLang(getLang()) === 'fa'

  // Only reserve bottom padding on #app when rendered as a floating overlay (outside /workout).
  useEffect(() => {
    if (inline) return
    document.body.classList.toggle('resting', !!on)
    return () => {
      document.body.classList.remove('resting')
    }
  }, [!!on, inline])

  if (!on) return null

  const pct = Math.max(0, Math.min(100, (on.left / on.total) * 100))

  if (work) return (
    <div id="timer" className={'working' + (inline ? ' rest-inline' : '')}>
      <div className="bar" aria-hidden="true"><i style={{ width: pct + '%' }} /></div>
      <div className="tclock">
        <span className="t">{work.left <= 0 && work.overtime ? '+' + clock(-work.left) : clock(work.left)}</span>
        {work.label && <span className="lbl">{work.label}</span>}
      </div>
      <div className="acts">
        <Button size="sm" onClick={stopWork}>{t('Cancel')}</Button>
        <Button size="sm" variant="primary" icon="check" onClick={finishWorkEarly}>{t('Done')}</Button>
      </div>
    </div>
  )

  const label = timer.kind === 'switch'
    ? t('Switch sides')
    : timer.paused
      ? t('Paused')
      : timer.ready
        ? t('Ready')
        : t('Rest')

  const filledTicks = timer.ready
    ? TICK_COUNT
    : Math.max(0, Math.min(TICK_COUNT, Math.round((pct / 100) * TICK_COUNT)))

  const active = S?.active
  const hasElapsed = !!active && !active.backfill && !active.editingWorkoutId && active.start > 0
  const completedAt = hasElapsed ? completedWorkoutAt(active) : null
  const { done: doneSets, total: totalSets } = sessionSetCounts(active)

  const clockText = timer.ready ? t('Ready') : clock(timer.left)
  const elapsedLabel = t("ELAPSED")
  const setsLabel = t("SETS")

  return (
    <div
      id="timer"
      className={
        'rest rt-blue rt-green' +
        (inline ? ' rest-inline' : '') +
        (timer.paused ? ' paused' : '') +
        (timer.kind === 'switch' ? ' switch' : '') +
        (timer.ready ? ' ready' : '')
      }
    >
      {/* Top cap row: -15 pill | elevated RESTING tab | +15 pill */}
      <div className="rt-top" dir="ltr">
        <button
          type="button"
          className="rt-pill adj"
          onClick={() => addRest(-15)}
          aria-label={t("Subtract 15 seconds")}
        >
          −15
        </button>

        <div className="rt-tab" dir={isFa ? 'rtl' : 'ltr'}>
          {!timer.paused && <span className="rt-dot" aria-hidden="true" />}
          <span className="lbl">{label}</span>
        </div>

        <button
          type="button"
          className="rt-pill adj"
          disabled={!timer.ready && timer.left >= REST_MAX}
          onClick={() => addRest(15)}
          aria-label={t("Add 15 seconds")}
        >
          +15
        </button>
      </div>

      {/* Main blue-themed card */}
      <div className="rt-card">
        {/* Segmented vertical tick progress meter */}
        <div
          className="rt-ticks"
          role="button"
          tabIndex={-1}
          onClick={adjustRestSheet}
          aria-hidden="true"
          dir="ltr"
        >
          {Array.from({ length: TICK_COUNT }, (_, i) => (
            <span key={i} className={'rt-tick' + (i < filledTicks ? ' on' : '')} />
          ))}
        </div>

        {/* 3-column metrics + center hero countdown */}
        <div className="rt-grid">
          <div className="rt-stat">
            <span className="rt-stat-val">
              {hasElapsed
                ? <Elapsed start={active.start} end={completedAt ?? active.pausedAt} showHours />
                : '—'}
            </span>
            <span className="rt-stat-lbl">{elapsedLabel}</span>
          </div>

          <button
            type="button"
            className="tclock"
            onClick={adjustRestSheet}
            aria-label={(timer.ready ? t('Ready') : clock(timer.left)) + '. ' + t('Change the time left')}
          >
            <span
              className="t"
              dir="ltr"
              role={timer.ready ? 'status' : undefined}
              data-alt={timer.ready ? '0:00' : t('Ready')}
            >
              {clockText}
            </span>
          </button>

          <div className="rt-stat">
            <span className="rt-stat-val" dir="ltr">
              {totalSets > 0 ? `${doneSets}/${totalSets}` : '—'}
            </span>
            <span className="rt-stat-lbl">{setsLabel}</span>
          </div>
        </div>

        {/* Compact action bar: Pause/Resume (left, compact) & Skip/Dismiss (right, primary) */}
        <div className="acts rt-actions" dir="ltr">
          {timer.ready ? (
            <button
              type="button"
              className="rt-btn pause-slot"
              disabled
              tabIndex={-1}
              aria-hidden="true"
            >
              <Icon name="pause" />
            </button>
          ) : (
            <button
              type="button"
              className="rt-btn secondary pause"
              aria-label={t(timer.paused ? 'Resume' : 'Pause')}
              aria-pressed={!!timer.paused}
              onClick={timer.paused ? resumeRest : pauseRest}
            >
              <Icon name={timer.paused ? 'play' : 'pause'} />
              <span>{t(timer.paused ? 'Resume' : 'Pause')}</span>
            </button>
          )}

          <button
            type="button"
            className="rt-btn primary skip"
            onClick={stopRest}
          >
            <span>
              <span className="on">{t(timer.ready ? 'Dismiss' : 'Skip')}</span>
              <span className="off" aria-hidden="true">{t(timer.ready ? 'Skip' : 'Dismiss')}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
