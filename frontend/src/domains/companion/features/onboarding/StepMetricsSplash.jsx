import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function StepMetricsSplash({ onNext, palette }) {
  const handleProceed = () => {
    try {
      beep(true, 880, 0.04, 0)
    } catch {}
    if (onNext) onNext()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      onClick={handleProceed}
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 cursor-pointer min-h-[520px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Header Section */}
      <div className="flex flex-col items-center">
        {/* Tag */}
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-2 tracking-wide">
          متناسب با تو
        </p>

        {/* 2-line Headline (Matching Image 4) */}
        <h1 className="text-[34px] sm:text-[40px] font-black tracking-tight m-0 leading-tight">
          <span className="text-gray-900 dark:text-white block">چند عدد ساده.</span>
          <span className="text-gray-400 dark:text-gray-500 block">یک شروع دقیق‌تر.</span>
        </h1>

        {/* Subtitle */}
        <p className="text-[14px] sm:text-[15px] font-medium text-gray-400 dark:text-gray-400 m-0 mt-3 max-w-xs leading-relaxed">
          قد، وزن و ریتم روزت رو کنار هم می‌ذاریم.
        </p>
      </div>

      {/* 2. Coach Gordol Holding Yellow Measuring Tape (Matching Image 4 Exactly!) */}
      <div className="relative w-full max-w-[280px] h-[260px] sm:h-[300px] flex items-center justify-center my-auto">
        <svg
          viewBox="0 0 320 370"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="tapeShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="tapeCoachGrad" x1="160" y1="70" x2="160" y2="350" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="25%" stopColor="#3B82F6" />
              <stop offset="70%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>

            <linearGradient id="tapeShortsGrad" x1="160" y1="180" x2="160" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="70%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>

          {/* Shadow */}
          <ellipse cx="160" cy="354" rx="72" ry="11" fill="url(#tapeShadow)" />

          {/* Legs */}
          <path d="M 132 238 C 128 265, 124 310, 130 348 C 132 354, 144 354, 146 348 C 150 310, 150 265, 148 238 Z" fill="url(#tapeCoachGrad)" />
          <ellipse cx="136" cy="352" rx="14" ry="7" fill="#1E3A8A" />

          <path d="M 172 238 C 170 265, 170 310, 176 348 C 178 354, 190 354, 192 348 C 196 310, 194 265, 188 238 Z" fill="url(#tapeCoachGrad)" />
          <ellipse cx="186" cy="352" rx="14" ry="7" fill="#1E3A8A" />

          {/* Shorts with Pattern */}
          <path d="M 122 200 C 118 220, 116 242, 142 242 C 152 242, 156 232, 160 226 C 164 232, 168 242, 178 242 C 204 242, 202 220, 198 200 Z" fill="url(#tapeShortsGrad)" />
          <path d="M 122 202 Q 160 208 198 202" stroke="#475569" strokeWidth="2.5" fill="none" />

          {/* Torso & Muscular Chest */}
          <path d="M 118 110 C 96 145, 104 200, 160 202 C 216 200, 224 145, 202 110 C 190 82, 130 82, 118 110 Z" fill="url(#tapeCoachGrad)" />
          <path d="M 128 138 Q 160 150 192 138" stroke="#1E40AF" strokeWidth="2.5" fill="none" />
          <line x1="160" y1="140" x2="160" y2="190" stroke="#1E40AF" strokeWidth="2.5" />

          {/* Arms holding the measuring tape */}
          <path d="M 116 114 C 92 134, 96 166, 126 164" stroke="#1D4ED8" strokeWidth="18" strokeLinecap="round" fill="none" />
          <path d="M 204 114 C 228 134, 224 166, 194 164" stroke="#1D4ED8" strokeWidth="18" strokeLinecap="round" fill="none" />

          {/* Hands */}
          <circle cx="126" cy="164" r="8" fill="#1E40AF" />
          <circle cx="194" cy="164" r="8" fill="#1E40AF" />

          {/* Yellow Measuring Tape stretched across chest */}
          <g>
            <rect x="130" y="160" width="60" height="9" rx="1.5" fill="#FDE047" stroke="#EAB308" strokeWidth="1" />
            {/* Tick marks on tape */}
            {[...Array(11)].map((_, i) => (
              <line
                key={i}
                x1={135 + i * 5}
                y1="160"
                x2={135 + i * 5}
                y2={i % 2 === 0 ? "165" : "163"}
                stroke="#A16207"
                strokeWidth="0.8"
              />
            ))}
          </g>

          {/* Coach Head */}
          <ellipse cx="160" cy="74" rx="26" ry="28" fill="url(#tapeCoachGrad)" />
          <ellipse cx="160" cy="78" rx="16" ry="14" fill="#93C5FD" />
          <ellipse cx="152" cy="76" rx="4.5" ry="6" fill="#0F172A" />
          <circle cx="153" cy="74" r="1.6" fill="#FFFFFF" />
          <ellipse cx="168" cy="76" rx="4.5" ry="6" fill="#0F172A" />
          <circle cx="169" cy="74" r="1.6" fill="#FFFFFF" />
          <path d="M 156 85 Q 160 89 164 85" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </div>

      {/* 3. Bottom Tap Indicator */}
      <div className="flex flex-col items-center gap-1 pb-4">
        <div className="flex items-center gap-1.5 text-blue-500 font-black text-[15px]">
          <span>ادامه</span>
          <Icon name="chevron-left" size={16} />
        </div>
        <span className="text-[12px] font-bold text-gray-400 dark:text-gray-500">
          هر جای صفحه بزن
        </span>
      </div>
    </motion.div>
  )
}
