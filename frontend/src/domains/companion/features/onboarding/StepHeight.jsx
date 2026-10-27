import { useRef } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'
import { getCharacterMorph } from '../../lib/character-morphs.js'

export default function StepHeight({
  height = 176,
  onHeightChange,
  onNext,
  name = 'گردولک',
  gender = null,
  palette,
}) {
  const morph = getCharacterMorph(name)
  const isFemale = gender === 'female'
  const isDraggingRef = useRef(false)
  const startXRef = useRef(0)
  const startValRef = useRef(height)

  const updateHeight = (newVal) => {
    const clamped = Math.max(120, Math.min(220, Math.round(newVal)))
    if (clamped !== height) {
      onHeightChange(clamped)
      try {
        beep(true, 750 + (clamped - 120) * 4, 0.02, 0)
      } catch {}
    }
  }

  const handlePointerDown = (e) => {
    isDraggingRef.current = true
    startXRef.current = e.clientX || (e.touches && e.touches[0].clientX) || 0
    startValRef.current = height
  }

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return
    const currentX = e.clientX || (e.touches && e.touches[0].clientX) || 0
    const delta = (startXRef.current - currentX) / 10 // RTL sensitivity
    updateHeight(startValRef.current + delta)
  }

  const handlePointerUp = () => {
    isDraggingRef.current = false
  }

  const handleIncrement = (diff) => {
    updateHeight(height + diff)
  }

  const handleNext = () => {
    try {
      beep(true, 880, 0.05, 0)
    } catch {}
    if (onNext) onNext()
  }

  // Ruler ticks centered at current height
  const ticks = []
  for (let h = height - 15; h <= height + 15; h++) {
    if (h >= 120 && h <= 220) {
      ticks.push(h)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 min-h-[520px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Companion Character looking up curiously (Matching Image 5!) */}
      <div className="relative w-full max-w-[200px] h-[180px] sm:h-[200px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 240 260"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="heightShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="heightCompGrad" x1="120" y1="40" x2="120" y2="240" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="85%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </linearGradient>
          </defs>

          {/* Shadow */}
          <ellipse cx="120" cy="245" rx="55" ry="10" fill="url(#heightShadow)" />

          {/* Mascot Body */}
          <g transform={`scale(${morph.scaleX}, ${morph.scaleY})`} style={{ transformOrigin: '120px 140px' }}>
            {/* Feet */}
            <ellipse cx="96" cy="235" rx="18" ry="14" fill="#1D4ED8" />
            <ellipse cx="144" cy="235" rx="18" ry="14" fill="#1D4ED8" />

            {/* Torso/Head */}
            <path
              d="M 120 45
                 C 165 45, 178 78, 178 135
                 C 178 175, 172 205, 178 225
                 C 180 232, 168 238, 120 238
                 C 72 238, 60 232, 62 225
                 C 68 205, 62 175, 62 135
                 C 62 78, 75 45, 120 45 Z"
              fill="url(#heightCompGrad)"
            />

            {/* Arms hanging */}
            <path d="M 68 140 C 60 160, 62 195, 78 200" stroke="#1D4ED8" strokeWidth="16" strokeLinecap="round" fill="none" />
            <path d="M 172 140 C 180 160, 178 195, 162 200" stroke="#1D4ED8" strokeWidth="16" strokeLinecap="round" fill="none" />

            {/* Rosy Cheeks */}
            {morph.cheeks && (
              <g opacity="0.45">
                <circle cx="82" cy="116" r="6" fill="#F472B6" />
                <circle cx="158" cy="116" r="6" fill="#F472B6" />
              </g>
            )}

            {/* Female Bow if isFemale */}
            {isFemale && (
              <g transform="translate(162, 54) scale(0.7) rotate(18)">
                <path d="M 0 0 C -15 -15, -22 5, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                <path d="M 0 0 C 15 -15, 22 5, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                <circle cx="0" cy="2" r="3.5" fill="#E11D48" />
              </g>
            )}

            {/* Eyes looking UP and SIDEWAYS (matching Image 5!) */}
            <g transform="translate(8, -10)">
              <ellipse cx="98" cy="100" rx="14" ry="16" fill="#FFFFFF" />
              <ellipse cx="102" cy="96" rx="9" ry="11" fill="#0F172A" />
              <circle cx="105" cy="93" r="3.2" fill="#FFFFFF" />

              <ellipse cx="140" cy="104" rx="14" ry="16" fill="#FFFFFF" />
              <ellipse cx="144" cy="100" rx="9" ry="11" fill="#0F172A" />
              <circle cx="147" cy="97" r="3.2" fill="#FFFFFF" />
            </g>

            {/* Female Lashes */}
            {isFemale && (
              <g stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none">
                <path d="M 102 82 Q 100 75 96 78" />
                <path d="M 152 86 Q 158 80 162 84" />
              </g>
            )}

            {/* Cute Subtle Smile */}
            <path d="M 116 112 Q 123 117 127 112" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* 2. Question Header */}
      <div className="flex flex-col items-center">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          اندازه‌های تو
        </p>
        <h1 className="text-[30px] sm:text-[36px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-2 leading-tight">
          قدت چقدره؟
        </h1>
      </div>

      {/* 3. Value Display */}
      <div className="flex flex-col items-center my-1">
        <span className="text-[58px] sm:text-[66px] font-black text-gray-900 dark:text-white leading-none tracking-tight">
          {toPersianDigits(height)}
        </span>
        <span className="text-[14px] font-bold text-gray-400 dark:text-gray-500 mt-1">
          سانتی‌متر
        </span>
      </div>

      {/* 4. Interactive Ruler Slider (Matching Image 5 Exactly!) */}
      <div
        className="w-full max-w-sm relative h-20 flex flex-col items-center justify-center cursor-grab active:cursor-grabbing touch-none select-none my-2"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Center Blue Indicator */}
        <div
          className="absolute top-1 bottom-6 w-1 rounded-full z-10 shadow-sm"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        />

        {/* Ruler Ticks */}
        <div className="w-full h-12 flex items-center justify-center gap-2 overflow-hidden px-4">
          {ticks.map((t) => {
            const isMajor = t % 5 === 0
            const isCenter = t === height
            const dist = Math.abs(t - height)
            const opacity = Math.max(0.15, 1 - dist * 0.08)

            return (
              <div
                key={t}
                className="flex flex-col items-center shrink-0 w-3"
                style={{ opacity }}
              >
                <div
                  className={`rounded-full transition-all ${
                    isCenter
                      ? 'w-1 h-8 bg-blue-600'
                      : isMajor
                      ? 'w-0.5 h-6 bg-gray-400 dark:bg-gray-500'
                      : 'w-0.5 h-3.5 bg-gray-300 dark:bg-gray-700'
                  }`}
                />
                {isMajor && (
                  <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mt-1">
                    {toPersianDigits(t)}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* 5. Stepper & Continue Controls (Matching Image 5 Exactly: [-] [ادامه] [+]) */}
      <div className="w-full max-w-sm flex items-center justify-between gap-3 px-2 pb-4">
        {/* Decrement Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => handleIncrement(-1)}
          className="w-14 h-14 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-700 dark:text-gray-200 text-2xl font-black shadow-xs cursor-pointer hover:bg-gray-200 dark:hover:bg-white/15"
        >
          −
        </motion.button>

        {/* Continue Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleNext}
          className="flex-1 h-14 rounded-2xl font-black text-[16px] text-white shadow-lg transition-all cursor-pointer flex items-center justify-center"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        >
          ادامه
        </motion.button>

        {/* Increment Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => handleIncrement(1)}
          className="w-14 h-14 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-700 dark:text-gray-200 text-2xl font-black shadow-xs cursor-pointer hover:bg-gray-200 dark:hover:bg-white/15"
        >
          +
        </motion.button>
      </div>
    </motion.div>
  )
}
