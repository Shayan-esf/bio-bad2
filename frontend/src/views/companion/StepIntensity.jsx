import { motion } from 'framer-motion'
import { beep } from '@app/lib/sound.js'
import { getCharacterMorph } from '@domains/companion/lib/character-morphs.js'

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
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#0F172A" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="intenCompGrad" x1="130" y1="40" x2="130" y2="240" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="85%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </linearGradient>

            {/* Red Terrycloth Headband (Challenging) */}
            <linearGradient id="headbandRedGrad" x1="60" y1="75" x2="200" y2="75" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#DC2626" />
              <stop offset="50%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#B91C1C" />
            </linearGradient>

            {/* Energetic Orange Headband (Moderate) */}
            <linearGradient id="headbandOrangeGrad" x1="60" y1="75" x2="200" y2="75" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EA580C" />
              <stop offset="50%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#C2410C" />
            </linearGradient>

            {/* Gentle Cyan Headband (Light) */}
            <linearGradient id="headbandCyanGrad" x1="60" y1="75" x2="200" y2="75" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0369A1" />
            </linearGradient>

            {/* Specular Head Highlight */}
            <radialGradient id="intenHeadHighlight" cx="130" cy="80" r="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Floor Shadow */}
          <ellipse cx="130" cy="245" rx="58" ry="11" fill="url(#intenShadow)" />

          {/* Dynamic Reactive Mascot Body */}
          <motion.g
            key={workoutIntensity}
            initial={{ scale: 0.94, y: 3 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 22 }}
            transform={`scale(${morph.scaleX}, ${morph.scaleY})`}
            style={{ transformOrigin: '130px 180px' }}
          >
            {/* Feet */}
            <ellipse cx="106" cy="235" rx="16" ry="12" fill="#1D4ED8" />
            <ellipse cx="154" cy="235" rx="16" ry="12" fill="#1D4ED8" />

            {/* 3D Pear Body */}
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

            {/* Specular Highlight */}
            <ellipse cx="130" cy="82" rx="36" ry="24" fill="url(#intenHeadHighlight)" />

            {/* Rosy Cheeks */}
            <g opacity={workoutIntensity === 'challenging' ? 0.75 : workoutIntensity === 'moderate' ? 0.6 : 0.45}>
              <circle cx="94" cy="136" r={workoutIntensity === 'challenging' ? 6 : 5} fill="#F472B6" />
              <circle cx="166" cy="136" r={workoutIntensity === 'challenging' ? 6 : 5} fill="#F472B6" />
            </g>

            {/* ======================================================== */}
            {/* DYNAMIC REACTIVE ARMS PER INTENSITY */}
            {/* ======================================================== */}
            {workoutIntensity === 'challenging' ? (
              /* Challenging: Beast Mode Double Power Flex! */
              <g id="arms-challenging">
                {/* Left Arm Flexing Up */}
                <path d="M 78 140 C 62 135, 52 115, 60 98 C 65 88, 76 92, 74 105 L 75 130" stroke="#1D4ED8" strokeWidth="10" strokeLinecap="round" fill="none" />
                <circle cx="62" cy="98" r="9" fill="#2563EB" stroke="#1D4ED8" strokeWidth="1.8" />
                {/* Red Wristband */}
                <rect x="58" y="105" width="14" height="6" rx="2" fill="#EF4444" transform="rotate(-20 65 108)" />

                {/* Right Arm Flexing Up */}
                <path d="M 182 140 C 198 135, 208 115, 200 98 C 195 88, 184 92, 186 105 L 185 130" stroke="#1D4ED8" strokeWidth="10" strokeLinecap="round" fill="none" />
                <circle cx="198" cy="98" r="9" fill="#2563EB" stroke="#1D4ED8" strokeWidth="1.8" />
                {/* Red Wristband */}
                <rect x="188" y="105" width="14" height="6" rx="2" fill="#EF4444" transform="rotate(20 195 108)" />
              </g>
            ) : workoutIntensity === 'moderate' ? (
              /* Moderate: Active Sporty Thumbs Up & Hand on Hip */
              <g id="arms-moderate">
                {/* Left Hand on Hip */}
                <path d="M 78 135 C 60 148, 62 178, 76 195" stroke="#1D4ED8" strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="76" cy="195" r="7" fill="#1D4ED8" />

                {/* Right Arm Giving Sporty Thumbs-Up */}
                <path d="M 182 135 C 198 145, 202 165, 192 180" stroke="#1D4ED8" strokeWidth="9" strokeLinecap="round" fill="none" />
                <circle cx="194" cy="180" r="8" fill="#2563EB" stroke="#1D4ED8" strokeWidth="1.5" />
                {/* Thumb Up */}
                <path d="M 194 174 L 194 165 C 194 162, 198 162, 198 165 L 198 174" fill="#2563EB" stroke="#1D4ED8" strokeWidth="1.5" />
                {/* Orange Wristband */}
                <rect x="186" y="176" width="12" height="5" rx="1.5" fill="#F97316" />
              </g>
            ) : (
              /* Light: Peaceful Welcoming Arms */
              <g id="arms-light">
                <path d="M 78 140 C 66 160, 68 185, 78 200" stroke="#1D4ED8" strokeWidth="8.5" strokeLinecap="round" fill="none" />
                <circle cx="78" cy="200" r="6.5" fill="#1D4ED8" />

                <path d="M 182 140 C 194 160, 192 185, 182 200" stroke="#1D4ED8" strokeWidth="8.5" strokeLinecap="round" fill="none" />
                <circle cx="182" cy="200" r="6.5" fill="#1D4ED8" />
              </g>
            )}

            {/* ======================================================== */}
            {/* DYNAMIC REACTIVE HEADBAND */}
            {/* ======================================================== */}
            <g id="reactive-headband">
              <rect
                x="68"
                y="70"
                width="124"
                height="22"
                rx="11"
                fill={
                  workoutIntensity === 'challenging'
                    ? 'url(#headbandRedGrad)'
                    : workoutIntensity === 'moderate'
                    ? 'url(#headbandOrangeGrad)'
                    : 'url(#headbandCyanGrad)'
                }
                stroke={
                  workoutIntensity === 'challenging'
                    ? '#991B1B'
                    : workoutIntensity === 'moderate'
                    ? '#9A3412'
                    : '#0369A1'
                }
                strokeWidth="1.5"
                filter={
                  workoutIntensity === 'challenging'
                    ? 'drop-shadow(0 2px 5px rgba(185,28,28,0.45))'
                    : workoutIntensity === 'moderate'
                    ? 'drop-shadow(0 2px 4px rgba(234,88,12,0.35))'
                    : 'drop-shadow(0 2px 4px rgba(2,132,199,0.3))'
                }
              />
              {/* Terrycloth Ribs */}
              <g
                stroke={
                  workoutIntensity === 'challenging'
                    ? '#FCA5A5'
                    : workoutIntensity === 'moderate'
                    ? '#FED7AA'
                    : '#BAE6FD'
                }
                strokeWidth="1.2"
                opacity="0.65"
              >
                <line x1="85" y1="73" x2="85" y2="89" />
                <line x1="105" y1="73" x2="105" y2="89" />
                <line x1="130" y1="73" x2="130" y2="89" />
                <line x1="155" y1="73" x2="155" y2="89" />
                <line x1="175" y1="73" x2="175" y2="89" />
              </g>
            </g>

            {/* Feminine Pink Bow on Side if Female */}
            {isFemale && (
              <g transform="translate(182, 65) scale(0.65) rotate(20)">
                <path d="M 0 0 C -15 -15, -22 5, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                <path d="M 0 0 C 15 -15, 22 5, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                <circle cx="0" cy="2" r="3.5" fill="#E11D48" />
              </g>
            )}

            {/* ======================================================== */}
            {/* DYNAMIC REACTIVE EYES & EXPRESSION */}
            {/* ======================================================== */}
            {workoutIntensity === 'challenging' ? (
              /* Challenging: Fierce Determined Workout Warrior! */
              <g id="expression-challenging">
                {/* Fierce angled eyebrows */}
                <path d="M 94 102 L 122 114" stroke="#0F172A" strokeWidth="3.4" strokeLinecap="round" />
                <path d="M 166 102 L 138 114" stroke="#0F172A" strokeWidth="3.4" strokeLinecap="round" />

                {/* Intense Eyes */}
                <ellipse cx="110" cy="124" rx="9.5" ry="11.5" fill="#FFFFFF" />
                <ellipse cx="108" cy="122" rx="7" ry="8.5" fill="#0F172A" />
                <circle cx="109" cy="120" r="2.2" fill="#FFFFFF" />
                <circle cx="106" cy="124" r="0.8" fill="#EF4444" />

                <ellipse cx="150" cy="124" rx="9.5" ry="11.5" fill="#FFFFFF" />
                <ellipse cx="152" cy="122" rx="7" ry="8.5" fill="#0F172A" />
                <circle cx="151" cy="120" r="2.2" fill="#FFFFFF" />
                <circle cx="154" cy="124" r="0.8" fill="#EF4444" />

                {/* Gritty Determined Smile with Teeth */}
                <path d="M 120 138 Q 130 144 140 138" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                <path d="M 123 138 Q 130 142 137 138" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" fill="none" />

                {/* Flying Sweat Droplets from Extreme Effort */}
                <g transform="translate(178, 106)">
                  <path d="M 4 0 C 0 5, 0 9, 4 9 C 8 9, 8 5, 4 0 Z" fill="#38BDF8" />
                  <circle cx="3" cy="6" r="1" fill="#FFFFFF" opacity="0.8" />
                </g>
                <g transform="translate(72, 108)">
                  <path d="M 3 0 C 0 4, 0 7, 3 7 C 6 7, 6 4, 3 0 Z" fill="#38BDF8" />
                  <circle cx="2.5" cy="5" r="0.8" fill="#FFFFFF" opacity="0.8" />
                </g>
                <g transform="translate(126, 60)">
                  <path d="M 3 0 C 0 3, 0 6, 3 6 C 6 6, 6 3, 3 0 Z" fill="#38BDF8" opacity="0.9" />
                </g>

                {/* Energy Sparks */}
                <polygon points="56,76 58,80 62,81 58,82 56,86 55,82 51,81 55,80" fill="#F59E0B" opacity="0.9" />
                <polygon points="204,78 206,81 210,82 206,83 204,86 203,83 200,82 203,81" fill="#EF4444" opacity="0.85" />
              </g>
            ) : workoutIntensity === 'moderate' ? (
              /* Moderate: "یه کم عرق کنم" - Sporty Winking & Sweat Drops */
              <g id="expression-moderate">
                {/* Sporty Arched Eyebrows */}
                <path d="M 96 106 Q 108 104 120 110" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M 164 104 Q 152 102 140 108" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" />

                {/* Left Eye: Focused & Bright */}
                <ellipse cx="110" cy="122" rx="9" ry="11" fill="#FFFFFF" />
                <ellipse cx="109" cy="120" rx="6.5" ry="8" fill="#0F172A" />
                <circle cx="110" cy="118" r="2.2" fill="#FFFFFF" />
                <circle cx="108" cy="122" r="0.8" fill="#38BDF8" />

                {/* Right Eye: Confident Energetic Wink! */}
                <path d="M 142 122 Q 152 114 162 122" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />

                {/* Energetic Smile */}
                <path d="M 122 136 Q 130 144 138 136" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" fill="none" />

                {/* "یه کم عرق کنم": Realistic Sweat Drops on Temple */}
                <g transform="translate(172, 114)">
                  <path d="M 4 0 C 0 4, 0 8, 4 8 C 8 8, 8 4, 4 0 Z" fill="#38BDF8" />
                  <circle cx="3" cy="5.5" r="1" fill="#FFFFFF" opacity="0.8" />
                </g>
                <circle cx="82" cy="120" r="2.2" fill="#38BDF8" opacity="0.8" />
              </g>
            ) : (
              /* Light: "ملایم، برای شروع" - Calm, Gentle, Serene Smile (^ ^) */
              <g id="expression-light">
                {/* Gentle Soft Eyebrows */}
                <path d="M 98 108 Q 110 106 118 110" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M 162 108 Q 150 106 142 110" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />

                {/* Serene Happy Curved Eyes (^ ^) */}
                <path d="M 102 122 Q 110 114 118 122" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />
                <path d="M 142 122 Q 150 114 158 122" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />

                {/* Gentle Sweet Smile */}
                <path d="M 123 134 Q 130 140 137 134" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" fill="none" />

                {/* Gentle Zen Star Sparkles */}
                <polygon points="186,104 187.5,107 191,108 187.5,109 186,112 184.5,109 181,108 184.5,107" fill="#38BDF8" opacity="0.8" />
                <polygon points="74,104 75.5,107 79,108 75.5,109 74,112 72.5,109 69,108 72.5,107" fill="#38BDF8" opacity="0.75" />
              </g>
            )}

            {/* Female Lashes if isFemale */}
            {isFemale && workoutIntensity !== 'light' && (
              <g stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none">
                <path d="M 98 116 Q 94 112 92 115" />
                <path d="M 162 116 Q 166 112 168 115" />
              </g>
            )}
          </motion.g>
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
