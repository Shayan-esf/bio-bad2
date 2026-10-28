import React, { useState, useRef, useCallback, useMemo } from 'react'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { vibrate } from '../../lib/app/sound.js'
import { calculateCircadianMetrics } from '../../lib/profile/profile-model.js'
import Icon from '../ui/Icon.jsx'

/**
 * Creative 24-Hour Circadian Sky Dial & Sleep Recovery Analyzer
 * Redesigned with interactive circular dial, drag tracking, glowing circadian arc,
 * dual cards with direct time picker, and evidence-based metabolic timing.
 */
export default function CircadianSkyDial({
  wakeTime = '07:00',
  sleepTime = '23:00',
  onWakeChange,
  onSleepChange,
}) {
  const [activeHandle, setActiveHandle] = useState('wake') // 'wake' | 'sleep'
  const dialRef = useRef(null)
  const isDraggingRef = useRef(false)
  const dragTargetRef = useRef('wake')

  const metrics = calculateCircadianMetrics(wakeTime, sleepTime)

  const [wH, wM] = useMemo(() => {
    const [h, m] = String(wakeTime || '07:00').split(':').map(n => parseInt(n, 10))
    return [Number.isFinite(h) ? h : 7, Number.isFinite(m) ? m : 0]
  }, [wakeTime])

  const [sH, sM] = useMemo(() => {
    const [h, m] = String(sleepTime || '23:00').split(':').map(n => parseInt(n, 10))
    return [Number.isFinite(h) ? h : 23, Number.isFinite(m) ? m : 0]
  }, [sleepTime])

  // Angle calculations on a 24-hour clock (00:00 midnight at 12 o'clock / top)
  const wakeAngle = useMemo(() => ((wH + wM / 60) / 24) * 360, [wH, wM])
  const sleepAngle = useMemo(() => ((sH + sM / 60) / 24) * 360, [sH, sM])

  // Geometry: center (120, 120), radius R = 92
  const dialRadius = 92
  const cx = 120
  const cy = 120

  // Coordinates for Sun & Moon handles
  const sunCoords = useMemo(() => {
    const rad = (wakeAngle * Math.PI) / 180
    return {
      x: cx + dialRadius * Math.sin(rad),
      y: cy - dialRadius * Math.cos(rad),
    }
  }, [wakeAngle, dialRadius, cx, cy])

  const moonCoords = useMemo(() => {
    const rad = (sleepAngle * Math.PI) / 180
    return {
      x: cx + dialRadius * Math.sin(rad),
      y: cy - dialRadius * Math.cos(rad),
    }
  }, [sleepAngle, dialRadius, cx, cy])

  // Sleep Arc path: runs clockwise from bedtime (Moon) to wake up (Sun)
  const sleepArcD = useMemo(() => {
    let spanDeg = (wakeAngle - sleepAngle + 360) % 360
    if (spanDeg < 2) spanDeg = 2 // prevent vanishing arc

    const startX = moonCoords.x
    const startY = moonCoords.y
    const endX = sunCoords.x
    const endY = sunCoords.y

    const largeArcFlag = spanDeg > 180 ? 1 : 0
    return `M ${startX.toFixed(2)} ${startY.toFixed(2)} A ${dialRadius} ${dialRadius} 0 ${largeArcFlag} 1 ${endX.toFixed(2)} ${endY.toFixed(2)}`
  }, [wakeAngle, sleepAngle, moonCoords, sunCoords, dialRadius])

  // Drag interaction: update time from client coordinates
  const updateTimeFromPointer = useCallback((clientX, clientY, target) => {
    if (!dialRef.current) return
    const rect = dialRef.current.getBoundingClientRect()
    const dialCenterX = rect.left + rect.width / 2
    const dialCenterY = rect.top + rect.height / 2
    const dx = clientX - dialCenterX
    const dy = clientY - dialCenterY

    // Clockwise angle from 12 o'clock top (0 deg = 00:00)
    let deg = (Math.atan2(dx, -dy) * 180) / Math.PI
    if (deg < 0) deg += 360

    // Convert degrees to minutes in 24h (360 deg = 1440 min => 1 deg = 4 min)
    const rawMinutes = (deg / 360) * 1440
    // Snap to 15-minute intervals for tactile feel
    const snappedMinutes = (Math.round(rawMinutes / 15) * 15) % 1440
    const h = Math.floor(snappedMinutes / 60)
    const m = snappedMinutes % 60
    const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`

    if (target === 'wake') {
      if (timeStr !== wakeTime) {
        vibrate(6)
        onWakeChange?.(timeStr)
      }
    } else {
      if (timeStr !== sleepTime) {
        vibrate(6)
        onSleepChange?.(timeStr)
      }
    }
  }, [wakeTime, sleepTime, onWakeChange, onSleepChange])

  const handleDialPointerDown = useCallback((e, explicitTarget = null) => {
    const dial = dialRef.current
    if (!dial) return
    const rect = dial.getBoundingClientRect()
    const clientX = e.clientX
    const clientY = e.clientY
    const dx = clientX - (rect.left + rect.width / 2)
    const dy = clientY - (rect.top + rect.height / 2)
    const dist = Math.hypot(dx, dy)

    // Ignore taps inside the center hub
    if (dist < rect.width * 0.25) return

    let deg = (Math.atan2(dx, -dy) * 180) / Math.PI
    if (deg < 0) deg += 360

    let target = explicitTarget
    if (!target) {
      const distToWake = Math.min(Math.abs(deg - wakeAngle), 360 - Math.abs(deg - wakeAngle))
      const distToSleep = Math.min(Math.abs(deg - sleepAngle), 360 - Math.abs(deg - sleepAngle))
      target = distToWake < distToSleep ? 'wake' : 'sleep'
    }

    isDraggingRef.current = true
    dragTargetRef.current = target
    setActiveHandle(target)
    updateTimeFromPointer(clientX, clientY, target)

    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch (_) {}
  }, [wakeAngle, sleepAngle, updateTimeFromPointer])

  const handleDialPointerMove = useCallback(e => {
    if (!isDraggingRef.current) return
    updateTimeFromPointer(e.clientX, e.clientY, dragTargetRef.current)
  }, [updateTimeFromPointer])

  const handleDialPointerUp = useCallback(e => {
    isDraggingRef.current = false
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch (_) {}
  }, [])

  // Fine-tuning stepper helper
  const adjustTime = (type, deltaMinutes) => {
    vibrate(8)
    const isW = type === 'wake'
    const curH = isW ? wH : sH
    const curM = isW ? wM : sM

    let totalMin = (curH * 60 + curM + deltaMinutes + 24 * 60) % (24 * 60)
    const newH = Math.floor(totalMin / 60)
    const newM = totalMin % 60
    const str = `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`

    if (isW) {
      onWakeChange?.(str)
    } else {
      onSleepChange?.(str)
    }
  }

  // Quick preset pairings
  const presets = [
    { label: 'سحرخیز', wake: '05:30', sleep: '22:00', duration: '۷.۵ ساعت', icon: 'sun' },
    { label: 'استاندارد', wake: '07:00', sleep: '23:00', duration: '۸ ساعت', icon: 'sparkles' },
    { label: 'ورزشکار حرفه‌ای', wake: '06:30', sleep: '22:30', duration: '۸ ساعت', icon: 'bolt' },
    { label: 'دانشجویی / شب‌کار', wake: '09:00', sleep: '01:00', duration: '۸ ساعت', icon: 'moon' },
  ]

  return (
    <div className="space-y-3.5 max-w-sm mx-auto select-none">
      {/* 1. Dual Selector Header Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Sleep Time Card (Right in RTL / Night) */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveHandle('sleep')}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setActiveHandle('sleep') }}
          className={`p-3 rounded-2xl border text-start relative cursor-pointer transition-all duration-200 overflow-hidden ${
            activeHandle === 'sleep'
              ? 'bg-indigo-500/10 border-indigo-500 ring-2 ring-indigo-500/25 shadow-sm shadow-indigo-500/10'
              : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-3)]'
          }`}
        >
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center shrink-0">
              <Icon name="moon" style={{ fontSize: 16 }} />
            </span>
            <span
              className={`text-[9.5px] font-black px-2 py-0.5 rounded-full transition-all ${
                activeHandle === 'sleep'
                  ? 'bg-indigo-500 text-white shadow-xs'
                  : 'bg-[var(--surface-card)] text-[var(--label-3)]'
              }`}
            >
              {activeHandle === 'sleep' ? 'در حال تنظیم' : 'زمان شب'}
            </span>
          </div>

          <div>
            <div className="text-[10.5px] font-bold text-[var(--label-3)]">ساعت خواب</div>
            <div className="text-[20px] font-black font-mono tabular-nums text-indigo-600 dark:text-indigo-400 mt-0.5 flex items-baseline justify-between">
              <span>{toPersianDigits(sleepTime)}</span>
              <span className="text-[10px] font-bold text-[var(--label-3)] font-sans">شب</span>
            </div>
          </div>

          {/* Hidden full-card native time picker trigger */}
          <input
            type="time"
            value={sleepTime || '23:00'}
            onChange={e => {
              if (e.target.value) {
                vibrate(8)
                onSleepChange?.(e.target.value)
              }
            }}
            onClick={e => e.stopPropagation()}
            title="انتخاب دقیق زمان خواب"
            className="absolute bottom-2 left-2 w-6 h-6 opacity-40 hover:opacity-100 cursor-pointer bg-transparent border-0 text-[10px] p-0"
          />
        </div>

        {/* Wake Time Card (Left in RTL / Morning) */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveHandle('wake')}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setActiveHandle('wake') }}
          className={`p-3 rounded-2xl border text-start relative cursor-pointer transition-all duration-200 overflow-hidden ${
            activeHandle === 'wake'
              ? 'bg-amber-500/10 border-amber-500 ring-2 ring-amber-500/25 shadow-sm shadow-amber-500/10'
              : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-3)]'
          }`}
        >
          <div className="flex items-center justify-between gap-1 mb-2">
            <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
              <Icon name="sun" style={{ fontSize: 16 }} />
            </span>
            <span
              className={`text-[9.5px] font-black px-2 py-0.5 rounded-full transition-all ${
                activeHandle === 'wake'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-[var(--surface-card)] text-[var(--label-3)]'
              }`}
            >
              {activeHandle === 'wake' ? 'در حال تنظیم' : 'زمان صبح'}
            </span>
          </div>

          <div>
            <div className="text-[10.5px] font-bold text-[var(--label-3)]">ساعت بیداری</div>
            <div className="text-[20px] font-black font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-0.5 flex items-baseline justify-between">
              <span>{toPersianDigits(wakeTime)}</span>
              <span className="text-[10px] font-bold text-[var(--label-3)] font-sans">صبح</span>
            </div>
          </div>

          {/* Hidden full-card native time picker trigger */}
          <input
            type="time"
            value={wakeTime || '07:00'}
            onChange={e => {
              if (e.target.value) {
                vibrate(8)
                onWakeChange?.(e.target.value)
              }
            }}
            onClick={e => e.stopPropagation()}
            title="انتخاب دقیق زمان بیداری"
            className="absolute bottom-2 left-2 w-6 h-6 opacity-40 hover:opacity-100 cursor-pointer bg-transparent border-0 text-[10px] p-0"
          />
        </div>
      </div>

      {/* 2. Main 24-Hour Circular Dial Card */}
      <div className="p-4 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-3.5 shadow-sm text-center relative overflow-hidden">
        {/* Interactive SVG Dial Container */}
        <div
          ref={dialRef}
          onPointerDown={e => handleDialPointerDown(e)}
          onPointerMove={handleDialPointerMove}
          onPointerUp={handleDialPointerUp}
          onPointerCancel={handleDialPointerUp}
          className="w-60 h-60 sm:w-64 sm:h-64 mx-auto relative flex items-center justify-center touch-none cursor-pointer"
        >
          {/* Background and Arc SVG */}
          <svg className="w-full h-full absolute inset-0 pointer-events-none" viewBox="0 0 240 240">
            <defs>
              {/* Glowing gradient for sleep arc */}
              <linearGradient id="sleepGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4338CA" />
                <stop offset="35%" stopColor="#6366F1" />
                <stop offset="70%" stopColor="#818CF8" />
                <stop offset="100%" stopColor="#06B6D4" />
              </linearGradient>

              {/* Day ambient track gradient */}
              <linearGradient id="dayTrackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#0284C7" stopOpacity="0.12" />
              </linearGradient>

              {/* Arc Drop Shadow Filter */}
              <filter id="arcGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#6366F1" floodOpacity="0.35" />
              </filter>
            </defs>

            {/* Base 24h background track */}
            <circle
              cx={cx}
              cy={cy}
              r={dialRadius}
              fill="none"
              stroke="currentColor"
              strokeWidth="11"
              className="text-black/5 dark:text-white/5"
            />

            {/* Daytime subtle warmth track */}
            <circle
              cx={cx}
              cy={cy}
              r={dialRadius}
              fill="none"
              stroke="url(#dayTrackGrad)"
              strokeWidth="11"
            />

            {/* 24-Hour Hour Ticks */}
            {Array.from({ length: 24 }).map((_, i) => {
              const tickAngle = (i / 24) * 360
              const isMajor = i % 6 === 0
              const isQuarter = i % 3 === 0
              const rad = (tickAngle * Math.PI) / 180
              const innerR = isMajor ? 75 : isQuarter ? 79 : 82
              const outerR = 86
              const x1 = cx + innerR * Math.sin(rad)
              const y1 = cy - innerR * Math.cos(rad)
              const x2 = cx + outerR * Math.sin(rad)
              const y2 = cy - outerR * Math.cos(rad)

              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="currentColor"
                  strokeWidth={isMajor ? 2.2 : isQuarter ? 1.4 : 0.8}
                  className={isMajor ? 'text-[var(--label)] opacity-40' : 'text-[var(--label-3)] opacity-25'}
                  strokeLinecap="round"
                />
              )
            })}

            {/* 4 Cardinal Hour Labels */}
            {/* 00:00 Midnight (Top) */}
            <text x="120" y="24" textAnchor="middle" className="text-[10px] font-black fill-[var(--label-3)] font-mono">
              ۰۰:۰۰
            </text>
            {/* 06:00 Dawn (Right) */}
            <text x="224" y="123" textAnchor="middle" className="text-[10px] font-black fill-[var(--label-3)] font-mono">
              ۰۶:۰۰
            </text>
            {/* 12:00 Noon (Bottom) */}
            <text x="120" y="228" textAnchor="middle" className="text-[10px] font-black fill-[var(--label-3)] font-mono">
              ۱۲:۰۰
            </text>
            {/* 18:00 Sunset (Left) */}
            <text x="16" y="123" textAnchor="middle" className="text-[10px] font-black fill-[var(--label-3)] font-mono">
              ۱۸:۰۰
            </text>

            {/* Glowing Active Sleep Arc */}
            <path
              d={sleepArcD}
              fill="none"
              stroke="url(#sleepGrad)"
              strokeWidth="14"
              strokeLinecap="round"
              filter="url(#arcGlow)"
            />

            {/* Moon Handle (Bedtime Pointer) */}
            <g
              transform={`translate(${moonCoords.x}, ${moonCoords.y})`}
              className="pointer-events-auto cursor-grab active:cursor-grabbing"
              onPointerDown={e => {
                e.stopPropagation()
                handleDialPointerDown(e, 'sleep')
              }}
            >
              {activeHandle === 'sleep' && (
                <circle r="22" fill="#6366F1" opacity="0.25" className="animate-pulse" />
              )}
              <circle
                r="16"
                fill="#4338CA"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                className="drop-shadow-md"
              />
              <g transform="translate(-7, -7) scale(0.6)">
                <path
                  d="M19.4 14.2A7.8 7.8 0 0 1 9.8 4.6a8.2 8.2 0 1 0 9.6 9.6Z"
                  fill="white"
                  stroke="white"
                  strokeWidth="1.2"
                />
              </g>
            </g>

            {/* Sun Handle (Wake Time Pointer) */}
            <g
              transform={`translate(${sunCoords.x}, ${sunCoords.y})`}
              className="pointer-events-auto cursor-grab active:cursor-grabbing"
              onPointerDown={e => {
                e.stopPropagation()
                handleDialPointerDown(e, 'wake')
              }}
            >
              {activeHandle === 'wake' && (
                <circle r="22" fill="#F59E0B" opacity="0.25" className="animate-pulse" />
              )}
              <circle
                r="16"
                fill="#D97706"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                className="drop-shadow-md"
              />
              <g transform="translate(-7, -7) scale(0.6)">
                <circle cx="12" cy="12" r="4.4" fill="white" />
                <path
                  d="M12 3.6v2M12 18.4v2M20.4 12h-2M5.6 12h-2M17.94 6.06l-1.42 1.42M7.48 16.52l-1.42 1.42M17.94 17.94l-1.42-1.42M7.48 7.48 6.06 6.06"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            </g>
          </svg>

          {/* Centered Dashboard Hub (Guaranteed Absolute Center) */}
          <div className="relative z-10 w-32 h-32 rounded-full bg-[var(--surface-card)] border border-black/5 dark:border-white/10 shadow-md flex flex-col items-center justify-center p-2 pointer-events-none select-none">
            <span className="text-[10px] font-bold text-[var(--label-3)]">مدت خواب شبانه</span>
            <div className="text-[18px] font-black font-mono text-[#0284C7] dark:text-sky-400 my-0.5 tracking-tight flex items-baseline gap-1">
              <span>{toPersianDigits(metrics.sleepHours)}</span>
              <span className="text-[11px] font-bold text-[var(--label-3)] font-sans">ساعت</span>
              {metrics.sleepMinutes > 0 && (
                <>
                  <span className="ms-1">{toPersianDigits(metrics.sleepMinutes)}</span>
                  <span className="text-[11px] font-bold text-[var(--label-3)] font-sans">دقیقه</span>
                </>
              )}
            </div>
            <span
              className="text-[9px] font-black px-2 py-0.5 rounded-full border shadow-2xs truncate max-w-[105px] mt-0.5"
              style={{
                backgroundColor: `${metrics.color}15`,
                color: metrics.color,
                borderColor: `${metrics.color}35`,
              }}
            >
              {metrics.status === 'optimal'
                ? 'خواب طلایی'
                : metrics.status === 'insufficient'
                ? 'خواب کم'
                : 'خواب طولانی'}
            </span>
          </div>
        </div>

        {/* Stepper Fine-Tuning Controller */}
        <div className="space-y-1.5 pt-1">
          <div className="text-[11px] font-bold text-[var(--label)] flex items-center justify-center gap-1.5">
            <span>تنظیم دقیقه به دقیقه</span>
            <span className={activeHandle === 'wake' ? 'text-amber-500' : 'text-indigo-500'}>
              {activeHandle === 'wake' ? 'ساعت بیداری (خورشید)' : 'ساعت خواب (ماه)'}
            </span>
          </div>
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => adjustTime(activeHandle, -60)}
              className="px-3 py-1.5 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-[11px] font-black text-[var(--label)] cursor-pointer active:scale-95 transition-transform border border-black/5 dark:border-white/5"
            >
              -۱ ساعت
            </button>
            <button
              type="button"
              onClick={() => adjustTime(activeHandle, -15)}
              className="px-3 py-1.5 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-[11px] font-black text-[var(--label)] cursor-pointer active:scale-95 transition-transform border border-black/5 dark:border-white/5"
            >
              -۱۵ دقیقه
            </button>
            <button
              type="button"
              onClick={() => adjustTime(activeHandle, +15)}
              className="px-3 py-1.5 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-[11px] font-black text-[var(--label)] cursor-pointer active:scale-95 transition-transform border border-black/5 dark:border-white/5"
            >
              +۱۵ دقیقه
            </button>
            <button
              type="button"
              onClick={() => adjustTime(activeHandle, +60)}
              className="px-3 py-1.5 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-[11px] font-black text-[var(--label)] cursor-pointer active:scale-95 transition-transform border border-black/5 dark:border-white/5"
            >
              +۱ ساعت
            </button>
          </div>
        </div>

        {/* Quick Biological Rhythm Presets */}
        <div className="space-y-1.5 pt-1">
          <div className="text-[10.5px] font-bold text-[var(--label-3)] text-start">الگوهای پیشنهادی خواب:</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {presets.map(p => {
              const isMatch = wakeTime === p.wake && sleepTime === p.sleep
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    vibrate(10)
                    onWakeChange?.(p.wake)
                    onSleepChange?.(p.sleep)
                  }}
                  className={`p-2 rounded-xl text-center cursor-pointer transition-all border ${
                    isMatch
                      ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] shadow-xs'
                      : 'bg-[var(--surface-3)]/60 border-black/5 dark:border-white/5 hover:bg-[var(--surface-card)]'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-[10.5px] font-black text-[var(--label)]">{p.label}</span>
                    {isMatch && <span className="text-[#0284C7] text-[10px]">✓</span>}
                  </div>
                  <div className="text-[9px] font-mono text-[var(--label-3)] mt-0.5 dir-ltr">
                    {toPersianDigits(p.sleep)} - {toPersianDigits(p.wake)}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Circadian Insights Bar (Caffeine Cutoff & Peak Workout) */}
        <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 space-y-2.5 text-start shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11.5px] font-black text-[var(--label)]">
              <span className="w-5 h-5 rounded-lg bg-amber-500/15 text-amber-500 flex items-center justify-center">
                <Icon name="bolt" style={{ fontSize: 13 }} />
              </span>
              <span>بینش بیولوژیک و ریتم هورمونی:</span>
            </div>
            <span className="text-[9.5px] font-bold text-[var(--label-3)]">تحلیل ریکاوری</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10.5px]">
            {/* Caffeine Cutoff */}
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-0.5">
              <div className="flex items-center gap-1 text-[var(--label-3)]">
                <Icon name="coffee" style={{ fontSize: 12 }} className="text-amber-500" />
                <span className="font-bold">سقف مصرف کافئین:</span>
              </div>
              <div className="font-mono font-black text-amber-500 text-[13px] pt-0.5">
                تا {toPersianDigits(metrics.caffeineCutoff)} عصر
              </div>
              <p className="text-[8.5px] text-[var(--label-3)] leading-tight pt-0.5">
                حفظ امواج عمیق دلتا برای ریکاوری عصبی
              </p>
            </div>

            {/* Peak Workout Time */}
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-0.5">
              <div className="flex items-center gap-1 text-[var(--label-3)]">
                <Icon name="flame" style={{ fontSize: 12 }} className="text-[#0284C7] dark:text-sky-400" />
                <span className="font-bold">اوج قدرت عضلانی:</span>
              </div>
              <div className="font-mono font-black text-[#0284C7] dark:text-sky-400 text-[13px] pt-0.5">
                حدود {toPersianDigits(metrics.peakWorkout)} عصر
              </div>
              <p className="text-[8.5px] text-[var(--label-3)] leading-tight pt-0.5">
                بیشترین دمای بدن و سنتز پروتئین عضلانی
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
