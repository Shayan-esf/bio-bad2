import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { vibrate } from '@app/lib/sound.js'
import { REST_MAX } from '../lib/progression/duration.js'
import Icon from '@shared/ui/Icon.jsx'

const STEP = 5
const MIN_SEC = 5
const MAX_SEC = REST_MAX // 900s (15:00)
const TICK_PX = 14
const TICK_COUNT = Math.floor((MAX_SEC - MIN_SEC) / STEP) + 1
const PRESETS = [30, 60, 90, 120, 180]

const fmtClock = sec => {
  const s = Math.max(0, Math.round(sec))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const clampSec = sec => Math.max(0, Math.min(MAX_SEC, Math.round(sec)))
const secToIndex = sec => Math.max(0, Math.min(TICK_COUNT - 1, Math.round((Math.max(MIN_SEC, sec) - MIN_SEC) / STEP)))
const indexToSec = idx => MIN_SEC + Math.max(0, Math.min(TICK_COUNT - 1, idx)) * STEP

export default function RestRulerSheet({ initialSec, onApply, onSkip, close }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [sec, setSec] = useState(() => clampSec(initialSec || 60))
  const [manualMode, setManualMode] = useState(false)
  const [minInput, setMinInput] = useState(() => String(Math.floor(clampSec(initialSec || 60) / 60)))
  const [secInput, setSecInput] = useState(() => String(clampSec(initialSec || 60) % 60).padStart(2, '0'))
  const [dragging, setDragging] = useState(false)

  const trackRef = useRef(null)
  const liveIdxRef = useRef(secToIndex(initialSec || 60))
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0 })
  const programmaticRef = useRef(false)
  const settleRef = useRef(null)

  const scrollToSec = useCallback((targetSec, smooth = false) => {
    const el = trackRef.current
    if (!el) return
    const idx = secToIndex(targetSec)
    liveIdxRef.current = idx
    const left = idx * TICK_PX
    programmaticRef.current = true
    if (typeof el.scrollTo === 'function') {
      el.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' })
    } else {
      el.scrollLeft = left
    }
    if (!smooth) {
      programmaticRef.current = false
    } else {
      clearTimeout(settleRef.current)
      settleRef.current = setTimeout(() => { programmaticRef.current = false }, 220)
    }
  }, [])

  // Position the ruler at the initial value on mount & when switching back from manual mode
  useLayoutEffect(() => {
    if (!manualMode) {
      scrollToSec(sec, false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manualMode])

  useEffect(() => () => clearTimeout(settleRef.current), [])

  const onTrackScroll = () => {
    const el = trackRef.current
    if (!el) return
    const idx = Math.max(0, Math.min(TICK_COUNT - 1, Math.round(el.scrollLeft / TICK_PX)))
    if (idx !== liveIdxRef.current) {
      liveIdxRef.current = idx
      const next = indexToSec(idx)
      setSec(next)
      setMinInput(String(Math.floor(next / 60)))
      setSecInput(String(next % 60).padStart(2, '0'))
      if (!programmaticRef.current) vibrate(4)
    }
  }

  const onWheel = e => {
    const el = trackRef.current
    if (!el) return
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    if (!delta) return
    e.preventDefault()
    programmaticRef.current = false
    el.scrollLeft += delta * 0.6
  }

  const onPointerDown = e => {
    if (e.pointerType === 'touch') return
    const el = trackRef.current
    if (!el) return
    dragRef.current = { active: true, startX: e.clientX, startScroll: el.scrollLeft }
    setDragging(true)
    programmaticRef.current = false
    el.setPointerCapture?.(e.pointerId)
  }

  const onPointerMove = e => {
    if (!dragRef.current.active) return
    const el = trackRef.current
    if (!el) return
    const dx = e.clientX - dragRef.current.startX
    el.scrollLeft = dragRef.current.startScroll - dx
  }

  const onPointerUp = e => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    setDragging(false)
    trackRef.current?.releasePointerCapture?.(e.pointerId)
    const idx = liveIdxRef.current
    scrollToSec(indexToSec(idx), true)
  }

  const syncManual = (nextM, nextS) => {
    const m = Math.max(0, Math.min(15, parseInt(nextM, 10) || 0))
    const s = Math.max(0, Math.min(59, parseInt(nextS, 10) || 0))
    const total = clampSec(m * 60 + s)
    setSec(total)
  }

  const handleToggleManual = () => {
    setMinInput(String(Math.floor(sec / 60)))
    setSecInput(String(sec % 60).padStart(2, '0'))
    setManualMode(m => !m)
  }

  const handleSet = () => {
    close()
    onApply(sec)
  }

  const handleSkip = () => {
    close()
    onSkip()
  }

  return (
    <div className="rr-sheet" dir={isFa ? 'rtl' : 'ltr'}>
      <div className="rr-head">
        <h3>{t('Rest timer')}</h3>
        <button
          type="button"
          className={'rr-kb-btn' + (manualMode ? ' active' : '')}
          onClick={handleToggleManual}
          aria-label={isFa ? 'ورود عددی زمان' : 'Type duration'}
          aria-pressed={manualMode}
        >
          <Icon name={manualMode ? 'timer' : 'edit'} />
        </button>
      </div>

      <div className="rr-read dw-read" dir="ltr" aria-live="polite">
        {fmtClock(sec)}
      </div>

      {!manualMode ? (
        <div className="rr-ruler-wrap" data-nodrag="" dir="ltr">
          <div className="rr-needle" aria-hidden="true" />
          <div
            ref={trackRef}
            className={'rr-track' + (dragging ? ' is-dragging' : '')}
            onScroll={onTrackScroll}
            onWheel={onWheel}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            role="slider"
            tabIndex={0}
            aria-label={t('Rest timer')}
            aria-valuemin={MIN_SEC}
            aria-valuemax={MAX_SEC}
            aria-valuenow={sec}
            aria-valuetext={fmtClock(sec)}
            onKeyDown={e => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault()
                const next = clampSec(sec + STEP)
                setSec(next)
                scrollToSec(next, true)
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault()
                const next = Math.max(MIN_SEC, sec - STEP)
                setSec(next)
                scrollToSec(next, true)
              }
            }}
          >
            <div className="rr-ticks-strip" style={{ width: `${(TICK_COUNT - 1) * TICK_PX}px` }}>
              {Array.from({ length: TICK_COUNT }, (_, i) => {
                const tickSec = indexToSec(i)
                const isMajor = tickSec === MIN_SEC || tickSec % 30 === 0
                const isMid = !isMajor && tickSec % 15 === 0
                const isSelected = tickSec === sec
                return (
                  <button
                    key={tickSec}
                    type="button"
                    tabIndex={-1}
                    className={
                      'rr-tick-item' +
                      (isMajor ? ' major' : isMid ? ' mid' : ' minor') +
                      (isSelected ? ' selected' : '')
                    }
                    style={{ left: `${i * TICK_PX}px` }}
                    onClick={() => {
                      setSec(tickSec)
                      scrollToSec(tickSec, true)
                    }}
                  >
                    <span className="rr-tick-bar" />
                    {isMajor && <span className="rr-tick-lbl">{fmtClock(tickSec)}</span>}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="rr-manual" data-nodrag="">
          <div className="rr-manual-fields" dir="ltr">
            <label className="rr-field">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={15}
                value={minInput}
                onChange={e => {
                  setMinInput(e.target.value)
                  syncManual(e.target.value, secInput)
                }}
              />
              <span>{t('min')}</span>
            </label>
            <span className="rr-colon">:</span>
            <label className="rr-field">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={59}
                value={secInput}
                onChange={e => {
                  setSecInput(e.target.value)
                  syncManual(minInput, e.target.value)
                }}
              />
              <span>{t('sec')}</span>
            </label>
          </div>
          <div className="rr-presets" dir="ltr">
            {PRESETS.map(p => (
              <button
                key={p}
                type="button"
                className={'rr-preset' + (sec === p ? ' active' : '')}
                onClick={() => {
                  setSec(p)
                  setMinInput(String(Math.floor(p / 60)))
                  setSecInput(String(p % 60).padStart(2, '0'))
                }}
              >
                {fmtClock(p)}
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="rr-hint">
        {manualMode
          ? (isFa ? 'زمان دلخواه را وارد کنید یا یکی از مقادیر آماده را بزنید.' : 'Enter a custom duration or pick a preset.')
          : (isFa ? 'برای تنظیم زمان، خط‌کش را به چپ و راست بکشید.' : 'Drag the ruler sideways to adjust the rest time.')}
      </p>

      <button type="button" className="rr-set-btn" onClick={handleSet}>
        {isFa ? 'تنظیم' : 'Set'}
      </button>

      <button type="button" className="rr-skip-btn" onClick={handleSkip}>
        {isFa ? 'رد کردن استراحت' : 'Skip rest'}
      </button>
    </div>
  )
}
