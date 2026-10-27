import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'

export default function StepCommitmentEnergy({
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
      {/* 1. Typography Header (Matching Screenshot 1) */}
      <div className="flex flex-col items-center mt-2 mb-2">
        <h1 className="text-[36px] sm:text-[44px] font-black text-blue-600 dark:text-blue-400 tracking-tight m-0 leading-tight">
          آماده‌ای که...
        </h1>
        <h2 className="text-[38px] sm:text-[46px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight">
          انرژیت رو
        </h2>
        <h2 className="text-[38px] sm:text-[46px] font-black text-gray-400 dark:text-gray-500 tracking-tight m-0 leading-tight mb-2">
          بالا ببری؟
        </h2>
        <p className="text-[15px] sm:text-[16px] font-bold text-gray-400 dark:text-gray-400 m-0">
          و اعتمادبه‌نفست رو.
        </p>
      </div>

      {/* 2. Artwork: Coach Gordol Arms Folded + Mascot Flexing Biceps in Red Sweatband (Matching Screenshot 1) */}
      <div className="relative w-full max-w-[320px] h-[280px] sm:h-[310px] flex items-center justify-center my-2">
        <svg
          viewBox="0 0 320 340"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="engShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="coachEngGrad" x1="180" y1="30" x2="180" y2="300" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="25%" stopColor="#3B82F6" />
              <stop offset="70%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>

            <linearGradient id="mascotEngGrad" x1="100" y1="170" x2="100" y2="300" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="85%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </linearGradient>
          </defs>

          {/* Shadows */}
          <ellipse cx="205" cy="316" rx="44" ry="7" fill="url(#engShadow)" />
          <ellipse cx="110" cy="316" rx="34" ry="6" fill="url(#engShadow)" />

          {/* ======================================================== */}
          {/* COACH GORDOL (Tall, Muscular, Arms Folded across chest) */}
          {/* ======================================================== */}
          <g id="coach-gordol-arms-folded" transform="translate(110, 0)">
            {/* Legs */}
            <path d="M 72 225 C 70 250, 68 285, 74 314 C 77 318, 90 318, 92 314 C 95 285, 96 250, 94 225 Z" fill="url(#coachEngGrad)" />
            <path d="M 106 225 C 104 250, 102 285, 108 314 C 111 318, 124 318, 126 314 C 129 285, 130 250, 128 225 Z" fill="url(#coachEngGrad)" />
            <ellipse cx="83" cy="314" rx="12" ry="5" fill="#1E3A8A" />
            <ellipse cx="117" cy="314" rx="12" ry="5" fill="#1E3A8A" />

            {/* Dark Patterned Navy Boxer Shorts */}
            <path d="M 64 195 L 136 195 L 132 235 L 105 235 L 68 235 Z" fill="#1E293B" />

            {/* Muscular Torso & Abs */}
            <path
              d="M 98 100
                 C 140 100, 146 148, 134 198
                 L 66 198
                 C 54 148, 60 100, 98 100 Z"
              fill="url(#coachEngGrad)"
            />
            {/* Ab cut lines */}
            <path d="M 100 135 L 100 188" stroke="#1D4ED8" strokeWidth="2.5" />
            <path d="M 88 152 Q 100 156 112 152" stroke="#1D4ED8" strokeWidth="2" fill="none" />
            <path d="M 88 170 Q 100 174 112 170" stroke="#1D4ED8" strokeWidth="2" fill="none" />

            {/* Arms Folded Across Chest */}
            <path
              d="M 52 118
                 C 42 142, 60 162, 98 162
                 C 136 162, 154 142, 144 118
                 C 134 125, 120 134, 98 134
                 C 76 134, 62 125, 52 118 Z"
              fill="#2563EB"
            />
            <path d="M 65 142 C 85 152, 115 152, 135 142" stroke="#1D4ED8" strokeWidth="4" strokeLinecap="round" />

            {/* Head & Neck */}
            <ellipse cx="100" cy="76" rx="22" ry="24" fill="url(#coachEngGrad)" />
            {/* Friendly Confident Eyes */}
            <circle cx="92" cy="74" r="3.8" fill="#0F172A" />
            <circle cx="93.5" cy="72.5" r="1.3" fill="#FFFFFF" />
            <circle cx="108" cy="74" r="3.8" fill="#0F172A" />
            <circle cx="109.5" cy="72.5" r="1.3" fill="#FFFFFF" />
            {/* Smirk */}
            <path d="M 96 84 Q 100 87 106 84" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* MASCOT COMPANION (In front, flexing biceps, red headband!) */}
          {/* ======================================================== */}
          <g id="mascot-flexing" transform="translate(60, 140)">
            {/* Feet */}
            <ellipse cx="38" cy="174" rx="12" ry="7" fill="#1E40AF" />
            <ellipse cx="68" cy="174" rx="12" ry="7" fill="#1E40AF" />

            {/* Chubby Body */}
            <path
              d="M 53 45
                 C 90 45, 96 100, 92 152
                 C 89 168, 76 175, 53 175
                 C 30 175, 17 168, 14 152
                 C 10 100, 16 45, 53 45 Z"
              fill="url(#mascotEngGrad)"
            />

            {/* Red Sweatband / Headband on forehead (Matching Screenshot 1!) */}
            <rect x="23" y="52" width="60" height="13" rx="6.5" fill="#EF4444" />
            <path d="M 23 58 L 83 58" stroke="#DC2626" strokeWidth="1.5" />

            {/* Determined / Energetic Eyes */}
            <ellipse cx="41" cy="85" rx="8" ry="10" fill="#0F172A" />
            <circle cx="44" cy="82" r="3.5" fill="#FFFFFF" />
            <ellipse cx="65" cy="85" rx="8" ry="10" fill="#0F172A" />
            <circle cx="68" cy="82" r="3.5" fill="#FFFFFF" />

            {/* Determined eyebrows */}
            <path d="M 33 72 L 48 76" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 73 72 L 58 76" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />

            {/* Cute determined mouth */}
            <path d="M 50 94 Q 53 98 56 94" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />

            {/* Left Arm Flexing Bicep upward (Matching Screenshot 1!) */}
            <path
              d="M 20 115
                 C 0 115, -6 85, 2 72
                 C 6 65, 14 74, 10 82
                 C 8 92, 14 105, 22 105"
              fill="#2563EB"
              stroke="#1D4ED8"
              strokeWidth="2"
            />
            {/* Little Fist */}
            <circle cx="7" cy="72" r="7" fill="#1D4ED8" />

            {/* Right Arm Flexing Bicep upward (Matching Screenshot 1!) */}
            <path
              d="M 86 115
                 C 106 115, 112 85, 104 72
                 C 100 65, 92 74, 96 82
                 C 98 92, 92 105, 84 105"
              fill="#2563EB"
              stroke="#1D4ED8"
              strokeWidth="2"
            />
            {/* Little Fist */}
            <circle cx="99" cy="72" r="7" fill="#1D4ED8" />
          </g>
        </svg>
      </div>

      {/* 3. Action Buttons (Matching Screenshot 1 Exactly!) */}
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
