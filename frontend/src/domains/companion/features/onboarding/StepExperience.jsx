import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { beep } from '../../../../lib/app/sound.js'
import { getCharacterMorph } from '../../lib/character-morphs.js'

export const FITNESS_LEVELS = [
  {
    id: 'beginner',
    index: 0,
    title: 'تازه‌کار',
    desc: 'تازه می‌خوام شروع کنم یا وقفه طولانی داشتم',
    tag: 'شروع حساب‌شده و اصولی',
  },
  {
    id: 'intermediate',
    index: 1,
    title: 'متوسط',
    desc: 'با حرکات آشنام و ریتم نسبتاً منظمی دارم',
    tag: 'تعادل، قدرت و تکنیک',
  },
  {
    id: 'advanced',
    index: 2,
    title: 'حرفه‌ای',
    desc: 'باتجربه‌ام و می‌خوام فشار بیارم',
    tag: 'فشار حداکثری و شکستن رکوردها',
  },
]

export default function StepExperience({
  fitnessLevel = 'advanced',
  onSelectLevel,
  name = 'گردولک',
  gender = null,
  palette,
}) {
  const morph = getCharacterMorph(name)
  const isFemale = gender === 'female'

  const activeLevel =
    FITNESS_LEVELS.find((l) => l.id === fitnessLevel) || FITNESS_LEVELS[2]

  const trackRef = useRef(null)

  const handleSelectIndex = (index) => {
    const selected = FITNESS_LEVELS[index]
    if (selected) {
      onSelectLevel(selected.id)
      try {
        beep(true, 750 + index * 180, 0.05, 0)
      } catch {}
    }
  }

  // Calculate percentage: 0 -> 0% (right), 1 -> 50%, 2 -> 100% (left) in RTL
  const percentage = (activeLevel.index / (FITNESS_LEVELS.length - 1)) * 100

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
      <motion.p
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide"
      >
        نقطهٔ شروع
      </motion.p>

      {/* 2. Main Question */}
      <h1 className="text-[30px] sm:text-[36px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
        چقدر تجربه داری؟
      </h1>

      {/* 3. Subtitle */}
      <p className="text-[13px] sm:text-[14px] font-medium text-gray-500 dark:text-gray-400 m-0 mb-2 max-w-xs leading-snug">
        دستگیره رو بکش. از همین‌جایی که هستی شروع می‌کنیم.
      </p>

      {/* 4. Interactive Duo Visual: Coach Gordol + Companion */}
      <div className="relative w-full max-w-[320px] h-[255px] sm:h-[275px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 340 370"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Ground Shadow */}
            <radialGradient id="expGroundShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.32" />
              <stop offset="50%" stopColor="#0F172A" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            {/* Coach Muscular Body Gradient (Classic Blue) */}
            <linearGradient id="expCoachGrad" x1="140" y1="30" x2="140" y2="350" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="28%" stopColor="#3B82F6" />
              <stop offset="75%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>

            {/* Companion Body Gradient (Vibrant Classic Blue) */}
            <linearGradient id="expCompGrad" x1="240" y1="180" x2="240" y2="360" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="85%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </linearGradient>

            {/* Coach Shorts */}
            <linearGradient id="expShortsGrad" x1="140" y1="210" x2="140" y2="280" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="70%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>

          {/* Floor Shadow */}
          <ellipse cx="140" cy="354" rx="80" ry="12" fill="url(#expGroundShadow)" />
          <ellipse cx="236" cy="354" rx="46" ry="9" fill="url(#expGroundShadow)" />

          {/* ======================================================== */}
          {/* COACH GORDOL (Muscular Blue Giant on Left, cx ≈ 138) */}
          {/* ======================================================== */}
          <g id="coach-gordol">
            {/* Legs */}
            {/* Left Leg */}
            <path
              d="M 106 248 C 100 270, 96 310, 102 348 C 104 354, 118 354, 120 348 C 124 320, 126 280, 124 248 Z"
              fill="url(#expCoachGrad)"
            />
            {/* Left Foot */}
            <ellipse cx="108" cy="352" rx="15" ry="7" fill="#1E3A8A" />

            {/* Right Leg */}
            <path
              d="M 148 248 C 146 270, 148 310, 154 348 C 156 354, 170 354, 172 348 C 176 320, 174 280, 166 248 Z"
              fill="url(#expCoachGrad)"
            />
            {/* Right Foot */}
            <ellipse cx="164" cy="352" rx="15" ry="7" fill="#1E3A8A" />

            {/* Dark Patterned Shorts */}
            <path
              d="M 98 206
                 C 96 230, 94 254, 122 254
                 C 134 254, 136 244, 138 238
                 C 140 244, 142 254, 154 254
                 C 182 254, 180 230, 178 206 Z"
              fill="url(#expShortsGrad)"
            />
            {/* Shorts waist band */}
            <path d="M 98 208 Q 138 214 178 208" stroke="#475569" strokeWidth="3" fill="none" />

            {/* Muscular Torso */}
            <path
              d="M 92 110
                 C 74 150, 84 210, 138 212
                 C 192 210, 202 150, 184 110
                 C 172 82, 104 82, 92 110 Z"
              fill="url(#expCoachGrad)"
            />

            {/* Pecs & Abs Line Details */}
            <path d="M 104 142 Q 138 156 172 142" stroke="#1E40AF" strokeWidth="2.8" fill="none" />
            <line x1="138" y1="142" x2="138" y2="200" stroke="#1E40AF" strokeWidth="2.4" />
            <path d="M 116 164 Q 138 170 160 164" stroke="#1E40AF" strokeWidth="2.2" fill="none" />
            <path d="M 118 182 Q 138 188 158 182" stroke="#1E40AF" strokeWidth="2.2" fill="none" />

            {/* Coach Head */}
            <g>
              <ellipse cx="138" cy="80" rx="27" ry="29" fill="url(#expCoachGrad)" />
              {/* Light Blue Face Patch */}
              <ellipse cx="138" cy="85" rx="17" ry="15" fill="#93C5FD" />
              {/* Eyes */}
              <ellipse cx="130" cy="83" rx="5" ry="6.5" fill="#0F172A" />
              <circle cx="131" cy="81" r="1.8" fill="#FFFFFF" />
              <ellipse cx="146" cy="83" rx="5" ry="6.5" fill="#0F172A" />
              <circle cx="147" cy="81" r="1.8" fill="#FFFFFF" />
              {/* Smile */}
              <path d="M 134 93 Q 138 97 142 93" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
            </g>

            {/* Coach Left Arm (Viewer's left side) */}
            <path
              d="M 94 112 C 70 130, 62 170, 72 208 C 76 220, 88 220, 88 208 C 84 175, 96 145, 106 125 Z"
              fill="url(#expCoachGrad)"
            />
            <ellipse cx="78" cy="214" rx="10" ry="12" fill="#3B82F6" />

            {/* Coach Right Arm (Viewer's right side) - Changes per State! */}
            {activeLevel.id === 'advanced' ? (
              /* Advanced: Proud Upward Bicep Flex (Matching Image 19!) */
              <g id="coach-flex">
                {/* Shoulder and Upper Arm going right & up */}
                <path
                  d="M 178 114
                     C 198 110, 222 120, 224 140
                     C 226 158, 206 166, 186 156
                     C 176 150, 172 130, 178 114 Z"
                  fill="url(#expCoachGrad)"
                />
                {/* Massive Bicep Peak */}
                <ellipse cx="204" cy="134" rx="14" ry="12" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />
                {/* Forearm bent upward */}
                <path
                  d="M 218 142
                     C 228 128, 228 98, 218 82
                     C 212 74, 200 80, 204 94
                     C 208 112, 206 130, 206 146 Z"
                  fill="url(#expCoachGrad)"
                />
                {/* Clenched Power Fist */}
                <ellipse cx="212" cy="78" rx="12" ry="11" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.8" />
                <path d="M 206 74 Q 212 70 218 74" stroke="#1E40AF" strokeWidth="1.8" fill="none" />
              </g>
            ) : activeLevel.id === 'intermediate' ? (
              /* Intermediate: Hand on Hip (Confident coaching stance) */
              <g id="coach-hip">
                <path
                  d="M 176 116
                     C 200 134, 210 165, 196 186
                     C 188 198, 176 194, 174 184
                     C 172 165, 174 142, 172 126 Z"
                  fill="url(#expCoachGrad)"
                />
                <ellipse cx="180" cy="190" rx="11" ry="8" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.8" />
              </g>
            ) : (
              /* Beginner: Gentle Thumbs-Up (Encouraging friendly start) */
              <g id="coach-thumbsup">
                <path
                  d="M 176 116
                     C 195 130, 202 160, 198 186
                     C 195 200, 185 198, 182 188
                     C 180 165, 178 142, 172 126 Z"
                  fill="url(#expCoachGrad)"
                />
                {/* Fist with Thumb extended up */}
                <circle cx="196" cy="192" r="10" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.5" />
                <path d="M 194 186 L 194 174 C 194 170, 200 170, 200 174 L 200 186" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.5" />
              </g>
            )}
          </g>

          {/* ======================================================== */}
          {/* COMPANION MASCOT (Beside Gordol on Right, cx ≈ 236) */}
          {/* ======================================================== */}
          <motion.g
            id="companion-mascot"
            animate={{
              y: activeLevel.id === 'advanced' ? [0, -3, 0] : [0, -2, 0],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Morph Scale Group */}
            <g
              transform={`scale(${morph.scaleX}, ${morph.scaleY})`}
              style={{ transformOrigin: '236px 280px' }}
            >
              {/* Feet */}
              <ellipse cx="220" cy="346" rx="14" ry="11" fill="#1D4ED8" />
              <ellipse cx="252" cy="346" rx="14" ry="11" fill="#1D4ED8" />

              {/* Pear Blob Body (Always Iconic Blue) */}
              <path
                d="M 236 195
                   C 264 195, 276 215, 276 248
                   C 276 272, 272 292, 280 320
                   C 285 338, 272 348, 236 348
                   C 200 348, 187 338, 192 320
                   C 200 292, 196 272, 196 248
                   C 196 215, 208 195, 236 195 Z"
                fill="url(#expCompGrad)"
              />

              {/* Top Head Highlight */}
              <ellipse cx="236" cy="235" rx="36" ry="28" fill="#93C5FD" opacity="0.32" />

              {/* Rosy Cheeks */}
              {morph.cheeks && (
                <g>
                  <ellipse cx="214" cy="265" rx="8" ry="5.5" fill="#F472B6" opacity="0.45" />
                  <ellipse cx="258" cy="265" rx="8" ry="5.5" fill="#F472B6" opacity="0.45" />
                </g>
              )}

              {/* Name Accessory if present */}
              {morph.accessory === 'lion_ears' && (
                <g>
                  <circle cx="204" cy="202" r="9" fill="#F59E0B" stroke="#D97706" strokeWidth="1.5" />
                  <circle cx="268" cy="202" r="9" fill="#F59E0B" stroke="#D97706" strokeWidth="1.5" />
                </g>
              )}
              {morph.accessory === 'sprout' && (
                <g>
                  <path d="M 236 196 Q 234 182 236 174" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                  <circle cx="236" cy="180" r="3.5" fill="#EF4444" />
                </g>
              )}
              {morph.accessory === 'headband' && (
                <path d="M 200 220 Q 236 214 272 220" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" fill="none" />
              )}

              {/* Feminine Pink Bow & Lashes if Female */}
              {isFemale && (
                <g transform="translate(265, 205) scale(0.7) rotate(16)">
                  <path d="M 0 0 C -18 -18, -26 6, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                  <path d="M 0 0 C 18 -18, 26 6, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                  <circle cx="0" cy="2" r="4" fill="#E11D48" />
                </g>
              )}

              {/* Big Glossy Eyes */}
              <ellipse cx="224" cy="250" rx="9" ry="12" fill="#0F172A" />
              <circle cx="227" cy="246" r="3.2" fill="#FFFFFF" />
              <ellipse cx="248" cy="250" rx="9" ry="12" fill="#0F172A" />
              <circle cx="251" cy="246" r="3.2" fill="#FFFFFF" />

              {/* Delicate Eyelashes if Female */}
              {isFemale && (
                <g stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" fill="none">
                  <path d="M 215 244 Q 210 238 208 241" />
                  <path d="M 257 244 Q 262 238 264 241" />
                </g>
              )}

              {/* Mouth based on State */}
              {activeLevel.id === 'advanced' ? (
                <path d="M 232 268 Q 236 274 240 268" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
              ) : activeLevel.id === 'intermediate' ? (
                <path d="M 231 267 Q 236 273 241 267" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
              ) : (
                <ellipse cx="236" cy="269" rx="3" ry="3" fill="#0F172A" />
              )}

              {/* Companion Left Arm (Toward Coach) */}
              <path
                d="M 204 270 C 196 280, 194 305, 202 316"
                stroke="#1D4ED8"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />

              {/* Companion Right Arm - Synchronized with Coach per State! */}
              {activeLevel.id === 'advanced' ? (
                /* Advanced: Companion Flexing Cute Little Bicep Upward! (Image 19!) */
                <g id="comp-flex">
                  <path
                    d="M 268 274
                       C 285 272, 298 258, 290 238
                       C 285 228, 274 235, 276 248"
                    stroke="#2563EB"
                    strokeWidth="8"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Little flexed fist */}
                  <circle cx="288" cy="236" r="7" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.6" />
                </g>
              ) : activeLevel.id === 'intermediate' ? (
                /* Intermediate: Hand on hip */
                <g id="comp-hip">
                  <path
                    d="M 268 274 C 286 282, 286 304, 270 310"
                    stroke="#2563EB"
                    strokeWidth="7"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <circle cx="270" cy="310" r="5" fill="#3B82F6" />
                </g>
              ) : (
                /* Beginner: Cute mini 1kg dumbbell or waving shyly */
                <g id="comp-beginner">
                  <path
                    d="M 268 276 C 284 286, 292 298, 284 316"
                    stroke="#2563EB"
                    strokeWidth="7"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Cute mini 1kg yellow dumbbell */}
                  <g transform="translate(280, 312)">
                    <rect x="0" y="3" width="12" height="3" rx="1" fill="#94A3B8" />
                    <circle cx="0" cy="4.5" r="4.5" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
                    <circle cx="12" cy="4.5" r="4.5" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
                  </g>
                </g>
              )}
            </g>
          </motion.g>
        </svg>
      </div>

      {/* 5. Dynamic State Card (Title & Subtitle) */}
      <div className="w-full max-w-sm flex flex-col items-center justify-center min-h-[64px] mb-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLevel.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center"
          >
            <h2 className="text-[24px] sm:text-[28px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight">
              {activeLevel.title}
            </h2>
            <p className="text-[13px] sm:text-[14px] font-medium text-gray-500 dark:text-gray-400 m-0 mt-0.5">
              {activeLevel.desc}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 6. Interactive Slider / Stepper Track (RTL) */}
      <div className="w-full max-w-sm px-4 pt-1 pb-2">
        <div
          ref={trackRef}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            const clickX = e.clientX - rect.left
            // In RTL, right is 0, left is width
            const ratioFromRight = (rect.width - clickX) / rect.width
            const targetIndex = Math.min(2, Math.max(0, Math.round(ratioFromRight * 2)))
            handleSelectIndex(targetIndex)
          }}
          className="relative w-full h-8 flex items-center cursor-pointer select-none touch-none"
        >
          {/* Base Inactive Track */}
          <div className="w-full h-1.5 rounded-full bg-gray-200 dark:bg-white/15" />

          {/* Active Highlight Fill Bar (From Right to Current Thumb) */}
          <div
            className="absolute right-0 h-1.5 rounded-full transition-all duration-300"
            style={{
              width: `${percentage}%`,
              backgroundColor: palette?.primary || '#2563EB',
            }}
          />

          {/* 3 Step Snap Points */}
          <div className="absolute inset-0 flex items-center justify-between pointer-events-none px-0.5">
            {FITNESS_LEVELS.map((lvl) => {
              const isPastOrActive = lvl.index <= activeLevel.index
              return (
                <div
                  key={lvl.id}
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                    isPastOrActive
                      ? 'bg-blue-600 border-white dark:border-[#0c0d14] shadow-xs'
                      : 'bg-white dark:bg-[#1E293B] border-gray-300 dark:border-gray-600'
                  }`}
                  style={
                    isPastOrActive
                      ? { backgroundColor: palette?.primary || '#2563EB' }
                      : undefined
                  }
                />
              )
            })}
          </div>

          {/* Draggable Active Thumb Handle */}
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-blue-600 border-2 border-white dark:border-[#0c0d14] shadow-lg flex items-center justify-center cursor-grab active:cursor-grabbing pointer-events-none"
            style={{
              right: `calc(${percentage}% - 14px)`,
              backgroundColor: palette?.primary || '#2563EB',
              boxShadow: `0 4px 14px -2px ${palette?.glow || '#60A5FA'}88`,
            }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          >
            <div className="w-2 h-2 rounded-full bg-white" />
          </motion.div>
        </div>

        {/* Labels underneath the slider */}
        <div className="flex items-center justify-between text-[12px] sm:text-[13px] font-bold text-gray-400 dark:text-gray-500 mt-2">
          {/* Right: تازه‌کار */}
          <button
            type="button"
            onClick={() => handleSelectIndex(0)}
            className={`transition-colors cursor-pointer ${
              activeLevel.index === 0
                ? 'text-blue-600 dark:text-blue-400 font-black'
                : 'hover:text-gray-600 dark:hover:text-gray-300'
            }`}
          >
            تازه‌کار
          </button>

          {/* Middle: متوسط (optional hint tap) */}
          <button
            type="button"
            onClick={() => handleSelectIndex(1)}
            className={`transition-colors cursor-pointer ${
              activeLevel.index === 1
                ? 'text-blue-600 dark:text-blue-400 font-black'
                : 'hover:text-gray-600 dark:hover:text-gray-300'
            }`}
          >
            متوسط
          </button>

          {/* Left: حرفه‌ای */}
          <button
            type="button"
            onClick={() => handleSelectIndex(2)}
            className={`transition-colors cursor-pointer ${
              activeLevel.index === 2
                ? 'text-blue-600 dark:text-blue-400 font-black'
                : 'hover:text-gray-600 dark:hover:text-gray-300'
            }`}
          >
            حرفه‌ای
          </button>
        </div>
      </div>
    </motion.div>
  )
}
