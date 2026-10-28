import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'

export const DIET_OPTIONS = [
  { id: 'regular', label: 'معمولی' },
  { id: 'high_protein', label: 'پروتئین بالا' },
  { id: 'keto', label: 'کتوژنیک' },
  { id: 'fasting', label: 'فستینگ (ناشتایی)' },
  { id: 'vegetarian', label: 'گیاه‌خواری' },
  { id: 'low_carb', label: 'کم‌کربوهیدرات' },
]

export default function StepDietStyle({
  dietPreference = 'regular',
  onSelectDiet,
  onNext,
  palette,
}) {
  const handleSelect = (id) => {
    onSelectDiet(id)
    try {
      beep(true, 860, 0.04, 0)
    } catch {}
    if (onNext) {
      setTimeout(() => onNext(), 220)
    }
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
      {/* 1. Chef Coach Gordol Holding Frying Pan with Smiling Fried Egg (Matching Image 23!) */}
      <div className="relative w-full max-w-[280px] h-[240px] sm:h-[260px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 320 370"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="chefShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="chefCoachGrad" x1="160" y1="70" x2="160" y2="350" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="25%" stopColor="#3B82F6" />
              <stop offset="70%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>

            <linearGradient id="chefShortsGrad" x1="160" y1="180" x2="160" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="70%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>

          {/* Shadow */}
          <ellipse cx="160" cy="354" rx="72" ry="11" fill="url(#chefShadow)" />

          {/* ======================================================== */}
          {/* CHEF GORDOL */}
          {/* ======================================================== */}
          {/* Legs */}
          <path d="M 132 238 C 128 265, 124 310, 130 348 C 132 354, 144 354, 146 348 C 150 310, 150 265, 148 238 Z" fill="url(#chefCoachGrad)" />
          <ellipse cx="136" cy="352" rx="14" ry="7" fill="#1E3A8A" />

          <path d="M 172 238 C 170 265, 170 310, 176 348 C 178 354, 190 354, 192 348 C 196 310, 194 265, 188 238 Z" fill="url(#chefCoachGrad)" />
          <ellipse cx="186" cy="352" rx="14" ry="7" fill="#1E3A8A" />

          {/* Shorts */}
          <path d="M 122 200 C 118 220, 116 242, 142 242 C 152 242, 156 232, 160 226 C 164 232, 168 242, 178 242 C 204 242, 202 220, 198 200 Z" fill="url(#chefShortsGrad)" />
          <path d="M 122 202 Q 160 208 198 202" stroke="#475569" strokeWidth="2.5" fill="none" />

          {/* Torso & Abs */}
          <path d="M 118 110 C 96 145, 104 200, 160 202 C 216 200, 224 145, 202 110 C 190 82, 130 82, 118 110 Z" fill="url(#chefCoachGrad)" />
          <path d="M 128 138 Q 160 150 192 138" stroke="#1E40AF" strokeWidth="2.5" fill="none" />
          <line x1="160" y1="140" x2="160" y2="190" stroke="#1E40AF" strokeWidth="2.5" />

          {/* Left Arm hanging relaxed */}
          <path d="M 204 114 C 220 134, 222 170, 206 195" stroke="#1D4ED8" strokeWidth="18" strokeLinecap="round" fill="none" />

          {/* Right Arm forward holding pan handle */}
          <path d="M 116 114 C 98 132, 104 162, 136 172" stroke="#1D4ED8" strokeWidth="18" strokeLinecap="round" fill="none" />

          {/* Frying Pan & Cute Sunny-side-up Egg */}
          <g transform="translate(132, 156)">
            {/* Pan Handle */}
            <path d="M 2 16 L 24 16" stroke="#334155" strokeWidth="7" strokeLinecap="round" />

            {/* Pan Body */}
            <ellipse cx="44" cy="16" rx="26" ry="12" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
            <ellipse cx="44" cy="15" rx="23" ry="10" fill="#334155" />

            {/* Egg White */}
            <ellipse cx="44" cy="15" rx="16" ry="7" fill="#FFFFFF" />

            {/* Egg Yolk (Smiling) */}
            <circle cx="44" cy="14" r="5" fill="#FBBF24" />
            <circle cx="42.5" cy="13.2" r="0.9" fill="#0F172A" />
            <circle cx="45.5" cy="13.2" r="0.9" fill="#0F172A" />
            <path d="M 43 15 Q 44 16 45 15" stroke="#0F172A" strokeWidth="0.8" strokeLinecap="round" />
          </g>

          {/* Head */}
          <ellipse cx="160" cy="74" rx="26" ry="28" fill="url(#chefCoachGrad)" />
          <ellipse cx="160" cy="78" rx="16" ry="14" fill="#93C5FD" />
          <ellipse cx="152" cy="76" rx="4.5" ry="6" fill="#0F172A" />
          <circle cx="153" cy="74" r="1.6" fill="#FFFFFF" />
          <ellipse cx="168" cy="76" rx="4.5" ry="6" fill="#0F172A" />
          <circle cx="169" cy="74" r="1.6" fill="#FFFFFF" />
          <path d="M 156 85 Q 160 89 164 85" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />

          {/* ======================================================== */}
          {/* CHEF TOQUE / HAT */}
          {/* ======================================================== */}
          <g id="chef-hat">
            {/* Hat Band */}
            <rect x="144" y="44" width="32" height="10" rx="3" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />

            {/* Hat Puffs */}
            <path
              d="M 144 45
                 C 134 40, 132 20, 146 16
                 C 148 4, 172 4, 174 16
                 C 188 20, 186 40, 176 45 Z"
              fill="#FFFFFF"
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
            {/* Soft pleat folds */}
            <path d="M 152 44 C 151 28, 154 20, 158 14" stroke="#F1F5F9" strokeWidth="2" fill="none" />
            <path d="M 168 44 C 169 28, 166 20, 162 14" stroke="#F1F5F9" strokeWidth="2" fill="none" />
          </g>
        </svg>
      </div>

      {/* 2. Sub-label Tag */}
      <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
        سبک غذایی
      </p>

      {/* 3. Main Question */}
      <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
        رژیم یا سبک خاصی داری؟
      </h1>

      {/* 4. Subtitle */}
      <p className="text-[13px] sm:text-[14px] font-medium text-gray-400 dark:text-gray-400 m-0 mb-5 max-w-xs leading-relaxed">
        اگه نه، «معمولی» رو بزن.
      </p>

      {/* 5. Diet Options (Clean Pills/Grid) */}
      <div className="w-full max-w-sm flex flex-col gap-2 px-2">
        <div className="w-full grid grid-cols-2 gap-2">
          {DIET_OPTIONS.slice(0, 2).map((item) => {
            const isSelected = dietPreference === item.id
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => handleSelect(item.id)}
                className={`py-3.5 px-3 rounded-2xl font-black text-[14px] transition-all cursor-pointer shadow-xs ${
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

        <div className="w-full grid grid-cols-3 gap-2">
          {DIET_OPTIONS.slice(2).map((item) => {
            const isSelected = dietPreference === item.id
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => handleSelect(item.id)}
                className={`py-3 px-2 rounded-2xl font-black text-[13px] transition-all cursor-pointer shadow-xs ${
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
      </div>
    </motion.div>
  )
}
