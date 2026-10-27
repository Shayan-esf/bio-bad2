import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'

export default function StepFaceTransformationInsight({
  onNext,
  palette,
}) {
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
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 min-h-[520px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Header Section (Matching Image 31!) */}
      <div className="flex flex-col items-center">
        <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
          لاغر شدن، فقط وزن نیست.
        </h1>
        <p className="text-[17px] sm:text-[19px] font-bold text-gray-500 dark:text-gray-400 m-0">
          صورتت هم عوض می‌شه.
        </p>
      </div>

      {/* 2. Before & After Face Transformation Cards (Matching Image 31 Exactly!) */}
      <div className="w-full max-w-sm flex flex-col items-center my-3">
        <div className="w-full grid grid-cols-2 gap-3.5">
          {/* Card 1: قبل (Right in RTL) */}
          <div className="bg-gray-50/90 dark:bg-white/5 border border-gray-200/80 dark:border-white/10 rounded-3xl p-3 flex flex-col items-center shadow-xs">
            <div className="w-full h-44 sm:h-48 flex items-center justify-center overflow-hidden">
              <FaceIllustration variant="before" />
            </div>
            <div className="mt-2 bg-gray-200 dark:bg-white/10 text-gray-700 dark:text-gray-300 text-[12px] font-black px-4 py-1 rounded-full">
              قبل
            </div>
          </div>

          {/* Card 2: بعد (Left in RTL) */}
          <div className="bg-blue-50/50 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/20 rounded-3xl p-3 flex flex-col items-center shadow-xs">
            <div className="w-full h-44 sm:h-48 flex items-center justify-center overflow-hidden">
              <FaceIllustration variant="after" />
            </div>
            <div className="mt-2 bg-blue-600 text-white text-[12px] font-black px-4 py-1 rounded-full shadow-xs">
              بعد
            </div>
          </div>
        </div>

        {/* Curved Connecting Indicator & Insight Label */}
        <div className="flex items-center gap-2 mt-4 px-2">
          {/* Curved Arrow SVG */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-blue-600 shrink-0">
            <path
              d="M 20 8 C 16 3, 8 3, 4 12 M 4 12 L 8 11 M 4 12 L 5 8"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[13px] sm:text-[14px] font-bold text-gray-700 dark:text-gray-300 text-right leading-tight">
            زاویه فک و استخوان گونه مشخص‌تر می‌شه.
          </span>
        </div>
      </div>

      {/* 3. Action Button */}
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

function FaceIllustration({ variant = 'before' }) {
  const isAfter = variant === 'after'

  return (
    <svg
      viewBox="0 0 160 190"
      className="w-full h-full overflow-visible select-none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={`faceShadow-${variant}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`faceSkin-${variant}`} x1="80" y1="30" x2="80" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="50%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>

        <linearGradient id={`faceHair-${variant}`} x1="80" y1="10" x2="80" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>

      {/* Shadow */}
      <ellipse cx="80" cy="180" rx="36" ry="6" fill={`url(#faceShadow-${variant})`} />

      {/* Neck & Shoulders */}
      <path
        d={
          isAfter
            ? 'M 62 135 L 62 165 C 45 168, 25 178, 15 185 L 145 185 C 135 178, 115 168, 98 165 L 98 135 Z'
            : 'M 54 135 L 54 165 C 38 168, 20 178, 10 185 L 150 185 C 140 178, 122 168, 106 165 L 106 135 Z'
        }
        fill="#CBD5E1"
      />

      {/* Double Chin for 'before' */}
      {!isAfter && (
        <path d="M 64 136 C 70 144, 90 144, 96 136 Z" fill="#FB923C" stroke="#EA580C" strokeWidth="1.2" />
      )}

      {/* Face Head Outline */}
      <path
        d={
          isAfter
            ? // Sculpted, V-shaped jawline, higher cheekbones
              'M 42 75 C 42 42, 118 42, 118 75 C 118 106, 104 142, 80 146 C 56 142, 42 106, 42 75 Z'
            : // Chubby, round cheeks, wider jaw
              'M 36 78 C 36 42, 124 42, 124 78 C 124 116, 114 138, 80 138 C 46 138, 36 116, 36 78 Z'
        }
        fill={`url(#faceSkin-${variant})`}
      />

      {/* Jawline Definition Shadow for 'after' */}
      {isAfter && (
        <path
          d="M 52 105 L 80 142 L 108 105"
          stroke="#C2410C"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.45"
        />
      )}

      {/* Hair Top */}
      <path
        d="M 38 72 C 34 50, 48 24, 80 24 C 112 24, 126 50, 122 72 C 116 55, 95 44, 80 46 C 65 44, 44 55, 38 72 Z"
        fill={`url(#faceHair-${variant})`}
      />

      {/* Ears */}
      <ellipse cx={isAfter ? 40 : 34} cy="82" rx="5" ry="8" fill="#FB923C" />
      <ellipse cx={isAfter ? 120 : 126} cy="82" rx="5" ry="8" fill="#FB923C" />

      {/* Cheeks */}
      {!isAfter && (
        <g opacity="0.3">
          <ellipse cx="52" cy="98" rx="8" ry="6" fill="#EA580C" />
          <ellipse cx="108" cy="98" rx="8" ry="6" fill="#EA580C" />
        </g>
      )}

      {/* Eyebrows */}
      <path
        d={isAfter ? 'M 54 68 Q 64 64 72 67' : 'M 54 70 Q 64 67 72 70'}
        stroke="#0F172A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d={isAfter ? 'M 88 67 Q 96 64 106 68' : 'M 88 70 Q 96 67 106 70'}
        stroke="#0F172A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Eyes */}
      <ellipse cx="63" cy="78" rx="3.5" ry={isAfter ? 4.5 : 4} fill="#0F172A" />
      <circle cx="64.2" cy="76.8" r="1.3" fill="#FFFFFF" />
      <ellipse cx="97" cy="78" rx="3.5" ry={isAfter ? 4.5 : 4} fill="#0F172A" />
      <circle cx="98.2" cy="76.8" r="1.3" fill="#FFFFFF" />

      {/* Nose */}
      <path
        d={isAfter ? 'M 80 78 L 78 95 L 83 95' : 'M 80 80 L 78 97 L 84 97'}
        stroke="#9A3412"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Smile */}
      <path
        d={
          isAfter
            ? 'M 68 114 Q 80 126 92 114'
            : 'M 70 114 Q 80 120 90 114'
        }
        stroke="#0F172A"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {isAfter && (
        <path d="M 72 114 Q 80 122 88 114 Z" fill="#FFFFFF" opacity="0.9" />
      )}
    </svg>
  )
}
