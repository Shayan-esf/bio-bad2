import { motion } from 'framer-motion'
import { beep } from '@app/lib/sound.js'
import { COMPANION_PALETTES } from '@domains/companion/store/companion-store.js'

export default function StepGraduationFinal({
  name = 'گردولک',
  colorKey = 'blue',
  avatarCustomization = { hairStyle: 'slick', hairColor: 'default', glasses: 'nerd' },
  onComplete,
  palette,
}) {
  const p = COMPANION_PALETTES[colorKey] || COMPANION_PALETTES.blue

  const handleFinish = () => {
    try {
      beep(true, 920, 0.08, 0)
    } catch {}
    if (onComplete) onComplete()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-between text-center select-none px-4 min-h-[580px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Typography Header (Matching Screenshot 4 Exactly!) */}
      <div className="flex flex-col items-center mt-2 mb-1">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          روز اول تو
        </p>

        <h1 className="text-[36px] sm:text-[44px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight">
          یک شروع تازه.
        </h1>

        <h1 className="text-[36px] sm:text-[44px] font-black text-blue-600 dark:text-blue-400 tracking-tight m-0 mb-2 leading-tight">
          از همین امروز.
        </h1>

        <p className="text-[14px] sm:text-[15px] font-bold text-gray-400 dark:text-gray-400 m-0">
          تو، {name} و گردول. قدم‌به‌قدم.
        </p>
      </div>

      {/* 2. Group Artwork: Meditating Coach + Customized Mascot + Meditating Brain on Cloud + Cute Heart (Matching Screenshot 4!) */}
      <div className="relative w-full max-w-[340px] h-[300px] sm:h-[330px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 340 330"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="gradShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="coachMedGrad" x1="160" y1="120" x2="160" y2="300" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="30%" stopColor="#3B82F6" />
              <stop offset="75%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>

            <linearGradient id="mascotGradFin" x1="250" y1="180" x2="250" y2="300" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={p.glow || '#60A5FA'} />
              <stop offset="35%" stopColor={p.primary || '#2563EB'} />
              <stop offset="85%" stopColor={p.secondary || '#1D4ED8'} />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </linearGradient>

            <linearGradient id="heartGrad" x1="90" y1="230" x2="90" y2="300" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="60%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#B91C1C" />
            </linearGradient>

            <linearGradient id="brainGrad" x1="90" y1="50" x2="90" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FBCFE8" />
              <stop offset="60%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#DB2777" />
            </linearGradient>
          </defs>

          {/* Shadows */}
          <ellipse cx="165" cy="304" rx="72" ry="10" fill="url(#gradShadow)" />
          <ellipse cx="255" cy="304" rx="35" ry="6" fill="url(#gradShadow)" />
          <ellipse cx="90" cy="304" rx="28" ry="5" fill="url(#gradShadow)" />

          {/* ======================================================== */}
          {/* FLOATING MEDITATING BRAIN ON CLOUD (Top Left) */}
          {/* ======================================================== */}
          <g id="meditating-brain" transform="translate(60, 45)">
            {/* White Soft Cloud */}
            <path
              d="M 12 60
                 C 2 60, -6 52, -2 42
                 C -6 32, 2 24, 12 24
                 C 16 14, 28 8, 42 12
                 C 52 4, 66 8, 70 20
                 C 80 20, 88 30, 84 40
                 C 90 50, 82 60, 72 60 Z"
              fill="#F8FAFC"
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
            {/* Pink Brain Body */}
            <ellipse cx="40" cy="24" rx="26" ry="20" fill="url(#brainGrad)" />
            {/* Brain folds & sulci */}
            <path d="M 22 20 Q 30 14 38 20 Q 44 26 38 32" stroke="#BE185D" strokeWidth="1.8" fill="none" />
            <path d="M 44 14 Q 52 20 48 28 Q 58 26 56 34" stroke="#BE185D" strokeWidth="1.8" fill="none" />
            {/* Closed Peaceful Eyes */}
            <path d="M 30 25 Q 34 29 38 25" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            <path d="M 44 25 Q 48 29 52 25" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            {/* Cute smile */}
            <path d="M 39 31 Q 41 33 43 31" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
            {/* Meditation headset with pink flower / antenna */}
            <circle cx="20" cy="14" r="3.5" fill="#F43F5E" />
            <circle cx="62" cy="14" r="3.5" fill="#38BDF8" />
          </g>

          {/* ======================================================== */}
          {/* COACH GORDOL (Sitting in Lotus Meditation / Zen Pose) */}
          {/* ======================================================== */}
          <g id="coach-lotus-meditation" transform="translate(85, 90)">
            {/* Crossed Legs (Lotus Pose) */}
            <path
              d="M 30 185
                 C 20 180, 10 195, 20 205
                 C 35 215, 80 215, 80 200
                 L 80 185 Z"
              fill="url(#coachMedGrad)"
            />
            <path
              d="M 130 185
                 C 140 180, 150 195, 140 205
                 C 125 215, 80 215, 80 200
                 L 80 185 Z"
              fill="url(#coachMedGrad)"
            />
            {/* Soles of feet facing up */}
            <ellipse cx="44" cy="200" rx="10" ry="6" fill="#1E3A8A" />
            <ellipse cx="116" cy="200" rx="10" ry="6" fill="#1E3A8A" />

            {/* Patterned Navy Shorts */}
            <path d="M 45 150 L 115 150 L 120 185 L 40 185 Z" fill="#1E293B" />

            {/* Powerful Torso */}
            <path
              d="M 80 50
                 C 125 50, 130 105, 116 155
                 L 44 155
                 C 30 105, 35 50, 80 50 Z"
              fill="url(#coachMedGrad)"
            />
            {/* Abs & Pecs */}
            <path d="M 80 85 L 80 145" stroke="#1D4ED8" strokeWidth="2.5" />
            <path d="M 68 105 Q 80 108 92 105" stroke="#1D4ED8" strokeWidth="2" fill="none" />
            <path d="M 68 125 Q 80 128 92 125" stroke="#1D4ED8" strokeWidth="2" fill="none" />

            {/* Left Arm Resting on Knee (Zen Mudra) */}
            <path
              d="M 44 70
                 C 20 95, 15 145, 32 175"
              stroke="#2563EB"
              strokeWidth="18"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="32" cy="175" r="9" fill="#1D4ED8" />

            {/* Right Arm Resting on Knee (Zen Mudra) */}
            <path
              d="M 116 70
                 C 140 95, 145 145, 128 175"
              stroke="#2563EB"
              strokeWidth="18"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="128" cy="175" r="9" fill="#1D4ED8" />

            {/* Head (Zen Eyes Closed, Peaceful Smile) */}
            <ellipse cx="80" cy="28" rx="22" ry="24" fill="url(#coachMedGrad)" />
            {/* Closed Serene Eyes */}
            <path d="M 68 28 Q 73 34 78 28" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <path d="M 82 28 Q 87 34 92 28" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            {/* Peaceful Smile */}
            <path d="M 76 38 Q 80 42 84 38" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* CUTE SMILING RED HEART (Sitting on floor next to Coach) */}
          {/* ======================================================== */}
          <g id="smiling-heart" transform="translate(68, 230)">
            {/* Heart Legs */}
            <ellipse cx="14" cy="68" rx="7" ry="4" fill="#991B1B" />
            <ellipse cx="44" cy="68" rx="7" ry="4" fill="#991B1B" />

            {/* Red Heart Body */}
            <path
              d="M 29 20
                 C 29 10, 10 0, 2 15
                 C -6 30, 15 50, 29 65
                 C 43 50, 64 30, 56 15
                 C 48 0, 29 10, 29 20 Z"
              fill="url(#heartGrad)"
            />

            {/* Cheerful Heart Eyes */}
            <ellipse cx="20" cy="30" rx="4" ry="5.5" fill="#0F172A" />
            <circle cx="21" cy="28" r="1.8" fill="#FFFFFF" />
            <ellipse cx="38" cy="30" rx="4" ry="5.5" fill="#0F172A" />
            <circle cx="39" cy="28" r="1.8" fill="#FFFFFF" />

            {/* Cute Open Heart Smile */}
            <path d="M 25 40 Q 29 45 33 40" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* CUSTOMIZED COMPANION MASCOT (Glasses & Hair - Matching Screenshot 4!) */}
          {/* ======================================================== */}
          <g id="companion-mascot-final" transform="translate(210, 140)">
            {/* Feet */}
            <ellipse cx="34" cy="154" rx="12" ry="7" fill={p.secondary || '#1E40AF'} />
            <ellipse cx="64" cy="154" rx="12" ry="7" fill={p.secondary || '#1E40AF'} />

            {/* Body */}
            <path
              d="M 49 35
                 C 86 35, 92 88, 88 136
                 C 85 150, 72 156, 49 156
                 C 26 156, 13 150, 10 136
                 C 6 88, 12 35, 49 35 Z"
              fill="url(#mascotGradFin)"
            />

            {/* Arms at sides */}
            <path d="M 12 85 C 2 95, 2 120, 12 125" stroke={p.primary || '#2563EB'} strokeWidth="10" strokeLinecap="round" fill="none" />
            <path d="M 86 85 C 96 95, 96 120, 86 125" stroke={p.primary || '#2563EB'} strokeWidth="10" strokeLinecap="round" fill="none" />

            {/* Eyes */}
            <ellipse cx="35" cy="74" rx="9" ry="12" fill="#0F172A" />
            <circle cx="38" cy="70" r="4" fill="#FFFFFF" />
            <ellipse cx="63" cy="74" rx="9" ry="12" fill="#0F172A" />
            <circle cx="66" cy="70" r="4" fill="#FFFFFF" />

            {/* Smile */}
            <path d="M 45 84 Q 49 88 53 84" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />

            {/* Hair (Slick Sweep matching Screenshot 4!) */}
            <path
              d="M 26 44
                 C 20 22, 45 10, 68 14
                 C 86 16, 92 30, 80 44
                 C 70 32, 54 28, 42 34
                 C 34 38, 28 44, 26 44 Z"
              fill={p.primary || '#2563EB'}
              stroke="#0F172A"
              strokeWidth="1.2"
            />

            {/* Nerd Glasses (Matching Screenshot 4!) */}
            <g id="nerd-glasses-final">
              <rect x="44" y="66" width="10" height="3" fill="#0F172A" />
              <rect x="22" y="58" width="25" height="24" rx="5" fill="none" stroke="#0F172A" strokeWidth="4.5" />
              <rect x="51" y="58" width="25" height="24" rx="5" fill="none" stroke="#0F172A" strokeWidth="4.5" />
            </g>
          </g>
        </svg>
      </div>

      {/* 3. Action Button: "بزن بریم" (Matching Screenshot 4 Exactly!) */}
      <div className="w-full max-w-sm px-2 pb-5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleFinish}
          className="w-full h-14 rounded-full font-black text-[17px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        >
          بزن بریم
        </motion.button>
      </div>
    </motion.div>
  )
}
