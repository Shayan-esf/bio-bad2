import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'

export default function StepCommitmentImpress({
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
      {/* 1. Typography Header (Matching Screenshot 2) */}
      <div className="flex flex-col items-center mt-2 mb-2">
        <h1 className="text-[36px] sm:text-[44px] font-black text-blue-600 dark:text-blue-400 tracking-tight m-0 leading-tight">
          آماده‌ای که...
        </h1>
        <h2 className="text-[38px] sm:text-[46px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight">
          دوستات رو
        </h2>
        <h2 className="text-[38px] sm:text-[46px] font-black text-gray-400 dark:text-gray-500 tracking-tight m-0 leading-tight mb-2">
          شگفت‌زده کنی؟
        </h2>
        <p className="text-[15px] sm:text-[16px] font-bold text-gray-400 dark:text-gray-400 m-0">
          با ظاهر بهترت.
        </p>
      </div>

      {/* 2. Artwork: Mascot with Sunglasses & Scarf + Surprised Green Friend (Matching Screenshot 2) */}
      <div className="relative w-full max-w-[320px] h-[280px] sm:h-[310px] flex items-center justify-center my-2">
        <svg
          viewBox="0 0 320 320"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="impShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="mascotImpGrad" x1="120" y1="80" x2="120" y2="280" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="85%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </linearGradient>

            <linearGradient id="friendGreenGrad" x1="230" y1="130" x2="230" y2="280" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="40%" stopColor="#34D399" />
              <stop offset="90%" stopColor="#059669" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>

            <linearGradient id="scarfGrad" x1="120" y1="150" x2="120" y2="190" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
          </defs>

          {/* Shadows */}
          <ellipse cx="120" cy="296" rx="52" ry="8" fill="url(#impShadow)" />
          <ellipse cx="230" cy="296" rx="30" ry="6" fill="url(#impShadow)" />

          {/* ======================================================== */}
          {/* COOL MASCOT COMPANION (Sunglasses, Scarf, Hands on Hips) */}
          {/* ======================================================== */}
          <g id="cool-mascot" transform="translate(40, 20)">
            {/* Feet */}
            <ellipse cx="58" cy="272" rx="14" ry="8" fill="#1E40AF" />
            <ellipse cx="102" cy="272" rx="14" ry="8" fill="#1E40AF" />

            {/* Chubby Confident Body */}
            <path
              d="M 80 50
                 C 130 50, 138 120, 132 230
                 C 128 255, 110 268, 80 268
                 C 50 268, 32 255, 28 230
                 C 22 120, 30 50, 80 50 Z"
              fill="url(#mascotImpGrad)"
            />

            {/* Hands on Hips (Confident Pose) */}
            <path
              d="M 38 160
                 C 14 165, 12 210, 36 215"
              stroke="#2563EB"
              strokeWidth="14"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 122 160
                 C 146 165, 148 210, 124 215"
              stroke="#2563EB"
              strokeWidth="14"
              strokeLinecap="round"
              fill="none"
            />

            {/* Coral Pink / Warm Scarf (Matching Screenshot 2!) */}
            <g id="warm-scarf">
              {/* Scarf wrapped around neck */}
              <rect x="35" y="142" width="90" height="24" rx="12" fill="url(#scarfGrad)" />
              {/* Scarf hanging tail */}
              <rect x="88" y="160" width="22" height="34" rx="6" fill="url(#scarfGrad)" />
            </g>

            {/* Cool Smirk */}
            <path d="M 88 126 Q 96 130 102 124" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />

            {/* Round Black Sunglasses (Matching Screenshot 2!) */}
            <g id="round-sunglasses">
              {/* Bridge */}
              <path d="M 74 104 Q 80 98 86 104" stroke="#0F172A" strokeWidth="4.5" fill="none" />
              {/* Left Lens */}
              <circle cx="62" cy="108" r="17" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
              <path d="M 52 98 Q 62 108 58 116" stroke="#475569" strokeWidth="2" strokeLinecap="round" fill="none" />
              {/* Right Lens */}
              <circle cx="98" cy="108" r="17" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
              <path d="M 88 98 Q 98 108 94 116" stroke="#475569" strokeWidth="2" strokeLinecap="round" fill="none" />
              {/* Temples */}
              <path d="M 45 106 L 32 118" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>

          {/* ======================================================== */}
          {/* SURPRISED GREEN FRIEND (Arms Raised in Awe, Mouth Open) */}
          {/* ======================================================== */}
          <g id="green-friend" transform="translate(195, 120)">
            {/* Feet */}
            <ellipse cx="26" cy="172" rx="9" ry="6" fill="#047857" />
            <ellipse cx="54" cy="172" rx="9" ry="6" fill="#047857" />

            {/* Green Body */}
            <path
              d="M 40 40
                 C 68 40, 72 85, 68 155
                 C 66 168, 56 174, 40 174
                 C 24 174, 14 168, 12 155
                 C 8 85, 12 40, 40 40 Z"
              fill="url(#friendGreenGrad)"
            />

            {/* Left Arm Raised in Surprised Awe (:O) */}
            <path
              d="M 18 90
                 C 2 70, -4 46, 2 38
                 C 6 34, 12 42, 10 52
                 C 9 64, 16 80, 20 86"
              fill="#34D399"
              stroke="#059669"
              strokeWidth="1.5"
            />
            {/* Right Arm Raised in Surprised Awe (:O) */}
            <path
              d="M 62 90
                 C 78 70, 84 46, 78 38
                 C 74 34, 68 42, 70 52
                 C 71 64, 64 80, 60 86"
              fill="#34D399"
              stroke="#059669"
              strokeWidth="1.5"
            />

            {/* Amazed Wide Eyes */}
            <circle cx="28" cy="62" r="7" fill="#0F172A" />
            <circle cx="27" cy="60" r="2.5" fill="#FFFFFF" />
            <circle cx="52" cy="65" r="9" fill="#0F172A" />
            <circle cx="51" cy="63" r="3.2" fill="#FFFFFF" />

            {/* Open Surprised Mouth (:O) (Matching Screenshot 2!) */}
            <ellipse cx="38" cy="80" rx="5" ry="7.5" fill="#0F172A" />
          </g>
        </svg>
      </div>

      {/* 3. Action Buttons (Matching Screenshot 2 Exactly!) */}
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
