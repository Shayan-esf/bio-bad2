import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'
import { getCharacterMorph } from '../../lib/character-morphs.js'

export const INTENSITY_OPTIONS = [
  {
    id: 'light',
    label: 'ملایم، برای شروع',
    desc: 'بدون خستگی شدید، تمرکز روی فرم و عادت',
  },
  {
    id: 'moderate',
    label: 'یه کم عرق کنم',
    desc: 'ریتم متعادل و بالا رفتن ضربان قلب',
  },
  {
    id: 'challenging',
    label: 'یه کم چالشی',
    desc: 'فشار هدفمند روی عضلات و چالش واقعی',
  },
]

export default function StepIntensity({
  workoutIntensity = 'challenging',
  onSelectIntensity,
  name = 'گردولک',
  gender = null,
  palette,
}) {
  const morph = getCharacterMorph(name)
  const isFemale = gender === 'female'

  const handleSelect = (id) => {
    onSelectIntensity(id)
    try {
      beep(true, 880, 0.05, 0)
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
      {/* 1. Character with Red Terrycloth Headband & Determined Look */}
      <div className="relative w-full max-w-[240px] h-[220px] sm:h-[240px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 260 260"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="intenShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="intenCompGrad" x1="130" y1="40" x2="130" y2="240" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="85%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.8" />
            </linearGradient>

            {/* Red Terrycloth Headband Texture */}
            <linearGradient id="headbandGrad" x1="60" y1="75" x2="200" y2="75" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#DC2626" />
              <stop offset="50%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#B91C1C" />
            </linearGradient>
          </defs>

          {/* Floor Shadow */}
          <ellipse cx="130" cy="245" rx="55" ry="10" fill="url(#intenShadow)" />

          {/* Mascot Body */}
          <g transform={`scale(${morph.scaleX}, ${morph.scaleY})`} style={{ transformOrigin: '130px 180px' }}>
            {/* Feet */}
            <ellipse cx="108" cy="235" rx="15" ry="12" fill="#1D4ED8" />
            <ellipse cx="152" cy="235" rx="15" ry="12" fill="#1D4ED8" />

            {/* Body Blob */}
            <path
              d="M 130 50
                 C 165 50, 185 75, 185 115
                 C 185 150, 180 180, 190 215
                 C 195 235, 178 244, 130 244
                 C 82 244, 65 235, 70 215
                 C 80 180, 75 150, 75 115
                 C 75 75, 95 50, 130 50 Z"
              fill="url(#intenCompGrad)"
            />

            {/* Arms at sides */}
            <path d="M 78 140 C 66 160, 68 190, 80 205" stroke="#1D4ED8" strokeWidth="9" strokeLinecap="round" fill="none" />
            <path d="M 182 140 C 194 160, 192 190, 180 205" stroke="#1D4ED8" strokeWidth="9" strokeLinecap="round" fill="none" />

            {/* Red Terrycloth Headband across Forehead (Matching Image 2!) */}
            <g id="red-headband">
              <rect
                x="68"
                y="70"
                width="124"
                height="22"
                rx="11"
                fill="url(#headbandGrad)"
                stroke="#991B1B"
                strokeWidth="1.5"
                filter="drop-shadow(0 2px 4px rgba(185,28,28,0.4))"
              />
              {/* Subtle terrycloth texture ribs */}
              <line x1="85" y1="73" x2="85" y2="89" stroke="#FCA5A5" strokeWidth="1.2" opacity="0.6" />
              <line x1="105" y1="73" x2="105" y2="89" stroke="#FCA5A5" strokeWidth="1.2" opacity="0.6" />
              <line x1="130" y1="73" x2="130" y2="89" stroke="#FCA5A5" strokeWidth="1.2" opacity="0.6" />
              <line x1="155" y1="73" x2="155" y2="89" stroke="#FCA5A5" strokeWidth="1.2" opacity="0.6" />
              <line x1="175" y1="73" x2="175" y2="89" stroke="#FCA5A5" strokeWidth="1.2" opacity="0.6" />
            </g>

            {/* Feminine Pink Bow on Side if Female */}
            {isFemale && (
              <g transform="translate(182, 65) scale(0.65) rotate(20)">
                <path d="M 0 0 C -15 -15, -22 5, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                <path d="M 0 0 C 15 -15, 22 5, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                <circle cx="0" cy="2" r="3.5" fill="#E11D48" />
              </g>
            )}

            {/* Determined Eyebrows & Eyes (Matching Image 2!) */}
            {/* Left Eye (Viewer's left) - angled determined eyebrow */}
            <path d="M 94 104 Q 108 108 120 114" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="110" cy="124" rx="10" ry="12" fill="#FFFFFF" />
            <ellipse cx="108" cy="122" rx="7" ry="8.5" fill="#0F172A" />
            <circle cx="109" cy="120" r="2.2" fill="#FFFFFF" />

            {/* Right Eye (Viewer's right) - angled determined eyebrow */}
            <path d="M 166 104 Q 152 108 140 114" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="150" cy="124" rx="10" ry="12" fill="#FFFFFF" />
            <ellipse cx="152" cy="122" rx="7" ry="8.5" fill="#0F172A" />
            <circle cx="151" cy="120" r="2.2" fill="#FFFFFF" />

            {/* Female Lashes */}
            {isFemale && (
              <g stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none">
                <path d="M 98 116 Q 94 112 92 115" />
                <path d="M 162 116 Q 166 112 168 115" />
              </g>
            )}

            {/* Confident Determined Smirk Mouth */}
            <path
              d="M 124 136 Q 130 141 138 135"
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </svg>
      </div>

      {/* 2. Sub-label Tag */}
      <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
        شدت تمرین
      </p>

      {/* 3. Main Question */}
      <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-5 leading-tight">
        تمرینت چقدر سنگین باشه؟
      </h1>

      {/* 4. Options Pill Grid (Matching Image 2 Exactly) */}
      <div className="w-full max-w-sm flex flex-col items-center gap-2.5">
        {/* Row 1: ملایم، برای شروع | یه کم عرق کنم */}
        <div className="flex items-center justify-center gap-2.5 w-full">
          {/* ملایم، برای شروع */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSelect('light')}
            className={`flex-1 py-3.5 px-3 rounded-3xl font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs leading-snug flex items-center justify-center ${
              workoutIntensity === 'light'
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
                : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
            }`}
          >
            ملایم، برای شروع
          </motion.button>

          {/* یه کم عرق کنم */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSelect('moderate')}
            className={`flex-1 py-3.5 px-3 rounded-3xl font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs leading-snug flex items-center justify-center ${
              workoutIntensity === 'moderate'
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
                : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
            }`}
          >
            یه کم عرق کنم
          </motion.button>
        </div>

        {/* Row 2: یه کم چالشی (Centered Black Button) */}
        <div className="w-full flex items-center justify-center">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSelect('challenging')}
            className={`w-full max-w-[200px] py-3.5 px-4 rounded-3xl font-black text-[14px] sm:text-[15px] transition-all cursor-pointer shadow-xs leading-snug flex items-center justify-center ${
              workoutIntensity === 'challenging'
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-md'
                : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
            }`}
          >
            یه کم چالشی
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}
