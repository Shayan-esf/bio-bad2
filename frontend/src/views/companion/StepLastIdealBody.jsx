import { useState } from 'react'
import { motion } from 'framer-motion'
import { beep } from '@app/lib/sound.js'
import { getCharacterMorph } from '@domains/companion/lib/character-morphs.js'

export const TIME_OPTIONS = [
  { id: 'never', label: 'هیچ‌وقت', blurPx: 26, opacity: 0.5 },
  { id: 'more_than_3_years', label: 'بیشتر از ۳ سال پیش', blurPx: 18, opacity: 0.65 },
  { id: '1_to_3_years', label: '۱ تا ۳ سال پیش', blurPx: 10, opacity: 0.82 },
  { id: 'less_than_1_year', label: 'کمتر از ۱ سال پیش', blurPx: 4, opacity: 0.94 },
  { id: 'now', label: 'همین حالا', blurPx: 0, opacity: 1 },
]

export default function StepLastIdealBody({
  lastIdealBodyTime = '1_to_3_years',
  onSelectTime,
  onNext,
  name = 'فندق',
  gender = null,
  palette,
}) {
  const initialIndex = Math.max(
    0,
    TIME_OPTIONS.findIndex((t) => t.id === lastIdealBodyTime)
  )
  const [sliderIndex, setSliderIndex] = useState(initialIndex >= 0 ? initialIndex : 2)

  const activeOption = TIME_OPTIONS[sliderIndex]

  const handleSliderChange = (idx) => {
    const clamped = Math.max(0, Math.min(TIME_OPTIONS.length - 1, idx))
    setSliderIndex(clamped)
    onSelectTime(TIME_OPTIONS[clamped].id)
    try {
      beep(true, 720 + clamped * 50, 0.03, 0)
    } catch {}
  }

  const handleNext = () => {
    onSelectTime(activeOption.id)
    try {
      beep(true, 880, 0.05, 0)
    } catch {}
    if (onNext) onNext()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 min-h-[530px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Header Section */}
      <div className="flex flex-col items-center">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          یه نگاه به گذشته
        </p>
        <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-2 leading-snug max-w-xs">
          آخرین بار کی به بدن ایده‌آلت نزدیک بودی؟
        </h1>
      </div>

      {/* 2. Dreamy / Blurred Companion Mascot (Memory Effect) */}
      <div className="relative w-full max-w-[260px] h-[240px] flex flex-col items-center justify-center my-1">
        <div
          className="transition-all duration-300 transform scale-95"
          style={{
            filter: `blur(${activeOption.blurPx}px)`,
            opacity: activeOption.opacity,
          }}
        >
          <svg
            viewBox="0 0 200 240"
            className="w-48 h-56 overflow-visible select-none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="blurCompGrad" x1="100" y1="20" x2="100" y2="200" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="30%" stopColor="#3B82F6" />
                <stop offset="70%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#1D4ED8" />
              </linearGradient>
            </defs>

            {/* Feet */}
            <rect x="76" y="180" width="18" height="24" rx="9" fill="#1E40AF" />
            <rect x="106" y="180" width="18" height="24" rx="9" fill="#1E40AF" />

            {/* Cute Mascot Body */}
            <rect x="52" y="38" width="96" height="152" rx="48" fill="url(#blurCompGrad)" />

            {/* Arms */}
            <rect x="36" y="94" width="18" height="48" rx="9" fill="#2563EB" />
            <rect x="146" y="94" width="18" height="48" rx="9" fill="#2563EB" />

            {/* Soft Darker Eyes */}
            <circle cx="84" cy="95" r="9" fill="#1E3A8A" />
            <circle cx="116" cy="95" r="9" fill="#1E3A8A" />
            {/* Smile */}
            <path d="M 94 116 Q 100 122 106 116" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>

        {/* Dynamic Label Display below mascot (Matching Screenshot 1: "۱ تا ۳ سال پیش") */}
        <div className="mt-2">
          <span className="text-[24px] sm:text-[26px] font-black text-gray-900 dark:text-white">
            {activeOption.label}
          </span>
        </div>
      </div>

      {/* 3. Slider Control with 5 points */}
      <div className="w-full max-w-sm px-4 my-2">
        <div className="relative w-full h-12 flex items-center">
          {/* Base Track */}
          <div className="w-full h-2 bg-gray-200 dark:bg-white/10 rounded-full relative">
            {/* Active Highlight (from right in RTL) */}
            <div
              className="absolute top-0 bottom-0 right-0 bg-blue-600 rounded-full transition-all duration-200"
              style={{
                width: `${(sliderIndex / (TIME_OPTIONS.length - 1)) * 100}%`,
              }}
            />
          </div>

          {/* Stepper Dots */}
          <div className="absolute inset-0 flex justify-between items-center px-1">
            {TIME_OPTIONS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSliderChange(idx)}
                className={`w-7 h-7 rounded-full transition-all flex items-center justify-center cursor-pointer ${
                  idx === sliderIndex
                    ? 'bg-blue-600 ring-4 ring-blue-200 dark:ring-blue-900/50 shadow-md scale-110'
                    : 'bg-gray-300 dark:bg-gray-600 hover:scale-105'
                }`}
              >
                {idx === sliderIndex && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
              </button>
            ))}
          </div>
        </div>

        {/* Left & Right Bounds (Right = همین حالا, Left = هیچ‌وقت) */}
        <div className="flex justify-between items-center mt-1 text-[12px] font-bold text-gray-400 dark:text-gray-500 px-1">
          <span>هیچ‌وقت</span>
          <span>همین حالا</span>
        </div>
      </div>

      {/* 4. Action Button */}
      <div className="w-full max-w-sm px-2 pb-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleNext}
          className="w-full h-14 rounded-2xl font-black text-[16px] text-white shadow-lg transition-all cursor-pointer flex items-center justify-center"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        >
          ادامه
        </motion.button>
      </div>
    </motion.div>
  )
}
