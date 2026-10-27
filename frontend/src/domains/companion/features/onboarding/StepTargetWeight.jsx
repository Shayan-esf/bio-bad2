import { useRef } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'
import { getCharacterMorph } from '../../lib/character-morphs.js'

export default function StepTargetWeight({
  targetWeight = 119,
  onTargetWeightChange,
  onNext,
  name = 'گردولک',
  gender = null,
  palette,
}) {
  const morph = getCharacterMorph(name)
  const isFemale = gender === 'female'
  const isDraggingRef = useRef(false)
  const startXRef = useRef(0)
  const startValRef = useRef(targetWeight)

  const updateWeight = (newVal) => {
    const clamped = Math.max(35, Math.min(180, Math.round(newVal)))
    if (clamped !== targetWeight) {
      onTargetWeightChange(clamped)
      try {
        beep(true, 700 + (clamped - 35) * 5, 0.02, 0)
      } catch {}
    }
  }

  const handlePointerDown = (e) => {
    isDraggingRef.current = true
    startXRef.current = e.clientX || (e.touches && e.touches[0].clientX) || 0
    startValRef.current = targetWeight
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
    updateWeight(targetWeight + diff)
  }

  const handleNext = () => {
    try {
      beep(true, 880, 0.05, 0)
    } catch {}
    if (onNext) onNext()
  }

  // Ruler ticks centered at current target weight
  const ticks = []
  for (let w = targetWeight - 15; w <= targetWeight + 15; w++) {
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
      {/* 1. Header Section */}
      <div className="flex flex-col items-center">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          مقصد تو
        </p>
        <h1 className="text-[32px] sm:text-[38px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
          وزن هدفت؟
        </h1>
        <p className="text-[14px] font-bold text-gray-400 dark:text-gray-400 m-0">
          دوست داری به چه وزنی برسی؟
        </p>
      </div>

      {/* 2. Companion Mascot Standing Proudly on Cute Smart Scale (Matching Image 30!) */}
      <div className="relative w-full max-w-[220px] h-[190px] sm:h-[210px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 260 270"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="targetWeightShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="targetWeightCompGrad" x1="130" y1="20" x2="130" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="85%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </linearGradient>

            <linearGradient id="targetScaleBodyGrad" x1="130" y1="180" x2="130" y2="235" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>

          {/* Scale Shadow */}
          <ellipse cx="130" cy="242" rx="72" ry="12" fill="url(#targetWeightShadow)" />

          {/* Smart Scale */}
          <g id="smart-scale">
            {/* Cylinder Bottom / Rim */}
            <path
              d="M 58 196
                 C 58 214, 202 214, 202 196
                 L 202 222
                 C 202 240, 58 240, 58 222 Z"
              fill="url(#targetScaleBodyGrad)"
              stroke="#CBD5E1"
              strokeWidth="1.5"
            />
            {/* Cylinder Top Surface */}
            <ellipse cx="130" cy="196" rx="72" ry="24" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
            {/* Inner Tread Track */}
            <ellipse cx="130" cy="196" rx="60" ry="18" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.2" strokeDasharray="4 3" />

            {/* Scale LCD Display Inset */}
            <ellipse cx="130" cy="208" rx="28" ry="9" fill="#0F172A" />
            {/* Display Weight Digits */}
            <text
              x="130"
              y="211"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#22C55E"
              fontSize="10"
              fontWeight="900"
              fontFamily="monospace"
            >
              {toPersianDigits(targetWeight)} kg
            </text>

            {/* Cute Scale Face on Front Side Rim */}
            <ellipse cx="118" cy="226" rx="2.2" ry="3" fill="#64748B" />
            <ellipse cx="142" cy="226" rx="2.2" ry="3" fill="#64748B" />
            <path d="M 127 228 Q 130 231 133 228" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* COMPANION MASCOT STANDING HAPPILY ON TOP */}
          {/* ======================================================== */}
          <g id="companion-mascot">
            {/* Little Feet Touching the Scale Top */}
            <ellipse cx="114" cy="190" rx="9" ry="5.5" fill="#1E40AF" />
            <ellipse cx="146" cy="190" rx="9" ry="5.5" fill="#1E40AF" />

            {/* Mascot Chubby Body */}
            <path
              d="M 130 46
                 C 182 46, 188 120, 184 164
                 C 180 188, 160 192, 130 192
                 C 100 192, 80 188, 76 164
                 C 72 120, 78 46, 130 46 Z"
              fill="url(#targetWeightCompGrad)"
              className="drop-shadow-sm"
            />

            {/* Soft Belly Patch */}
            <ellipse cx="130" cy="144" rx="34" ry="36" fill="#93C5FD" opacity="0.32" />

            {/* Cute Little Belly Button */}
            <ellipse cx="130" cy="162" rx="2.2" ry="1.8" fill="#1D4ED8" opacity="0.6" />

            {/* Arms: Hands on hips, confident/proud pose! */}
            <path
              d="M 80 135 C 64 145, 62 165, 84 170"
              stroke="#2563EB"
              strokeWidth="11"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 180 135 C 196 145, 198 165, 176 170"
              stroke="#2563EB"
              strokeWidth="11"
              strokeLinecap="round"
              fill="none"
            />

            {/* Soft Cheeks */}
            <ellipse cx="98" cy="120" rx="9" ry="5.5" fill="#F472B6" opacity="0.38" />
            <ellipse cx="162" cy="120" rx="9" ry="5.5" fill="#F472B6" opacity="0.38" />

            {/* Happy Eyes */}
            <ellipse cx="112" cy="106" rx="6.5" ry="9" fill="#0F172A" />
            <circle cx="114" cy="102" r="3" fill="#FFFFFF" />
            <circle cx="110" cy="110" r="1.3" fill="#FFFFFF" />

            <ellipse cx="148" cy="106" rx="6.5" ry="9" fill="#0F172A" />
            <circle cx="150" cy="102" r="3" fill="#FFFFFF" />
            <circle cx="146" cy="110" r="1.3" fill="#FFFFFF" />

            {/* Eyelashes for female */}
            {isFemale && (
              <g stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round">
                <line x1="106" y1="99" x2="101" y2="94" />
                <line x1="112" y1="97" x2="110" y2="91" />
                <line x1="154" y1="99" x2="159" y2="94" />
                <line x1="148" y1="97" x2="150" y2="91" />
              </g>
            )}

            {/* Big Joyful Open Smile */}
            <path
              d="M 120 118 Q 130 132 140 118 Z"
              fill="#BE185D"
              stroke="#0F172A"
              strokeWidth="1.8"
            />

            {/* Pink Bow Accessory for female */}
            {isFemale && (
              <g transform="translate(162, 54)">
                <path d="M 0 0 C 8 -10, 18 -6, 12 4 Z" fill="#F472B6" />
                <path d="M 0 0 C -8 -10, -18 -6, -12 4 Z" fill="#F472B6" />
                <circle cx="0" cy="0" r="3.5" fill="#DB2777" />
              </g>
            )}
          </g>
        </svg>
      </div>

      {/* 3. Large Typography Display */}
      <div className="flex items-baseline justify-center gap-2 my-1">
        <span className="text-[54px] sm:text-[64px] font-black text-gray-900 dark:text-white leading-none tracking-tight">
          {toPersianDigits(targetWeight)}
        </span>
        <span className="text-[17px] sm:text-[19px] font-bold text-gray-400 dark:text-gray-400">
          کیلوگرم
        </span>
      </div>

      {/* 4. Interactive Horizontal Ruler Slider */}
      <div
        className="relative w-full max-w-sm h-20 my-1 flex items-center justify-center overflow-hidden cursor-ew-resize touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Subtle Horizontal Base Line */}
        <div className="absolute w-full h-[2px] bg-gray-200 dark:bg-white/10 bottom-6" />

        {/* Center Blue Indicator Needle */}
        <div className="absolute top-2 bottom-4 w-1 bg-blue-600 rounded-full z-20 pointer-events-none shadow-xs" />

        {/* Dynamic Ruler Ticks */}
        <div className="relative w-full h-full flex items-end justify-center pointer-events-none">
          {ticks.map((t) => {
            const offset = (t - targetWeight) * 22
            const isMajor = t % 5 === 0
            const isSelected = t === targetWeight

            return (
              <div
                key={t}
                className="absolute flex flex-col items-center transition-transform duration-75"
                style={{
                  transform: `translateX(${-offset}px)`,
                  bottom: '24px',
                }}
              >
                {/* Major Tick Label */}
                {isMajor && (
                  <span
                    className={`text-[11px] font-bold mb-1.5 ${
                      isSelected
                        ? 'text-blue-600 font-black scale-110'
                        : 'text-gray-400 dark:text-gray-500'
                    }`}
                  >
                    {toPersianDigits(t)}
                  </span>
                )}
                {/* Tick Bar */}
                <div
                  className={`w-0.5 rounded-full transition-all ${
                    isSelected
                      ? 'bg-blue-600 h-8 w-1'
                      : isMajor
                      ? 'bg-gray-400 dark:bg-gray-500 h-6'
                      : 'bg-gray-200 dark:bg-gray-700 h-3.5'
                  }`}
                />
              </div>
            )
          })}
        </div>

        {/* Fade Out Edge Masks */}
        <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white dark:from-[#0B0F19] to-transparent pointer-events-none z-10" />
        <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white dark:from-[#0B0F19] to-transparent pointer-events-none z-10" />
      </div>

      {/* 5. Stepper & Action Controls: [-] [ادامه] [+] */}
      <div className="w-full max-w-sm flex items-center justify-between gap-3 px-2 pb-4">
        {/* Decrement Button [-] */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={() => handleIncrement(-1)}
          className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 font-black text-2xl flex items-center justify-center cursor-pointer shadow-xs"
        >
          −
        </motion.button>

        {/* Continue Button [ادامه] */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleNext}
          className="flex-1 h-14 rounded-2xl font-black text-[16px] text-white shadow-lg transition-all cursor-pointer flex items-center justify-center"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        >
          ادامه
        </motion.button>

        {/* Increment Button [+] */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={() => handleIncrement(1)}
          className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 font-black text-2xl flex items-center justify-center cursor-pointer shadow-xs"
        >
          +
        </motion.button>
      </div>
    </motion.div>
  )
}
