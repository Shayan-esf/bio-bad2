import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'

export const ALLERGY_ITEMS = [
  { id: 'gluten', label: 'گلوتن' },
  { id: 'dairy', label: 'لبنیات' },
  { id: 'nuts', label: 'آجیل' },
  { id: 'egg', label: 'تخم‌مرغ' },
  { id: 'seafood', label: 'غذای دریایی' },
  { id: 'none', label: 'هیچ‌کدوم' },
]

export default function StepFoodAllergies({
  allergies = [],
  onSelectAllergies,
  onNext,
  palette,
}) {
  const selected = Array.isArray(allergies) ? allergies : []

  const toggleAllergy = (id) => {
    try {
      beep(true, 840, 0.04, 0)
    } catch {}

    if (id === 'none') {
      onSelectAllergies(selected.includes('none') ? [] : ['none'])
      return
    }

    const withoutNone = selected.filter((item) => item !== 'none')
    if (withoutNone.includes(id)) {
      onSelectAllergies(withoutNone.filter((item) => item !== id))
    } else {
      onSelectAllergies([...withoutNone, id])
    }
  }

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
      className="w-full flex flex-col items-center justify-center text-center select-none px-2"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Cute 5 Allergen Mascots Artwork (Matching Image 22 Exactly!) */}
      <div className="relative w-full max-w-[340px] h-[190px] sm:h-[210px] flex items-end justify-center my-2">
        <svg
          viewBox="0 0 380 220"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="allgShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Shadows */}
          <ellipse cx="64" cy="208" rx="22" ry="5" fill="url(#allgShadow)" />
          <ellipse cx="126" cy="208" rx="18" ry="5" fill="url(#allgShadow)" />
          <ellipse cx="188" cy="208" rx="20" ry="5" fill="url(#allgShadow)" />
          <ellipse cx="250" cy="208" rx="22" ry="5" fill="url(#allgShadow)" />
          <ellipse cx="316" cy="208" rx="12" ry="4" fill="url(#allgShadow)" />

          {/* ======================================================== */}
          {/* 1. PINK SHRIMP (Seafood) */}
          {/* ======================================================== */}
          <g
            className="cursor-pointer transition-transform hover:scale-105"
            onClick={() => toggleAllergy('seafood')}
            style={{ transformOrigin: '64px 170px' }}
          >
            {/* Tail */}
            <path d="M 52 195 C 40 196, 38 184, 46 178 C 42 174, 46 166, 52 172" fill="#F472B6" stroke="#FB7185" strokeWidth="2" strokeLinejoin="round" />
            <path d="M 44 190 C 34 190, 32 200, 42 204" fill="#F472B6" />

            {/* Body Arc */}
            <path
              d="M 50 178
                 C 42 152, 60 134, 80 142
                 C 94 148, 92 172, 78 184
                 C 68 192, 54 186, 50 178 Z"
              fill="#FDA4AF"
              stroke="#F43F5E"
              strokeWidth="2.5"
            />
            {/* Segments */}
            <path d="M 58 144 Q 68 152 74 145" stroke="#F43F5E" strokeWidth="2" fill="none" />
            <path d="M 64 154 Q 74 162 82 156" stroke="#F43F5E" strokeWidth="2" fill="none" />
            <path d="M 68 166 Q 76 174 82 168" stroke="#F43F5E" strokeWidth="2" fill="none" />

            {/* Legs */}
            <rect x="58" y="186" width="6" height="20" rx="3" fill="#FB7185" />
            <rect x="70" y="186" width="6" height="20" rx="3" fill="#FB7185" />

            {/* Face */}
            <circle cx="56" cy="148" r="3.2" fill="#0F172A" />
            <circle cx="57" cy="146.5" r="1.1" fill="#FFFFFF" />
            <circle cx="66" cy="151" r="3.2" fill="#0F172A" />
            <circle cx="67" cy="149.5" r="1.1" fill="#FFFFFF" />
            <circle cx="51" cy="153" r="3" fill="#FB7185" opacity="0.6" />
            <circle cx="70" cy="156" r="3" fill="#FB7185" opacity="0.6" />
            <path d="M 60 154 Q 62 157 64 154" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* 2. EGG (Egg) */}
          {/* ======================================================== */}
          <g
            className="cursor-pointer transition-transform hover:scale-105"
            onClick={() => toggleAllergy('egg')}
            style={{ transformOrigin: '126px 170px' }}
          >
            {/* Feet */}
            <rect x="116" y="196" width="8" height="12" rx="4" fill="#CBD5E1" />
            <rect x="130" y="196" width="8" height="12" rx="4" fill="#CBD5E1" />

            {/* Egg Body */}
            <path
              d="M 126 142
                 C 142 142, 148 162, 148 184
                 C 148 198, 138 202, 126 202
                 C 114 202, 104 198, 104 184
                 C 104 162, 110 142, 126 142 Z"
              fill="#FFFFFF"
              stroke="#E2E8F0"
              strokeWidth="2.5"
            />

            {/* Arms */}
            <ellipse cx="102" cy="180" rx="4" ry="7" fill="#E2E8F0" />
            <ellipse cx="150" cy="180" rx="4" ry="7" fill="#E2E8F0" />

            {/* Cute Serious Face */}
            <ellipse cx="120" cy="168" rx="2.5" ry="3.5" fill="#0F172A" />
            <ellipse cx="134" cy="168" rx="2.5" ry="3.5" fill="#0F172A" />
            <line x1="124" y1="174" x2="130" y2="174" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* 3. PEANUT (Nuts) */}
          {/* ======================================================== */}
          <g
            className="cursor-pointer transition-transform hover:scale-105"
            onClick={() => toggleAllergy('nuts')}
            style={{ transformOrigin: '188px 160px' }}
          >
            {/* Feet */}
            <rect x="176" y="194" width="9" height="14" rx="4.5" fill="#D97706" />
            <rect x="193" y="194" width="9" height="14" rx="4.5" fill="#D97706" />

            {/* Peanut Shaped Body */}
            <path
              d="M 188 126
                 C 204 126, 208 142, 204 154
                 C 201 162, 205 170, 209 180
                 C 213 194, 203 200, 188 200
                 C 173 200, 163 194, 167 180
                 C 171 170, 175 162, 172 154
                 C 168 142, 172 126, 188 126 Z"
              fill="#FDE68A"
              stroke="#D97706"
              strokeWidth="2.5"
            />

            {/* Waffle/Indent Pattern */}
            <path d="M 174 142 Q 188 146 202 142" stroke="#F59E0B" strokeWidth="1.6" fill="none" opacity="0.6" />
            <path d="M 173 154 Q 188 158 203 154" stroke="#F59E0B" strokeWidth="1.6" fill="none" opacity="0.6" />
            <path d="M 172 172 Q 188 176 204 172" stroke="#F59E0B" strokeWidth="1.6" fill="none" opacity="0.6" />
            <path d="M 174 186 Q 188 190 202 186" stroke="#F59E0B" strokeWidth="1.6" fill="none" opacity="0.6" />

            {/* Peanut Eyes & Smile */}
            <circle cx="181" cy="148" r="3.2" fill="#0F172A" />
            <circle cx="182" cy="146.5" r="1.1" fill="#FFFFFF" />
            <circle cx="195" cy="148" r="3.2" fill="#0F172A" />
            <circle cx="196" cy="146.5" r="1.1" fill="#FFFFFF" />
            <path d="M 186 153 Q 188 156 190 153" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* 4. MILK CARTON (Dairy) */}
          {/* ======================================================== */}
          <g
            className="cursor-pointer transition-transform hover:scale-105"
            onClick={() => toggleAllergy('dairy')}
            style={{ transformOrigin: '250px 170px' }}
          >
            {/* Feet */}
            <rect x="238" y="196" width="8" height="12" rx="4" fill="#CBD5E1" />
            <rect x="254" y="196" width="8" height="12" rx="4" fill="#CBD5E1" />

            {/* Gable Top / Roof */}
            <polygon points="234,152 246,138 266,138 274,152" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="2" strokeLinejoin="round" />
            <rect x="248" y="134" width="16" height="5" rx="1.5" fill="#CBD5E1" />

            {/* Carton Box */}
            <rect x="230" y="150" width="42" height="48" rx="5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2.5" />

            {/* Arms */}
            <ellipse cx="226" cy="174" rx="4" ry="8" fill="#E2E8F0" />
            <ellipse cx="276" cy="174" rx="4" ry="8" fill="#E2E8F0" />

            {/* Eyes & Smile */}
            <circle cx="243" cy="168" r="2.8" fill="#0F172A" />
            <circle cx="257" cy="168" r="2.8" fill="#0F172A" />
            <path d="M 248 174 Q 250 177 252 174" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* 5. WHEAT STALK (Gluten) */}
          {/* ======================================================== */}
          <g
            className="cursor-pointer transition-transform hover:scale-105"
            onClick={() => toggleAllergy('gluten')}
            style={{ transformOrigin: '316px 150px' }}
          >
            {/* Stem */}
            <line x1="316" y1="90" x2="316" y2="204" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />

            {/* Grains / Kernels */}
            <ellipse cx="304" cy="106" rx="10" ry="16" transform="rotate(-30 304 106)" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
            <ellipse cx="328" cy="106" rx="10" ry="16" transform="rotate(30 328 106)" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />

            <ellipse cx="302" cy="132" rx="10" ry="16" transform="rotate(-30 302 132)" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
            <ellipse cx="330" cy="132" rx="10" ry="16" transform="rotate(30 330 132)" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />

            {/* Center Face Kernel */}
            <ellipse cx="316" cy="154" rx="12" ry="17" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2.5" />
            <circle cx="311" cy="151" r="2.6" fill="#0F172A" />
            <circle cx="321" cy="151" r="2.6" fill="#0F172A" />
            <path d="M 314 157 Q 316 160 318 157" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />

            <ellipse cx="302" cy="176" rx="10" ry="16" transform="rotate(-30 302 176)" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
            <ellipse cx="330" cy="176" rx="10" ry="16" transform="rotate(30 330 176)" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
          </g>
        </svg>
      </div>

      {/* 2. Sub-label Tag */}
      <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
        غذای مناسب تو
      </p>

      {/* 3. Main Question */}
      <h1 className="text-[30px] sm:text-[36px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
        حساسیت غذایی داری؟
      </h1>

      {/* 4. Subtitle */}
      <p className="text-[13px] sm:text-[14px] font-medium text-gray-400 dark:text-gray-400 m-0 mb-6 max-w-xs leading-relaxed">
        هر موردی که لازمه رو انتخاب کن.
      </p>

      {/* 5. Allergen Pill Selectors (Matching Image 22!) */}
      <div className="w-full max-w-sm flex flex-col gap-2.5 px-2">
        {/* Row 1: گلوتن, لبنیات, آجیل, تخم‌مرغ */}
        <div className="w-full grid grid-cols-4 gap-2">
          {ALLERGY_ITEMS.slice(0, 4).map((item) => {
            const isSelected = selected.includes(item.id)
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => toggleAllergy(item.id)}
                className={`py-3 px-1 rounded-2xl font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs ${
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

        {/* Row 2: غذای دریایی, هیچ‌کدوم */}
        <div className="w-full grid grid-cols-2 gap-2">
          {ALLERGY_ITEMS.slice(4).map((item) => {
            const isSelected = selected.includes(item.id)
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => toggleAllergy(item.id)}
                className={`py-3 px-2 rounded-2xl font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs ${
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

      {/* 6. Primary Action Button */}
      <div className="w-full max-w-sm mt-6 px-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleNext}
          className="w-full py-4 rounded-2xl font-black text-[15px] sm:text-[16px] text-white shadow-lg transition-all cursor-pointer"
          style={{ backgroundColor: palette?.primary || '#3B82F6' }}
        >
          ادامه
        </motion.button>
      </div>
    </motion.div>
  )
}
