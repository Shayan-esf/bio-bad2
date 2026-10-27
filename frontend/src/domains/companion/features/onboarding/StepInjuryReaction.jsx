import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

export default function StepInjuryReaction({
  injuries = [],
  onNext,
  palette,
}) {
  const selected = Array.isArray(injuries) ? injuries : []
  const hasInjuries = selected.length > 0 && !selected.includes('none')
  const timerRef = useRef(null)

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      if (onNext) onNext()
    }, 3000)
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
      className="w-full flex flex-col items-center justify-center text-center select-none px-2"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Empathic Reaction Title */}
      <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-2 leading-tight">
        {hasInjuries ? 'باشه، حواسم بهش هست.' : 'عالیه، بدنت آماده و سالمه!'}
      </h1>

      {/* 2. Medical / Safety Subtitle */}
      <p className="text-[14px] sm:text-[15px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-3 max-w-xs leading-relaxed">
        {hasInjuries
          ? 'ولی اگه دردت ادامه داشت، اول سراغ پزشک برو.'
          : 'برنامه‌ت رو طوری تنظیم می‌کنیم که همیشه از مفصل‌هات محافظت بشه.'}
      </p>

      {/* 3. Coach Gordol Visual with Highlighted Injuries */}
      <div className="relative w-full max-w-[270px] h-[300px] sm:h-[320px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 340 430"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="injReactGroundShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="injReactCoachGrad" x1="170" y1="50" x2="170" y2="420" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="25%" stopColor="#3B82F6" />
              <stop offset="70%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>

            <linearGradient id="injReactShortsGrad" x1="170" y1="210" x2="170" y2="280" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="70%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>

            <radialGradient id="injReactRedAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.75" />
              <stop offset="45%" stopColor="#EF4444" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Shadow */}
          <ellipse cx="170" cy="420" rx="90" ry="12" fill="url(#injReactGroundShadow)" />

          {/* Coach Body */}
          <g id="coach-body-react">
            {/* Legs */}
            <path
              d="M 136 260 C 130 290, 126 350, 134 408 C 136 416, 150 416, 152 408 C 158 350, 160 290, 156 260 Z"
              fill="url(#injReactCoachGrad)"
            />
            <ellipse cx="138" cy="412" rx="18" ry="8" fill="#1E3A8A" />

            <path
              d="M 184 260 C 180 290, 182 350, 188 408 C 190 416, 204 416, 206 408 C 214 350, 210 290, 204 260 Z"
              fill="url(#injReactCoachGrad)"
            />
            <ellipse cx="202" cy="412" rx="18" ry="8" fill="#1E3A8A" />

            {/* Shorts */}
            <path
              d="M 124 212
                 C 120 238, 118 266, 150 266
                 C 164 266, 168 254, 170 246
                 C 172 254, 176 266, 190 266
                 C 222 266, 220 238, 216 212 Z"
              fill="url(#injReactShortsGrad)"
            />
            <path d="M 124 214 Q 170 220 216 214" stroke="#475569" strokeWidth="3" fill="none" />

            {/* Torso */}
            <path
              d="M 120 114
                 C 94 150, 102 214, 170 216
                 C 238 214, 246 150, 220 114
                 C 208 84, 132 84, 120 114 Z"
              fill="url(#injReactCoachGrad)"
            />
            <path d="M 132 146 Q 170 162 208 146" stroke="#1E40AF" strokeWidth="3" fill="none" />
            <line x1="170" y1="146" x2="170" y2="206" stroke="#1E40AF" strokeWidth="2.5" />
            <path d="M 144 172 Q 170 178 196 172" stroke="#1E40AF" strokeWidth="2.2" fill="none" />
            <path d="M 146 190 Q 170 196 194 190" stroke="#1E40AF" strokeWidth="2.2" fill="none" />

            {/* Arms */}
            <path
              d="M 120 116 C 96 135, 84 185, 96 230 C 100 242, 114 242, 114 230 C 110 190, 122 150, 134 130 Z"
              fill="url(#injReactCoachGrad)"
            />
            <path
              d="M 98 226 C 90 250, 84 285, 92 312 C 94 320, 108 320, 110 312 C 114 285, 116 250, 112 226 Z"
              fill="url(#injReactCoachGrad)"
            />
            <ellipse cx="98" cy="316" rx="11" ry="14" fill="#3B82F6" />

            <path
              d="M 220 116 C 244 135, 256 185, 244 230 C 240 242, 226 242, 226 230 C 230 190, 218 150, 206 130 Z"
              fill="url(#injReactCoachGrad)"
            />
            <path
              d="M 242 226 C 250 250, 256 285, 248 312 C 246 320, 232 320, 230 312 C 226 285, 224 250, 228 226 Z"
              fill="url(#injReactCoachGrad)"
            />
            <ellipse cx="242" cy="316" rx="11" ry="14" fill="#3B82F6" />

            {/* Head */}
            <ellipse cx="170" cy="74" rx="28" ry="30" fill="url(#injReactCoachGrad)" />
            <ellipse cx="170" cy="78" rx="18" ry="16" fill="#93C5FD" />
            <ellipse cx="162" cy="76" rx="5" ry="6.5" fill="#0F172A" />
            <circle cx="163" cy="74" r="1.8" fill="#FFFFFF" />
            <ellipse cx="178" cy="76" rx="5" ry="6.5" fill="#0F172A" />
            <circle cx="179" cy="74" r="1.8" fill="#FFFFFF" />
            <path d="M 166 86 Q 170 89 174 86" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          </g>

          {/* Active Glowing Injury Rings */}
          {selected.includes('neck') && (
            <g>
              <ellipse cx="170" cy="106" rx="22" ry="12" fill="url(#injReactRedAura)" />
              <ellipse cx="170" cy="106" rx="20" ry="10" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
            </g>
          )}

          {selected.includes('shoulder') && (
            <g>
              <circle cx="112" cy="154" r="24" fill="url(#injReactRedAura)" />
              <circle cx="228" cy="154" r="24" fill="url(#injReactRedAura)" />
              <circle cx="112" cy="154" r="15" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
              <circle cx="228" cy="154" r="15" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
            </g>
          )}

          {selected.includes('elbow') && (
            <g>
              <circle cx="102" cy="226" r="22" fill="url(#injReactRedAura)" />
              <circle cx="238" cy="226" r="22" fill="url(#injReactRedAura)" />
              <circle cx="102" cy="226" r="14" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
              <circle cx="238" cy="226" r="14" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
            </g>
          )}

          {selected.includes('wrist') && (
            <g>
              <circle cx="96" cy="296" r="20" fill="url(#injReactRedAura)" />
              <circle cx="244" cy="296" r="20" fill="url(#injReactRedAura)" />
              <circle cx="96" cy="296" r="13" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
              <circle cx="244" cy="296" r="13" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
            </g>
          )}

          {selected.includes('lower_back') && (
            <g>
              <rect x="124" y="172" width="92" height="28" rx="14" fill="url(#injReactRedAura)" />
              <rect x="136" y="176" width="68" height="20" rx="10" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
            </g>
          )}

          {selected.includes('pelvis') && (
            <g>
              <rect x="130" y="226" width="80" height="28" rx="14" fill="url(#injReactRedAura)" />
              <rect x="142" y="230" width="56" height="20" rx="10" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
            </g>
          )}

          {selected.includes('knee') && (
            <g>
              <circle cx="144" cy="326" r="22" fill="url(#injReactRedAura)" />
              <circle cx="196" cy="326" r="22" fill="url(#injReactRedAura)" />
              <circle cx="144" cy="326" r="14" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
              <circle cx="196" cy="326" r="14" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
            </g>
          )}

          {selected.includes('ankle') && (
            <g>
              <circle cx="140" cy="392" r="22" fill="url(#injReactRedAura)" />
              <circle cx="200" cy="392" r="22" fill="url(#injReactRedAura)" />
              <circle cx="140" cy="392" r="14" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
              <circle cx="200" cy="392" r="14" stroke="#EF4444" strokeWidth="2.5" fill="rgba(239, 68, 68, 0.25)" />
            </g>
          )}
        </svg>
      </div>
    </motion.div>
  )
}
