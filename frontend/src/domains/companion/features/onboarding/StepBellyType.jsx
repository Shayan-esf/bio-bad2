import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'

export const BELLY_TYPES = [
  {
    id: 'flat_regular',
    title: 'شکم صاف یا معمولی',
    subtitle: 'نسبتاً تخت با کمی چربی سطحی',
    bellyCurve: 'M 130 145 C 138 165, 138 185, 128 200',
    bellyX: 132,
    bellyY: 172,
    radius: 20,
  },
  {
    id: 'firm_protruding',
    title: 'شکم سفت و جلوآمده',
    subtitle: 'سفت و گرد، بیشتر جلو می‌آد',
    bellyCurve: 'M 124 140 C 172 155, 172 205, 122 215',
    bellyX: 144,
    bellyY: 178,
    radius: 34,
  },
  {
    id: 'soft_hanging',
    title: 'شکم نرم و افتاده',
    subtitle: 'نرم‌تر، بیشتر متمایل به پایین',
    bellyCurve: 'M 126 142 C 148 160, 168 215, 118 222',
    bellyX: 138,
    bellyY: 192,
    radius: 32,
  },
  {
    id: 'defined_lean',
    title: 'عضلانی و تفکیک‌شده',
    subtitle: 'خطوط عضلانی و چربی کم',
    bellyCurve: 'M 128 144 C 132 165, 132 185, 124 200',
    bellyX: 128,
    bellyY: 172,
    radius: 18,
  },
]

