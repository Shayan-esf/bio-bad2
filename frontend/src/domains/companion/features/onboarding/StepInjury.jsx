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
      <div className="relative w-full max-w-[280px] h-[310px] sm:h-[330px] flex items-center justify-center my-1">
        <svg
          viewBox="0 0 340 430"
          className="w-full h-full overflow-visible select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Ground Shadow */}
            <radialGradient id="injGroundShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#020617" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#020617" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>

            {/* 3D Muscular Body Gradient */}
            <linearGradient id="injCoachGrad" x1="170" y1="35" x2="170" y2="415" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="18%" stopColor="#3B82F6" />
              <stop offset="60%" stopColor="#1D4ED8" />
              <stop offset="90%" stopColor="#1E3A8A" />
              <stop offset="100%" stopColor="#172554" />
            </linearGradient>

            {/* Specular Light Sheen for Muscles */}
            <linearGradient id="injMuscleSheen" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#BAE6FD" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
            </linearGradient>

            {/* Modern Athletic Gym Shorts */}
            <linearGradient id="injShortsGrad" x1="170" y1="210" x2="170" y2="275" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>

            {/* Sneaker Midsole Gradient */}
            <linearGradient id="injSneakerSoleGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>

            {/* Red Hotspot Radial Glow Filter */}
            <radialGradient id="redAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.8" />
              <stop offset="45%" stopColor="#EF4444" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ambient Floor Shadows */}
          <ellipse cx="170" cy="417" rx="105" ry="12" fill="url(#injGroundShadow)" />
          <ellipse cx="138" cy="415" rx="30" ry="6" fill="#020617" opacity="0.3" />
          <ellipse cx="202" cy="415" rx="30" ry="6" fill="#020617" opacity="0.3" />

          {/* ======================================================== */}
          {/* COACH GORDOL ELITE ATHLETIC BODYBUILDER (Facing Front) */}
          {/* ======================================================== */}
          <g id="coach-body">
            {/* 1. ATHLETIC LEGS (QUADS, KNEES, CALVES & SNEAKERS) */}
            {/* Left Leg (Viewer's Left) */}
            <g id="left-leg">
              {/* Thigh / Quadriceps */}
              <path
                d="M 124 252
                   C 114 275, 112 300, 126 322
                   C 130 328, 140 332, 148 328
                   C 158 322, 160 300, 160 258 Z"
                fill="url(#injCoachGrad)"
              />
              {/* Vastus Medialis (Teardrop muscle above knee) */}
              <path
                d="M 144 296
                   C 142 312, 146 324, 154 322
                   C 158 316, 158 302, 152 296 Z"
                fill="#60A5FA"
                opacity="0.35"
              />
              {/* Quad Muscle Division line */}
              <path d="M 134 262 Q 132 292 142 318" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

              {/* Knee Joint & Patella */}
              <ellipse cx="140" cy="328" rx="12" ry="9" fill="url(#injCoachGrad)" />
              <ellipse cx="140" cy="327" rx="8" ry="5.5" fill="#93C5FD" opacity="0.35" />
              <path d="M 132 333 Q 140 336 148 333" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" />

              {/* Calf / Gastrocnemius (Muscular lower leg) */}
              <path
                d="M 128 332
                   C 118 350, 118 372, 128 392
                   L 146 392
                   C 156 372, 156 350, 148 332 Z"
                fill="url(#injCoachGrad)"
              />
              <path d="M 146 342 Q 152 360 144 382" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />

              {/* Left Sneaker (High Performance Gym Shoe) */}
              <path d="M 127 388 Q 137 385 147 388 L 148 398 L 126 398 Z" fill="#1E293B" />
              <path
                d="M 124 396
                   C 118 402, 116 410, 118 414
                   L 158 414
                   C 162 411, 160 401, 152 396
                   C 146 394, 132 393, 124 396 Z"
                fill="#0F172A"
              />
              <path d="M 126 405 Q 138 401 154 406" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
              <path
                d="M 116 412
                   C 116 416, 122 417, 138 417
                   C 154 417, 160 416, 162 412
                   L 160 410 L 118 410 Z"
                fill="url(#injSneakerSoleGrad)"
              />
              <line x1="120" y1="417" x2="158" y2="417" stroke="#0F172A" strokeWidth="1.5" />
            </g>

            {/* Right Leg (Viewer's Right) */}
            <g id="right-leg">
              {/* Thigh / Quadriceps */}
              <path
                d="M 216 252
                   C 226 275, 228 300, 214 322
                   C 210 328, 200 332, 192 328
                   C 182 322, 180 300, 180 258 Z"
                fill="url(#injCoachGrad)"
              />
              {/* Vastus Medialis (Teardrop) */}
              <path
                d="M 196 296
                   C 198 312, 194 324, 186 322
                   C 182 316, 182 302, 188 296 Z"
                fill="#60A5FA"
                opacity="0.35"
              />
              {/* Quad Muscle Division line */}
              <path d="M 206 262 Q 208 292 198 318" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

              {/* Knee Joint & Patella */}
              <ellipse cx="200" cy="328" rx="12" ry="9" fill="url(#injCoachGrad)" />
              <ellipse cx="200" cy="327" rx="8" ry="5.5" fill="#93C5FD" opacity="0.35" />
              <path d="M 192 333 Q 200 336 208 333" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" />

              {/* Calf / Gastrocnemius */}
              <path
                d="M 212 332
                   C 222 350, 222 372, 212 392
                   L 194 392
                   C 184 350, 184 350, 192 332 Z"
                fill="url(#injCoachGrad)"
              />
              <path d="M 194 342 Q 188 360 196 382" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />

              {/* Right Sneaker */}
              <path d="M 193 388 Q 203 385 213 388 L 214 398 L 192 398 Z" fill="#1E293B" />
              <path
                d="M 188 396
                   C 180 401, 178 411, 182 414
                   L 222 414
                   C 224 410, 222 402, 216 396
                   C 208 393, 194 394, 188 396 Z"
                fill="#0F172A"
              />
              <path d="M 186 406 Q 202 401 214 405" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
              <path
                d="M 178 412
                   C 180 416, 186 417, 202 417
                   C 218 417, 224 416, 224 412
                   L 222 410 L 180 410 Z"
                fill="url(#injSneakerSoleGrad)"
              />
              <line x1="182" y1="417" x2="220" y2="417" stroke="#0F172A" strokeWidth="1.5" />
            </g>

            {/* 2. MODERN ATHLETIC SHORTS (FIT & ERGONOMIC) */}
            <g id="athletic-shorts">
              <path
                d="M 128 214
                   C 114 238, 110 262, 154 266
                   C 166 267, 169 256, 170 248
                   C 171 256, 174 267, 186 266
                   C 230 262, 226 238, 212 214 Z"
                fill="url(#injShortsGrad)"
              />
              <path d="M 112 258 Q 134 267 155 264" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M 185 264 Q 206 267 228 258" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M 170 216 L 170 248" stroke="#475569" strokeWidth="2" strokeDasharray="3 2" />
              <rect x="127" y="210" width="86" height="8" rx="4" fill="#0F172A" />
              <path d="M 130 214 L 210 214" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
              <polygon points="124,244 130,242 128,247" fill="#38BDF8" />
            </g>

            {/* 3. POWERFUL V-TAPER TORSO & SCULPTED ABS */}
            <g id="torso-abs">
              {/* Latissimus Dorsi (V-Taper Foundation) */}
              <path
                d="M 112 124
                   C 86 148, 86 178, 102 208
                   C 114 220, 130 220, 132 216
                   L 208 216
                   C 210 220, 226 220, 238 208
                   C 254 178, 254 148, 228 124
                   C 206 102, 134 102, 112 124 Z"
                fill="url(#injCoachGrad)"
              />

              {/* Trapezius / Neck Base (کول‌های پرقدرت) */}
              <path
                d="M 148 92
                   C 134 100, 114 116, 110 126
                   L 230 126
                   C 226 116, 206 100, 192 92 Z"
                fill="url(#injCoachGrad)"
              />
              <path d="M 148 92 Q 132 110 114 126" stroke="#93C5FD" strokeWidth="2" opacity="0.45" strokeLinecap="round" />
              <path d="M 192 92 Q 208 110 226 126" stroke="#1E40AF" strokeWidth="2" opacity="0.6" strokeLinecap="round" />

              {/* Clavicles (ترقوه) */}
              <path d="M 126 126 Q 148 131 168 128" stroke="#1E40AF" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M 172 128 Q 192 131 214 126" stroke="#1E40AF" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M 128 125 Q 148 129 168 126" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
              <path d="M 172 126 Q 192 129 212 125" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />

              {/* Left Pectoral Plate */}
              <path
                d="M 124 130
                   C 114 146, 116 164, 136 166
                   C 152 168, 168 168, 168 156
                   L 168 130 Z"
                fill="url(#injCoachGrad)"
              />
              <path
                d="M 126 133
                   C 120 144, 122 155, 138 158
                   C 148 160, 162 160, 166 150
                   L 166 132 Z"
                fill="url(#injMuscleSheen)"
                opacity="0.4"
              />
              <path d="M 118 150 C 120 165, 140 167, 168 166" stroke="#172554" strokeWidth="3" strokeLinecap="round" />

              {/* Right Pectoral Plate */}
              <path
                d="M 216 130
                   C 226 146, 224 164, 204 166
                   C 188 168, 172 168, 172 156
                   L 172 130 Z"
                fill="url(#injCoachGrad)"
              />
              <path
                d="M 214 133
                   C 220 144, 218 155, 202 158
                   C 192 160, 178 160, 174 150
                   L 174 132 Z"
                fill="url(#injMuscleSheen)"
                opacity="0.4"
              />
              <path d="M 222 150 C 220 165, 200 167, 172 166" stroke="#172554" strokeWidth="3" strokeLinecap="round" />

              {/* Center Sternum Line */}
              <line x1="170" y1="128" x2="170" y2="167" stroke="#172554" strokeWidth="2.8" strokeLinecap="round" />

              {/* Serratus Anterior Ribs (عضلات دندانه‌ای) */}
              <g stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.6">
                <path d="M 116 172 Q 124 177 132 176" />
                <path d="M 118 184 Q 126 189 134 187" />
                <path d="M 122 196 Q 128 201 136 199" />

                <path d="M 224 172 Q 216 177 208 176" />
                <path d="M 222 184 Q 214 189 206 187" />
                <path d="M 218 196 Q 212 201 204 199" />
              </g>

              {/* Six-Pack Abs (عضلات شش‌تکه ۳D) */}
              <line x1="170" y1="167" x2="170" y2="216" stroke="#172554" strokeWidth="2.5" strokeLinecap="round" />

              {/* Upper Abs */}
              <rect x="148" y="171" width="18" height="13" rx="4" fill="url(#injCoachGrad)" stroke="#1E40AF" strokeWidth="1.6" />
              <rect x="150" y="172" width="14" height="6" rx="3" fill="#BAE6FD" opacity="0.35" />
              <rect x="174" y="171" width="18" height="13" rx="4" fill="url(#injCoachGrad)" stroke="#1E40AF" strokeWidth="1.6" />
              <rect x="176" y="172" width="14" height="6" rx="3" fill="#BAE6FD" opacity="0.35" />

              {/* Mid Abs */}
              <rect x="149" y="187" width="17" height="13" rx="4" fill="url(#injCoachGrad)" stroke="#1E40AF" strokeWidth="1.6" />
              <rect x="151" y="188" width="13" height="6" rx="3" fill="#BAE6FD" opacity="0.35" />
              <rect x="174" y="187" width="17" height="13" rx="4" fill="url(#injCoachGrad)" stroke="#1E40AF" strokeWidth="1.6" />
              <rect x="176" y="188" width="13" height="6" rx="3" fill="#BAE6FD" opacity="0.35" />

              {/* Lower Abs */}
              <rect x="151" y="203" width="16" height="13" rx="4" fill="url(#injCoachGrad)" stroke="#1E40AF" strokeWidth="1.6" />
              <rect x="153" y="204" width="12" height="6" rx="3" fill="#BAE6FD" opacity="0.3" />
              <rect x="173" y="203" width="16" height="13" rx="4" fill="url(#injCoachGrad)" stroke="#1E40AF" strokeWidth="1.6" />
              <rect x="175" y="204" width="12" height="6" rx="3" fill="#BAE6FD" opacity="0.3" />

              {/* Apollo's Belt (V-Cut) */}
              <path d="M 136 210 Q 152 222 168 222" stroke="#172554" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <path d="M 204 210 Q 188 222 172 222" stroke="#172554" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            </g>

            {/* 4. ATHLETIC 3D ARMS & HANDS */}
            {/* Left Arm (Viewer's Left) */}
            <g id="left-arm">
              {/* Bicep & Tricep */}
              <path
                d="M 94 154
                   C 78 180, 80 206, 94 228
                   C 102 232, 114 230, 118 224
                   C 126 200, 124 172, 114 154 Z"
                fill="url(#injCoachGrad)"
              />
              <path d="M 104 182 Q 116 195 110 216" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" />
              <ellipse cx="106" cy="196" rx="7" ry="14" fill="#93C5FD" opacity="0.25" transform="rotate(-10 106 196)" />

              {/* Forearm */}
              <path
                d="M 94 226
                   C 86 246, 86 270, 94 294
                   L 108 294
                   C 114 270, 116 246, 110 226 Z"
                fill="url(#injCoachGrad)"
              />
              <path d="M 96 236 Q 90 260 98 284" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />

              {/* Athletic Wristband */}
              <rect x="88" y="290" width="18" height="8" rx="3" fill="#0F172A" />
              <line x1="89" y1="294" x2="105" y2="294" stroke="#38BDF8" strokeWidth="1.6" />

              {/* Clenched Athletic Fist */}
              <path
                d="M 90 298
                   C 84 304, 86 316, 92 322
                   C 100 326, 108 322, 110 314
                   C 112 306, 106 298, 100 298 Z"
                fill="url(#injCoachGrad)"
              />
              <path d="M 92 308 Q 100 312 108 308" stroke="#1E40AF" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M 92 314 Q 100 318 106 314" stroke="#1E40AF" strokeWidth="1.4" strokeLinecap="round" />
              <ellipse cx="100" cy="304" rx="4" ry="2.5" fill="#60A5FA" />

              {/* Massive 3D Boulder Deltoid */}
              <path
                d="M 112 126
                   C 86 134, 78 158, 92 176
                   C 102 184, 118 178, 126 166
                   C 134 152, 128 132, 112 126 Z"
                fill="url(#injCoachGrad)"
              />
              <ellipse cx="104" cy="150" rx="12" ry="15" fill="url(#injMuscleSheen)" opacity="0.4" transform="rotate(-15 104 150)" />
              <path d="M 102 138 C 96 150, 98 162, 108 172" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" />
            </g>

            {/* Right Arm (Viewer's Right) */}
            <g id="right-arm">
              {/* Bicep & Tricep */}
              <path
                d="M 246 154
                   C 262 180, 260 206, 246 228
                   C 238 232, 226 230, 222 224
                   C 214 200, 216 172, 226 154 Z"
                fill="url(#injCoachGrad)"
              />
              <path d="M 236 182 Q 224 195 230 216" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" />
              <ellipse cx="234" cy="196" rx="7" ry="14" fill="#93C5FD" opacity="0.25" transform="rotate(10 234 196)" />

              {/* Forearm */}
              <path
                d="M 246 226
                   C 254 246, 254 270, 246 294
                   L 232 294
                   C 226 270, 224 246, 230 226 Z"
                fill="url(#injCoachGrad)"
              />
              <path d="M 244 236 Q 250 260 242 284" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />

              {/* Athletic Wristband */}
              <rect x="233" y="290" width="18" height="8" rx="3" fill="#0F172A" />
              <line x1="234" y1="294" x2="250" y2="294" stroke="#38BDF8" strokeWidth="1.6" />

              {/* Clenched Fist */}
              <path
                d="M 248 298
                   C 254 304, 252 316, 246 322
                   C 238 326, 230 322, 228 314
                   C 226 306, 232 298, 238 298 Z"
                fill="url(#injCoachGrad)"
              />
              <path d="M 246 308 Q 238 312 230 308" stroke="#1E40AF" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M 246 314 Q 238 318 232 314" stroke="#1E40AF" strokeWidth="1.4" strokeLinecap="round" />
              <ellipse cx="238" cy="304" rx="4" ry="2.5" fill="#60A5FA" />

              {/* Massive 3D Boulder Deltoid */}
              <path
                d="M 228 126
                   C 254 134, 262 158, 248 176
                   C 238 184, 222 178, 214 166
                   C 206 152, 212 132, 228 126 Z"
                fill="url(#injCoachGrad)"
              />
              <ellipse cx="236" cy="150" rx="12" ry="15" fill="url(#injMuscleSheen)" opacity="0.4" transform="rotate(15 236 150)" />
              <path d="M 238 138 C 244 150, 242 162, 232 172" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" />
            </g>

            {/* 5. CHARISMATIC ATHLETIC HEAD & CONFIDENT FACE */}
            <g id="athletic-head">
              {/* Muscular Neck */}
              <path
                d="M 152 78
                   C 152 94, 148 116, 150 126
                   L 190 126
                   C 192 116, 188 94, 188 78 Z"
                fill="url(#injCoachGrad)"
              />
              <path d="M 158 92 Q 166 112 168 126" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
              <path d="M 182 92 Q 174 112 172 126" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

              {/* Chiseled Athletic Head & Jawline */}
              <path
                d="M 144 56
                   C 144 42, 154 36, 170 36
                   C 186 36, 196 42, 196 56
                   C 196 68, 194 78, 186 86
                   C 180 92, 176 94, 170 94
                   C 164 94, 160 92, 154 86
                   C 146 78, 144 68, 144 56 Z"
                fill="url(#injCoachGrad)"
              />

              {/* Athletic High-Tech Headband */}
              <path
                d="M 143 54
                   C 151 51, 169 51, 177 51
                   C 185 51, 193 52, 197 54
                   L 196 61
                   C 188 58, 172 58, 168 58
                   C 156 58, 148 59, 144 61 Z"
                fill="#0F172A"
              />
              <path
                d="M 144 57 Q 170 54 196 57"
                stroke="#38BDF8"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Athletic Hair Fade at top */}
              <path
                d="M 146 50
                   C 148 38, 156 32, 170 32
                   C 184 32, 192 38, 194 50
                   C 188 44, 178 42, 170 42
                   C 162 42, 152 44, 146 50 Z"
                fill="#0F172A"
              />
              <path d="M 156 36 Q 170 33 184 36" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />

              {/* Athletic Face Tone Plate */}
              <path
                d="M 148 64
                   C 148 60, 154 59, 170 59
                   C 186 59, 192 60, 192 64
                   C 192 74, 188 84, 182 87
                   C 176 90, 174 91, 170 91
                   C 166 91, 164 90, 158 87
                   C 152 84, 148 74, 148 64 Z"
                fill="#93C5FD"
              />

              {/* Confident Athletic Eyebrows */}
              <path d="M 154 66 L 165 67" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M 186 66 L 175 67" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />

              {/* Charismatic Eyes with Sparks */}
              <ellipse cx="160" cy="73" rx="4.5" ry="5.5" fill="#0F172A" />
              <circle cx="161.5" cy="71.5" r="1.8" fill="#FFFFFF" />
              <circle cx="159" cy="75" r="0.9" fill="#38BDF8" />

              <ellipse cx="180" cy="73" rx="4.5" ry="5.5" fill="#0F172A" />
              <circle cx="181.5" cy="71.5" r="1.8" fill="#FFFFFF" />
              <circle cx="179" cy="75" r="0.9" fill="#38BDF8" />

              {/* Athletic Nose Contour */}
              <path d="M 170 73 L 169 79 L 172 79" stroke="#1E40AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

              {/* Confident Coach Smile */}
              <path
                d="M 164 83
                   Q 170 87 176 83"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />

              {/* Athletic Chin Dimple */}
              <ellipse cx="170" cy="88" rx="2" ry="1.2" fill="#1E40AF" opacity="0.4" />
            </g>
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
