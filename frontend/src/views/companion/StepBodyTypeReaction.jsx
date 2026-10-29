import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { BODY_TYPES } from './StepBodyType.jsx'

export const BODY_TYPE_REACTIONS = {
  heavy: {
    title: 'درشت‌اندام؛ یعنی پایۀ قوی.',
    subtitle: 'قدم‌به‌قدم، با ریتم خودت جلو می‌ریم.',
  },
  average: {
    title: 'معمولی؛ نقطۀ شروع متعادل.',
    subtitle: 'همه‌چیز آماده‌ست برای ساختن بدنی ورزیده‌تر.',
  },
  muscular: {
    title: 'عضلانی؛ پایۀ ورزشی عالی.',
    subtitle: 'تمرکز روی تفکیک، قدرت و استقامت بیشتر.',
  },
  lean: {
    title: 'لاغر؛ سبک و چابک.',
    subtitle: 'برنامه رو برای حجم عضلانی اصولی و سالم می‌چینیم.',
  },
}

export default function StepBodyTypeReaction({
  bodyType = 'heavy',
  onNext,
  palette,
}) {
  const timerRef = useRef(null)
  const currentObj = BODY_TYPES.find((b) => b.id === bodyType) || BODY_TYPES[2]
  const reaction = BODY_TYPE_REACTIONS[bodyType] || BODY_TYPE_REACTIONS.heavy

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      if (onNext) onNext()
    }, 2800)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [onNext])

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      onClick={() => onNext && onNext()}
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 cursor-pointer min-h-[520px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Header (Matching Image 24 Exactly!) */}
      <div className="flex flex-col items-center max-w-sm pt-2">
        <h1 className="text-[28px] sm:text-[34px] font-black tracking-tight m-0 leading-tight">
          <span className="text-gray-900 dark:text-white block mb-1">
            {reaction.title}
          </span>
          <span className="text-gray-400 dark:text-gray-400 block font-black text-[22px] sm:text-[26px]">
            {reaction.subtitle}
          </span>
        </h1>

        {/* Center Blue Divider Bar (Matching Image 24) */}
        <div
          className="w-28 h-1 rounded-full mt-6"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        />
      </div>

      {/* 2. Center Silhouette with Flanking Figures */}
      <div className="relative w-full max-w-[340px] h-[250px] sm:h-[280px] flex items-center justify-center my-auto overflow-hidden">
        {/* Soft Circular Backdrop */}
        <div className="absolute w-52 h-52 rounded-full bg-blue-50/60 dark:bg-blue-500/5 -z-10" />

        {/* Flanking Left */}
        <div className="absolute left-[-30px] opacity-20 scale-75 blur-[1px]">
          <CoachReactionSvg type={BODY_TYPES[1]} />
        </div>

        {/* Center Primary Physique */}
        <motion.div
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full h-full flex items-center justify-center"
        >
          <CoachReactionSvg type={currentObj} />
        </motion.div>

        {/* Flanking Right */}
        <div className="absolute right-[-30px] opacity-20 scale-75 blur-[1px]">
          <CoachReactionSvg type={BODY_TYPES[3]} />
        </div>
      </div>

      {/* 3. Label & Dots Indicator */}
      <div className="flex flex-col items-center gap-3 pb-8">
        <h2 className="text-[22px] sm:text-[24px] font-black text-gray-900 dark:text-white m-0">
          {currentObj.label}
        </h2>

        {/* Pagination Dots */}
        <div className="flex items-center gap-1.5">
          {BODY_TYPES.map((item) => {
            const isActive = item.id === currentObj.id
            return (
              <div
                key={item.id}
                className={`transition-all duration-300 rounded-full ${
                  isActive
                    ? 'w-6 h-2 bg-blue-600'
                    : 'w-2 h-2 bg-gray-300 dark:bg-gray-700'
                }`}
              />
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}

function CoachReactionSvg({ type }) {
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
        <radialGradient id={`rxShadow-${type.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`rxCoachGrad-${type.id}`} x1="150" y1="50" x2="150" y2="340" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="25%" stopColor="#3B82F6" />
          <stop offset="70%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>

        <linearGradient id={`rxShortsGrad-${type.id}`} x1="150" y1="180" x2="150" y2="250" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="70%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>

      {/* Shadow */}
      <ellipse cx="150" cy="336" rx={isHeavy ? "78" : "66"} ry="10" fill={`url(#rxShadow-${type.id})`} />

      {/* Legs */}
      <path
        d={`M 122 230 C ${isHeavy ? '114' : '118'} 260, 116 300, 122 330 C 124 336, 136 336, 138 330 C 142 300, 142 260, 140 230 Z`}
        fill={`url(#rxCoachGrad-${type.id})`}
      />
      <ellipse cx="128" cy="334" rx="14" ry="6.5" fill="#1E3A8A" />

      <path
        d={`M 158 230 C 156 260, 156 300, 162 330 C 164 336, 176 336, 178 330 C 182 300, 184 260, 176 230 Z`}
        fill={`url(#rxCoachGrad-${type.id})`}
      />
      <ellipse cx="172" cy="334" rx="14" ry="6.5" fill="#1E3A8A" />

      {/* Shorts */}
      {isHeavy ? (
        <path
          d="M 106 198 C 102 218, 104 238, 134 238 C 144 238, 148 228, 150 224 C 152 228, 156 238, 166 238 C 196 238, 198 218, 194 198 Z"
          fill={`url(#rxShortsGrad-${type.id})`}
        />
      ) : (
        <path
          d="M 116 195 C 112 216, 114 236, 136 236 C 144 236, 148 226, 150 222 C 152 226, 156 236, 164 236 C 186 236, 188 216, 184 195 Z"
          fill={`url(#rxShortsGrad-${type.id})`}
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
        <g>
          <path
            d="M 102 108
               C 74 140, 84 195, 100 206
               C 106 220, 120 228, 150 228
               C 180 228, 194 220, 200 206
               C 216 195, 226 140, 198 108
               C 186 80, 114 80, 102 108 Z"
            fill={`url(#rxCoachGrad-${type.id})`}
          />
          <ellipse cx="150" cy="182" rx="46" ry="34" fill="#60A5FA" opacity="0.3" />
          <circle cx="150" cy="192" r="3" fill="#1E40AF" />
          <path d="M 122 136 Q 150 148 178 136" stroke="#1E40AF" strokeWidth="2.5" fill="none" />
        </g>
      ) : isMuscular ? (
        <g>
          <path
            d="M 94 104
               C 80 136, 104 185, 126 198
               C 134 204, 166 204, 174 198
               C 196 185, 220 136, 206 104
               C 194 76, 106 76, 94 104 Z"
            fill={`url(#rxCoachGrad-${type.id})`}
          />
          <path d="M 114 128 Q 150 142 186 128" stroke="#1E40AF" strokeWidth="2.5" fill="none" />
          <line x1="150" y1="130" x2="150" y2="188" stroke="#1E40AF" strokeWidth="2.2" />
          <path d="M 134 150 Q 150 154 166 150" stroke="#1E40AF" strokeWidth="2" fill="none" />
          <path d="M 136 168 Q 150 172 164 168" stroke="#1E40AF" strokeWidth="2" fill="none" />
        </g>
      ) : isLean ? (
        <g>
          <path
            d="M 118 108
               C 108 138, 116 185, 128 198
               C 136 204, 164 204, 172 198
               C 184 185, 192 138, 182 108
               C 174 80, 126 80, 118 108 Z"
            fill={`url(#rxCoachGrad-${type.id})`}
          />
          <path d="M 132 138 Q 150 144 168 138" stroke="#1E40AF" strokeWidth="2" fill="none" />
        </g>
      ) : (
        <g>
          <path
            d="M 110 108
               C 92 140, 102 188, 122 198
               C 130 204, 170 204, 178 198
               C 198 188, 208 140, 190 108
               C 180 80, 120 80, 110 108 Z"
            fill={`url(#rxCoachGrad-${type.id})`}
          />
          <path d="M 124 136 Q 150 148 176 136" stroke="#1E40AF" strokeWidth="2.2" fill="none" />
          <line x1="150" y1="138" x2="150" y2="182" stroke="#1E40AF" strokeWidth="2" />
        </g>
      )}

      {/* Head */}
      <ellipse cx="150" cy="74" rx="26" ry="28" fill={`url(#rxCoachGrad-${type.id})`} />
      <ellipse cx="150" cy="78" rx="16" ry="14" fill="#93C5FD" />
      <ellipse cx="142" cy="76" rx="4.5" ry="6" fill="#0F172A" />
      <circle cx="143" cy="74" r="1.6" fill="#FFFFFF" />
      <ellipse cx="158" cy="76" rx="4.5" ry="6" fill="#0F172A" />
      <circle cx="159" cy="74" r="1.6" fill="#FFFFFF" />
      <path d="M 146 85 Q 150 89 154 85" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}
