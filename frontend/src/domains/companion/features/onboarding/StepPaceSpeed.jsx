import { useState } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'

export const PACE_PRESETS = [
  {
    id: 'slow',
    grams: 250,
    label: 'آروم',
    icon: 'feet',
    months: 18,
    calories: 4400,
    desc: 'بسیار راحت و ملایم، برای کسانی که می‌خوان آهسته و بدون فشار پیش برن.',
  },
  {
    id: 'recommended',
    grams: 500,
    label: 'پیشنهادی',
    icon: 'walk',
    months: 10,
    calories: 4100,
    desc: 'تعادل خوبی بین سرعت و راحتیه؛ برای بیشتر آدم‌ها بهترین انتخابه.',
  },
  {
    id: 'fast',
    grams: 800,
    label: 'سریع',
    icon: 'bolt',
    months: 6,
    calories: 3700,
    desc: 'نتیجه سریع‌تر، به تعهد و دقت بالاتری در رژیم غذایی نیاز داره.',
  },
]

export default function StepPaceSpeed({
  weightLossPace = 500,
  targetWeight = 119,
  currentWeight = 139,
  onPaceChange,
  onNext,
  palette,
}) {
  const [grams, setGrams] = useState(weightLossPace || 500)

  // Calculate approximate duration in months
  const weightDiff = Math.max(5, (currentWeight || 139) - (targetWeight || 119))
  const totalWeeks = Math.max(4, Math.round((weightDiff * 1000) / grams))
  const approxMonths = Math.max(1, Math.round(totalWeeks / 4.3))

  // Estimated daily calorie burn / target
  const dailyCalories = Math.round(4600 - (grams / 1000) * 1000)

  const activePreset =
    PACE_PRESETS.find((p) => Math.abs(p.grams - grams) < 150) || PACE_PRESETS[1]

  const handleSliderChange = (newGrams) => {
    const clamped = Math.max(100, Math.min(1000, newGrams))
    setGrams(clamped)
    onPaceChange(clamped)
    try {
      beep(true, 700 + (clamped / 1000) * 400, 0.02, 0)
    } catch {}
  }

  const handleNext = () => {
    onPaceChange(grams)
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
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 min-h-[540px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Header Section */}
      <div className="flex flex-col items-center">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          با ریتم خودت
        </p>
        <h1 className="text-[32px] sm:text-[38px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-2 leading-tight">
          با چه سرعتی پیش بریم؟
        </h1>
      </div>

      {/* 2. Numerical Speed Callout */}
      <div className="flex flex-col items-center my-2">
        <span className="text-[13px] font-bold text-gray-400 dark:text-gray-400 mb-1">
          کاهش وزن در هفته
        </span>
        <div className="flex items-baseline gap-2">
          <span className="text-[52px] sm:text-[62px] font-black text-gray-900 dark:text-white leading-none tracking-tight">
            {toPersianDigits(grams)}
          </span>
          <span className="text-[18px] sm:text-[20px] font-bold text-gray-500 dark:text-gray-400">
            گرم
          </span>
        </div>
      </div>

      {/* 3. Three Pace Mode Badges (Matching Screenshot 3!) */}
      <div className="w-full max-w-xs flex items-center justify-around my-2">
        {/* Rapid / سریع */}
        <button
          type="button"
          onClick={() => handleSliderChange(800)}
          className={`flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
            grams >= 700 ? 'text-blue-600 scale-105' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600'
          }`}
        >
          {/* Lightning Bolt SVG */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          <span className="text-[12px] font-black">سریع</span>
        </button>

        {/* Recommended / پیشنهادی */}
        <button
          type="button"
          onClick={() => handleSliderChange(500)}
          className={`flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
            grams >= 350 && grams < 700 ? 'text-blue-600 scale-105' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600'
          }`}
        >
          {/* Walking Person SVG */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="5" r="2" />
            <path d="M10 22v-5l-2-3 4-2 3 3v7" />
            <path d="M9 13l3-2 3 2" />
          </svg>
          <span className="text-[12px] font-black">پیشنهادی</span>
        </button>

        {/* Slow / آروم */}
        <button
          type="button"
          onClick={() => handleSliderChange(250)}
          className={`flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
            grams < 350 ? 'text-blue-600 scale-105' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600'
          }`}
        >
          {/* Footsteps SVG */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="9" cy="8" rx="2" ry="3" />
            <ellipse cx="15" cy="16" rx="2" ry="3" />
          </svg>
          <span className="text-[12px] font-black">آروم</span>
        </button>
      </div>

      {/* 4. Slider Track */}
      <div className="w-full max-w-sm px-4 my-2">
        <div className="relative w-full h-10 flex items-center">
          {/* Base bar */}
          <div className="w-full h-2.5 bg-gray-200 dark:bg-white/10 rounded-full relative">
            {/* Active filled line from right in RTL */}
            <div
              className="absolute top-0 bottom-0 right-0 bg-blue-600 rounded-full transition-all duration-150"
              style={{
                width: `${((grams - 100) / 900) * 100}%`,
              }}
            />
          </div>

          {/* Slider Stepper Input */}
          <input
            type="range"
            min="100"
            max="1000"
            step="50"
            value={grams}
            onChange={(e) => handleSliderChange(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
          />

          {/* Slider Thumb Circle */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-blue-600 ring-4 ring-blue-200 dark:ring-blue-900/50 shadow-md pointer-events-none transition-all duration-150 flex items-center justify-center"
            style={{
              right: `calc(${((grams - 100) / 900) * 100}% - 12px)`,
            }}
          >
            <div className="w-2 h-2 rounded-full bg-white" />
          </div>
        </div>

        {/* Bounds Labels (Left: ۱,۰۰۰ گرم, Right: ۱۰۰ گرم) */}
        <div className="flex justify-between items-center mt-1 text-[11px] font-black text-gray-400 dark:text-gray-500 px-1">
          <span>{toPersianDigits('1,000')} گرم</span>
          <span>{toPersianDigits(100)} گرم</span>
        </div>
      </div>

      {/* 5. Bottom Info Card (Matching Screenshot 3 Exactly!) */}
      <div className="w-full max-w-sm bg-gray-50/90 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-3xl p-5 my-2 shadow-xs text-right">
        {/* Top Header */}
        <span className="text-[12px] font-bold text-gray-400 dark:text-gray-400 block mb-0.5">
          رسیدن به {toPersianDigits(targetWeight)} کیلو
        </span>
        <h3 className="text-[22px] sm:text-[24px] font-black text-gray-900 dark:text-white leading-tight m-0 mb-1">
          حدود {toPersianDigits(approxMonths)} ماه
        </h3>
        <p className="text-[12px] sm:text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-4 leading-relaxed">
          {activePreset.desc}
        </p>

        {/* Divider */}
        <div className="w-full h-px bg-gray-200/80 dark:bg-white/10 my-3" />

        {/* Daily Calories Row */}
        <div className="flex items-center justify-between">
          <span className="text-[22px] sm:text-[24px] font-black text-gray-900 dark:text-white">
            {toPersianDigits(dailyCalories.toLocaleString('en-US'))}
          </span>
          <span className="text-[13px] font-bold text-gray-500 dark:text-gray-400">
            کالری روزانه
          </span>
        </div>
      </div>

      {/* 6. Action Button */}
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
