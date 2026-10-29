import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { beep } from '@app/lib/sound.js'
import { getCharacterMorph } from '@domains/companion/lib/character-morphs.js'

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

            {/* Coach Muscle Specular Sheen */}
            <linearGradient id="expMuscleSheen" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#BAE6FD" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
            </linearGradient>

            {/* Sneaker Sole Gradient */}
            <linearGradient id="expSneakerSoleGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>

          {/* Floor Shadow */}
          <ellipse cx="140" cy="354" rx="80" ry="12" fill="url(#expGroundShadow)" />
          <ellipse cx="236" cy="354" rx="46" ry="9" fill="url(#expGroundShadow)" />

          {/* ======================================================== */}
          {/* COACH GORDOL (Muscular Athletic Coach on Left, cx ≈ 138) */}
          {/* ======================================================== */}
          <g id="coach-gordol">
            {/* 1. ATHLETIC LEGS (QUADS, KNEES, CALVES & SNEAKERS) */}
            {/* Left Leg (Viewer's left) */}
            <g id="exp-coach-left-leg">
              <path
                d="M 104 238
                   C 95 258, 93 280, 105 300
                   C 108 305, 117 308, 124 305
                   C 132 300, 134 280, 134 242 Z"
                fill="url(#expCoachGrad)"
              />
              <path d="M 112 245 Q 110 270 119 296" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
              <ellipse cx="116" cy="304" rx="10" ry="7.5" fill="url(#expCoachGrad)" />
              <ellipse cx="116" cy="303" rx="6.5" ry="4.5" fill="#93C5FD" opacity="0.35" />

              {/* Calf */}
              <path
                d="M 106 307
                   C 98 322, 98 338, 106 350
                   L 122 350
                   C 130 338, 130 322, 124 307 Z"
                fill="url(#expCoachGrad)"
              />

              {/* Sneaker */}
              <path d="M 105 346 Q 114 343 123 346 L 124 354 L 104 354 Z" fill="#1E293B" />
              <path
                d="M 102 352
                   C 97 357, 95 363, 97 366
                   L 132 366
                   C 135 363, 134 356, 127 352 Z"
                fill="#0F172A"
              />
              <path d="M 104 359 Q 114 356 128 360" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
              <path
                d="M 96 364
                   C 96 368, 101 369, 114 369
                   C 127 369, 132 368, 134 364
                   L 132 363 L 98 363 Z"
                fill="url(#expSneakerSoleGrad)"
              />
            </g>

            {/* Right Leg (Viewer's right) */}
            <g id="exp-coach-right-leg">
              <path
                d="M 144 238
                   C 144 280, 146 300, 154 305
                   C 161 308, 170 305, 173 300
                   C 185 280, 183 258, 174 238 Z"
                fill="url(#expCoachGrad)"
              />
              <path d="M 166 245 Q 168 270 159 296" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
              <ellipse cx="162" cy="304" rx="10" ry="7.5" fill="url(#expCoachGrad)" />
              <ellipse cx="162" cy="303" rx="6.5" ry="4.5" fill="#93C5FD" opacity="0.35" />

              {/* Calf */}
              <path
                d="M 154 307
                   C 148 322, 148 338, 156 350
                   L 172 350
                   C 180 338, 180 322, 172 307 Z"
                fill="url(#expCoachGrad)"
              />

              {/* Sneaker */}
              <path d="M 155 346 Q 164 343 173 346 L 174 354 L 154 354 Z" fill="#1E293B" />
              <path
                d="M 152 352
                   C 147 357, 145 363, 147 366
                   L 182 366
                   C 185 363, 184 356, 177 352 Z"
                fill="#0F172A"
              />
              <path d="M 154 359 Q 164 356 178 360" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
              <path
                d="M 146 364
                   C 146 368, 151 369, 164 369
                   C 177 369, 182 368, 184 364
                   L 182 363 L 148 363 Z"
                fill="url(#expSneakerSoleGrad)"
              />
            </g>

            {/* 2. ATHLETIC COMPRESSION SHORTS */}
            <g id="exp-coach-shorts">
              <path
                d="M 104 204
                   C 92 224, 90 244, 126 248
                   C 135 249, 137 240, 138 234
                   C 139 240, 141 249, 150 248
                   C 186 244, 184 224, 172 204 Z"
                fill="url(#expShortsGrad)"
              />
              <path d="M 91 241 Q 109 249 127 246" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <path d="M 149 246 Q 167 249 185 241" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <rect x="103" y="200" width="70" height="7" rx="3.5" fill="#0F172A" />
              <line x1="106" y1="203" x2="170" y2="203" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" />
            </g>

            {/* 3. V-TAPER TORSO & 6-PACK ABS */}
            <g id="exp-coach-torso">
              {/* V-Taper Frame */}
              <path
                d="M 92 125
                   C 70 146, 70 172, 84 198
                   C 94 208, 106 208, 108 205
                   L 168 205
                   C 170 208, 182 208, 192 198
                   C 206 172, 206 146, 184 125
                   C 166 106, 110 106, 92 125 Z"
                fill="url(#expCoachGrad)"
              />

              {/* Traps */}
              <path
                d="M 120 98
                   C 108 105, 92 118, 90 126
                   L 186 126
                   C 184 118, 168 105, 156 98 Z"
                fill="url(#expCoachGrad)"
              />

              {/* Pecs */}
              <path
                d="M 100 128
                   C 92 142, 94 158, 110 160
                   C 124 162, 136 162, 136 152
                   L 136 128 Z"
                fill="url(#expCoachGrad)"
              />
              <path
                d="M 102 131
                   C 96 140, 98 150, 112 153
                   C 120 155, 132 155, 135 146
                   L 135 130 Z"
                fill="url(#expMuscleSheen)"
                opacity="0.38"
              />
              <path d="M 96 145 C 98 158, 114 160, 136 159" stroke="#172554" strokeWidth="2.5" strokeLinecap="round" />

              <path
                d="M 176 128
                   C 184 142, 182 158, 166 160
                   C 152 162, 140 162, 140 152
                   L 140 128 Z"
                fill="url(#expCoachGrad)"
              />
              <path
                d="M 174 131
                   C 180 140, 178 150, 164 153
                   C 156 155, 144 155, 141 146
                   L 141 130 Z"
                fill="url(#expMuscleSheen)"
                opacity="0.38"
              />
              <path d="M 180 145 C 178 158, 162 160, 140 159" stroke="#172554" strokeWidth="2.5" strokeLinecap="round" />

              <line x1="138" y1="126" x2="138" y2="160" stroke="#172554" strokeWidth="2.4" strokeLinecap="round" />

              {/* Serratus Obliques */}
              <g stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6">
                <path d="M 94 164 Q 101 168 107 167" />
                <path d="M 96 174 Q 103 178 109 177" />
                <path d="M 100 184 Q 105 188 111 187" />

                <path d="M 182 164 Q 175 168 169 167" />
                <path d="M 180 174 Q 173 178 167 177" />
                <path d="M 176 184 Q 171 188 165 187" />
              </g>

              {/* Centerline */}
              <line x1="138" y1="160" x2="138" y2="204" stroke="#172554" strokeWidth="2.2" strokeLinecap="round" />

              {/* 6-Pack Abs Tiles */}
              <rect x="120" y="164" width="15" height="11" rx="3.5" fill="url(#expCoachGrad)" stroke="#1E40AF" strokeWidth="1.4" />
              <rect x="122" y="165" width="11" height="5" rx="2.5" fill="#BAE6FD" opacity="0.35" />
              <rect x="141" y="164" width="15" height="11" rx="3.5" fill="url(#expCoachGrad)" stroke="#1E40AF" strokeWidth="1.4" />
              <rect x="143" y="165" width="11" height="5" rx="2.5" fill="#BAE6FD" opacity="0.35" />

              <rect x="121" y="178" width="14" height="11" rx="3.5" fill="url(#expCoachGrad)" stroke="#1E40AF" strokeWidth="1.4" />
              <rect x="123" y="179" width="10" height="5" rx="2.5" fill="#BAE6FD" opacity="0.35" />
              <rect x="141" y="178" width="14" height="11" rx="3.5" fill="url(#expCoachGrad)" stroke="#1E40AF" strokeWidth="1.4" />
              <rect x="143" y="179" width="10" height="5" rx="2.5" fill="#BAE6FD" opacity="0.35" />

              <rect x="122" y="192" width="14" height="10" rx="3.5" fill="url(#expCoachGrad)" stroke="#1E40AF" strokeWidth="1.4" />
              <rect x="140" y="192" width="14" height="10" rx="3.5" fill="url(#expCoachGrad)" stroke="#1E40AF" strokeWidth="1.4" />
            </g>

            {/* 4. CHARISMATIC ATHLETIC HEAD */}
            <g id="exp-coach-head">
              {/* Muscular Neck */}
              <path
                d="M 124 86
                   C 124 100, 120 118, 122 126
                   L 154 126
                   C 156 118, 152 100, 152 86 Z"
                fill="url(#expCoachGrad)"
              />
              <path d="M 128 98 Q 134 114 136 126" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
              <path d="M 148 98 Q 142 114 140 126" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />

              {/* Head Base */}
              <path
                d="M 116 66
                   C 116 54, 124 48, 138 48
                   C 152 48, 160 54, 160 66
                   C 160 76, 158 84, 152 91
                   C 146 96, 143 98, 138 98
                   C 133 98, 130 96, 124 91
                   C 118 84, 116 76, 116 66 Z"
                fill="url(#expCoachGrad)"
              />

              {/* Cyber Headband */}
              <path
                d="M 115 64
                   C 122 61, 137 61, 144 61
                   C 151 61, 158 62, 161 64
                   L 160 70
                   C 153 67, 140 67, 136 67
                   C 126 67, 119 68, 116 70 Z"
                fill="#0F172A"
              />
              <path d="M 116 66 Q 138 64 160 66" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />

              {/* Hair Fade */}
              <path
                d="M 118 61
                   C 120 50, 126 44, 138 44
                   C 150 44, 156 50, 158 61
                   C 153 55, 145 53, 138 53
                   C 131 53, 123 55, 118 61 Z"
                fill="#0F172A"
              />

              {/* Light Face Mask Area */}
              <path
                d="M 120 73
                   C 120 69, 124 68, 138 68
                   C 152 68, 156 69, 156 73
                   C 156 81, 152 90, 147 93
                   C 143 95, 141 96, 138 96
                   C 135 96, 133 95, 129 93
                   C 124 90, 120 81, 120 73 Z"
                fill="#93C5FD"
              />

              {/* Eyebrows */}
              <path d="M 124 74 L 133 75" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M 152 74 L 143 75" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />

              {/* Eyes */}
              <ellipse cx="129" cy="80" rx="3.8" ry="4.8" fill="#0F172A" />
              <circle cx="130" cy="78.5" r="1.5" fill="#FFFFFF" />
              <circle cx="128" cy="81.5" r="0.8" fill="#38BDF8" />

              <ellipse cx="147" cy="80" rx="3.8" ry="4.8" fill="#0F172A" />
              <circle cx="148" cy="78.5" r="1.5" fill="#FFFFFF" />
              <circle cx="146" cy="81.5" r="0.8" fill="#38BDF8" />

              {/* Nose */}
              <path d="M 138 80 L 137 85 L 140 85" stroke="#1E40AF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />

              {/* Confident Smile */}
              <path d="M 133 89 Q 138 93 143 89" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" fill="none" />
            </g>

            {/* 5. ATHLETIC 3D ARMS */}
            {/* Left Arm (Viewer's left side) */}
            <g id="exp-coach-left-arm">
              {/* Shoulder */}
              <path
                d="M 92 125
                   C 72 131, 64 150, 75 165
                   C 83 172, 96 167, 102 157
                   C 108 146, 104 129, 92 125 Z"
                fill="url(#expCoachGrad)"
              />
              <ellipse cx="85" cy="144" rx="9" ry="11" fill="url(#expMuscleSheen)" opacity="0.38" transform="rotate(-15 85 144)" />

              {/* Bicep & Forearm */}
              <path
                d="M 76 155
                   C 66 172, 66 194, 73 214
                   L 84 214
                   C 88 194, 90 172, 85 155 Z"
                fill="url(#expCoachGrad)"
              />
              {/* Wristband */}
              <rect x="69" y="210" width="16" height="7" rx="2.5" fill="#0F172A" />
              <line x1="70" y1="213.5" x2="84" y2="213.5" stroke="#38BDF8" strokeWidth="1.4" />

              {/* Clenched Fist */}
              <path
                d="M 70 217
                   C 65 222, 66 231, 71 236
                   C 77 239, 83 236, 85 230
                   C 86 224, 82 217, 77 217 Z"
                fill="url(#expCoachGrad)"
              />
              <path d="M 72 225 Q 78 228 84 225" stroke="#1E40AF" strokeWidth="1.4" strokeLinecap="round" />
            </g>

            {/* Right Arm (Viewer's right side) - Interactive per Level */}
            {activeLevel.id === 'advanced' ? (
              /* Advanced: Massive 3D Bicep Flex Peak! */
              <g id="coach-flex">
                {/* Deltoid */}
                <path
                  d="M 184 125
                     C 204 131, 212 150, 201 165
                     C 193 172, 180 167, 174 157
                     C 168 146, 172 129, 184 125 Z"
                  fill="url(#expCoachGrad)"
                />
                {/* Flexed Upper Arm going upward & outward */}
                <path
                  d="M 184 132
                     C 202 128, 222 136, 224 152
                     C 226 166, 208 172, 192 164
                     C 184 159, 180 144, 184 132 Z"
                  fill="url(#expCoachGrad)"
                />
                {/* 3D Bicep Peak */}
                <ellipse cx="206" cy="142" rx="13" ry="11" fill="url(#expCoachGrad)" stroke="#1D4ED8" strokeWidth="2" />
                <ellipse cx="206" cy="140" rx="9" ry="6" fill="url(#expMuscleSheen)" opacity="0.45" />

                {/* Forearm angled upward */}
                <path
                  d="M 218 148
                     C 228 134, 228 108, 219 92
                     C 214 84, 204 90, 207 102
                     C 210 118, 208 136, 208 152 Z"
                  fill="url(#expCoachGrad)"
                />
                {/* Wristband */}
                <rect x="207" y="94" width="15" height="7" rx="2.5" fill="#0F172A" transform="rotate(-15 214 97)" />
                <line x1="208" y1="97.5" x2="221" y2="97.5" stroke="#38BDF8" strokeWidth="1.4" transform="rotate(-15 214 97)" />

                {/* Clenched Power Fist */}
                <ellipse cx="214" cy="88" rx="10" ry="9" fill="url(#expCoachGrad)" stroke="#1D4ED8" strokeWidth="1.8" />
                <path d="M 209 85 Q 214 82 219 85" stroke="#1E40AF" strokeWidth="1.6" fill="none" />
                <circle cx="214" cy="90" r="2.5" fill="#60A5FA" />

                {/* Dynamic Energy Sparks for Advanced */}
                <polygon points="230,86 233,90 237,91 233,92 230,96 229,92 225,91 229,90" fill="#38BDF8" opacity="0.85" />
                <circle cx="228" cy="108" r="1.5" fill="#38BDF8" opacity="0.8" />
                <circle cx="224" cy="74" r="1.5" fill="#FACC15" opacity="0.8" />
              </g>
            ) : activeLevel.id === 'intermediate' ? (
              /* Intermediate: Confident Hand on Hip */
              <g id="coach-hip">
                <path
                  d="M 182 125
                     C 204 140, 214 168, 202 188
                     C 195 198, 184 194, 182 186
                     C 180 168, 180 148, 178 135 Z"
                  fill="url(#expCoachGrad)"
                />
                <ellipse cx="198" cy="158" rx="8" ry="12" fill="url(#expMuscleSheen)" opacity="0.35" transform="rotate(18 198 158)" />
                <rect x="182" y="184" width="16" height="7" rx="2.5" fill="#0F172A" />
                <ellipse cx="186" cy="192" rx="10" ry="7.5" fill="url(#expCoachGrad)" stroke="#1D4ED8" strokeWidth="1.8" />
              </g>
            ) : (
              /* Beginner: Friendly Encouraging Thumbs-Up */
              <g id="coach-thumbsup">
                <path
                  d="M 182 125
                     C 198 138, 204 164, 200 188
                     C 198 198, 188 196, 186 188
                     C 184 168, 182 148, 178 135 Z"
                  fill="url(#expCoachGrad)"
                />
                <rect x="188" y="186" width="16" height="7" rx="2.5" fill="#0F172A" />
                {/* Fist & Thumb Up */}
                <circle cx="198" cy="194" r="9" fill="url(#expCoachGrad)" stroke="#1D4ED8" strokeWidth="1.6" />
                <path d="M 197 189 L 197 178 C 197 175, 202 175, 202 178 L 202 189" fill="url(#expCoachGrad)" stroke="#1D4ED8" strokeWidth="1.6" />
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
