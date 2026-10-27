import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'

export default function StepBodyCompositionJar({
  bodyFatPct = 33,
  onNext,
  palette,
}) {
  const fatPct = Math.max(10, Math.min(50, bodyFatPct))
  const leanPct = 100 - fatPct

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
      {/* 1. Header Section */}
      <div className="flex flex-col items-center">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          ترکیب بدنت
        </p>
        <h1 className="text-[32px] sm:text-[38px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-2 leading-tight">
          یه نگاه دقیق‌تر.
        </h1>
      </div>

      {/* 2. Glass Jar Visual with Fat & Muscle Mascots (Matching Image 27 Exactly!) */}
      <div className="relative w-full max-w-[320px] h-[280px] sm:h-[300px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 340 330"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="jarShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            {/* Fat Yellow Liquid Gradient */}
            <linearGradient id="fatGrad" x1="170" y1="180" x2="170" y2="300" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="70%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>

            {/* Muscle Red Gradient */}
            <linearGradient id="muscleGrad" x1="170" y1="120" x2="170" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="50%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>

            {/* Yellow Fat Mascot Gradient */}
            <linearGradient id="fatMascotGrad" x1="170" y1="180" x2="170" y2="245" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#FBBF24" />
            </linearGradient>
          </defs>

          {/* Jar Base Shadow */}
          <ellipse cx="170" cy="308" rx="46" ry="7" fill="url(#jarShadow)" />

          {/* ======================================================== */}
          {/* GLASS JAR CONTAINER */}
          {/* ======================================================== */}
          {/* Jar Rim / Lip */}
          <rect x="134" y="28" width="72" height="10" rx="5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2.5" />

          {/* Jar Body Outline */}
          <path
            d="M 138 38
               C 130 42, 126 52, 126 62
               L 126 280
               C 126 295, 138 304, 154 304
               L 186 304
               C 202 304, 214 295, 214 280
               L 214 62
               C 214 52, 210 42, 202 38 Z"
            fill="rgba(248, 250, 252, 0.6)"
            stroke="#CBD5E1"
            strokeWidth="2.5"
          />

          {/* Yellow Fat Liquid Filling (Bottom ~33%) */}
          <path
            d="M 126 200
               L 126 280
               C 126 295, 138 304, 154 304
               L 186 304
               C 202 304, 214 295, 214 280
               L 214 200 Z"
            fill="url(#fatGrad)"
          />

          {/* Glass Highlight Reflection line */}
          <path d="M 133 60 L 133 270" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.8" />

          {/* ======================================================== */}
          {/* YELLOW FAT MASCOT (Sitting in the fat layer) */}
          {/* ======================================================== */}
          <g id="fat-mascot">
            {/* Blob Body */}
            <path
              d="M 140 242
                 C 134 235, 138 210, 152 200
                 C 162 194, 178 194, 188 200
                 C 202 210, 206 235, 200 242
                 C 192 248, 148 248, 140 242 Z"
              fill="url(#fatMascotGrad)"
              stroke="#F59E0B"
              strokeWidth="1.8"
            />
            {/* Sleepy / Grumpy Eyes */}
            <line x1="156" y1="216" x2="164" y2="216" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="160" cy="218" r="1.2" fill="#78350F" />
            <line x1="176" y1="216" x2="184" y2="216" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="180" cy="218" r="1.2" fill="#78350F" />
            <path d="M 168 224 Q 170 226 172 224" stroke="#78350F" strokeWidth="1.6" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* MUSCULAR RED MASCOT (Standing flexed on top of fat mascot!) */}
          {/* ======================================================== */}
          <g id="muscle-mascot" transform="translate(170, 160)">
            {/* Feet */}
            <rect x="-14" y="24" width="7" height="12" rx="3.5" fill="#DC2626" />
            <rect x="7" y="24" width="7" height="12" rx="3.5" fill="#DC2626" />

            {/* Strong Red Torso */}
            <ellipse cx="0" cy="8" rx="17" ry="19" fill="url(#muscleGrad)" stroke="#B91C1C" strokeWidth="1.8" />

            {/* Flexed Left Bicep */}
            <path
              d="M -15 12
                 C -26 10, -28 -4, -18 -8
                 C -12 -10, -10 -4, -10 2"
              stroke="#EF4444"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />
            {/* Flexed Right Bicep */}
            <path
              d="M 15 12
                 C 26 10, 28 -4, 18 -8
                 C 12 -10, 10 -4, 10 2"
              stroke="#EF4444"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />

            {/* Determined Cute Face */}
            <circle cx="-6" cy="4" r="2.4" fill="#0F172A" />
            <circle cx="-5" cy="3" r="0.8" fill="#FFFFFF" />
            <circle cx="6" cy="4" r="2.4" fill="#0F172A" />
            <circle cx="7" cy="3" r="0.8" fill="#FFFFFF" />
            {/* Eyebrows angled strong */}
            <line x1="-10" y1="-2" x2="-3" y2="1" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="10" y1="-2" x2="3" y2="1" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M -2 10 Q 0 12 2 10" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* DASHED LINE (Healthy upper threshold) */}
          {/* ======================================================== */}
          <line x1="130" y1="210" x2="210" y2="210" stroke="#D97706" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.65" />

          {/* ======================================================== */}
          {/* CALLOUT LABELS (Matching Image 27!) */}
          {/* ======================================================== */}
          {/* Top Left Callout: 67% بقیه بدن (عضله، آب، استخوان) */}
          <g>
            <line x1="126" y1="150" x2="114" y2="150" stroke="#94A3B8" strokeWidth="1.5" />
            <text x="108" y="142" textAnchor="end" fill="#0F172A" className="dark:fill-white" fontSize="24" fontWeight="900" fontFamily="sans-serif">
              {toPersianDigits(leanPct)}٪
            </text>
            <text x="108" y="160" textAnchor="end" fill="#0F172A" className="dark:fill-white" fontSize="13" fontWeight="900">
              بقیۀ بدن
            </text>
            <text x="108" y="174" textAnchor="end" fill="#94A3B8" fontSize="10" fontWeight="700">
              عضله، آب، استخوان
            </text>
          </g>

          {/* Bottom Left Callout: 33% چربی */}
          <g>
            <line x1="126" y1="250" x2="114" y2="250" stroke="#F59E0B" strokeWidth="1.5" />
            <text x="108" y="244" textAnchor="end" fill="#D97706" fontSize="24" fontWeight="900" fontFamily="sans-serif">
              {toPersianDigits(fatPct)}٪
            </text>
            <text x="108" y="262" textAnchor="end" fill="#D97706" fontSize="13" fontWeight="900">
              چربی
            </text>
          </g>

          {/* Right Callout: بازه سالم ۱۰ تا ۲۴٪ (Blue Bracket) */}
          <g transform="translate(222, 206)">
            {/* Blue Bracket */}
            <path d="M 0 0 L 8 0 L 8 36 L 0 36" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <text x="14" y="14" textAnchor="start" fill="#2563EB" fontSize="12" fontWeight="900">
              بازۀ سالم
            </text>
            <text x="14" y="28" textAnchor="start" fill="#2563EB" fontSize="11" fontWeight="700">
              ۱۰ تا ۲۴ ٪
            </text>
          </g>
        </svg>
      </div>

      {/* 3. Bottom Note */}
      <p className="text-[14px] font-bold text-gray-800 dark:text-gray-200 m-0 mb-4 max-w-xs leading-relaxed">
        دور شکم رو اندازه بگیری، دقیق‌تر می‌شه.
      </p>

      {/* 4. Action Button */}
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
