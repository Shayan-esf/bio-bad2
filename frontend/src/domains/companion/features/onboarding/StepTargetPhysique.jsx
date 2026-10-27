import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'

export const TARGET_PHYSIQUES = [
  {
    id: 'lean',
    title: 'لاغر و باریک',
    fatRange: '۸ تا ۱۱ ٪',
    fatPct: 10,
    widthScale: 0.85,
    muscleDef: 1,
  },
  {
    id: 'athletic',
    title: 'متناسب و فیت',
    fatRange: '۱۰ تا ۱۳ ٪',
    fatPct: 12,
    widthScale: 0.95,
    muscleDef: 2,
  },
  {
    id: 'muscular',
    title: 'عضلانی',
    fatRange: '۱۲ تا ۱۵ ٪',
    fatPct: 14,
    widthScale: 1.05,
    muscleDef: 3,
  },
  {
    id: 'heavy_muscle',
    title: 'حجیم و قدرتی',
    fatRange: '۱۵ تا ۱۸ ٪',
    fatPct: 17,
    widthScale: 1.18,
    muscleDef: 4,
  },
]

export default function StepTargetPhysique({
  targetBodyType = 'muscular',
  onSelectTargetBodyType,
  onNext,
  palette,
}) {
  const initialIndex = Math.max(
    0,
    TARGET_PHYSIQUES.findIndex((p) => p.id === targetBodyType)
  )
  const [sliderIndex, setSliderIndex] = useState(initialIndex >= 0 ? initialIndex : 2)

  const activePhysique = TARGET_PHYSIQUES[sliderIndex]

  const handleSliderChange = (newIndex) => {
    const idx = Math.max(0, Math.min(TARGET_PHYSIQUES.length - 1, newIndex))
    setSliderIndex(idx)
    onSelectTargetBodyType(TARGET_PHYSIQUES[idx].id)
    try {
      beep(true, 750 + idx * 50, 0.03, 0)
    } catch {}
  }

  const handleNext = () => {
    onSelectTargetBodyType(activePhysique.id)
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
          مقصد تو
        </p>
        <h1 className="text-[30px] sm:text-[36px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
          بدن دلخواهت کدومه؟
        </h1>
        <p className="text-[14px] font-bold text-gray-400 dark:text-gray-400 m-0">
          با انگشتت بکشش.
        </p>
      </div>

      {/* 2. Character Visual (Matching Image 28!) */}
      <div className="relative w-full max-w-[320px] h-[260px] sm:h-[280px] flex flex-col items-center justify-center my-1">
        {/* Soft Circular Backdrop */}
        <div className="absolute w-52 h-52 rounded-full bg-blue-50/60 dark:bg-blue-500/5 -z-10" />

        <AnimatePresence mode="wait">
          <motion.div
            key={activePhysique.id}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full flex items-center justify-center"
          >
            <CoachMuscularFrontSvg physique={activePhysique} />
          </motion.div>
        </AnimatePresence>

        {/* Body Fat Percentage Pill (Matching Image 28: "چربی بدن  ۱۲ تا ۱۵ ٪") */}
        <div className="absolute bottom-1 bg-white/90 dark:bg-gray-800/90 border border-gray-200/80 dark:border-white/10 rounded-full px-4 py-1.5 shadow-sm flex items-center gap-2 backdrop-blur-xs">
          <span className="text-[12px] font-bold text-gray-500 dark:text-gray-400">
            چربی بدن
          </span>
          <span className="text-[13px] font-black text-gray-900 dark:text-white">
            {toPersianDigits(activePhysique.fatRange)}
          </span>
        </div>
      </div>

      {/* 3. Interactive Body Slider Track */}
      <div className="w-full max-w-sm px-4 my-2">
        <div className="flex justify-between items-center mb-2 px-1">
          <span className="text-[14px] font-black text-blue-600 dark:text-blue-400">
            {activePhysique.title}
          </span>
        </div>

        {/* Custom Track with Step Dots */}
        <div className="relative w-full h-12 flex items-center">
          {/* Base bar */}
          <div className="w-full h-3 bg-gray-200 dark:bg-white/10 rounded-full relative">
            {/* Active filled portion */}
            <div
              className="absolute top-0 bottom-0 right-0 bg-blue-600 rounded-full transition-all duration-200"
              style={{
                width: `${(sliderIndex / (TARGET_PHYSIQUES.length - 1)) * 100}%`,
              }}
            />
          </div>

          {/* Stepper Touch Points */}
          <div className="absolute inset-0 flex justify-between items-center px-1">
            {TARGET_PHYSIQUES.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSliderChange(idx)}
                className={`w-7 h-7 rounded-full transition-all flex items-center justify-center cursor-pointer ${
                  idx === sliderIndex
                    ? 'bg-blue-600 ring-4 ring-blue-200 dark:ring-blue-900/50 shadow-md scale-110'
                    : 'bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 hover:scale-105'
                }`}
              >
                {idx === sliderIndex && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
              </button>
            ))}
          </div>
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

