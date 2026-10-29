import { useRef } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'
import { getCharacterMorph } from '../../lib/character-morphs.js'

export default function StepWaist({
  waist = 85,
  onWaistChange,
  onNext,
  name = 'گردولک',
  gender = null,
  palette,
}) {
  const morph = getCharacterMorph(name)
  const isFemale = gender === 'female'
  const isDraggingRef = useRef(false)
  const startXRef = useRef(0)
  const startValRef = useRef(waist || 85)

  const updateWaist = (newVal) => {
    const clamped = Math.max(50, Math.min(160, Math.round(newVal)))
    if (clamped !== waist) {
      onWaistChange(clamped)
      try {
        beep(true, 700 + (clamped - 50) * 4, 0.02, 0)
      } catch {}
    }
  }

  const handlePointerDown = (e) => {
    isDraggingRef.current = true
    startXRef.current = e.clientX || (e.touches && e.touches[0].clientX) || 0
    startValRef.current = waist || 85
  }

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return
    const currentX = e.clientX || (e.touches && e.touches[0].clientX) || 0
    const delta = (startXRef.current - currentX) / 10
    updateWaist(startValRef.current + delta)
  }

  const handlePointerUp = () => {
    isDraggingRef.current = false
  }

  const handleIncrement = (diff) => {
    updateWaist((waist || 85) + diff)
  }

  const handleNext = () => {
    try {
      beep(true, 880, 0.05, 0)
    } catch {}
    if (onNext) onNext()
  }

  const currentWaist = waist || 85
  const ticks = []
  for (let w = currentWaist - 12; w <= currentWaist + 12; w++) {
    if (w >= 50 && w <= 160) {
      ticks.push(w)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      className="w-full flex flex-col items-center text-center space-y-4"
      style={{ direction: 'rtl' }}
    >
      <span className="text-[12px] font-bold text-gray-400 dark:text-gray-400 tracking-wide">
        اندازه‌های دقیق
      </span>

      <div className="space-y-1">
        <h1 className="text-[26px] sm:text-[32px] font-black text-gray-900 dark:text-white tracking-tight m-0">
          دور کمرت چقدره؟
        </h1>
        <p className="text-[13px] text-gray-500 dark:text-gray-400 max-w-xs mx-auto leading-relaxed">
          برای سنجش دقیق‌تر نسبت چربی احشایی و شکل‌گیری فرم بدن.
        </p>
      </div>

      {/* Main Display */}
      <div className="flex items-baseline justify-center gap-2 pt-2">
        <span className="text-[64px] sm:text-[76px] font-black tracking-tight tabular-nums text-gray-900 dark:text-white leading-none">
          {toPersianDigits(currentWaist)}
        </span>
        <span className="text-[20px] font-bold text-gray-400 dark:text-gray-400">
          سانتی‌متر
        </span>
      </div>

      {/* Interactive Tape Ruler */}
      <div
        className="w-full max-w-xs py-4 px-2 select-none cursor-ew-resize touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className="relative h-14 flex items-center justify-center overflow-hidden border-y border-gray-200 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.02] rounded-xl">
          {/* Center Indicator needle */}
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 bg-blue-600 dark:bg-blue-400 z-10 shadow-sm" />

          {/* Ticks bar */}
          <div className="flex items-center justify-center gap-3">
            {ticks.map((t) => {
              const isCenter = t === currentWaist
              const isMajor = t % 5 === 0
              return (
                <div key={t} className="flex flex-col items-center w-3 shrink-0">
                  <div
                    className={`rounded-full transition-all ${
                      isCenter
                        ? 'h-8 w-1 bg-blue-600 dark:bg-blue-400'
                        : isMajor
                        ? 'h-5 w-0.5 bg-gray-400 dark:bg-gray-400'
                        : 'h-3 w-0.5 bg-gray-300 dark:bg-white/20'
                    }`}
                  />
                  {isMajor && (
                    <span className="text-[9px] font-bold text-gray-400 dark:text-gray-400 mt-1 tabular-nums">
                      {toPersianDigits(t)}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Stepper Buttons */}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => handleIncrement(-1)}
          className="w-11 h-11 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-white font-black text-[18px] transition-all cursor-pointer flex items-center justify-center shadow-xs active:scale-95"
          aria-label="کاهش دور کمر"
        >
          -
        </button>
        <button
          type="button"
          onClick={() => handleIncrement(1)}
          className="w-11 h-11 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-white font-black text-[18px] transition-all cursor-pointer flex items-center justify-center shadow-xs active:scale-95"
          aria-label="افزایش دور کمر"
        >
          +
        </button>
      </div>

      <button
        type="button"
        onClick={handleNext}
        className="w-full max-w-xs mt-3 py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-black text-[15px] shadow-sm cursor-pointer transition-all"
      >
        ثبت و ادامه
      </button>
    </motion.div>
  )
}
