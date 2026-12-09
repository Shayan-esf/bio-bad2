import React, { useState, useRef, useEffect, useCallback, useId } from 'react'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { vibrate } from '@app/lib/sound.js'
import { calculateIdealWeightRange } from '../../lib/profile/profile-model.js'
import Icon from '../Icon.jsx'

const TICK_GAP = 14 // px per 1 kg on the horizontal tape
const VISIBLE_RADIUS = 12 // ±12 kg ticks rendered around activeVal

/**
 * Creative Mechanical Tactile Weight Scale Dial & Live Target Delta Analyzer
 * Ever Health / BioPad design with aligned LTR precision tape, keyboard input dialog, and RTL insights.
 */
export default function TactileWeightScaleDial({
  weight = 75,
  targetWeight = 78,
  onWeightChange,
  onTargetWeightChange,
  heightCm = 175,
  gender = 'male',
  min = 35,
  max = 210,
  initialTab = 'current',
}) {
  const [activeTab, setActiveTab] = useState(initialTab) // 'current' | 'target'
  const isTarget = activeTab === 'target'

  const clampWeight = useCallback(
    v => Math.max(min, Math.min(max, Math.round(Number(v) * 10) / 10)),
    [min, max]
  )

  const currentW = clampWeight(Number(weight) || 75)
  const targetW = clampWeight(Number(targetWeight) || currentW)
  const activeVal = isTarget ? targetW : currentW

  // Calculate ideal weight range based on anthropometric formulas
  const idealRange = calculateIdealWeightRange(heightCm, gender)

  // Weight delta analysis
  const delta = Math.round((targetW - currentW) * 10) / 10
  const absDelta = Math.abs(delta)

  let deltaLabel = 'تثبیت وزن و بهبود کیفیت عضلات (Recomposition)'
  let deltaBadge = 'تثبیت و عضله‌سازی'
  let deltaColor = 'bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30'

  if (delta > 0) {
    deltaLabel = `هدف: افزایش ${toPersianDigits(absDelta)} کیلوگرم وزن و حجم عضلانی (Bulking)`
    deltaBadge = `+${toPersianDigits(absDelta)} کیلو عضله‌سازی`
    deltaColor = 'bg-[#0284C7]/15 text-[#0284C7] dark:text-sky-400 border-[#0284C7]/30'
  } else if (delta < 0) {
    deltaLabel = `هدف: کاهش ${toPersianDigits(absDelta)} کیلوگرم چربی و کات بدنی (Fat Loss)`
    deltaBadge = `-${toPersianDigits(absDelta)} کیلو چربی‌سوزی`
    deltaColor = 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
  }

  const updateActiveValue = useCallback(
    next => {
      const clamped = clampWeight(next)
      if (clamped !== activeVal) {
        vibrate(8)
        if (isTarget) {
          onTargetWeightChange?.(clamped)
        } else {
          onWeightChange?.(clamped)
        }
      }
    },
    [activeVal, clampWeight, isTarget, onWeightChange, onTargetWeightChange]
  )

  // Dragging support for horizontal precision scale tape (LTR physics)
  const isDragging = useRef(false)
  const startX = useRef(0)
  const startVal = useRef(activeVal)

  const handlePointerDown = e => {
    isDragging.current = true
    startX.current = e.clientX ?? e.touches?.[0]?.clientX ?? 0
    startVal.current = activeVal
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId)
    } catch {}
  }

  const handlePointerMove = e => {
    if (!isDragging.current) return
    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0
    const deltaX = clientX - startX.current
    // LTR tape: dragging left brings higher weights into center; dragging right brings lower weights
    const stepDelta = Math.round((-deltaX / TICK_GAP) * 2) / 2
    updateActiveValue(startVal.current + stepDelta)
  }

  const handlePointerUp = e => {
    isDragging.current = false
    try {
      e?.currentTarget?.releasePointerCapture?.(e.pointerId)
    } catch {}
  }

  const handleWheel = e => {
    e.preventDefault()
    const step = e.deltaY < 0 || e.deltaX > 0 ? 0.5 : -0.5
    updateActiveValue(activeVal + step)
  }

  const handleTapeKeyDown = e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      updateActiveValue(activeVal + 0.5)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      updateActiveValue(activeVal - 0.5)
    } else if (e.key === 'PageUp') {
      e.preventDefault()
      updateActiveValue(activeVal + 5)
    } else if (e.key === 'PageDown') {
      e.preventDefault()
      updateActiveValue(activeVal - 5)
    }
  }

  // Direct keyboard input dialog
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const titleId = useId()
  const [keyboardOpen, setKeyboardOpen] = useState(false)
  const [draftWeight, setDraftWeight] = useState(String(activeVal))

  const openKeyboardDialog = () => {
    setDraftWeight(String(activeVal))
    setKeyboardOpen(true)
  }

  const closeKeyboardDialog = () => {
    if (dialogRef.current?.open) {
      dialogRef.current.close()
    }
    setKeyboardOpen(false)
  }

  const commitDraftWeight = e => {
    e?.preventDefault()
    const normalized = String(draftWeight)
      .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace('٫', '.')
      .replace(',', '.')
    const parsed = Number(normalized)
    if (!Number.isNaN(parsed) && parsed > 0) {
      updateActiveValue(parsed)
    }
    closeKeyboardDialog()
  }

  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    if (keyboardOpen && !dlg.open) {
      if (typeof dlg.showModal === 'function') {
        dlg.showModal()
      }
      requestAnimationFrame(() => {
        inputRef.current?.focus()
        inputRef.current?.select()
      })
    } else if (!keyboardOpen && dlg.open) {
      dlg.close()
    }
  }, [keyboardOpen])

  // Integer ticks centered around rounded activeVal
  const centerInt = Math.round(activeVal)
  const visibleMarks = []
  for (let i = centerInt - VISIBLE_RADIUS; i <= centerInt + VISIBLE_RADIUS; i++) {
    if (i >= min && i <= max) {
      visibleMarks.push(i)
    }
  }

  // Dial needle angle (-125deg to +125deg)
  const dialAngle = ((activeVal - min) / (max - min)) * 250 - 125
  const accentHex = isTarget ? '#059669' : '#0284C7'

  return (
    <div className="space-y-3.5 max-w-sm mx-auto select-none">
      {/* Tab Switcher: وزن فعلی vs وزن هدف */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--surface-2)] rounded-2xl border border-black/5 dark:border-white/5">
        <button
          type="button"
          onClick={() => setActiveTab('current')}
          className={`py-2 px-3 rounded-xl text-[12px] font-black cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
            !isTarget
              ? 'bg-[#0284C7] text-white shadow-xs'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          <span>وزن فعلی:</span>
          <span className="font-mono font-black tabular-nums">{toPersianDigits(currentW)}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('target')}
          className={`py-2 px-3 rounded-xl text-[12px] font-black cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
            isTarget
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          <span>وزن هدف:</span>
          <span className="font-mono font-black tabular-nums">{toPersianDigits(targetW)}</span>
        </button>
      </div>

      {/* Main Scale Card */}
      <div className="p-4 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-4 shadow-sm relative overflow-hidden">
        {/* Subtle Atmospheric Corner Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl opacity-50 dark:opacity-20"
          style={{
            background: isTarget
              ? 'radial-gradient(circle, #DCFCE7 0%, transparent 70%)'
              : 'radial-gradient(circle, #E0F2FE 0%, transparent 70%)',
          }}
        />

        {/* 1. Scale Header + Keyboard Direct Input */}
        <div className="relative z-10 flex items-center justify-between gap-2 text-start">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isTarget
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-[#0284C7]/15 text-[#0284C7] dark:text-sky-400'
              }`}
            >
              <Icon name="scale" style={{ fontSize: 18 }} />
            </span>
            <div className="min-w-0">
              <div className="text-[12.5px] font-black text-[var(--label)] truncate">
                {isTarget ? 'تنظیم وزن هدف شما' : 'تنظیم وزن فعلی'}
              </div>
              <div className="text-[10.5px] text-[var(--label-3)] truncate">
                {isTarget ? 'وزنی که قصد دارید در این دوره به آن برسید' : 'برای محاسبه دقیق BMR و نیاز کالری'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openKeyboardDialog}
            aria-label="وارد کردن عددی وزن"
            title="وارد کردن مستقیم وزن"
            className="w-9 h-9 rounded-xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center shadow-xs cursor-pointer transition-all active:scale-95 shrink-0"
          >
            <Icon name="keyboard" style={{ fontSize: 18 }} />
          </button>
        </div>

        {/* 2. Hero Value Readout + Compact Precision Gauge */}
        <div className="relative z-10 flex flex-col items-center justify-center pt-1">
          {/* Arc Gauge */}
          <div className="relative w-44 h-24 overflow-hidden flex items-end justify-center">
            <svg className="w-44 h-44 absolute top-0 left-0 text-[var(--label-3)]" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="82"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="8"
                strokeDasharray="260 520"
                transform="rotate(140 100 100)"
                strokeLinecap="round"
              />
              <circle
                cx="100"
                cy="100"
                r="82"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.35"
                strokeWidth="2"
                strokeDasharray="2 7"
                transform="rotate(140 100 100)"
              />
            </svg>

            {/* Rotating Needle */}
            <div
              className="absolute bottom-2 w-1 rounded-full origin-bottom transition-transform duration-150 z-10"
              style={{
                height: '64px',
                backgroundColor: accentHex,
                transform: `rotate(${dialAngle}deg)`,
              }}
            />
            {/* Pivot */}
            <div
              className="w-3.5 h-3.5 rounded-full z-20 border-2 border-[var(--surface-card)] shadow-xs mb-0.5"
              style={{ backgroundColor: accentHex }}
            />
          </div>

          {/* Clickable Hero Number */}
          <button
            type="button"
            onClick={openKeyboardDialog}
            title="برای تایپ دقیق وزن لمس کنید"
            className="flex items-baseline gap-1.5 px-3 py-1 rounded-2xl hover:bg-black/[0.03] dark:hover:bg-white/[0.04] cursor-pointer transition-colors -mt-1"
          >
            <span className="text-[44px] font-black font-mono text-[var(--label)] tabular-nums leading-none tracking-tight">
              {toPersianDigits(activeVal)}
            </span>
            <span className="text-[14px] font-bold text-[var(--label-3)]">kg</span>
          </button>
        </div>

        {/* 3. Aligned Horizontal Scroll Tape (LTR physics, centered indicator) */}
        <div className="relative z-10 space-y-2.5">
          <div
            role="slider"
            tabIndex={0}
            aria-label={isTarget ? 'نوار انتخاب وزن هدف' : 'نوار انتخاب وزن فعلی'}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={activeVal}
            dir="ltr"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            onKeyDown={handleTapeKeyDown}
            className="h-14 bg-[var(--surface-card)]/80 dark:bg-black/20 rounded-2xl relative overflow-hidden cursor-ew-resize touch-none border border-black/5 dark:border-white/10 shadow-inner focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
            style={{
              maskImage: 'linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)',
            }}
          >
            {/* Fixed Center Indicator */}
            <div
              className="pointer-events-none absolute top-1.5 bottom-1.5 left-1/2 -translate-x-1/2 w-[3px] rounded-full z-20 shadow-xs"
              style={{ backgroundColor: accentHex }}
            />

            {/* Scale Ticks */}
            {visibleMarks.map(m => {
              const offsetPx = (m - activeVal) * TICK_GAP
              const isMajor = m % 5 === 0
              const isSelected = Math.abs(m - activeVal) < 0.26
              const dist = Math.abs(m - activeVal)
              const opacity = Math.max(0.2, 1 - dist * 0.06)

              return (
                <button
                  key={m}
                  type="button"
                  tabIndex={-1}
                  onClick={() => updateActiveValue(m)}
                  style={{
                    left: `calc(50% + ${offsetPx}px)`,
                    opacity,
                  }}
                  className="absolute top-1.5 bottom-1 -translate-x-1/2 flex flex-col items-center justify-start cursor-pointer px-1 bg-transparent border-0"
                >
                  <span
                    className={`rounded-full transition-all ${
                      isMajor
                        ? 'w-[2px] h-6 bg-[var(--label-2)]/75'
                        : 'w-[1.5px] h-3.5 bg-[var(--label-3)]/40'
                    }`}
                  />
                  {isMajor && (
                    <span
                      className={`text-[9.5px] font-mono tabular-nums mt-1 ${
                        isSelected
                          ? 'font-black text-[#0284C7] dark:text-sky-400'
                          : 'font-bold text-[var(--label-3)]'
                      }`}
                    >
                      {toPersianDigits(m)}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* 4. Stepper Buttons in logical LTR order (-5, -1, +1, +5) */}
          <div dir="ltr" className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => updateActiveValue(activeVal - 5)}
              aria-label="کاهش ۵ کیلوگرم"
              className="flex-1 py-2 rounded-xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 hover:bg-[var(--surface-3)] text-xs font-black text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer transition-colors active:scale-95"
            >
              -۵
            </button>
            <button
              type="button"
              onClick={() => updateActiveValue(activeVal - 1)}
              aria-label="کاهش ۱ کیلوگرم"
              className="w-11 h-9 rounded-xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 hover:bg-[var(--surface-3)] text-base font-black text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer transition-colors active:scale-95"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => updateActiveValue(activeVal + 1)}
              aria-label="افزایش ۱ کیلوگرم"
              className="w-11 h-9 rounded-xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 hover:bg-[var(--surface-3)] text-base font-black text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer transition-colors active:scale-95"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => updateActiveValue(activeVal + 5)}
              aria-label="افزایش ۵ کیلوگرم"
              className="flex-1 py-2 rounded-xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 hover:bg-[var(--surface-3)] text-xs font-black text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer transition-colors active:scale-95"
            >
              +۵
            </button>
          </div>
        </div>

        {/* 5. Live Delta Progress & Physiological Insights Bar */}
        <div className="relative z-10 p-3 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 space-y-2 text-start">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-[var(--label)]">تحلیل هدف وزنی شما:</span>
            <span className={`text-[9.5px] font-black px-2 py-0.5 rounded-full border ${deltaColor}`}>
              {deltaBadge}
            </span>
          </div>

          <p className="text-[11px] text-[var(--label-2)] leading-relaxed">
            {deltaLabel}
          </p>

          {/* Ideal Weight Reference based on height & gender */}
          <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[10.5px]">
            <span className="text-[var(--label-3)]">
              محدوده وزن متناسب برای قد {toPersianDigits(heightCm)}:
            </span>
            <span className="font-mono font-black text-emerald-600 dark:text-emerald-400">
              {toPersianDigits(idealRange.labelFa)}
            </span>
          </div>
        </div>
      </div>

      {/* Direct Numeric Keyboard Input Dialog */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        closedby="any"
        onClose={() => setKeyboardOpen(false)}
        onClick={e => {
          if (e.target === dialogRef.current) closeKeyboardDialog()
        }}
        className="m-auto p-0 rounded-3xl bg-[var(--surface-card)] text-[var(--label)] border border-black/10 dark:border-white/10 shadow-2xl w-[min(90vw,310px)] backdrop:bg-black/50 backdrop:backdrop-blur-xs"
      >
        <form onSubmit={commitDraftWeight} className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 id={titleId} className="text-[15px] font-black text-[var(--label)]">
              {isTarget ? 'وزن هدف (کیلوگرم)' : 'وزن فعلی (کیلوگرم)'}
            </h3>
            <span className="text-[11px] font-bold text-[var(--label-3)]">
              {toPersianDigits(min)} تا {toPersianDigits(max)}
            </span>
          </div>

          <div className="rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 px-4 py-3 flex items-baseline justify-center gap-1.5">
            <input
              ref={inputRef}
              type="number"
              inputMode="decimal"
              step="0.1"
              min={min}
              max={max}
              dir="ltr"
              value={draftWeight}
              onChange={e => setDraftWeight(e.target.value)}
              className="w-28 text-center text-[34px] font-black font-mono tabular-nums text-[var(--label)] bg-transparent border-0 focus:outline-none"
            />
            <span className="text-[13px] font-bold text-[var(--label-3)]">kg</span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={closeKeyboardDialog}
              className="px-4 py-2 rounded-xl text-[13px] font-bold text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer transition-colors"
            >
              لغو
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-[13px] font-black text-white shadow-xs cursor-pointer transition-all active:scale-95"
              style={{ backgroundColor: accentHex }}
            >
              تنظیم
            </button>
          </div>
        </form>
      </dialog>
    </div>
  )
}
