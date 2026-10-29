import { motion } from 'framer-motion'
import { beep } from '@app/lib/sound.js'
import { getCharacterMorph } from '@domains/companion/lib/character-morphs.js'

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
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.32" />
              <stop offset="50%" stopColor="#0F172A" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="mealCoachGrad" x1="195" y1="40" x2="195" y2="360" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="25%" stopColor="#3B82F6" />
              <stop offset="70%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>

            <linearGradient id="mealMuscleSheen" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#BAE6FD" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="mealCompGrad" x1="118" y1="210" x2="118" y2="350" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="35%" stopColor="#2563EB" />
              <stop offset="85%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
            </linearGradient>

            <linearGradient id="mealShortsGrad" x1="195" y1="190" x2="195" y2="260" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="60%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>

            <linearGradient id="mealSneakerSoleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>

            {/* Ceramic Bowl Gradient */}
            <linearGradient id="bowlGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>

          {/* Floor Shadows */}
          <ellipse cx="202" cy="354" rx="72" ry="12" fill="url(#mealShadow)" />
          <ellipse cx="118" cy="354" rx="38" ry="9" fill="url(#mealShadow)" />

          {/* ======================================================== */}
          {/* COACH GORDOL (Athletic Bodybuilder Holding Nutritious Bowl) */}
          {/* ======================================================== */}
          <g id="coach-meal">
            {/* 1. ATHLETIC LEGS */}
            {/* Left Leg (Viewer's left) */}
            <g id="meal-coach-left-leg">
              <path
                d="M 166 235
                   C 158 255, 156 278, 168 298
                   C 171 303, 180 306, 187 303
                   C 195 298, 197 278, 197 239 Z"
                fill="url(#mealCoachGrad)"
              />
              <path d="M 174 242 Q 172 268 181 294" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
              <ellipse cx="178" cy="302" rx="9" ry="7" fill="url(#mealCoachGrad)" />
              <ellipse cx="178" cy="301" rx="6" ry="4" fill="#93C5FD" opacity="0.35" />

              {/* Calf */}
              <path
                d="M 169 305
                   C 161 320, 161 336, 169 348
                   L 184 348
                   C 192 336, 192 320, 186 305 Z"
                fill="url(#mealCoachGrad)"
              />
              {/* Sneaker */}
              <path d="M 168 344 Q 177 341 185 344 L 186 352 L 167 352 Z" fill="#1E293B" />
              <path
                d="M 165 350
                   C 160 355, 158 361, 160 364
                   L 194 364
                   C 197 361, 196 354, 189 350 Z"
                fill="#0F172A"
              />
              <path d="M 167 357 Q 177 354 190 358" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
              <path
                d="M 159 362
                   C 159 366, 164 367, 177 367
                   C 190 367, 195 366, 196 362
                   L 194 361 L 161 361 Z"
                fill="url(#mealSneakerSoleGrad)"
              />
            </g>

            {/* Right Leg (Viewer's right) */}
            <g id="meal-coach-right-leg">
              <path
                d="M 207 235
                   C 207 278, 209 298, 217 303
                   C 224 306, 233 303, 236 298
                   C 248 278, 246 255, 237 235 Z"
                fill="url(#mealCoachGrad)"
              />
              <path d="M 229 242 Q 231 268 222 294" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
              <ellipse cx="225" cy="302" rx="9" ry="7" fill="url(#mealCoachGrad)" />
              <ellipse cx="225" cy="301" rx="6" ry="4" fill="#93C5FD" opacity="0.35" />

              {/* Calf */}
              <path
                d="M 218 305
                   C 212 320, 212 336, 220 348
                   L 235 348
                   C 243 336, 243 320, 235 305 Z"
                fill="url(#mealCoachGrad)"
              />
              {/* Sneaker */}
              <path d="M 219 344 Q 228 341 236 344 L 237 352 L 218 352 Z" fill="#1E293B" />
              <path
                d="M 216 350
                   C 211 355, 209 361, 211 364
                   L 245 364
                   C 248 361, 247 354, 240 350 Z"
                fill="#0F172A"
              />
              <path d="M 218 357 Q 228 354 241 358" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
              <path
                d="M 210 362
                   C 210 366, 215 367, 228 367
                   C 241 367, 246 366, 247 362
                   L 245 361 L 212 361 Z"
                fill="url(#mealSneakerSoleGrad)"
              />
            </g>

            {/* 2. ATHLETIC COMPRESSION SHORTS */}
            <g id="meal-coach-shorts">
              <path
                d="M 166 202
                   C 154 222, 152 242, 188 246
                   C 197 247, 199 238, 201 232
                   C 203 238, 205 247, 214 246
                   C 250 242, 248 222, 236 202 Z"
                fill="url(#mealShortsGrad)"
              />
              <path d="M 153 239 Q 171 247 189 244" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <path d="M 213 244 Q 231 247 249 239" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              <rect x="165" y="198" width="72" height="7" rx="3.5" fill="#0F172A" />
              <line x1="168" y1="201.5" x2="234" y2="201.5" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" />
            </g>

            {/* 3. V-TAPER TORSO & 6-PACK ABS */}
            <g id="meal-coach-torso">
              {/* Torso Frame */}
              <path
                d="M 154 122
                   C 134 144, 134 170, 146 196
                   C 156 206, 168 206, 170 203
                   L 230 203
                   C 232 206, 244 206, 254 196
                   C 266 170, 266 144, 246 122
                   C 228 104, 172 104, 154 122 Z"
                fill="url(#mealCoachGrad)"
              />

              {/* Traps */}
              <path
                d="M 182 96
                   C 170 103, 154 116, 152 124
                   L 248 124
                   C 246 116, 230 103, 218 96 Z"
                fill="url(#mealCoachGrad)"
              />

              {/* Pecs */}
              <path d="M 162 126 C 154 140, 156 156, 172 158 C 186 160, 198 160, 198 150 L 198 126 Z" fill="url(#mealCoachGrad)" />
              <path d="M 164 129 C 158 138, 160 148, 174 151 C 182 153, 194 153, 197 144 L 197 128 Z" fill="url(#mealMuscleSheen)" opacity="0.38" />
              <path d="M 158 143 C 160 156, 176 158, 198 157" stroke="#172554" strokeWidth="2.5" strokeLinecap="round" />

              <path d="M 238 126 C 246 140, 244 156, 228 158 C 214 160, 202 160, 202 150 L 202 126 Z" fill="url(#mealCoachGrad)" />
              <path d="M 236 129 C 242 138, 240 148, 226 151 C 218 153, 206 153, 203 144 L 203 128 Z" fill="url(#mealMuscleSheen)" opacity="0.38" />
              <path d="M 242 143 C 240 156, 224 158, 202 157" stroke="#172554" strokeWidth="2.5" strokeLinecap="round" />

              <line x1="200" y1="124" x2="200" y2="158" stroke="#172554" strokeWidth="2.4" strokeLinecap="round" />

              {/* Obliques & 6-Pack */}
              <line x1="200" y1="158" x2="200" y2="202" stroke="#172554" strokeWidth="2.2" strokeLinecap="round" />
              <rect x="183" y="162" width="14" height="10" rx="3" fill="url(#mealCoachGrad)" stroke="#1E40AF" strokeWidth="1.3" />
              <rect x="203" y="162" width="14" height="10" rx="3" fill="url(#mealCoachGrad)" stroke="#1E40AF" strokeWidth="1.3" />
              <rect x="184" y="176" width="13" height="10" rx="3" fill="url(#mealCoachGrad)" stroke="#1E40AF" strokeWidth="1.3" />
              <rect x="203" y="176" width="13" height="10" rx="3" fill="url(#mealCoachGrad)" stroke="#1E40AF" strokeWidth="1.3" />
              <rect x="185" y="190" width="13" height="9" rx="3" fill="url(#mealCoachGrad)" stroke="#1E40AF" strokeWidth="1.3" />
              <rect x="202" y="190" width="13" height="9" rx="3" fill="url(#mealCoachGrad)" stroke="#1E40AF" strokeWidth="1.3" />
            </g>

            {/* 4. CHARISMATIC ATHLETIC HEAD */}
            <g id="meal-coach-head">
              {/* Muscular Neck */}
              <path d="M 186 84 C 186 98, 182 116, 184 124 L 216 124 C 218 116, 214 98, 214 84 Z" fill="url(#mealCoachGrad)" />
              <path d="M 190 96 Q 196 112 198 124" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
              <path d="M 210 96 Q 204 112 202 124" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />

              {/* Head Base */}
              <path
                d="M 178 64
                   C 178 52, 186 46, 200 46
                   C 214 46, 222 52, 222 64
                   C 222 74, 220 82, 214 89
                   C 208 94, 205 96, 200 96
                   C 195 96, 192 94, 186 89
                   C 180 82, 178 74, 178 64 Z"
                fill="url(#mealCoachGrad)"
              />

              {/* Cyber Headband */}
              <path
                d="M 177 62
                   C 184 59, 199 59, 206 59
                   C 213 59, 220 60, 223 62
                   L 222 68
                   C 215 65, 202 65, 198 65
                   C 188 65, 181 66, 178 68 Z"
                fill="#0F172A"
              />
              <path d="M 178 64 Q 200 62 222 64" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />

              {/* Hair Fade */}
              <path
                d="M 180 59
                   C 182 48, 188 42, 200 42
                   C 212 42, 218 48, 220 59
                   C 215 53, 207 51, 200 51
                   C 193 51, 185 53, 180 59 Z"
                fill="#0F172A"
              />

              {/* Light Face Mask Area */}
              <path
                d="M 182 71
                   C 182 67, 186 66, 200 66
                   C 214 66, 218 67, 218 71
                   C 218 79, 214 88, 209 91
                   C 205 93, 203 94, 200 94
                   C 197 94, 195 93, 191 91
                   C 186 88, 182 79, 182 71 Z"
                fill="#93C5FD"
              />

              {/* Eyebrows */}
              <path d="M 186 72 L 195 73" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M 214 72 L 205 73" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />

              {/* Eyes */}
              <ellipse cx="191" cy="78" rx="3.6" ry="4.6" fill="#0F172A" />
              <circle cx="192" cy="76.5" r="1.4" fill="#FFFFFF" />
              <circle cx="190" cy="79.5" r="0.8" fill="#38BDF8" />

              <ellipse cx="209" cy="78" rx="3.6" ry="4.6" fill="#0F172A" />
              <circle cx="210" cy="76.5" r="1.4" fill="#FFFFFF" />
              <circle cx="208" cy="79.5" r="0.8" fill="#38BDF8" />

              {/* Nose */}
              <path d="M 200 78 L 199 83 L 202 83" stroke="#1E40AF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />

              {/* Friendly Nutrition Smile */}
              <path d="M 195 87 Q 200 91 205 87" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" fill="none" />
            </g>

            {/* 5. ARMS HOLDING NUTRITION BOWL */}
            {/* Left Arm (holding left side of bowl) */}
            <g id="meal-coach-left-arm">
              <path
                d="M 154 122
                   C 136 132, 132 154, 142 168
                   C 148 174, 162 176, 175 174
                   L 173 162
                   C 162 164, 152 162, 148 156
                   C 144 148, 146 134, 158 124 Z"
                fill="url(#mealCoachGrad)"
              />
              <rect x="168" y="164" width="8" height="14" rx="2.5" fill="#0F172A" transform="rotate(-15 172 171)" />
              <ellipse cx="178" cy="172" rx="7" ry="6" fill="url(#mealCoachGrad)" stroke="#1E40AF" strokeWidth="1.4" />
            </g>

            {/* Right Arm (holding right side of bowl) */}
            <g id="meal-coach-right-arm">
              <path
                d="M 246 122
                   C 264 132, 268 154, 258 168
                   C 252 174, 238 176, 225 174
                   L 227 162
                   C 238 164, 248 162, 252 156
                   C 256 148, 254 134, 242 124 Z"
                fill="url(#mealCoachGrad)"
              />
              <rect x="224" y="164" width="8" height="14" rx="2.5" fill="#0F172A" transform="rotate(15 228 171)" />
              <ellipse cx="222" cy="172" rx="7" ry="6" fill="url(#mealCoachGrad)" stroke="#1E40AF" strokeWidth="1.4" />
            </g>

            {/* 6. COACH BIG HEALTHY NUTRITION BOWL */}
            <g id="coach-nutrition-bowl" transform="translate(166, 154)">
              {/* Ceramic Bowl with Specular Curve */}
              <ellipse cx="34" cy="24" rx="34" ry="15" fill="url(#bowlGrad)" stroke="#CBD5E1" strokeWidth="1.6" filter="drop-shadow(0 4px 6px rgba(15,23,42,0.18))" />
              {/* Bowl Inner Lip */}
              <ellipse cx="34" cy="20" rx="31" ry="12" fill="#F1F5F9" />

              {/* Delicious Fresh Salad Base */}
              <ellipse cx="34" cy="18" rx="29" ry="10" fill="#22C55E" />

              {/* Grilled Chicken / Salmon Strips */}
              <rect x="18" y="14" width="16" height="6" rx="2.5" fill="#F97316" transform="rotate(-12 26 17)" stroke="#EA580C" strokeWidth="0.8" />
              <line x1="20" y1="17" x2="32" y2="17" stroke="#C2410C" strokeWidth="0.8" />

              {/* Avocado Slices */}
              <ellipse cx="44" cy="15" rx="8" ry="4" fill="#84CC16" transform="rotate(20 44 15)" />
              <ellipse cx="44" cy="15" rx="5" ry="2.5" fill="#BEF264" transform="rotate(20 44 15)" />

              {/* Cherry Tomatoes */}
              <circle cx="34" cy="21" r="4.5" fill="#EF4444" />
              <circle cx="32.5" cy="19.5" r="1.2" fill="#FFFFFF" opacity="0.8" />
              <circle cx="24" cy="20" r="3.8" fill="#DC2626" />

              {/* Golden Corn / Quinoa */}
              <circle cx="38" cy="17" r="2.2" fill="#FACC15" />
              <circle cx="48" cy="20" r="2.5" fill="#FACC15" />
              <circle cx="29" cy="15" r="2" fill="#FACC15" />

              {/* Bowl Specular Rim Sheen */}
              <path d="M 6 22 Q 34 32 62 22" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.8" />
            </g>
          </g>

          {/* ======================================================== */}
          {/* COMPANION MASCOT (Holding Little Bowl Matching Coach!) */}
          {/* ======================================================== */}
          <g id="comp-meal" transform={`scale(${morph.scaleX}, ${morph.scaleY})`} style={{ transformOrigin: '118px 290px' }}>
            {/* Feet */}
            <ellipse cx="106" cy="346" rx="13" ry="10" fill="#1D4ED8" />
            <ellipse cx="130" cy="346" rx="13" ry="10" fill="#1D4ED8" />

            {/* 3D Pear Body */}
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
            {/* Head Specular Sheen */}
            <ellipse cx="118" cy="242" rx="18" ry="12" fill="#FFFFFF" opacity="0.32" />

            {/* Rosy Cheeks */}
            <g opacity="0.55">
              <circle cx="98" cy="274" r="4.5" fill="#F472B6" />
              <circle cx="138" cy="274" r="4.5" fill="#F472B6" />
            </g>

            {/* Female Bow if isFemale */}
            {isFemale && (
              <g transform="translate(142, 230) scale(0.6) rotate(16)">
                <path d="M 0 0 C -15 -15, -22 5, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                <path d="M 0 0 C 15 -15, 22 5, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.8" />
                <circle cx="0" cy="2" r="3.5" fill="#E11D48" />
              </g>
            )}

            {/* Eyes */}
            <ellipse cx="108" cy="262" rx="6.5" ry="8.5" fill="#0F172A" />
            <circle cx="110" cy="259.5" r="2.2" fill="#FFFFFF" />
            <circle cx="107" cy="264" r="0.8" fill="#38BDF8" />

            <ellipse cx="128" cy="262" rx="6.5" ry="8.5" fill="#0F172A" />
            <circle cx="130" cy="259.5" r="2.2" fill="#FFFFFF" />
            <circle cx="127" cy="264" r="0.8" fill="#38BDF8" />

            {/* Female Lashes */}
            {isFemale && (
              <g stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" fill="none">
                <path d="M 101 256 Q 97 252 95 255" />
                <path d="M 135 256 Q 139 252 141 255" />
              </g>
            )}

            {/* Smile / Mouth reactive to meals */}
            {dailyMeals === '4-5' ? (
              <path d="M 114 274 Q 118 282 122 274 Z" fill="#EF4444" stroke="#0F172A" strokeWidth="1.6" />
            ) : dailyMeals === '3' ? (
              <path d="M 114 274 Q 118 279 122 274" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            ) : dailyMeals === '1-2' ? (
              <path d="M 115 274 Q 118 277 121 274" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" fill="none" />
            ) : (
              <circle cx="118" cy="275" r="2.2" fill="#0F172A" />
            )}

            {/* Little Hands Holding Little White Bowl */}
            <path d="M 94 282 C 92 296, 102 306, 110 304" stroke="#1D4ED8" strokeWidth="5.5" strokeLinecap="round" fill="none" />
            <path d="M 142 282 C 144 296, 134 306, 126 304" stroke="#1D4ED8" strokeWidth="5.5" strokeLinecap="round" fill="none" />

            {/* Mini Nutritious Bowl */}
            <g transform="translate(103, 290)">
              <ellipse cx="15" cy="12" rx="17" ry="8.5" fill="url(#bowlGrad)" stroke="#CBD5E1" strokeWidth="1.2" filter="drop-shadow(0 2px 4px rgba(15,23,42,0.15))" />
              <ellipse cx="15" cy="10" rx="14.5" ry="6.5" fill="#22C55E" />
              <circle cx="10" cy="9" r="2.5" fill="#EF4444" />
              <circle cx="16" cy="8" r="2.5" fill="#F97316" />
              <circle cx="21" cy="9" r="2.5" fill="#FACC15" />

              {/* Reactive Sparkle for 3 or 4-5 meals */}
              {(dailyMeals === '3' || dailyMeals === '4-5') && (
                <polygon points="15,0 16.5,3.5 20,4.5 16.5,5.5 15,9 13.5,5.5 10,4.5 13.5,3.5" fill="#FACC15" opacity="0.9" />
              )}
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