export default function StepBellyType({
  bellyType = 'firm_protruding',
  onSelectBellyType,
  onNext,
  palette,
}) {
  const initialIndex = Math.max(
    0,
    BELLY_TYPES.findIndex((b) => b.id === bellyType)
  )
  const [currentIndex, setCurrentIndex] = useState(initialIndex >= 0 ? initialIndex : 1)

  const activeType = BELLY_TYPES[currentIndex]

  const goTo = (index) => {
    if (index >= 0 && index < BELLY_TYPES.length) {
      setCurrentIndex(index)
      onSelectBellyType(BELLY_TYPES[index].id)
      try {
        beep(true, 820 + index * 40, 0.03, 0)
      } catch {}
    }
  }

  const handleNext = () => {
    onSelectBellyType(activeType.id)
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
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 min-h-[520px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Header Section */}
      <div className="flex flex-col items-center">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          بدن امروزت
        </p>
        <h1 className="text-[30px] sm:text-[36px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-2 leading-tight">
          شکمت شبیه کدومه؟
        </h1>
      </div>

      {/* 2. Side-Profile Body Carousel with Abdomen Focus Glow (Matching Image 25 Exactly!) */}
      <div className="relative w-full max-w-[340px] h-[250px] sm:h-[280px] flex items-center justify-center my-1 overflow-hidden">
        {/* Soft Circular Backdrop */}
        <div className="absolute w-56 h-56 rounded-full bg-blue-50/60 dark:bg-blue-500/5 -z-10" />

        {/* Flanking Left Figure */}
        {currentIndex > 0 && (
          <div
            className="absolute left-[-30px] opacity-25 scale-75 blur-[1px] pointer-events-auto cursor-pointer"
            onClick={() => goTo(currentIndex - 1)}
          >
            <CoachSideProfileSvg type={BELLY_TYPES[currentIndex - 1]} />
          </div>
        )}

        {/* Center Active Side-Profile Figure */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeType.id}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.25 }}
            className="w-full h-full flex items-center justify-center"
          >
            <CoachSideProfileSvg type={activeType} isPrimary />
          </motion.div>
        </AnimatePresence>

        {/* Flanking Right Figure */}
        {currentIndex < BELLY_TYPES.length - 1 && (
          <div
            className="absolute right-[-30px] opacity-25 scale-75 blur-[1px] pointer-events-auto cursor-pointer"
            onClick={() => goTo(currentIndex + 1)}
          >
            <CoachSideProfileSvg type={BELLY_TYPES[currentIndex + 1]} />
          </div>
        )}
      </div>

      {/* 3. Label & Subtitle & Pagination Indicator */}
      <div className="flex flex-col items-center gap-1.5 my-2">
        <h2 className="text-[22px] sm:text-[25px] font-black text-gray-900 dark:text-white m-0">
          {activeType.title}
        </h2>
        <p className="text-[13px] sm:text-[14px] font-medium text-gray-400 dark:text-gray-400 m-0 mb-2">
          {activeType.subtitle}
        </p>

        {/* Pagination Dots */}
        <div className="flex items-center gap-1.5">
          {BELLY_TYPES.map((item, idx) => {
            const isActive = idx === currentIndex
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(idx)}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  isActive
                    ? 'w-6 h-2 bg-blue-600'
                    : 'w-2 h-2 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400'
                }`}
              />
            )
          })}
        </div>
      </div>

      {/* 4. Action Button: "همین شکلیه" (Matching Image 25) */}
      <div className="w-full max-w-sm px-2 pb-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleNext}
          className="w-full h-14 rounded-2xl font-black text-[16px] text-white shadow-lg transition-all cursor-pointer flex items-center justify-center"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        >
          همین شکلیه
        </motion.button>
      </div>
    </motion.div>
  )
}

function CoachSideProfileSvg({ type, isPrimary = false }) {
  return (
    <svg
      viewBox="0 0 280 350"
      className="w-60 h-full overflow-visible select-none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={`sideShadow-${type.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`sideCoachGrad-${type.id}`} x1="140" y1="40" x2="140" y2="340" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="25%" stopColor="#3B82F6" />
          <stop offset="70%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>

        <linearGradient id={`sideShortsGrad-${type.id}`} x1="140" y1="200" x2="140" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="70%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        {/* Abdomen Focus Radial Gradient (Soft Reddish Aura matching Image 25!) */}
        <radialGradient id={`bellyGlow-${type.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.45" />
          <stop offset="45%" stopColor="#F97316" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Shadow */}
      <ellipse cx="140" cy="336" rx="55" ry="9" fill={`url(#sideShadow-${type.id})`} />

      {/* Legs (Side Profile) */}
      <path
        d="M 124 240 C 122 265, 124 305, 130 332 C 132 336, 148 336, 150 332 C 154 305, 156 265, 154 240 Z"
        fill={`url(#sideCoachGrad-${type.id})`}
      />
      <ellipse cx="142" cy="334" rx="15" ry="6.5" fill="#1E3A8A" />

      {/* Shorts (Side Profile) */}
      <path
        d="M 112 208 C 110 226, 114 245, 142 245 C 162 245, 168 226, 164 208 Z"
        fill={`url(#sideShortsGrad-${type.id})`}
      />

      {/* Torso & Back & Belly Profile */}
      <path
        d={`M 140 100
            C 165 115, 172 165, 162 210
            C 145 212, 118 212, 112 210
            L 112 185
            ${type.bellyCurve.replace('M 124 140', '').replace('M 126 142', '').replace('M 128 144', '').replace('M 130 145', '')}
            C 118 135, 126 112, 140 100 Z`}
        fill={`url(#sideCoachGrad-${type.id})`}
      />

      {/* Abdomen Focus Glow Highlight (Matching Image 25 Exactly!) */}
      {isPrimary && (
        <ellipse
          cx={type.bellyX}
          cy={type.bellyY}
          rx={type.radius}
          ry={type.radius * 0.9}
          fill={`url(#bellyGlow-${type.id})`}
        />
      )}

      {/* Arm Hanging at side (Side profile) */}
      <path
        d="M 142 115 C 152 140, 150 185, 144 224"
        stroke="#1D4ED8"
        strokeWidth="18"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="144" cy="224" r="9" fill="#1E40AF" />

      {/* Head (Side-profile looking slightly right/forward) */}
      <ellipse cx="140" cy="74" rx="24" ry="27" fill={`url(#sideCoachGrad-${type.id})`} />
      <ellipse cx="134" cy="77" rx="14" ry="13" fill="#93C5FD" />
      {/* Side Profile Eye */}
      <ellipse cx="128" cy="75" rx="4.5" ry="6" fill="#0F172A" />
      <circle cx="127" cy="73" r="1.6" fill="#FFFFFF" />
      {/* Smile */}
      <path d="M 122 84 Q 126 88 130 85" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
