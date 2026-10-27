import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'

const PHYSIQUE_LABELS = {
  lean: 'لاغر و باریک، قدم‌به‌قدم.',
  athletic: 'متناسب و فیت، قدم‌به‌قدم.',
  muscular: 'عضلانی، قدم‌به‌قدم.',
  heavy_muscle: 'حجیم و قدرتی، قدم‌به‌قدم.',
}

export default function StepTargetPhysiqueReaction({
  targetBodyType = 'muscular',
  onNext,
  palette,
}) {
  const subtitle = PHYSIQUE_LABELS[targetBodyType] || 'عضلانی، قدم‌به‌قدم.'

  useEffect(() => {
    try {
      beep(true, 780, 0.04, 0)
    } catch {}

    const timer = setTimeout(() => {
      if (onNext) onNext()
    }, 2800)

    return () => clearTimeout(timer)
  }, [onNext])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3 }}
      onClick={() => onNext && onNext()}
      className="w-full flex flex-col items-center justify-center text-center select-none px-6 min-h-[520px] cursor-pointer"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Muscular Coach Gordol Flexing Pose (Matching Image 29!) */}
      <div className="relative w-full max-w-[280px] h-[260px] flex items-center justify-center my-3">
        {/* Soft Radial Background Glow */}
        <div className="absolute w-52 h-52 rounded-full bg-blue-500/10 dark:bg-blue-400/10 blur-xl -z-10" />

        <svg
          viewBox="0 0 280 340"
          className="w-56 h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="targetReactionShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="targetReactionCoachGrad" x1="140" y1="40" x2="140" y2="330" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="25%" stopColor="#3B82F6" />
              <stop offset="70%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>

            <linearGradient id="targetReactionShortsGrad" x1="140" y1="200" x2="140" y2="260" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="70%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>

          {/* Shadow */}
          <ellipse cx="140" cy="332" rx="55" ry="9" fill="url(#targetReactionShadow)" />

          {/* Legs */}
          <rect x="108" y="235" width="24" height="90" rx="12" fill="url(#targetReactionCoachGrad)" />
          <rect x="148" y="235" width="24" height="90" rx="12" fill="url(#targetReactionCoachGrad)" />
          <ellipse cx="120" cy="326" rx="15" ry="7" fill="#1E3A8A" />
          <ellipse cx="160" cy="326" rx="15" ry="7" fill="#1E3A8A" />

          {/* Shorts */}
          <path d="M 88 200 L 192 200 L 186 244 L 140 244 L 94 244 Z" fill="url(#targetReactionShortsGrad)" />

          {/* V-Taper Muscular Torso */}
          <path
            d="M 140 100
               C 200 100, 202 150, 180 204
               L 100 204
               C 78 150, 80 100, 140 100 Z"
            fill="url(#targetReactionCoachGrad)"
          />

          {/* Muscle Definition Lines */}
          <path d="M 116 142 Q 140 148 164 142" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          <line x1="140" y1="135" x2="140" y2="195" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <path d="M 122 162 Q 140 166 158 162" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          <path d="M 124 182 Q 140 186 156 182" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" opacity="0.5" />

          {/* Flexed Left Bicep Pose (Upwards) */}
          <path
            d="M 96 118
               C 62 110, 56 60, 82 48
               C 96 42, 102 60, 98 84"
            stroke="#2563EB"
            strokeWidth="20"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="84" cy="48" r="10" fill="#1D4ED8" />

          {/* Flexed Right Bicep Pose (Upwards) */}
          <path
            d="M 184 118
               C 218 110, 224 60, 198 48
               C 184 42, 178 60, 182 84"
            stroke="#2563EB"
            strokeWidth="20"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="196" cy="48" r="10" fill="#1D4ED8" />

          {/* Head with Strong Smile */}
          <ellipse cx="140" cy="74" rx="25" ry="27" fill="url(#targetReactionCoachGrad)" />
          <ellipse cx="140" cy="80" rx="16" ry="14" fill="#93C5FD" />
          {/* Eyes looking determined and happy */}
          <ellipse cx="132" cy="76" rx="3.5" ry="5.5" fill="#0F172A" />
          <circle cx="133.5" cy="74.5" r="1.3" fill="#FFFFFF" />
          <ellipse cx="148" cy="76" rx="3.5" ry="5.5" fill="#0F172A" />
          <circle cx="149.5" cy="74.5" r="1.3" fill="#FFFFFF" />
          {/* Confident Proud Smile */}
          <path d="M 132 86 Q 140 92 148 86" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>

      {/* 2. Text Section (Matching Image 29 Exactly!) */}
      <div className="flex flex-col items-center mt-2">
        <h1 className="text-[34px] sm:text-[40px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-3">
          این مقصده.
        </h1>

        {/* Blue Divider Bar */}
        <div
          className="w-10 h-1.5 rounded-full mb-3"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        />

        {/* Dynamic Subtitle */}
        <p className="text-[17px] sm:text-[19px] font-black text-gray-800 dark:text-gray-200 m-0">
          {subtitle}
        </p>
      </div>
    </motion.div>
  )
}
