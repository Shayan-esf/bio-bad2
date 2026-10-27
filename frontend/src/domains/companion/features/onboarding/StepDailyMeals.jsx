import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'
import { getCharacterMorph } from '../../lib/character-morphs.js'

export const MEAL_OPTIONS = [
  { id: '1-2', label: '۱ تا ۲' },
  { id: '3', label: '۳' },
  { id: '4-5', label: '۴ تا ۵' },
  { id: 'irregular', label: 'نامنظمه' },
]

export default function StepDailyMeals({
  dailyMeals = '3',
  onSelectMeals,
  name = 'گردولک',
  gender = null,
  palette,
}) {
  const morph = getCharacterMorph(name)
  const isFemale = gender === 'female'

  const handleSelect = (id) => {
    onSelectMeals(id)
    try {
      beep(true, 860, 0.04, 0)
    } catch {}
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-center text-center select-none px-2"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Duo Visual: Coach Gordol & Companion Both Holding Food Bowls (Matching Image 21!) */}
      <div className="relative w-full max-w-[280px] h-[240px] sm:h-[260px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 340 370"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="mealShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="mealCoachGrad" x1="170" y1="50" x2="170" y2="350" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="25%" stopColor="#3B82F6" />
              <stop offset="70%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>

            <linearGradient id="mealCompGrad" x1="100" y1="200" x2="100" y2="360" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="85%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </linearGradient>

            <linearGradient id="mealShortsGrad" x1="180" y1="180" x2="180" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="70%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>

          {/* Shadows */}
          <ellipse cx="195" cy="354" rx="70" ry="11" fill="url(#mealShadow)" />
          <ellipse cx="118" cy="354" rx="35" ry="8" fill="url(#mealShadow)" />

          {/* ======================================================== */}
          {/* COACH GORDOL (Holding Big White Bowl with Both Hands) */}
          {/* ======================================================== */}
          <g id="coach-meal">
            {/* Legs */}
            <path d="M 168 238 C 164 265, 160 310, 166 348 C 168 354, 180 354, 182 348 C 186 310, 186 265, 184 238 Z" fill="url(#mealCoachGrad)" />
            <ellipse cx="172" cy="352" rx="14" ry="7" fill="#1E3A8A" />

            <path d="M 206 238 C 204 265, 204 310, 210 348 C 212 354, 224 354, 226 348 C 230 310, 228 265, 222 238 Z" fill="url(#mealCoachGrad)" />
            <ellipse cx="220" cy="352" rx="14" ry="7" fill="#1E3A8A" />

            {/* Shorts */}
            <path d="M 158 200 C 154 220, 152 242, 178 242 C 188 242, 192 232, 195 226 C 198 232, 202 242, 212 242 C 238 242, 236 220, 232 200 Z" fill="url(#mealShortsGrad)" />
            <path d="M 158 202 Q 195 208 232 202" stroke="#475569" strokeWidth="2.5" fill="none" />

            {/* Torso */}
            <path d="M 154 110 C 132 145, 140 200, 195 202 C 250 200, 258 145, 236 110 C 224 82, 166 82, 154 110 Z" fill="url(#mealCoachGrad)" />
            <path d="M 164 138 Q 195 150 226 138" stroke="#1E40AF" strokeWidth="2.5" fill="none" />

            {/* Arms holding the bowl */}
            <path d="M 154 114 C 136 130, 134 165, 164 180" stroke="#1D4ED8" strokeWidth="16" strokeLinecap="round" fill="none" />
            <path d="M 236 114 C 254 130, 256 165, 226 180" stroke="#1D4ED8" strokeWidth="16" strokeLinecap="round" fill="none" />

            {/* Coach White Salad Bowl */}
            <g transform="translate(162, 162)">
              <ellipse cx="33" cy="18" rx="28" ry="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
              {/* Colorful Salad inside */}
              <ellipse cx="33" cy="14" rx="25" ry="9" fill="#22C55E" />
              <circle cx="24" cy="12" r="4.5" fill="#EF4444" />
              <circle cx="34" cy="10" r="4.5" fill="#F59E0B" />
              <circle cx="43" cy="12" r="4.5" fill="#10B981" />
              <circle cx="30" cy="15" r="3.5" fill="#F97316" />
            </g>

            {/* Coach Head */}
            <ellipse cx="195" cy="74" rx="26" ry="28" fill="url(#mealCoachGrad)" />
            <ellipse cx="195" cy="78" rx="16" ry="14" fill="#93C5FD" />
            <ellipse cx="187" cy="76" rx="4.5" ry="6" fill="#0F172A" />
            <circle cx="188" cy="74" r="1.6" fill="#FFFFFF" />
            <ellipse cx="203" cy="76" rx="4.5" ry="6" fill="#0F172A" />
            <circle cx="204" cy="74" r="1.6" fill="#FFFFFF" />
            <path d="M 191 85 Q 195 89 199 85" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* COMPANION MASCOT (Holding Little Bowl Matching Coach!) */}
          {/* ======================================================== */}
          <g id="comp-meal" transform={`scale(${morph.scaleX}, ${morph.scaleY})`} style={{ transformOrigin: '118px 290px' }}>
            {/* Feet */}
            <ellipse cx="106" cy="346" rx="12" ry="10" fill="#1D4ED8" />
            <ellipse cx="130" cy="346" rx="12" ry="10" fill="#1D4ED8" />

            {/* Body */}
            <path
              d="M 118 225
                 C 142 225, 150 245, 150 275
                 C 150 295, 146 312, 152 334
                 C 156 348, 145 354, 118 354
                 C 91 354, 80 348, 84 334
                 C 90 312, 86 295, 86 275
                 C 86 245, 94 225, 118 225 Z"
              fill="url(#mealCompGrad)"
            />

            {/* Rosy Cheeks */}
            {morph.cheeks && (
              <g opacity="0.45">
                <circle cx="98" cy="276" r="4.5" fill="#F472B6" />
                <circle cx="138" cy="276" r="4.5" fill="#F472B6" />
              </g>
            )}

            {/* Female Bow if isFemale */}
            {isFemale && (
              <g transform="translate(142, 230) scale(0.6) rotate(16)">
                <path d="M 0 0 C -15 -15, -22 5, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                <path d="M 0 0 C 15 -15, 22 5, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                <circle cx="0" cy="2" r="3.5" fill="#E11D48" />
              </g>
            )}

            {/* Eyes */}
            <ellipse cx="108" cy="264" rx="7" ry="9" fill="#0F172A" />
            <circle cx="110" cy="261" r="2.2" fill="#FFFFFF" />
            <ellipse cx="128" cy="264" rx="7" ry="9" fill="#0F172A" />
            <circle cx="130" cy="261" r="2.2" fill="#FFFFFF" />

            {/* Female Lashes */}
            {isFemale && (
              <g stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" fill="none">
                <path d="M 101 258 Q 97 254 95 257" />
                <path d="M 135 258 Q 139 254 141 257" />
              </g>
            )}

            {/* Smile */}
            <path d="M 115 277 Q 118 281 121 277" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />

            {/* Little Hands Holding Little White Bowl */}
            <path d="M 94 285 C 92 298, 102 308, 110 306" stroke="#1D4ED8" strokeWidth="6" strokeLinecap="round" fill="none" />
            <path d="M 142 285 C 144 298, 134 308, 126 306" stroke="#1D4ED8" strokeWidth="6" strokeLinecap="round" fill="none" />

            {/* Mini White Bowl */}
            <g transform="translate(104, 292)">
              <ellipse cx="14" cy="11" rx="16" ry="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
              <ellipse cx="14" cy="9" rx="14" ry="6" fill="#22C55E" />
              <circle cx="10" cy="8" r="2.5" fill="#EF4444" />
              <circle cx="15" cy="7" r="2.5" fill="#F59E0B" />
              <circle cx="19" cy="8" r="2.5" fill="#10B981" />
            </g>
          </g>
        </svg>
      </div>

      {/* 2. Sub-label Tag */}
      <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
        برنامۀ غذایی
      </p>

      {/* 3. Main Question */}
      <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
        روزی چند وعده غذا می‌خوری؟
      </h1>

      {/* 4. Subtitle */}
      <p className="text-[13px] sm:text-[14px] font-medium text-gray-400 dark:text-gray-400 m-0 mb-5 max-w-xs leading-relaxed">
        برنامه غذایت رو به همین تعداد وعده می‌چینیم.
      </p>

      {/* 5. Pill Selectors Container (Matching Image 21!) */}
      <div className="w-full max-w-sm flex items-center justify-center gap-2.5 px-2">
        {MEAL_OPTIONS.map((item) => {
          const isSelected = dailyMeals === item.id
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => handleSelect(item.id)}
              className={`flex-1 py-3 px-2 rounded-2xl font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs ${
                isSelected
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
                  : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
              }`}
            >
              {item.label}
            </motion.button>
          )
        })}
      </div>
    </motion.div>
  )
}
