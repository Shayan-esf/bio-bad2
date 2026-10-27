import React, { useRef, useEffect, useCallback } from 'react'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { vibrate } from '../../lib/app/sound.js'
import Icon from '../ui/Icon.jsx'

/**
 * Creative Anthropometric Height Stadiometer & Tactile Ruler
 * Displays interactive scaling silhouette, normal population range, and tactile tape.
 */
export default function HeightStadiometerRuler({
  value = 175,
  onChange,
  gender = 'male',
  unit = 'metric',
  onUnitChange,
  min = 120,
  max = 225,
}) {
  const currentHeight = Math.max(min, Math.min(max, Number(value) || 175))
  const rulerRef = useRef(null)
  const isDragging = useRef(false)
  const startX = useRef(0)
  const startVal = useRef(currentHeight)

  // Gender-based normal population ranges (cm)
  const isMale = gender !== 'female'
  const normalMin = isMale ? 168 : 156
  const normalMax = isMale ? 186 : 173

  // Height anthropometric evaluation
  let heightTag = 'متوسط و متناسب'
  let tagColor = 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
  if (currentHeight < normalMin) {
    heightTag = 'قد کوتاه'
    tagColor = 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30'
  } else if (currentHeight > normalMax + 10) {
    heightTag = 'بسیار بلند و ورزشی'
    tagColor = 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30'
  } else if (currentHeight > normalMax) {
    heightTag = 'بلند و کشیده'
    tagColor = 'bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30'
  }

  // Visual scaling ratio for silhouette (130cm to 215cm mapped to 0.75 - 1.15 scale)
  const visualScale = 0.72 + ((currentHeight - min) / (max - min)) * 0.44

  const setHeightClamped = useCallback(
    next => {
      const clamped = Math.max(min, Math.min(max, Math.round(next)))
      if (clamped !== currentHeight) {
        vibrate(8)
        onChange?.(clamped)
      }
    },
    [currentHeight, min, max, onChange]
  )

  // Touch / Mouse drag handler for horizontal tactile ruler
  const handlePointerDown = e => {
    isDragging.current = true
    startX.current = e.clientX || (e.touches && e.touches[0].clientX) || 0
    startVal.current = currentHeight
  }

  const handlePointerMove = e => {
    if (!isDragging.current) return
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0
    const deltaX = clientX - startX.current
    // Drag left to increase (RTL), drag right to decrease
    const stepDelta = Math.round(-deltaX / 7)
    setHeightClamped(startVal.current + stepDelta)
  }

  const handlePointerUp = () => {
    isDragging.current = false
  }

  useEffect(() => {
    window.addEventListener('mouseup', handlePointerUp)
    window.addEventListener('touchend', handlePointerUp)
    return () => {
      window.removeEventListener('mouseup', handlePointerUp)
      window.removeEventListener('touchend', handlePointerUp)
    }
  }, [])

  // Feet & inches representation
  const totalInches = Math.round(currentHeight / 2.54)
  const feet = Math.floor(totalInches / 12)
  const inches = totalInches % 12

  // Visible ticks window (centered around currentHeight ± 12)
  const visibleTicks = []
  for (let i = currentHeight - 12; i <= currentHeight + 12; i++) {
    if (i >= min && i <= max) {
      visibleTicks.push(i)
    }
  }

  return (
    <div className="space-y-4 max-w-sm mx-auto select-none">
      {/* Unit Switcher */}
      {onUnitChange && (
        <div className="flex justify-center">
          <div className="flex bg-[var(--surface-2)] p-1 rounded-2xl text-[11px] font-black border border-black/5 dark:border-white/5">
            <button
              type="button"
              onClick={() => onUnitChange('metric')}
              className={`px-3 py-1 rounded-xl cursor-pointer transition-all ${
                unit === 'metric'
                  ? 'bg-[var(--surface-card)] text-[#0284C7] shadow-xs'
                  : 'text-[var(--label-3)]'
              }`}
            >
              متریک (cm)
            </button>
            <button
              type="button"
              onClick={() => onUnitChange('imperial')}
              className={`px-3 py-1 rounded-xl cursor-pointer transition-all ${
                unit === 'imperial'
                  ? 'bg-[var(--surface-card)] text-[#0284C7] shadow-xs'
                  : 'text-[var(--label-3)]'
              }`}
            >
              امپریال (ft/in)
            </button>
          </div>
        </div>
      )}

      {/* Main Interactive Stadiometer Card */}
      <div className="p-4 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-4 shadow-sm relative overflow-hidden">
        {/* Header Badge */}
        <div className="flex items-center justify-between">
          <span className="text-[11.5px] font-bold text-[var(--label-3)]">استادیومتر قد بدنی</span>
          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${tagColor}`}>
            {heightTag}
          </span>
        </div>

        {/* Big Digital Display + Silhouette Row */}
        <div className="flex items-center justify-around py-1">
          {/* Anthropometric Silhouette */}
          <div className="w-24 h-40 flex items-end justify-center relative border-b border-black/10 dark:border-white/10 pb-1">
            {/* Guide line indicator at top of head */}
            <div className="absolute top-1 left-0 right-0 border-t border-dashed border-[#0284C7]/60 flex items-center justify-end">
              <span className="text-[9px] font-mono text-[#0284C7] bg-[var(--surface-card)] px-1 rounded-sm shadow-xs -mt-2">
                {currentHeight}
              </span>
            </div>

            {/* Scaled Human Silhouette */}
            <div
              style={{ transform: `scale(${visualScale})`, transformOrigin: 'bottom center' }}
              className="transition-transform duration-200"
            >
              {isMale ? (
                // Male Athletic Figure SVG
                <svg width="64" height="130" viewBox="0 0 64 130" fill="currentColor" className="text-[#0284C7] opacity-90 drop-shadow-sm">
                  {/* Head */}
                  <circle cx="32" cy="14" r="9" />
                  {/* Torso & Shoulders */}
                  <path d="M14 30 C14 26 22 25 32 25 C42 25 50 26 50 30 L46 62 L40 64 L40 76 L24 76 L24 64 L18 62 Z" />
                  {/* Arms */}
                  <rect x="8" y="32" width="6" height="38" rx="3" />
                  <rect x="50" y="32" width="6" height="38" rx="3" />
                  {/* Legs */}
                  <rect x="23" y="76" width="7" height="48" rx="3.5" />
                  <rect x="34" y="76" width="7" height="48" rx="3.5" />
                </svg>
              ) : (
                // Female Athletic Figure SVG
                <svg width="60" height="130" viewBox="0 0 60 130" fill="currentColor" className="text-pink-500 opacity-90 drop-shadow-sm">
                  {/* Head */}
                  <circle cx="30" cy="14" r="8.5" />
                  {/* Torso & Hips */}
                  <path d="M16 29 C17 26 23 25 30 25 C37 25 43 26 44 29 L41 52 C45 58 46 64 43 72 L38 74 L37 76 L23 76 L22 74 L17 72 C14 64 15 58 19 52 Z" />
                  {/* Arms */}
                  <rect x="10" y="32" width="5.5" height="36" rx="2.5" />
                  <rect x="44.5" y="32" width="5.5" height="36" rx="2.5" />
                  {/* Legs */}
                  <rect x="22" y="76" width="6.5" height="48" rx="3" />
                  <rect x="31.5" y="76" width="6.5" height="48" rx="3" />
                </svg>
              )}
            </div>
          </div>

          {/* Big Number Readout */}
          <div className="text-start space-y-1">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[46px] font-black font-mono text-[#0284C7] dark:text-sky-400 tabular-nums leading-none tracking-tight">
                {toPersianDigits(currentHeight)}
              </span>
              <span className="text-[15px] font-black text-[var(--label-2)]">
                {unit === 'metric' ? 'cm' : 'سانتی‌متر'}
              </span>
            </div>
            {unit === 'imperial' && (
              <div className="text-[12px] font-mono font-bold text-[var(--label-3)]">
                ≈ {feet}&apos; {inches}&quot; (فوت و اینچ)
              </div>
            )}
            <div className="text-[10px] text-[var(--label-3)] font-bold">
              میانگین جامعه: {toPersianDigits(normalMin)} تا {toPersianDigits(normalMax)} سانتی‌متر
            </div>
          </div>
        </div>

        {/* Tactile Ruler Scroller (Draggable Millimeter / Centimeter Tape) */}
        <div className="pt-2">
          <div className="text-[10.5px] font-bold text-[var(--label-3)] text-center mb-1.5 flex items-center justify-center gap-1">
            <Icon name="refresh" style={{ fontSize: 10 }} />
            <span>نوار را بکشید یا دکمه‌ها را لمس کنید</span>
          </div>

          <div
            ref={rulerRef}
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            className="h-14 bg-[var(--surface-3)]/70 rounded-2xl relative flex items-center justify-center cursor-ew-resize overflow-hidden border border-black/5 dark:border-white/5 shadow-inner"
          >
            {/* Center Hairline Indicator (Red/Cyan Reticle) */}
            <div className="absolute top-0 bottom-0 w-0.5 bg-[#0284C7] z-20 shadow-sm flex flex-col justify-between items-center">
              <span className="w-2 h-2 rounded-full bg-[#0284C7] -mt-1" />
              <span className="w-2 h-2 rounded-full bg-[#0284C7] -mb-1" />
            </div>

            {/* Ruler Ticks Strip */}
            <div className="flex items-center justify-center gap-2.5 z-10">
              {visibleTicks.map(t => {
                const isSelected = t === currentHeight
                const isMajor = t % 5 === 0
                const isNormal = t >= normalMin && t <= normalMax

                return (
                  <div
                    key={t}
                    onClick={() => setHeightClamped(t)}
                    className="flex flex-col items-center justify-center w-3 cursor-pointer"
                  >
                    <div
                      className={`w-0.5 rounded-full transition-all ${
                        isSelected
                          ? 'h-8 bg-[#0284C7] w-1'
                          : isMajor
                          ? isNormal
                            ? 'h-6 bg-emerald-500/80 w-0.5'
                            : 'h-6 bg-[var(--label-2)]/60'
                          : 'h-3 bg-[var(--label-3)]/30'
                      }`}
                    />
                    {isMajor && (
                      <span
                        className={`text-[8.5px] font-mono mt-1 ${
                          isSelected
                            ? 'font-black text-[#0284C7]'
                            : isNormal
                            ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                            : 'text-[var(--label-3)]'
                        }`}
                      >
                        {toPersianDigits(t)}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Stepper Buttons: -5, -1, +1, +5 */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setHeightClamped(currentHeight - 5)}
            className="flex-1 py-2 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-xs font-black cursor-pointer transition-colors active:scale-95"
          >
            -۵
          </button>
          <button
            type="button"
            onClick={() => setHeightClamped(currentHeight - 1)}
            className="w-11 h-10 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-base font-black cursor-pointer transition-colors active:scale-95"
          >
            -
          </button>
          <button
            type="button"
            onClick={() => setHeightClamped(currentHeight + 1)}
            className="w-11 h-10 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-base font-black cursor-pointer transition-colors active:scale-95"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setHeightClamped(currentHeight + 5)}
            className="flex-1 py-2 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-xs font-black cursor-pointer transition-colors active:scale-95"
          >
            +۵
          </button>
        </div>
      </div>
    </div>
  )
}
