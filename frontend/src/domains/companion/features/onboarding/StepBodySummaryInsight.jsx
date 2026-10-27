import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'

export default function StepBodySummaryInsight({
  height = 195,
  weight = 139,
  onNext,
  palette,
}) {
  const hM = (height || 176) / 100
  const wKg = weight || 78
  const bmiNum = Number((wKg / (hM * hM)).toFixed(1))
  const bmiFormatted = toPersianDigits(bmiNum.toFixed(1).replace('.', '،'))

  const minHealthy = Math.round(18.5 * (hM * hM))
  const maxHealthy = Math.round(24.9 * (hM * hM))

  // Range bar positioning (e.g. min range 40kg to 160kg)
  const minBar = Math.min(40, minHealthy - 20)
  const maxBar = Math.max(160, wKg + 20)
  const totalSpan = maxBar - minBar

  // In RTL, right is smaller weight or larger weight?
  // Look at Image 26: "۷۱" is on the right, "۹۴" is to the left of 71, and "تو، ۱۳۹ کیلو" is to the far left!
  // In RTL: Right = smaller weight (minHealthy = 71), Left = larger weight (139 kg)!
  const healthyRightPct = Math.max(5, Math.min(95, ((minHealthy - minBar) / totalSpan) * 100))
  const healthyLeftPct = Math.max(5, Math.min(95, ((maxHealthy - minBar) / totalSpan) * 100))
  const userPct = Math.max(5, Math.min(95, ((wKg - minBar) / totalSpan) * 100))

  const handleNext = () => {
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
          شناخت بدنت
        </p>
        <h1 className="text-[32px] sm:text-[38px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-2 leading-tight">
          نقطۀ شروع تو.
        </h1>
      </div>

      {/* 2. Cute Scale Mascot Character with user weight on its screen (Matching Image 26!) */}
      <div className="relative w-full max-w-[200px] h-[150px] sm:h-[165px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 240 200"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="scaleMascotShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="scaleMascotGrad" x1="120" y1="20" x2="120" y2="170" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>

          {/* Shadow */}
          <ellipse cx="120" cy="184" rx="58" ry="9" fill="url(#scaleMascotShadow)" />

          {/* Little Feet */}
          <rect x="102" y="160" width="14" height="20" rx="7" fill="#CBD5E1" />
          <rect x="124" y="160" width="14" height="20" rx="7" fill="#CBD5E1" />

          {/* Scale Body: Rounded Square */}
          <rect
            x="60"
            y="25"
            width="120"
            height="135"
            rx="28"
            fill="url(#scaleMascotGrad)"
            stroke="#CBD5E1"
            strokeWidth="3.5"
            className="drop-shadow-sm"
          />

          {/* Arms hanging curved at sides */}
          <path d="M 60 75 C 48 85, 48 115, 62 130" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M 180 75 C 192 85, 192 115, 178 130" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" fill="none" />

          {/* Cute Eyes on Top Rim */}
          <ellipse cx="108" cy="52" rx="4" ry="5.5" fill="#0F172A" />
          <circle cx="109.5" cy="50" r="1.5" fill="#FFFFFF" />
          <ellipse cx="132" cy="52" rx="4" ry="5.5" fill="#0F172A" />
          <circle cx="133.5" cy="50" r="1.5" fill="#FFFFFF" />

          {/* Smile */}
          <path d="M 117 60 Q 120 63 123 60" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />

          {/* Display Inset with Weight (Matching Image 26: "۱۳۹") */}
          <g transform="translate(76, 75)">
            <rect x="0" y="0" width="88" height="60" rx="14" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.5" />
            <text
              x="44"
              y="34"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#0F172A"
              fontSize="24"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              {toPersianDigits(weight)}
            </text>
          </g>
        </svg>
      </div>

      {/* 3. Two Metric Tiles (Height & BMI) */}
      <div className="w-full max-w-sm grid grid-cols-2 gap-3 my-2">
        {/* Left: Height Tile */}
        <div className="bg-gray-50/80 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-3xl p-4 flex flex-col justify-between items-center text-center shadow-xs">
          <span className="text-[13px] font-bold text-gray-400 dark:text-gray-400">
            قد
          </span>
          <span className="text-[34px] sm:text-[38px] font-black text-gray-900 dark:text-white leading-tight my-1">
            {toPersianDigits(height)}
          </span>
          <span className="text-[12px] font-bold text-gray-400 dark:text-gray-400">
            سانتی‌متر
          </span>
        </div>

        {/* Right: BMI Tile (Solid Blue Card matching Image 26!) */}
        <div
          className="rounded-3xl p-4 flex flex-col justify-between items-center text-center text-white shadow-md"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        >
          <span className="text-[13px] font-bold opacity-90">
            شاخص توده بدنی
          </span>
          <span className="text-[34px] sm:text-[38px] font-black leading-tight my-1">
            {bmiFormatted}
          </span>
          <span className="text-[12px] font-black opacity-90 tracking-wider">
            BMI
          </span>
        </div>
      </div>

      {/* 4. Healthy Weight Range Card (Matching Image 26 Exactly!) */}
      <div className="w-full max-w-sm bg-gray-50/80 dark:bg-white/5 border border-gray-100 dark:border-white/5 rounded-3xl p-5 my-2 shadow-xs">
        {/* Top Header Row */}
        <div className="flex flex-col items-start text-right">
          <div className="text-[20px] sm:text-[22px] font-black text-gray-900 dark:text-white leading-tight">
            <span>{toPersianDigits(minHealthy)}</span>
            <span className="text-gray-400 font-bold mx-1.5 text-[15px]">تا</span>
            <span>{toPersianDigits(maxHealthy)}</span>
            <span className="text-gray-400 font-bold mr-1 text-[15px]">کیلو</span>
          </div>
          <span className="text-[12px] font-medium text-gray-400 dark:text-gray-400 mt-0.5">
            بازۀ مناسب برای قد {toPersianDigits(height)}
          </span>
        </div>

        {/* Range Bar with Indicator */}
        <div className="relative w-full h-16 mt-4 flex items-center">
          {/* Background Track */}
          <div className="w-full h-2.5 bg-gray-200 dark:bg-white/10 rounded-full relative overflow-visible">
            {/* Green Healthy Zone */}
            <div
              className="absolute top-0 bottom-0 bg-emerald-500 rounded-full"
              style={{
                right: `${healthyRightPct}%`,
                left: `${100 - healthyLeftPct}%`,
              }}
            />
          </div>

          {/* User Weight Tooltip Pin (Matching Image 26: Black bubble "تو، ۱۳۹ کیلو" with pin dot) */}
          <div
            className="absolute flex flex-col items-center pointer-events-none"
            style={{
              right: `${userPct}%`,
              transform: 'translateX(50%)',
              top: '2px',
            }}
          >
            {/* Black Tooltip */}
            <div className="bg-gray-900 text-white text-[11px] font-black px-2.5 py-1 rounded-full shadow-md whitespace-nowrap mb-1">
              تو، {toPersianDigits(weight)} کیلو
            </div>
            {/* Black Circle Pin */}
            <div className="w-3.5 h-3.5 rounded-full bg-gray-900 border-2 border-white dark:border-gray-800 shadow-sm" />
          </div>

          {/* Bound Numbers below bar */}
          <div className="absolute top-10 w-full flex justify-between px-1 text-[11px] font-black text-gray-400 dark:text-gray-500">
            <span style={{ position: 'absolute', right: `${healthyRightPct}%`, transform: 'translateX(50%)' }}>
              {toPersianDigits(minHealthy)}
            </span>
            <span style={{ position: 'absolute', right: `${healthyLeftPct}%`, transform: 'translateX(50%)' }}>
              {toPersianDigits(maxHealthy)}
            </span>
          </div>
        </div>

        {/* Bottom Motivational Footer */}
        <p className="text-[14px] font-black text-gray-900 dark:text-white m-0 mt-4 text-center">
          از همین‌جا شروع می‌کنیم.
        </p>
      </div>

      {/* 5. Primary Action Button */}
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