function CoachMuscularFrontSvg({ physique }) {
  const scale = physique.widthScale || 1.0

  return (
    <svg
      viewBox="0 0 280 340"
      className="w-56 h-full overflow-visible select-none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={`physiqueShadow-${physique.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`physiqueCoachGrad-${physique.id}`} x1="140" y1="40" x2="140" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="25%" stopColor="#3B82F6" />
          <stop offset="70%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>

        <linearGradient id={`physiqueShortsGrad-${physique.id}`} x1="140" y1="200" x2="140" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="70%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>

      {/* Shadow */}
      <ellipse cx="140" cy="332" rx={50 * scale} ry="8" fill={`url(#physiqueShadow-${physique.id})`} />

      {/* Legs */}
      <rect x={112 - 5 * (scale - 1)} y="235" width="22" height="90" rx="11" fill={`url(#physiqueCoachGrad-${physique.id})`} />
      <rect x={146 + 5 * (scale - 1)} y="235" width="22" height="90" rx="11" fill={`url(#physiqueCoachGrad-${physique.id})`} />
      <ellipse cx={123 - 5 * (scale - 1)} cy="326" rx="14" ry="6.5" fill="#1E3A8A" />
      <ellipse cx={157 + 5 * (scale - 1)} cy="326" rx="14" ry="6.5" fill="#1E3A8A" />

      {/* Shorts */}
      <path
        d={`M ${94 - 15 * (scale - 1)} 200
            L ${186 + 15 * (scale - 1)} 200
            L ${180 + 15 * (scale - 1)} 242
            L 140 242
            L ${100 - 15 * (scale - 1)} 242 Z`}
        fill={`url(#physiqueShortsGrad-${physique.id})`}
      />

      {/* Torso & Broad Shoulders (V-Taper) */}
      <path
        d={`M 140 102
            C ${195 + 25 * (scale - 1)} 102, ${195 + 25 * (scale - 1)} 150, ${175 + 15 * (scale - 1)} 204
            L ${105 - 15 * (scale - 1)} 204
            C ${85 - 25 * (scale - 1)} 150, ${85 - 25 * (scale - 1)} 102, 140 102 Z`}
        fill={`url(#physiqueCoachGrad-${physique.id})`}
      />

      {/* Muscle Definition Lines (Six Pack & Chest Lines) */}
      {physique.muscleDef >= 2 && (
        <g opacity="0.6">
          {/* Pecs */}
          <path d={`M ${118 - 8 * (scale - 1)} 142 Q 140 148 ${162 + 8 * (scale - 1)} 142`} stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="140" y1="135" x2="140" y2="195" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" />
          {/* Abs */}
          <path d={`M ${124 - 4 * (scale - 1)} 162 Q 140 166 ${156 + 4 * (scale - 1)} 162`} stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" />
          <path d={`M ${126 - 4 * (scale - 1)} 182 Q 140 186 ${154 + 4 * (scale - 1)} 182`} stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* Muscular Arms (Bent slightly outwards) */}
      <path
        d={`M ${94 - 18 * (scale - 1)} 115
            C ${68 - 25 * (scale - 1)} 135, ${68 - 25 * (scale - 1)} 175, ${88 - 18 * (scale - 1)} 205`}
        stroke="#2563EB"
        strokeWidth={18 * scale}
        strokeLinecap="round"
        fill="none"
      />
      <circle cx={88 - 18 * (scale - 1)} cy="205" r={9 * scale} fill="#1D4ED8" />

      <path
        d={`M ${186 + 18 * (scale - 1)} 115
            C ${212 + 25 * (scale - 1)} 135, ${212 + 25 * (scale - 1)} 175, ${192 + 18 * (scale - 1)} 205`}
        stroke="#2563EB"
        strokeWidth={18 * scale}
        strokeLinecap="round"
        fill="none"
      />
      <circle cx={192 + 18 * (scale - 1)} cy="205" r={9 * scale} fill="#1D4ED8" />

      {/* Head */}
      <ellipse cx="140" cy="74" rx="25" ry="27" fill={`url(#physiqueCoachGrad-${physique.id})`} />
      <ellipse cx="140" cy="80" rx="16" ry="14" fill="#93C5FD" />
      {/* Eyes */}
      <ellipse cx="132" cy="77" rx="3.5" ry="5.5" fill="#0F172A" />
      <circle cx="133.5" cy="75.5" r="1.3" fill="#FFFFFF" />
      <ellipse cx="148" cy="77" rx="3.5" ry="5.5" fill="#0F172A" />
      <circle cx="149.5" cy="75.5" r="1.3" fill="#FFFFFF" />
      {/* Confident Smile */}
      <path d="M 134 86 Q 140 90 146 86" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}
