import React, { useState, useRef, useEffect, useCallback } from 'react'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { vibrate } from '@app/lib/sound.js'
import { calculateIdealWeightRange } from '../../lib/profile/profile-model.js'
import Icon from '../Icon.jsx'

/**
 * Creative Mechanical Tactile Weight Scale Dial & Live Target Delta Analyzer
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

  const currentW = Math.max(min, Math.min(max, Number(weight) || 75))
  const targetW = Math.max(min, Math.min(max, Number(targetWeight) || currentW))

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
      const clamped = Math.max(min, Math.min(max, Math.round(next)))
      vibrate(8)
      if (isTarget) {
        onTargetWeightChange?.(clamped)
      } else {
        onWeightChange?.(clamped)
      }
    },
    [isTarget, min, max, onWeightChange, onTargetWeightChange]
  )

  // Dragging support for rotary/linear scale window
  const isDragging = useRef(false)
  const startX = useRef(0)
  const startVal = useRef(activeVal)

  const handlePointerDown = e => {
    isDragging.current = true
    startX.current = e.clientX || (e.touches && e.touches[0].clientX) || 0
    startVal.current = activeVal
  }

  const handlePointerMove = e => {
    if (!isDragging.current) return
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0
    const deltaX = clientX - startX.current
    const stepDelta = Math.round(-deltaX / 8)
    updateActiveValue(startVal.current + stepDelta)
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

  // Visible marks on scale tape (± 8 from active value)
  const visibleMarks = []
  for (let i = activeVal - 8; i <= activeVal + 8; i++) {
    if (i >= min && i <= max) {
      visibleMarks.push(i)
    }
  }

  // Dial rotation degree representation (e.g. angle for mechanical needle)
  const dialAngle = ((activeVal - min) / (max - min)) * 260 - 130

  return (
    <div className="space-y-4 max-w-sm mx-auto select-none">
      {/* Tab Switcher: وزن فعلی vs وزن هدف */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-[var(--surface-2)] rounded-2xl border border-black/5 dark:border-white/5">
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
          <span className="font-mono font-black">{toPersianDigits(currentW)}</span>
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
          <span className="font-mono font-black">{toPersianDigits(targetW)}</span>
        </button>
      </div>

      {/* Analog Spring Scale Card */}
      <div className="p-4 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-4 shadow-sm text-center relative overflow-hidden">
        {/* Scale Header */}
        <div className="flex items-center justify-between text-start">
          <div>
            <div className="text-[12px] font-black text-[var(--label)]">
              {isTarget ? 'تنظیم وزن هدف شما' : 'تنظیم وزن فعلی'}
            </div>
            <div className="text-[10px] text-[var(--label-3)]">
              {isTarget ? 'وزنی که قصد دارید در این دوره به آن برسید' : 'برای محاسبه دقیق BMR و نیاز کالری'}
            </div>
          </div>
          <span className="text-[18px]">⚖️</span>
        </div>

        {/* Vintage Mechanical Scale Dial Gauge */}
        <div className="relative flex items-center justify-center py-2">
          {/* Outer Chrome Bezel */}
          <div className="w-48 h-48 rounded-full bg-gradient-to-br from-black/10 via-[var(--surface-1)] to-black/20 p-2 shadow-inner border border-black/10 dark:border-white/10 flex items-center justify-center relative">
            {/* Scale Face Dial */}
            <div className="w-full h-full rounded-full bg-[var(--surface-card)] relative flex items-center justify-center shadow-xs border border-black/5 dark:border-white/5 overflow-hidden">
              {/* Dial markings ring */}
              <svg className="w-full h-full absolute inset-0 text-[var(--label-3)] opacity-40" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 5" />
              </svg>

              {/* Rotating Mechanical Needle */}
              <div
                className="absolute w-1 bg-rose-500 rounded-full shadow-md z-10 transition-transform duration-200"
                style={{
                  height: '70px',
                  bottom: '50%',
                  transformOrigin: 'bottom center',
                  transform: `rotate(${dialAngle}deg)`,
                }}
              />

              {/* Needle Pivot Center Cap */}
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-gray-700 to-gray-400 dark:from-gray-300 dark:to-white shadow-md z-20 border border-black/20" />

              {/* Magnified Value Display Lens (Lower Center Window) */}
              <div className="absolute bottom-4 px-3 py-1 rounded-xl bg-[var(--surface-2)]/90 backdrop-blur-xs border border-black/10 dark:border-white/10 z-20 shadow-xs">
                <span className="text-[28px] font-black font-mono text-[#0284C7] dark:text-sky-400 tabular-nums">
                  {toPersianDigits(activeVal)}
                </span>
                <span className="text-[11px] font-bold text-[var(--label-2)] mr-1">kg</span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Horizontal Scroll Tape */}
        <div
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          className="h-12 bg-[var(--surface-3)]/80 rounded-2xl relative flex items-center justify-center cursor-ew-resize overflow-hidden border border-black/5 dark:border-white/5 shadow-inner"
        >
          {/* Center Indicator */}
          <div className="absolute top-0 bottom-0 w-0.5 bg-rose-500 z-20 shadow-xs" />

          {/* Scale Marks */}
          <div className="flex items-center justify-center gap-3 z-10">
            {visibleMarks.map(m => {
              const isSel = m === activeVal
              const isMajor = m % 5 === 0

              return (
                <div
                  key={m}
                  onClick={() => updateActiveValue(m)}
                  className="flex flex-col items-center justify-center w-3 cursor-pointer"
                >
                  <div
                    className={`w-0.5 rounded-full transition-all ${
                      isSel
                        ? 'h-7 bg-rose-500 w-1'
                        : isMajor
                        ? 'h-5 bg-[var(--label-2)]'
                        : 'h-2.5 bg-[var(--label-3)]/40'
                    }`}
                  />
                  {isMajor && (
                    <span className={`text-[8.5px] font-mono mt-0.5 ${isSel ? 'font-black text-rose-500' : 'text-[var(--label-3)]'}`}>
                      {toPersianDigits(m)}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Stepper Buttons */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => updateActiveValue(activeVal - 5)}
            className="flex-1 py-2 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-xs font-black cursor-pointer transition-colors active:scale-95"
          >
            -۵
          </button>
          <button
            type="button"
            onClick={() => updateActiveValue(activeVal - 1)}
            className="w-11 h-10 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-base font-black cursor-pointer transition-colors active:scale-95"
          >
            -
          </button>
          <button
            type="button"
            onClick={() => updateActiveValue(activeVal + 1)}
            className="w-11 h-10 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-base font-black cursor-pointer transition-colors active:scale-95"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => updateActiveValue(activeVal + 5)}
            className="flex-1 py-2 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-xs font-black cursor-pointer transition-colors active:scale-95"
          >
            +۵
          </button>
        </div>

        {/* Live Delta Progress & Physiological Insights Bar */}
        <div className="p-3 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 space-y-2 text-start">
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
    </div>
  )
}
