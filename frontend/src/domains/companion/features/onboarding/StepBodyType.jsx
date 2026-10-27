import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'

export const BODY_TYPES = [
  {
    id: 'lean',
    label: 'لاغر',
    scaleWaist: 0.8,
    scaleTorso: 0.85,
    bellyWidth: 54,
  },
  {
    id: 'average',
    label: 'معمولی',
    scaleWaist: 1.0,
    scaleTorso: 1.0,
    bellyWidth: 68,
  },
  {
    id: 'heavy',
    label: 'درشت‌اندام',
    scaleWaist: 1.25,
    scaleTorso: 1.15,
    bellyWidth: 92,
  },
  {
    id: 'muscular',
    label: 'عضلانی',
    scaleWaist: 0.95,
    scaleTorso: 1.22,
    bellyWidth: 62,
  },
]

export default function StepBodyType({
  bodyType = 'heavy',
  onSelectBodyType,
  onNext,
  palette,
}) {
  const initialIndex = Math.max(
    0,
    BODY_TYPES.findIndex((b) => b.id === bodyType)
  )
  const [currentIndex, setCurrentIndex] = useState(initialIndex >= 0 ? initialIndex : 2)

  const activeType = BODY_TYPES[currentIndex]

  const goTo = (index) => {
    if (index >= 0 && index < BODY_TYPES.length) {
      setCurrentIndex(index)
      onSelectBodyType(BODY_TYPES[index].id)
      try {
        beep(true, 800 + index * 40, 0.03, 0)
      } catch {}
    }
  }

  const handleNext = () => {
    onSelectBodyType(activeType.id)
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
        <h1 className="text-[30px] sm:text-[36px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
          الان شکل بدنت چطوره؟
        </h1>
        <p className="text-[13px] sm:text-[14px] font-medium text-gray-400 dark:text-gray-400 m-0 mb-2 max-w-xs leading-relaxed">
          اسم‌ها مهم نیستن؛ شبیه کدوم عکسه؟
        </p>
      </div>

      {/* 2. Body Carousel Visual with Flanking Preview Figures (Matching Images 7, 8, 9 Exactly!) */}
      <div className="relative w-full max-w-[340px] h-[250px] sm:h-[280px] flex items-center justify-center my-1 overflow-hidden">
        {/* Soft Circular Backdrop */}
        <div className="absolute w-52 h-52 rounded-full bg-blue-50/60 dark:bg-blue-500/5 -z-10" />

        {/* Flanking Left Figure (Ghosted) */}
        {currentIndex > 0 && (
          <div
            className="absolute left-[-30px] opacity-25 scale-75 blur-[1px] pointer-events-auto cursor-pointer"
            onClick={() => goTo(currentIndex - 1)}
          >
            <CoachSilhouette type={BODY_TYPES[currentIndex - 1]} />
          </div>
        )}

        {/* Center Active Coach Physique */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeType.id}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.25 }}
            className="w-full h-full flex items-center justify-center"
          >
            <CoachSilhouette type={activeType} isPrimary />
          </motion.div>
        </AnimatePresence>

        {/* Flanking Right Figure (Ghosted) */}
        {currentIndex < BODY_TYPES.length - 1 && (
          <div
            className="absolute right-[-30px] opacity-25 scale-75 blur-[1px] pointer-events-auto cursor-pointer"
            onClick={() => goTo(currentIndex + 1)}
          >
            <CoachSilhouette type={BODY_TYPES[currentIndex + 1]} />
          </div>
        )}
      </div>

      {/* 3. Label & Pagination Indicator */}
      <div className="flex flex-col items-center gap-3 my-2">
        <h2 className="text-[24px] sm:text-[28px] font-black text-gray-900 dark:text-white m-0">
          {activeType.label}
        </h2>

        {/* Pagination Dots */}
        <div className="flex items-center gap-1.5">
          {BODY_TYPES.map((item, idx) => {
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

      {/* 4. Action Button: "همین شکلیم" (Matching Image 7, 8, 9) */}
      <div className="w-full max-w-sm px-2 pb-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleNext}
          className="w-full h-14 rounded-2xl font-black text-[16px] text-white shadow-lg transition-all cursor-pointer flex items-center justify-center"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        >
          همین شکلیم
        </motion.button>
      </div>
    </motion.div>
  )
}

function CoachSilhouette({ type, isPrimary = false }) {
  const isHeavy = type.id === 'heavy'
  const isMuscular = type.id === 'muscular'
  const isLean = type.id === 'lean'

  return (
    <svg
      viewBox="0 0 300 350"
      className="w-64 h-full overflow-visible select-none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={`bodyShadow-${type.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`coachGrad-${type.id}`} x1="150" y1="50" x2="150" y2="340" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="25%" stopColor="#3B82F6" />
          <stop offset="70%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>

        <linearGradient id={`shortsGrad-${type.id}`} x1="150" y1="180" x2="150" y2="250" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="70%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>

      {/* Shadow */}
      <ellipse cx="150" cy="336" rx={isHeavy ? "78" : "66"} ry="10" fill={`url(#bodyShadow-${type.id})`} />

      {/* Legs */}
      <path
        d={`M 122 230 C ${isHeavy ? '114' : '118'} 260, 116 300, 122 330 C 124 336, 136 336, 138 330 C 142 300, 142 260, 140 230 Z`}
        fill={`url(#coachGrad-${type.id})`}
      />
      <ellipse cx="128" cy="334" rx="14" ry="6.5" fill="#1E3A8A" />

      <path
        d={`M 158 230 C 156 260, 156 300, 162 330 C 164 336, 176 336, 178 330 C 182 300, 184 260, 176 230 Z`}
        fill={`url(#coachGrad-${type.id})`}
      />
      <ellipse cx="172" cy="334" rx="14" ry="6.5" fill="#1E3A8A" />

      {/* Shorts */}
      {isHeavy ? (
        <path
          d="M 106 198 C 102 218, 104 238, 134 238 C 144 238, 148 228, 150 224 C 152 228, 156 238, 166 238 C 196 238, 198 218, 194 198 Z"
          fill={`url(#shortsGrad-${type.id})`}
        />
      ) : (
        <path
          d="M 116 195 C 112 216, 114 236, 136 236 C 144 236, 148 226, 150 222 C 152 226, 156 236, 164 236 C 186 236, 188 216, 184 195 Z"
          fill={`url(#shortsGrad-${type.id})`}
        />
      )}

      {/* Arms */}
      <path
        d={
          isHeavy
            ? "M 96 112 C 70 138, 76 186, 92 220"
            : isMuscular
            ? "M 88 112 C 64 136, 70 186, 92 220"
            : "M 106 112 C 90 136, 94 186, 108 220"
        }
        stroke="#1D4ED8"
        strokeWidth={isMuscular ? "22" : isHeavy ? "20" : isLean ? "14" : "17"}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={
          isHeavy
            ? "M 204 112 C 230 138, 224 186, 208 220"
            : isMuscular
            ? "M 212 112 C 236 136, 230 186, 208 220"
            : "M 194 112 C 210 136, 206 186, 192 220"
        }
        stroke="#1D4ED8"
        strokeWidth={isMuscular ? "22" : isHeavy ? "20" : isLean ? "14" : "17"}
        strokeLinecap="round"
        fill="none"
      />

      {/* Torso & Physique Specific Anatomy */}
      {isHeavy ? (
        // HEAVY / درشت‌اندام (Big belly over shorts, soft full chest)
        <g>
          <path
            d="M 102 108
               C 74 140, 84 195, 100 206
               C 106 220, 120 228, 150 228
               C 180 228, 194 220, 200 206
               C 216 195, 226 140, 198 108
               C 186 80, 114 80, 102 108 Z"
            fill={`url(#coachGrad-${type.id})`}
          />
          {/* Big Soft Round Belly */}
          <ellipse cx="150" cy="182" rx="46" ry="34" fill="#60A5FA" opacity="0.3" />
          <circle cx="150" cy="192" r="3" fill="#1E40AF" />
          {/* Soft Chest Fold */}
          <path d="M 122 136 Q 150 148 178 136" stroke="#1E40AF" strokeWidth="2.5" fill="none" />
        </g>
      ) : isMuscular ? (
        // MUSCULAR / عضلانی (Wide V-taper, defined abs)
        <g>
          <path
            d="M 94 104
               C 80 136, 104 185, 126 198
               C 134 204, 166 204, 174 198
               C 196 185, 220 136, 206 104
               C 194 76, 106 76, 94 104 Z"
            fill={`url(#coachGrad-${type.id})`}
          />
          {/* Pecs */}
          <path d="M 114 128 Q 150 142 186 128" stroke="#1E40AF" strokeWidth="2.5" fill="none" />
          <line x1="150" y1="130" x2="150" y2="188" stroke="#1E40AF" strokeWidth="2.2" />
          {/* Abs blocks */}
          <path d="M 134 150 Q 150 154 166 150" stroke="#1E40AF" strokeWidth="2" fill="none" />
          <path d="M 136 168 Q 150 172 164 168" stroke="#1E40AF" strokeWidth="2" fill="none" />
        </g>
      ) : isLean ? (
        // LEAN / لاغر (Slim torso, gentle curves)
        <g>
          <path
            d="M 118 108
               C 108 138, 116 185, 128 198
               C 136 204, 164 204, 172 198
               C 184 185, 192 138, 182 108
               C 174 80, 126 80, 118 108 Z"
            fill={`url(#coachGrad-${type.id})`}
          />
          <path d="M 132 138 Q 150 144 168 138" stroke="#1E40AF" strokeWidth="2" fill="none" />
        </g>
      ) : (
        // AVERAGE / معمولی (Balanced aesthetic build)
        <g>
          <path
            d="M 110 108
               C 92 140, 102 188, 122 198
               C 130 204, 170 204, 178 198
               C 198 188, 208 140, 190 108
               C 180 80, 120 80, 110 108 Z"
            fill={`url(#coachGrad-${type.id})`}
          />
          <path d="M 124 136 Q 150 148 176 136" stroke="#1E40AF" strokeWidth="2.2" fill="none" />
          <line x1="150" y1="138" x2="150" y2="182" stroke="#1E40AF" strokeWidth="2" />
        </g>
      )}

      {/* Head */}
      <ellipse cx="150" cy="74" rx="26" ry="28" fill={`url(#coachGrad-${type.id})`} />
      <ellipse cx="150" cy="78" rx="16" ry="14" fill="#93C5FD" />
      <ellipse cx="142" cy="76" rx="4.5" ry="6" fill="#0F172A" />
      <circle cx="143" cy="74" r="1.6" fill="#FFFFFF" />
      <ellipse cx="158" cy="76" rx="4.5" ry="6" fill="#0F172A" />
      <circle cx="159" cy="74" r="1.6" fill="#FFFFFF" />
      <path d="M 146 85 Q 150 89 154 85" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}
