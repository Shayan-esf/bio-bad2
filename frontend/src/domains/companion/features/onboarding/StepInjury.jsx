import { motion } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'

export const INJURY_ZONES = [
  { id: 'none', label: 'هیچ‌کدوم' },
  { id: 'shoulder', label: 'شانه' },
  { id: 'elbow', label: 'آرنج' },
  { id: 'wrist', label: 'مچ دست' },
  { id: 'knee', label: 'زانو' },
  { id: 'ankle', label: 'مچ پا' },
  { id: 'lower_back', label: 'کمر' },
  { id: 'neck', label: 'گردن' },
  { id: 'pelvis', label: 'لگن' },
]

export default function StepInjury({
  injuries = [],
  onInjuriesChange,
  palette,
}) {
  const selected = Array.isArray(injuries) ? injuries : []

  const toggleZone = (id) => {
    try {
      beep(true, 820, 0.04, 0)
    } catch {}

    if (id === 'none') {
      onInjuriesChange([])
      return
    }

    if (selected.includes(id)) {
      onInjuriesChange(selected.filter((item) => item !== id))
    } else {
      onInjuriesChange([...selected.filter((item) => item !== 'none'), id])
    }
  }

  const isSelected = (id) => {
    if (id === 'none') return selected.length === 0 || selected.includes('none')
    return selected.includes(id)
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
      {/* 1. Sub-label Tag */}
      <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
        سلامت اول
      </p>

      {/* 2. Main Question */}
      <h1 className="text-[30px] sm:text-[36px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-3 leading-tight">
        اخیراً آسیب‌دیدگی داشتی؟
      </h1>

      {/* 3. Coach Gordol Body Map with Hotspots */}
      <div className="relative w-full max-w-[270px] h-[280px] sm:h-[300px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 340 430"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Ground Shadow */}
            <radialGradient id="injGroundShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            {/* Coach Muscular Gradient (Vibrant Blue) */}
            <linearGradient id="injCoachGrad" x1="170" y1="50" x2="170" y2="420" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="25%" stopColor="#3B82F6" />
              <stop offset="70%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>

            {/* Shorts Pattern */}
            <linearGradient id="injShortsGrad" x1="170" y1="210" x2="170" y2="280" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="70%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>

            {/* Red Hotspot Radial Glow Filter */}
            <radialGradient id="redAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.75" />
              <stop offset="45%" stopColor="#EF4444" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Shadow */}
          <ellipse cx="170" cy="420" rx="90" ry="12" fill="url(#injGroundShadow)" />

          {/* ======================================================== */}
          {/* COACH GORDOL BODY (Facing Front) */}
          {/* ======================================================== */}
          <g id="coach-body">
            {/* Legs */}
            {/* Left Leg (Viewer's left) */}
            <path
              d="M 136 260 C 130 290, 126 350, 134 408 C 136 416, 150 416, 152 408 C 158 350, 160 290, 156 260 Z"
              fill="url(#injCoachGrad)"
            />
            <ellipse cx="138" cy="412" rx="18" ry="8" fill="#1E3A8A" />

            {/* Right Leg (Viewer's right) */}
            <path
              d="M 184 260 C 180 290, 182 350, 188 408 C 190 416, 204 416, 206 408 C 214 350, 210 290, 204 260 Z"
              fill="url(#injCoachGrad)"
            />
            <ellipse cx="202" cy="412" rx="18" ry="8" fill="#1E3A8A" />

            {/* Dark Shorts */}
            <path
              d="M 124 212
                 C 120 238, 118 266, 150 266
                 C 164 266, 168 254, 170 246
                 C 172 254, 176 266, 190 266
                 C 222 266, 220 238, 216 212 Z"
              fill="url(#injShortsGrad)"
            />
            <path d="M 124 214 Q 170 220 216 214" stroke="#475569" strokeWidth="3" fill="none" />

            {/* Torso & Abs */}
            <path
              d="M 120 114
                 C 94 150, 102 214, 170 216
                 C 238 214, 246 150, 220 114
                 C 208 84, 132 84, 120 114 Z"
              fill="url(#injCoachGrad)"
            />

            {/* Pecs & Abs Line Details */}
            <path d="M 132 146 Q 170 162 208 146" stroke="#1E40AF" strokeWidth="3" fill="none" />
            <line x1="170" y1="146" x2="170" y2="206" stroke="#1E40AF" strokeWidth="2.5" />
            <path d="M 144 172 Q 170 178 196 172" stroke="#1E40AF" strokeWidth="2.2" fill="none" />
            <path d="M 146 190 Q 170 196 194 190" stroke="#1E40AF" strokeWidth="2.2" fill="none" />

            {/* Left Arm (Viewer's left) */}
            <path
              d="M 120 116 C 96 135, 84 185, 96 230 C 100 242, 114 242, 114 230 C 110 190, 122 150, 134 130 Z"
              fill="url(#injCoachGrad)"
            />
            {/* Left Forearm & Hand */}
            <path
              d="M 98 226 C 90 250, 84 285, 92 312 C 94 320, 108 320, 110 312 C 114 285, 116 250, 112 226 Z"
              fill="url(#injCoachGrad)"
            />
            <ellipse cx="98" cy="316" rx="11" ry="14" fill="#3B82F6" />

            {/* Right Arm (Viewer's right) */}
            <path
              d="M 220 116 C 244 135, 256 185, 244 230 C 240 242, 226 242, 226 230 C 230 190, 218 150, 206 130 Z"
              fill="url(#injCoachGrad)"
            />
            {/* Right Forearm & Hand */}
            <path
              d="M 242 226 C 250 250, 256 285, 248 312 C 246 320, 232 320, 230 312 C 226 285, 224 250, 228 226 Z"
              fill="url(#injCoachGrad)"
            />
            <ellipse cx="242" cy="316" rx="11" ry="14" fill="#3B82F6" />

            {/* Head */}
            <ellipse cx="170" cy="74" rx="28" ry="30" fill="url(#injCoachGrad)" />
            {/* Light Blue Face Patch */}
            <ellipse cx="170" cy="78" rx="18" ry="16" fill="#93C5FD" />
            {/* Eyes */}
            <ellipse cx="162" cy="76" rx="5" ry="6.5" fill="#0F172A" />
            <circle cx="163" cy="74" r="1.8" fill="#FFFFFF" />
            <ellipse cx="178" cy="76" rx="5" ry="6.5" fill="#0F172A" />
            <circle cx="179" cy="74" r="1.8" fill="#FFFFFF" />
            {/* Small Friendly Mouth */}
            <path d="M 166 86 Q 170 89 174 86" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          </g>

          {/* ======================================================== */}
          {/* INTERACTIVE INJURY HOTSPOTS (Direct tap + visual rings) */}
          {/* ======================================================== */}

          {/* 1. Neck (گردن) */}
          <g
            className="cursor-pointer"
            onClick={() => toggleZone('neck')}
          >
            {isSelected('neck') && (
              <ellipse cx="170" cy="106" rx="22" ry="12" fill="url(#redAura)" />
            )}
            <ellipse
              cx="170"
              cy="106"
              rx="20"
              ry="10"
              stroke={isSelected('neck') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('neck') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
          </g>

          {/* 2. Shoulders (شانه - Left & Right) */}
          <g
            className="cursor-pointer"
            onClick={() => toggleZone('shoulder')}
          >
            {isSelected('shoulder') && (
              <>
                <circle cx="112" cy="154" r="24" fill="url(#redAura)" />
                <circle cx="228" cy="154" r="24" fill="url(#redAura)" />
              </>
            )}
            <circle
              cx="112"
              cy="154"
              r="15"
              stroke={isSelected('shoulder') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('shoulder') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
            <circle
              cx="228"
              cy="154"
              r="15"
              stroke={isSelected('shoulder') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('shoulder') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
          </g>

          {/* 3. Elbows (آرنج - Left & Right) */}
          <g
            className="cursor-pointer"
            onClick={() => toggleZone('elbow')}
          >
            {isSelected('elbow') && (
              <>
                <circle cx="102" cy="226" r="22" fill="url(#redAura)" />
                <circle cx="238" cy="226" r="22" fill="url(#redAura)" />
              </>
            )}
            <circle
              cx="102"
              cy="226"
              r="14"
              stroke={isSelected('elbow') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('elbow') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
            <circle
              cx="238"
              cy="226"
              r="14"
              stroke={isSelected('elbow') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('elbow') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
          </g>

          {/* 4. Wrists (مچ دست - Left & Right) */}
          <g
            className="cursor-pointer"
            onClick={() => toggleZone('wrist')}
          >
            {isSelected('wrist') && (
              <>
                <circle cx="96" cy="296" r="20" fill="url(#redAura)" />
                <circle cx="244" cy="296" r="20" fill="url(#redAura)" />
              </>
            )}
            <circle
              cx="96"
              cy="296"
              r="13"
              stroke={isSelected('wrist') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('wrist') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
            <circle
              cx="244"
              cy="296"
              r="13"
              stroke={isSelected('wrist') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('wrist') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
          </g>

          {/* 5. Lower Back / Waist (کمر - Lumbar Pill Matching Image Exactly) */}
          <g
            className="cursor-pointer"
            onClick={() => toggleZone('lower_back')}
          >
            {isSelected('lower_back') && (
              <rect
                x="124"
                y="172"
                width="92"
                height="28"
                rx="14"
                fill="url(#redAura)"
              />
            )}
            <rect
              x="136"
              y="176"
              width="68"
              height="20"
              rx="10"
              stroke={isSelected('lower_back') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('lower_back') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
          </g>

          {/* 6. Pelvis / Hips (لگن) */}
          <g
            className="cursor-pointer"
            onClick={() => toggleZone('pelvis')}
          >
            {isSelected('pelvis') && (
              <rect
                x="130"
                y="226"
                width="80"
                height="28"
                rx="14"
                fill="url(#redAura)"
              />
            )}
            <rect
              x="142"
              y="230"
              width="56"
              height="20"
              rx="10"
              stroke={isSelected('pelvis') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('pelvis') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
          </g>

          {/* 7. Knees (زانو - Left & Right) */}
          <g
            className="cursor-pointer"
            onClick={() => toggleZone('knee')}
          >
            {isSelected('knee') && (
              <>
                <circle cx="144" cy="326" r="22" fill="url(#redAura)" />
                <circle cx="196" cy="326" r="22" fill="url(#redAura)" />
              </>
            )}
            <circle
              cx="144"
              cy="326"
              r="14"
              stroke={isSelected('knee') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('knee') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
            <circle
              cx="196"
              cy="326"
              r="14"
              stroke={isSelected('knee') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('knee') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
          </g>

          {/* 8. Ankles (مچ پا - Left & Right) */}
          <g
            className="cursor-pointer"
            onClick={() => toggleZone('ankle')}
          >
            {isSelected('ankle') && (
              <>
                <circle cx="140" cy="392" r="22" fill="url(#redAura)" />
                <circle cx="200" cy="392" r="22" fill="url(#redAura)" />
              </>
            )}
            <circle
              cx="140"
              cy="392"
              r="14"
              stroke={isSelected('ankle') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('ankle') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
            <circle
              cx="200"
              cy="392"
              r="14"
              stroke={isSelected('ankle') ? '#EF4444' : 'transparent'}
              strokeWidth="2.5"
              fill={isSelected('ankle') ? 'rgba(239, 68, 68, 0.25)' : 'transparent'}
              className="transition-all duration-200"
            />
          </g>
        </svg>
      </div>

      {/* 4. Pill Buttons Grid */}
      <div className="w-full max-w-sm flex flex-col items-center gap-2 mt-2 px-1">
        {/* Row 1: هیچ‌کدوم | شانه | آرنج | مچ دست */}
        <div className="flex items-center justify-center gap-2 w-full flex-wrap">
          {['none', 'shoulder', 'elbow', 'wrist'].map((id) => {
            const zone = INJURY_ZONES.find((z) => z.id === id)
            const active = isSelected(id)
            return (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleZone(id)}
                className={`py-2.5 px-4 rounded-full font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs ${
                  active
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-sm'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
                }`}
              >
                {zone.label}
              </motion.button>
            )
          })}
        </div>

        {/* Row 2: زانو | مچ پا | کمر | گردن */}
        <div className="flex items-center justify-center gap-2 w-full flex-wrap">
          {['knee', 'ankle', 'lower_back', 'neck'].map((id) => {
            const zone = INJURY_ZONES.find((z) => z.id === id)
            const active = isSelected(id)
            return (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleZone(id)}
                className={`py-2.5 px-4 rounded-full font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs ${
                  active
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-sm'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
                }`}
              >
                {zone.label}
              </motion.button>
            )
          })}
        </div>

        {/* Row 3: لگن */}
        <div className="flex items-center justify-center gap-2 w-full">
          {['pelvis'].map((id) => {
            const zone = INJURY_ZONES.find((z) => z.id === id)
            const active = isSelected(id)
            return (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleZone(id)}
                className={`py-2.5 px-5 rounded-full font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs ${
                  active
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-sm'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
                }`}
              >
                {zone.label}
              </motion.button>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
