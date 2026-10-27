import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'

export default function StepCommitmentHealthy({
  name = 'گردولک',
  onNext,
  palette,
}) {
  const handleReady = () => {
    try {
      beep(true, 880, 0.05, 0)
    } catch {}
    if (onNext) onNext()
  }

  const handleHesitant = () => {
    try {
      beep(true, 620, 0.04, 0)
    } catch {}
    if (onNext) onNext()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 min-h-[560px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Typography Header (Matching Screenshot 3) */}
      <div className="flex flex-col items-center mt-2 mb-2">
        <h1 className="text-[36px] sm:text-[44px] font-black text-blue-600 dark:text-blue-400 tracking-tight m-0 leading-tight">
          آماده‌ای که...
        </h1>
        <h2 className="text-[38px] sm:text-[46px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight">
          زندگی روشن‌تر
        </h2>
        <h2 className="text-[38px] sm:text-[46px] font-black text-gray-400 dark:text-gray-500 tracking-tight m-0 leading-tight mb-2">
          شروع کنی؟
        </h2>
        <p className="text-[15px] sm:text-[16px] font-bold text-gray-400 dark:text-gray-400 m-0">
          یه زندگی سالم‌تر.
        </p>
      </div>

      {/* 2. Artwork: Sun Rising, Mascot with Water Bottle & Green Apple (Matching Screenshot 3) */}
      <div className="relative w-full max-w-[320px] h-[280px] sm:h-[310px] flex items-center justify-center my-2">
        <svg
          viewBox="0 0 320 320"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="hlthShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="sunGrad" x1="190" y1="50" x2="190" y2="170" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="60%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>

            <linearGradient id="mascotHlthGrad" x1="150" y1="120" x2="150" y2="300" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="85%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </linearGradient>

            <linearGradient id="bottleGrad" x1="85" y1="180" x2="85" y2="230" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>

            <linearGradient id="appleGrad" x1="210" y1="260" x2="210" y2="290" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#86EFAC" />
              <stop offset="100%" stopColor="#22C55E" />
            </linearGradient>
          </defs>

          {/* Shadows */}
          <ellipse cx="150" cy="298" rx="55" ry="8" fill="url(#hlthShadow)" />
          <ellipse cx="212" cy="298" rx="14" ry="4" fill="url(#hlthShadow)" />

          {/* ======================================================== */}
          {/* WARM YELLOW / GOLDEN SUN IN BACKGROUND (Matching Screenshot 3) */}
          {/* ======================================================== */}
          <circle cx="195" cy="115" r="52" fill="url(#sunGrad)" opacity="0.95" />

          {/* ======================================================== */}
          {/* CUTE HEALTHY MASCOT (Holding Water Bottle) */}
          {/* ======================================================== */}
          <g id="healthy-mascot" transform="translate(100, 50)">
            {/* Feet */}
            <ellipse cx="32" cy="242" rx="13" ry="8" fill="#1E40AF" />
            <ellipse cx="68" cy="242" rx="13" ry="8" fill="#1E40AF" />

            {/* Chubby Body */}
            <path
              d="M 50 70
                 C 92 70, 98 135, 94 220
                 C 91 238, 78 244, 50 244
                 C 22 244, 9 238, 6 220
                 C 2 135, 8 70, 50 70 Z"
              fill="url(#mascotHlthGrad)"
            />

            {/* Left Arm (Relaxed at side) */}
            <path d="M 88 175 C 98 185, 100 215, 90 220" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" fill="none" />

            {/* Right Arm Reaching up holding Sports Water Bottle (Matching Screenshot 3!) */}
            <path
              d="M 12 165
                 C -12 170, -22 155, -20 138"
              stroke="#2563EB"
              strokeWidth="14"
              strokeLinecap="round"
              fill="none"
            />

            {/* Blue Sports Water Bottle */}
            <g id="water-bottle" transform="translate(-32, 115)">
              {/* Bottle Cap */}
              <rect x="7" y="0" width="8" height="6" rx="2" fill="#1E40AF" />
              {/* Bottle Neck */}
              <rect x="5" y="6" width="12" height="4" rx="1" fill="#3B82F6" />
              {/* Bottle Main Body */}
              <rect x="2" y="10" width="18" height="36" rx="5" fill="url(#bottleGrad)" stroke="#1D4ED8" strokeWidth="1" />
              {/* Grip ridges */}
              <line x1="5" y1="20" x2="17" y2="20" stroke="#1D4ED8" strokeWidth="1.5" />
              <line x1="5" y1="26" x2="17" y2="26" stroke="#1D4ED8" strokeWidth="1.5" />
              {/* Hand holding bottle */}
              <circle cx="11" cy="24" r="7" fill="#1D4ED8" />
            </g>

            {/* Big Gentle Friendly Eyes */}
            <ellipse cx="32" cy="118" rx="12" ry="15" fill="#0F172A" />
            <circle cx="36" cy="112" r="5" fill="#FFFFFF" />
            <ellipse cx="68" cy="118" rx="12" ry="15" fill="#0F172A" />
            <circle cx="72" cy="112" r="5" fill="#FFFFFF" />

            {/* Sweet Content Smile */}
            <path d="M 45 130 Q 50 135 55 130" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* FRESH GREEN APPLE SITTING ON GROUND (Matching Screenshot 3) */}
          {/* ======================================================== */}
          <g id="green-apple" transform="translate(202, 274)">
            {/* Apple Body */}
            <circle cx="12" cy="12" r="11" fill="url(#appleGrad)" />
            {/* Indent at top */}
            <path d="M 9 2 Q 12 5 15 2" stroke="#16A34A" strokeWidth="1.5" fill="none" />
            {/* Tiny Stem */}
            <path d="M 12 3 Q 14 0 16 -1" stroke="#78350F" strokeWidth="2" strokeLinecap="round" fill="none" />
            {/* Little Leaf */}
            <ellipse cx="16" cy="1" rx="3.5" ry="2" fill="#4ADE80" transform="rotate(-30 16 1)" />
          </g>
        </svg>
      </div>

      {/* 3. Action Buttons (Matching Screenshot 3 Exactly!) */}
      <div className="w-full max-w-sm flex flex-col items-center gap-3 px-2 pb-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleReady}
          className="w-full h-14 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        >
          آره، آماده‌م
        </motion.button>

        <button
          type="button"
          onClick={handleHesitant}
          className="text-[14px] font-bold text-blue-600 dark:text-blue-400 hover:opacity-80 transition-opacity cursor-pointer py-1"
        >
          نه، واقعاً
        </button>
      </div>
    </motion.div>
  )
}
