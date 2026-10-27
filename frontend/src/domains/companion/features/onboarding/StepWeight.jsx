import { useRef } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'
import { getCharacterMorph } from '../../lib/character-morphs.js'

export default function StepWeight({
  weight = 78,
  onWeightChange,
  onNext,
  name = 'گردولک',
  gender = null,
  palette,
}) {
  const morph = getCharacterMorph(name)
  const isFemale = gender === 'female'
  const isDraggingRef = useRef(false)
  const startXRef = useRef(0)
  const startValRef = useRef(weight)

  const updateWeight = (newVal) => {
    const clamped = Math.max(35, Math.min(180, Math.round(newVal)))
    if (clamped !== weight) {
      onWeightChange(clamped)
      try {
        beep(true, 700 + (clamped - 35) * 5, 0.02, 0)
      } catch {}
    }
  }

  const handlePointerDown = (e) => {
    isDraggingRef.current = true
    startXRef.current = e.clientX || (e.touches && e.touches[0].clientX) || 0
    startValRef.current = weight
  }

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return
    const currentX = e.clientX || (e.touches && e.touches[0].clientX) || 0
    const delta = (startXRef.current - currentX) / 12
    updateWeight(startValRef.current + delta)
  }

  const handlePointerUp = () => {
    isDraggingRef.current = false
  }

  const handleIncrement = (diff) => {
    updateWeight(weight + diff)
  }

  const handleNext = () => {
    try {
      beep(true, 880, 0.05, 0)
    } catch {}
    if (onNext) onNext()
  }

  // Ruler ticks centered at current weight
  const ticks = []
  for (let w = weight - 15; w <= weight + 15; w++) {
    if (w >= 35 && w <= 180) {
      ticks.push(w)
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
      {/* 1. Companion Standing on Cute Smart Scale (Matching Image 6 Exactly!) */}
      <div className="relative w-full max-w-[220px] h-[190px] sm:h-[210px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 260 270"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="weightShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="weightCompGrad" x1="130" y1="20" x2="130" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="85%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </linearGradient>

            <linearGradient id="scaleBodyGrad" x1="130" y1="180" x2="130" y2="235" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>

          {/* Scale Shadow */}
          <ellipse cx="130" cy="242" rx="72" ry="12" fill="url(#weightShadow)" />

          {/* ======================================================== */}
          {/* CUTE SMART SCALE (Circular Cylinder with Cute Face!) */}
          {/* ======================================================== */}
          <g id="smart-scale">
            {/* Cylinder Bottom / Rim */}
            <path
              d="M 58 196
                 C 58 214, 202 214, 202 196
                 L 202 222
                 C 202 240, 58 240, 58 222 Z"
              fill="url(#scaleBodyGrad)"
              stroke="#CBD5E1"
              strokeWidth="1.5"
            />

            {/* Top Surface of Scale */}
            <ellipse cx="130" cy="196" rx="72" ry="24" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />

            {/* Digital Display Inset on Scale Top */}
            <g transform="translate(112, 186)">
              <polygon points="0,6 6,0 30,0 36,6 30,12 6,12" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1" />
              <text x="18" y="9" textAnchor="middle" dominantBaseline="middle" fill="#0F172A" fontSize="9" fontWeight="900" fontFamily="sans-serif">
                {toPersianDigits(weight)}
              </text>
            </g>

            {/* Scale's Cute Face on Front Rim */}
            <ellipse cx="144" cy="226" rx="3.2" ry="4" fill="#0F172A" />
            <circle cx="145" cy="225" r="1.1" fill="#FFFFFF" />
            <ellipse cx="166" cy="226" rx="3.2" ry="4" fill="#0F172A" />
            <circle cx="167" cy="225" r="1.1" fill="#FFFFFF" />
            <path d="M 152 230 Q 155 233 158 230" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* COMPANION STANDING ON SCALE */}
          {/* ======================================================== */}
          <g transform={`scale(${morph.scaleX}, ${morph.scaleY})`} style={{ transformOrigin: '130px 140px' }}>
            {/* Feet resting flat on scale */}
            <ellipse cx="112" cy="194" rx="14" ry="8" fill="#1D4ED8" />
            <ellipse cx="148" cy="194" rx="14" ry="8" fill="#1D4ED8" />

            {/* Body */}
            <path
              d="M 130 35
                 C 168 35, 178 65, 178 115
                 C 178 150, 172 172, 178 186
                 C 180 192, 168 196, 130 196
                 C 92 196, 80 192, 82 186
                 C 88 172, 82 150, 82 115
                 C 82 65, 92 35, 130 35 Z"
              fill="url(#weightCompGrad)"
            />

            {/* Arms at sides */}
            <path d="M 86 120 C 76 138, 78 165, 92 170" stroke="#1D4ED8" strokeWidth="14" strokeLinecap="round" fill="none" />
            <path d="M 174 120 C 184 138, 182 165, 168 170" stroke="#1D4ED8" strokeWidth="14" strokeLinecap="round" fill="none" />

            {/* Rosy Cheeks */}
            {morph.cheeks && (
              <g opacity="0.45">
                <circle cx="98" cy="100" r="5.5" fill="#F472B6" />
                <circle cx="162" cy="100" r="5.5" fill="#F472B6" />
              </g>
            )}

            {/* Female Bow if isFemale */}
            {isFemale && (
              <g transform="translate(164, 44) scale(0.65) rotate(18)">
                <path d="M 0 0 C -15 -15, -22 5, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                <path d="M 0 0 C 15 -15, 22 5, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                <circle cx="0" cy="2" r="3.5" fill="#E11D48" />
              </g>
            )}

            {/* Big Expressive Eyes looking down at scale (matching Image 6!) */}
            <g transform="translate(0, 4)">
              <ellipse cx="112" cy="90" rx="14" ry="16" fill="#FFFFFF" />
              <ellipse cx="116" cy="94" rx="9" ry="11" fill="#0F172A" />
              <circle cx="118" cy="92" r="3" fill="#FFFFFF" />

              <ellipse cx="150" cy="90" rx="14" ry="16" fill="#FFFFFF" />
              <ellipse cx="154" cy="94" rx="9" ry="11" fill="#0F172A" />
              <circle cx="156" cy="92" r="3" fill="#FFFFFF" />
            </g>

            {/* Female Lashes */}
            {isFemale && (
              <g stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none">
                <path d="M 104 76 Q 100 70 96 74" />
                <path d="M 158 76 Q 164 70 168 74" />
              </g>
            )}

            {/* Sweet Smile */}
            <path d="M 127 106 Q 131 110 135 106" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* 2. Question Header */}
      <div className="flex flex-col items-center">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          نقطۀ شروع
        </p>
        <h1 className="text-[30px] sm:text-[36px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
          وزن امروزت؟
        </h1>
        <p className="text-[13px] sm:text-[14px] font-medium text-gray-400 dark:text-gray-400 m-0 mb-1 max-w-xs leading-relaxed">
          فقط یک عدد برای شروع. بدون قضاوت.
        </p>
      </div>

      {/* 3. Value Display */}
      <div className="flex flex-col items-center my-1">
        <span className="text-[58px] sm:text-[66px] font-black text-gray-900 dark:text-white leading-none tracking-tight">
          {toPersianDigits(weight)}
        </span>
        <span className="text-[14px] font-bold text-gray-400 dark:text-gray-500 mt-1">
          کیلوگرم
        </span>
      </div>

      {/* 4. Interactive Ruler Slider (Matching Image 6 Exactly!) */}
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
          {ticks.map((w) => {
            const isMajor = w % 5 === 0
            const isCenter = w === weight
            const dist = Math.abs(w - weight)
            const opacity = Math.max(0.15, 1 - dist * 0.08)

            return (
              <div
                key={w}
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
                    {toPersianDigits(w)}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* 5. Stepper & Continue Controls (Matching Image 6 Exactly: [-] [ادامه] [+]) */}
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
