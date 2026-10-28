import { motion } from 'framer-motion'
import { COMPANION_PALETTES } from '../store/companion-store.js'
import { getCharacterMorph } from '../lib/character-morphs.js'

export default function CompanionSvgRenderer({
  name = 'فندق',
  colorKey = 'blue',
  gender = null,
  occupation = null,
  size = 300,
  mood = 'happy',
  pose = 'holding_card', // 'holding_card' | 'shy_thinking' | 'standing' | 'holding_heart' | 'shadow_monster' | 'coach_kneeling' | 'coach_meditation' | 'coach_pushups' | 'thinking_bubble' | 'wearing_glasses'
  onTap,
  interactive = true,
  className = '',
}) {
  const palette = COMPANION_PALETTES[colorKey] || COMPANION_PALETTES.blue
  const morph = getCharacterMorph(name)
  const isFemale = gender === 'female'

  const isMonster = pose === 'shadow_monster'
  const isCoachKneel = pose === 'coach_kneeling'
  const isCoachMeditate = pose === 'coach_meditation'
  const isCoachPushups = pose === 'coach_pushups'
  const isThinking = pose === 'thinking_bubble'

  const viewBox = isMonster
    ? '0 0 340 460'
    : isCoachKneel
    ? '0 0 340 420'
    : isCoachMeditate
    ? '0 0 340 400'
    : isCoachPushups
    ? '0 0 380 320'
    : isThinking
    ? '0 0 320 420'
    : '0 0 320 380'

  const height = isMonster
    ? size * 1.35
    : isCoachKneel
    ? size * 1.25
    : isCoachMeditate
    ? size * 1.2
    : isCoachPushups
    ? size * 0.95
    : isThinking
    ? size * 1.3
    : size * 1.18

  return (
    <div
      onClick={onTap}
      className={`relative inline-flex items-center justify-center select-none cursor-pointer ${className}`}
      style={{ width: size, height }}
    >
      <motion.svg
        viewBox={viewBox}
        width={size}
        height={height}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        animate={{
          y: [0, -6, 0],
          scaleY: [1, 1.02, 1],
          scaleX: [1, 0.985, 1],
        }}
        transition={{
          duration: 3.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        whileTap={interactive ? { scale: 0.95, y: 4 } : undefined}
        whileHover={interactive ? { scale: 1.02 } : undefined}
      >
        <defs>
          {/* Floor Shadow */}
          <radialGradient id="compGroundShadow" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" stopColor="#0F172A" stopOpacity="0.32" />
            <stop offset="45%" stopColor="#0F172A" stopOpacity="0.16" />
            <stop offset="80%" stopColor="#0F172A" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>

          {/* 3D Body Clay Gradient */}
          <linearGradient id="compBodyGrad" x1="160" y1="40" x2="160" y2="340" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.glow} />
            <stop offset="35%" stopColor={palette.primary} />
            <stop offset="85%" stopColor={palette.secondary} />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0.85" />
          </linearGradient>

          {/* Coach Muscular Body Gradient */}
          <linearGradient id="coachGrad" x1="160" y1="20" x2="160" y2="380" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="30%" stopColor="#3B82F6" />
            <stop offset="75%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>

          {/* Coach Muscle Specular Sheen */}
          <linearGradient id="coachMuscleSheen" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#BAE6FD" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
          </linearGradient>

          {/* Coach Shorts Gradient */}
          <linearGradient id="coachShortsGrad" x1="170" y1="230" x2="170" y2="300" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="50%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          {/* Zen Meditative Glow */}
          <radialGradient id="zenAuraGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.35" />
            <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </radialGradient>

          {/* Metallic Dumbbell Gradient */}
          <linearGradient id="dumbbellGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="50%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>

          {/* Shiny Apple Gradient */}
          <radialGradient id="appleBodyGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#A3E635" />
            <stop offset="40%" stopColor="#65A30D" />
            <stop offset="85%" stopColor="#4D7C0F" />
            <stop offset="100%" stopColor="#365314" />
          </radialGradient>

          {/* 3D Brain Gradient */}
          <radialGradient id="brainGrad" cx="40%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FBCFE8" />
            <stop offset="45%" stopColor="#F472B6" />
            <stop offset="85%" stopColor="#DB2777" />
            <stop offset="100%" stopColor="#9D174D" />
          </radialGradient>

          {/* Coach Apparel / Armor Gradient */}
          <linearGradient id="coachArmorGrad" x1="120" y1="160" x2="120" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="60%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          {/* Top Head Specular Glow */}
          <radialGradient id="compHeadHighlight" cx="150" cy="85" r="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>

          {/* Placard Drop Shadow */}
          <filter id="compCardShadow" x="-10%" y="-10%" width="125%" height="130%">
            <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#0F172A" floodOpacity="0.18" />
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0F172A" floodOpacity="0.08" />
          </filter>

          {/* Heart Gradient */}
          <radialGradient id="heartGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FF6B81" />
            <stop offset="40%" stopColor="#EF4444" />
            <stop offset="90%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </radialGradient>

          {/* Smoke Monster Shadow Filter */}
          <filter id="monsterGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#0F172A" floodOpacity="0.45" />
          </filter>
        </defs>

        {/* ======================================================== */}
        {/* 1. COACH KNEELING POSE (Smart AI Coach + User Selected Companion) */}
        {/* ======================================================== */}
        {isCoachKneel && (
          <g>
            {/* Ground Shadows */}
            <ellipse cx="130" cy="372" rx="110" ry="16" fill="url(#compGroundShadow)" />
            <ellipse cx="270" cy="372" rx="36" ry="9" fill="url(#compGroundShadow)" />

            {/* --- SMART ATHLETIC COACH --- */}
            {/* Left Knee on ground (back layer) */}
            <path
              d="M 76 295 C 55 315, 48 348, 64 362 C 82 368, 106 354, 98 320 Z"
              fill="url(#coachGrad)"
            />
            {/* Left athletic sneaker on ground */}
            <path
              d="M 50 354 C 44 358, 48 368, 62 368 C 76 368, 86 360, 80 352 Z"
              fill="#1E293B"
              stroke="#38BDF8"
              strokeWidth="1.5"
            />

            {/* Right Upright Leg (bent knee forward) */}
            <path
              d="M 142 290 C 168 294, 184 312, 176 342 C 168 366, 140 368, 132 344 C 128 328, 132 300, 142 290 Z"
              fill="url(#coachGrad)"
            />
            {/* Right athletic sneaker planted firmly */}
            <path
              d="M 130 358 C 130 350, 148 350, 168 354 C 174 358, 172 368, 154 368 C 138 368, 130 365, 130 358 Z"
              fill="#1E293B"
              stroke="#38BDF8"
              strokeWidth="1.5"
            />

            {/* Sporty Coach Shorts */}
            <path
              d="M 82 258 C 98 252, 150 252, 166 258 L 176 304 Q 124 316 74 304 Z"
              fill="#0F172A"
            />
            {/* Shorts Cyan Athletic Trim */}
            <path
              d="M 76 302 Q 124 313 174 302"
              stroke="#38BDF8"
              strokeWidth="2.5"
              fill="none"
            />

            {/* Left Arm (resting comfortably on left knee) */}
            <path
              d="M 70 170 C 48 195, 42 235, 58 260 C 68 270, 84 260, 80 238 Z"
              fill="url(#coachGrad)"
            />
            <ellipse cx="76" cy="266" rx="14" ry="10" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.8" />

            {/* Muscular Coach Torso Base */}
            <path
              d="M 68 168 C 64 225, 82 265, 124 270 C 166 265, 184 225, 180 168 Z"
              fill="url(#coachGrad)"
            />

            {/* Athletic Tank Top / Suit */}
            <path
              d="M 72 168 C 68 220, 86 260, 124 265 C 162 260, 180 220, 176 168 L 152 162 Q 124 176 96 162 Z"
              fill="url(#coachArmorGrad)"
            />
            {/* Athletic Seams & Chest Tone */}
            <path d="M 88 202 Q 124 216 160 202" stroke="#334155" strokeWidth="2" fill="none" />
            <line x1="124" y1="202" x2="124" y2="250" stroke="#334155" strokeWidth="1.8" />
            {/* Glowing BioPad Smart AI Core Emblem */}
            <circle cx="124" cy="190" r="9.5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
            <polygon points="124,183 130,190 124,197 118,190" fill="#38BDF8" />

            {/* Right Arm (extended warmly in greeting toward companion) */}
            <path
              d="M 178 170 C 206 195, 218 225, 206 246 C 196 256, 182 242, 178 220 Z"
              fill="url(#coachGrad)"
            />
            {/* Open Welcoming Hand */}
            <path
              d="M 204 238 C 215 242, 226 246, 230 252 C 232 258, 224 262, 212 258 Z"
              fill="#3B82F6"
              stroke="#1D4ED8"
              strokeWidth="1.8"
            />
            <ellipse cx="228" cy="249" rx="7" ry="5.5" fill="#60A5FA" />

            {/* Traps & Neck (smooth connection from shoulders to head) */}
            <path
              d="M 64 172 C 60 156, 90 142, 108 160 L 140 160 C 158 142, 188 156, 184 172 Z"
              fill="url(#coachGrad)"
            />
            <path
              d="M 110 132 Q 108 152 106 162 L 142 162 Q 140 152 138 132 Z"
              fill="url(#coachGrad)"
            />

            {/* Coach Head (Tilted warmly towards the companion) */}
            <g transform="rotate(4 124 108)">
              {/* Head Base */}
              <ellipse cx="124" cy="104" rx="36" ry="34" fill="url(#coachGrad)" />
              {/* Specular 3D Highlight */}
              <ellipse cx="114" cy="88" rx="22" ry="12" fill="#FFFFFF" opacity="0.32" />

              {/* Athletic AI Headband */}
              <path
                d="M 91 99 Q 124 88 157 99 L 158 107 Q 124 96 90 107 Z"
                fill="#0F172A"
              />
              <path
                d="M 95 103 Q 124 93 153 103"
                stroke="#38BDF8"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Face Area */}
              <ellipse cx="132" cy="112" rx="26" ry="20" fill="#93C5FD" />

              {/* Eyes looking down and right at tiny companion */}
              <ellipse cx="125" cy="110" rx="6.5" ry="8" fill="#0F172A" />
              <circle cx="127" cy="108" r="2.4" fill="#FFFFFF" />
              <circle cx="124" cy="114" r="1.2" fill="#FFFFFF" />

              <ellipse cx="143" cy="110" rx="6.5" ry="8" fill="#0F172A" />
              <circle cx="145" cy="108" r="2.4" fill="#FFFFFF" />
              <circle cx="142" cy="114" r="1.2" fill="#FFFFFF" />

              {/* Big Warm Encouraging Smile */}
              <path
                d="M 129 122 Q 137 129 146 122"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinecap="round"
              />

              {/* Cheerful Cheek Blushes */}
              <ellipse cx="118" cy="116" rx="4.5" ry="3" fill="#60A5FA" opacity="0.65" />
              <ellipse cx="150" cy="116" rx="4.5" ry="3" fill="#60A5FA" opacity="0.65" />
            </g>

            {/* --- USER'S CHOSEN COMPANION (Standing Happily on Right) --- */}
            <g
              transform={`translate(268, 305) scale(${morph.scaleX || 1}, ${morph.scaleY || 1}) translate(-268, -305)`}
            >
              {/* Companion Feet */}
              <ellipse cx="254" cy="364" rx="14" ry="9" fill={palette.secondary} />
              <ellipse cx="254" cy="362" rx="12" ry="7" fill={palette.primary} />
              <ellipse cx="282" cy="364" rx="14" ry="9" fill={palette.secondary} />
              <ellipse cx="282" cy="362" rx="12" ry="7" fill={palette.primary} />

              {/* Companion Body */}
              <path
                d="M 268 252
                   C 298 252, 308 278, 308 312
                   C 308 340, 298 360, 268 360
                   C 238 360, 228 340, 228 312
                   C 228 278, 238 252, 268 252 Z"
                fill="url(#compBodyGrad)"
              />

              {/* Head Highlight */}
              <ellipse cx="260" cy="265" rx="18" ry="10" fill="#FFFFFF" opacity="0.35" />

              {/* Blushing Cheeks */}
              <ellipse
                cx="246"
                cy="312"
                rx="6"
                ry="4"
                fill={morph.cheekColor || '#FB7185'}
                opacity={morph.cheekOpacity || 0.55}
              />
              <ellipse
                cx="290"
                cy="312"
                rx="6"
                ry="4"
                fill={morph.cheekColor || '#FB7185'}
                opacity={morph.cheekOpacity || 0.55}
              />

              {/* Adorable Big Shiny Eyes looking UP & LEFT at Coach */}
              <ellipse cx="252" cy="296" rx="9" ry="11" fill="#FFFFFF" />
              <ellipse cx="250" cy="293" rx="6.5" ry="8.5" fill="#0F172A" />
              <circle cx="248" cy="289" r="3" fill="#FFFFFF" />
              <circle cx="253" cy="296" r="1.3" fill="#FFFFFF" />

              <ellipse cx="278" cy="296" rx="9" ry="11" fill="#FFFFFF" />
              <ellipse cx="276" cy="293" rx="6.5" ry="8.5" fill="#0F172A" />
              <circle cx="274" cy="289" r="3" fill="#FFFFFF" />
              <circle cx="279" cy="296" r="1.3" fill="#FFFFFF" />

              {/* Happy Smiling Mouth looking up */}
              <path
                d="M 260 310 Q 266 318 272 310"
                stroke="#0F172A"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Little Cheering Arms */}
              <ellipse
                cx="226"
                cy="298"
                rx="8"
                ry="6"
                fill={palette.primary}
                stroke={palette.secondary}
                strokeWidth="1.2"
                transform="rotate(-20 226 298)"
              />
              <ellipse
                cx="310"
                cy="298"
                rx="8"
                ry="6"
                fill={palette.primary}
                stroke={palette.secondary}
                strokeWidth="1.2"
                transform="rotate(20 310 298)"
              />
            </g>
          </g>
        )}

        {/* ======================================================== */}
        {/* 2. COACH MEDITATION POSE (Levitating Coach + Dumbbell + Apple + Brain) */}
        {/* ======================================================== */}
        {isCoachMeditate && (
          <g id="coach-meditation-pose">
            {/* Ground Shadow & Zen Floating Aura */}
            <ellipse cx="170" cy="372" rx="96" ry="14" fill="url(#compGroundShadow)" />
            <ellipse cx="170" cy="352" rx="115" ry="18" fill="url(#zenAuraGrad)" />
            <ellipse cx="170" cy="350" rx="85" ry="10" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="6 4" opacity="0.4" fill="none" />

            {/* 1. LOTUS CROSSED LEGS (Athletic Quads, Calves & Crossed Feet) */}
            <g id="meditate-legs">
              {/* Left Thigh & Knee (Viewer's left) */}
              <path
                d="M 125 270
                   C 95 272, 75 292, 78 318
                   C 80 334, 100 344, 134 340
                   C 152 338, 165 324, 168 300 Z"
                fill="url(#coachGrad)"
              />
              <path d="M 86 312 Q 108 328 142 328" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
              <ellipse cx="106" cy="318" rx="14" ry="8" fill="url(#coachMuscleSheen)" opacity="0.4" transform="rotate(-15 106 318)" />

              {/* Right Thigh & Knee (Viewer's right) */}
              <path
                d="M 215 270
                   C 245 272, 265 292, 262 318
                   C 260 334, 240 344, 206 340
                   C 188 338, 175 324, 172 300 Z"
                fill="url(#coachGrad)"
              />
              <path d="M 254 312 Q 232 328 198 328" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
              <ellipse cx="234" cy="318" rx="14" ry="8" fill="url(#coachMuscleSheen)" opacity="0.4" transform="rotate(15 234 318)" />

              {/* Crossed Shins Center Bridge */}
              <path
                d="M 112 324
                   C 134 336, 150 348, 170 348
                   C 190 348, 206 336, 228 324
                   C 214 346, 186 355, 170 355
                   C 154 355, 126 346, 112 324 Z"
                fill="url(#coachGrad)"
              />

              {/* Crossed Feet in Lotus (Resting on thighs with athletic sneakers) */}
              {/* Left Foot folded over right thigh */}
              <g transform="translate(196, 310) rotate(-18)">
                <ellipse cx="14" cy="10" rx="16" ry="10" fill="#0F172A" />
                <path d="M 2 10 Q 14 6 26 10" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
                <ellipse cx="14" cy="15" rx="14" ry="3.5" fill="#E2E8F0" />
              </g>

              {/* Right Foot folded under/over left thigh */}
              <g transform="translate(116, 310) rotate(18)">
                <ellipse cx="14" cy="10" rx="16" ry="10" fill="#0F172A" />
                <path d="M 2 10 Q 14 6 26 10" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
                <ellipse cx="14" cy="15" rx="14" ry="3.5" fill="#E2E8F0" />
              </g>
            </g>

            {/* 2. ATHLETIC COMPRESSION SHORTS */}
            <g id="meditate-shorts">
              <path
                d="M 124 238
                   C 106 254, 98 280, 142 284
                   C 158 285, 166 276, 170 268
                   C 174 276, 182 285, 198 284
                   C 242 280, 234 254, 216 238 Z"
                fill="url(#coachShortsGrad)"
              />
              <path d="M 104 276 Q 126 284 148 281" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M 192 281 Q 214 284 236 276" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" fill="none" />
              <rect x="123" y="234" width="94" height="8" rx="4" fill="#0F172A" />
              <line x1="126" y1="238" x2="214" y2="238" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
            </g>

            {/* 3. V-TAPER TORSO & 3D SCULPTED ABS */}
            <g id="meditate-torso">
              {/* Torso Base Silhouette */}
              <path
                d="M 112 144
                   C 86 168, 88 198, 104 228
                   C 114 240, 128 240, 130 238
                   L 210 238
                   C 212 240, 226 240, 236 228
                   C 252 198, 254 168, 228 144
                   C 206 122, 134 122, 112 144 Z"
                fill="url(#coachGrad)"
              />

              {/* Trapezius & Shoulder Slopes */}
              <path
                d="M 148 114
                   C 134 122, 114 138, 110 146
                   L 230 146
                   C 226 138, 206 122, 192 114 Z"
                fill="url(#coachGrad)"
              />
              <path d="M 148 114 Q 132 130 114 146" stroke="#93C5FD" strokeWidth="2" opacity="0.45" strokeLinecap="round" />
              <path d="M 192 114 Q 208 130 226 146" stroke="#1E40AF" strokeWidth="2" opacity="0.6" strokeLinecap="round" />

              {/* Chiseled Pecs (Left & Right) */}
              <path
                d="M 122 148
                   C 112 164, 114 182, 134 184
                   C 150 186, 168 186, 168 174
                   L 168 148 Z"
                fill="url(#coachGrad)"
              />
              <path
                d="M 124 151
                   C 118 162, 120 173, 136 176
                   C 146 178, 162 178, 166 168
                   L 166 150 Z"
                fill="url(#coachMuscleSheen)"
                opacity="0.4"
              />
              <path d="M 116 168 C 118 183, 138 185, 168 184" stroke="#172554" strokeWidth="2.8" strokeLinecap="round" />

              <path
                d="M 218 148
                   C 228 164, 226 182, 206 184
                   C 190 186, 172 186, 172 174
                   L 172 148 Z"
                fill="url(#coachGrad)"
              />
              <path
                d="M 216 151
                   C 222 162, 220 173, 204 176
                   C 194 178, 178 178, 174 168
                   L 174 150 Z"
                fill="url(#coachMuscleSheen)"
                opacity="0.4"
              />
              <path d="M 224 168 C 222 183, 202 185, 172 184" stroke="#172554" strokeWidth="2.8" strokeLinecap="round" />

              <line x1="170" y1="146" x2="170" y2="185" stroke="#172554" strokeWidth="2.6" strokeLinecap="round" />

              {/* Serratus Anterior & Obliques */}
              <g stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.55">
                <path d="M 116 190 Q 124 195 132 194" />
                <path d="M 118 202 Q 126 207 134 205" />
                <path d="M 122 214 Q 128 219 136 217" />

                <path d="M 224 190 Q 216 195 208 194" />
                <path d="M 222 202 Q 214 207 206 205" />
                <path d="M 218 214 Q 212 219 204 217" />
              </g>

              {/* Linea Alba Centerline */}
              <line x1="170" y1="185" x2="170" y2="236" stroke="#172554" strokeWidth="2.4" strokeLinecap="round" />

              {/* Sculpted 6-Pack Rectus Abdominis Blocks */}
              <rect x="148" y="189" width="18" height="13" rx="4" fill="url(#coachGrad)" stroke="#1E40AF" strokeWidth="1.6" />
              <rect x="150" y="190" width="14" height="6" rx="3" fill="#BAE6FD" opacity="0.35" />
              <rect x="174" y="189" width="18" height="13" rx="4" fill="url(#coachGrad)" stroke="#1E40AF" strokeWidth="1.6" />
              <rect x="176" y="190" width="14" height="6" rx="3" fill="#BAE6FD" opacity="0.35" />

              <rect x="149" y="205" width="17" height="13" rx="4" fill="url(#coachGrad)" stroke="#1E40AF" strokeWidth="1.6" />
              <rect x="151" y="206" width="13" height="6" rx="3" fill="#BAE6FD" opacity="0.35" />
              <rect x="174" y="205" width="17" height="13" rx="4" fill="url(#coachGrad)" stroke="#1E40AF" strokeWidth="1.6" />
              <rect x="176" y="206" width="13" height="6" rx="3" fill="#BAE6FD" opacity="0.35" />

              <rect x="151" y="221" width="16" height="12" rx="4" fill="url(#coachGrad)" stroke="#1E40AF" strokeWidth="1.6" />
              <rect x="153" y="222" width="12" height="5" rx="3" fill="#BAE6FD" opacity="0.3" />
              <rect x="173" y="221" width="16" height="12" rx="4" fill="url(#coachGrad)" stroke="#1E40AF" strokeWidth="1.6" />
              <rect x="175" y="222" width="12" height="5" rx="3" fill="#BAE6FD" opacity="0.3" />
            </g>

            {/* 4. ATHLETIC 3D ARMS EXTENDED IN LEVITATION MUDRA */}
            {/* Left Arm (Viewer's left side, holding Dumbbell) */}
            <g id="meditate-left-arm">
              {/* Shoulder Deltoid */}
              <path
                d="M 112 144
                   C 86 150, 76 174, 90 192
                   C 100 200, 116 194, 124 182
                   C 132 168, 128 148, 112 144 Z"
                fill="url(#coachGrad)"
              />
              <ellipse cx="102" cy="168" rx="12" ry="14" fill="url(#coachMuscleSheen)" opacity="0.4" transform="rotate(-15 102 168)" />

              {/* Bicep & Forearm bent upwards with open palm */}
              <path
                d="M 94 180
                   C 70 196, 56 220, 68 238
                   C 76 248, 92 246, 102 236
                   C 114 222, 118 198, 108 180 Z"
                fill="url(#coachGrad)"
              />
              {/* Wristband */}
              <rect x="68" y="224" width="20" height="8" rx="3" fill="#0F172A" transform="rotate(-25 78 228)" />
              <line x1="70" y1="228" x2="86" y2="228" stroke="#38BDF8" strokeWidth="1.5" transform="rotate(-25 78 228)" />

              {/* Sculpted Open Palm supporting Dumbbell */}
              <ellipse cx="68" cy="232" rx="14" ry="10" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" transform="rotate(-15 68 232)" />
              <path d="M 58 226 Q 66 230 76 226" stroke="#1E40AF" strokeWidth="1.6" strokeLinecap="round" />

              {/* Floating Levitation Energy Cushion */}
              <ellipse cx="66" cy="216" rx="26" ry="12" fill="url(#zenAuraGrad)" />
            </g>

            {/* Right Arm (Viewer's right side, holding Apple) */}
            <g id="meditate-right-arm">
              {/* Shoulder Deltoid */}
              <path
                d="M 228 144
                   C 254 150, 264 174, 250 192
                   C 240 200, 224 194, 216 182
                   C 208 168, 212 148, 228 144 Z"
                fill="url(#coachGrad)"
              />
              <ellipse cx="238" cy="168" rx="12" ry="14" fill="url(#coachMuscleSheen)" opacity="0.4" transform="rotate(15 238 168)" />

              {/* Bicep & Forearm bent upwards with open palm */}
              <path
                d="M 246 180
                   C 270 196, 284 220, 272 238
                   C 264 248, 248 246, 238 236
                   C 226 222, 222 198, 232 180 Z"
                fill="url(#coachGrad)"
              />
              {/* Wristband */}
              <rect x="252" y="224" width="20" height="8" rx="3" fill="#0F172A" transform="rotate(25 262 228)" />
              <line x1="254" y1="228" x2="270" y2="228" stroke="#38BDF8" strokeWidth="1.5" transform="rotate(25 262 228)" />

              {/* Sculpted Open Palm supporting Apple */}
              <ellipse cx="272" cy="232" rx="14" ry="10" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" transform="rotate(15 272 232)" />
              <path d="M 264 226 Q 274 230 282 226" stroke="#1E40AF" strokeWidth="1.6" strokeLinecap="round" />

              {/* Floating Levitation Energy Cushion */}
              <ellipse cx="274" cy="216" rx="26" ry="12" fill="url(#zenAuraGrad)" />
            </g>

            {/* 5. CUTE 3D FLOATING DUMBBELL (Levitating above Left Hand) */}
            <g id="floating-dumbbell" transform="translate(42, 178)">
              {/* Energy Sparkles */}
              <circle cx="12" cy="10" r="1.5" fill="#38BDF8" opacity="0.8" />
              <circle cx="50" cy="8" r="1.2" fill="#38BDF8" opacity="0.8" />
              <polygon points="28,2 30,6 34,7 30,8 28,12 26,8 22,7 26,6" fill="#38BDF8" opacity="0.75" />

              {/* Dumbbell Metal Bar */}
              <rect x="16" y="15" width="28" height="6" rx="2.5" fill="url(#dumbbellGrad)" stroke="#334155" strokeWidth="1.2" />
              {/* Grip Knurling */}
              <line x1="26" y1="16" x2="26" y2="20" stroke="#94A3B8" strokeWidth="1" strokeDasharray="1.5 1.5" />
              <line x1="30" y1="16" x2="30" y2="20" stroke="#94A3B8" strokeWidth="1" strokeDasharray="1.5 1.5" />
              <line x1="34" y1="16" x2="34" y2="20" stroke="#94A3B8" strokeWidth="1" strokeDasharray="1.5 1.5" />

              {/* Left Plates */}
              <rect x="7" y="4" width="10" height="28" rx="4" fill="url(#dumbbellGrad)" stroke="#1E293B" strokeWidth="1.4" />
              <rect x="9" y="6" width="3" height="24" rx="1.5" fill="#94A3B8" opacity="0.4" />

              {/* Right Plates */}
              <rect x="43" y="4" width="10" height="28" rx="4" fill="url(#dumbbellGrad)" stroke="#1E293B" strokeWidth="1.4" />
              <rect x="45" y="6" width="3" height="24" rx="1.5" fill="#94A3B8" opacity="0.4" />

              {/* Cute Energetic Dumbbell Face */}
              <circle cx="26" cy="18" r="2.2" fill="#FFFFFF" />
              <circle cx="26" cy="18" r="1.2" fill="#0F172A" />
              <circle cx="34" cy="18" r="2.2" fill="#FFFFFF" />
              <circle cx="34" cy="18" r="1.2" fill="#0F172A" />
              <path d="M 28 21 Q 30 23 32 21" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" fill="none" />
            </g>

            {/* 6. FRESH GLOSSY 3D APPLE (Levitating above Right Hand) */}
            <g id="floating-apple" transform="translate(254, 176)">
              {/* Energy Sparkles */}
              <circle cx="8" cy="8" r="1.4" fill="#A3E635" opacity="0.8" />
              <circle cx="38" cy="12" r="1.2" fill="#A3E635" opacity="0.8" />
              <polygon points="34,2 35,5 38,6 35,7 34,10 33,7 30,6 33,5" fill="#FACC15" opacity="0.85" />

              {/* Stem & Leaf */}
              <path d="M 20 8 Q 23 2 28 3" stroke="#4D7C0F" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <path d="M 23 5 C 28 2, 33 4, 32 8 C 28 8, 25 7, 23 5 Z" fill="#84CC16" stroke="#4D7C0F" strokeWidth="1" />

              {/* 3D Apple Body */}
              <path
                d="M 20 8
                   C 26 8, 36 12, 36 22
                   C 36 32, 28 36, 20 35
                   C 12 36, 4 32, 4 22
                   C 4 12, 14 8, 20 8 Z"
                fill="url(#appleBodyGrad)"
                stroke="#365314"
                strokeWidth="1.2"
              />
              {/* Specular Glint */}
              <ellipse cx="14" cy="16" rx="4.5" ry="3" fill="#FFFFFF" opacity="0.55" transform="rotate(-25 14 16)" />

              {/* Cute Nutrition Smile Face */}
              <circle cx="16" cy="22" r="2.2" fill="#FFFFFF" />
              <circle cx="16.5" cy="21.5" r="1.2" fill="#0F172A" />
              <circle cx="24" cy="22" r="2.2" fill="#FFFFFF" />
              <circle cx="24.5" cy="21.5" r="1.2" fill="#0F172A" />
              <path d="M 18 26 Q 20.5 28.5 23 26" stroke="#0F172A" strokeWidth="1.4" strokeLinecap="round" fill="none" />
              {/* Cheerful Blushes */}
              <circle cx="12" cy="24" r="2" fill="#EF4444" opacity="0.4" />
              <circle cx="28" cy="24" r="2" fill="#EF4444" opacity="0.4" />
            </g>

            {/* 7. CHARISMATIC ATHLETIC HEAD & SERENE MEDITATIVE FACE */}
            <g id="meditate-head">
              {/* Muscular Neck with Throat Shadow */}
              <path
                d="M 152 98
                   C 152 114, 148 136, 150 146
                   L 190 146
                   C 192 136, 188 114, 188 98 Z"
                fill="url(#coachGrad)"
              />
              <path d="M 158 112 Q 166 132 168 146" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
              <path d="M 182 112 Q 174 132 172 146" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.6" />

              {/* Head Base Silhouette */}
              <path
                d="M 144 76
                   C 144 62, 154 56, 170 56
                   C 186 56, 196 62, 196 76
                   C 196 88, 194 98, 186 106
                   C 180 112, 176 114, 170 114
                   C 164 114, 160 112, 154 106
                   C 146 98, 144 88, 144 76 Z"
                fill="url(#coachGrad)"
              />

              {/* Athletic Cyber Headband */}
              <path
                d="M 143 74
                   C 151 71, 169 71, 177 71
                   C 185 71, 193 72, 197 74
                   L 196 81
                   C 188 78, 172 78, 168 78
                   C 156 78, 148 79, 144 81 Z"
                fill="#0F172A"
              />
              <path
                d="M 144 77 Q 170 74 196 77"
                stroke="#38BDF8"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Styled Hair Texture Fade */}
              <path
                d="M 146 70
                   C 148 58, 156 52, 170 52
                   C 184 52, 192 58, 194 70
                   C 188 64, 178 62, 170 62
                   C 162 62, 152 64, 146 70 Z"
                fill="#0F172A"
              />

              {/* Light Face Mask Area */}
              <path
                d="M 148 84
                   C 148 80, 154 79, 170 79
                   C 186 79, 192 80, 192 84
                   C 192 94, 188 104, 182 107
                   C 176 110, 174 111, 170 111
                   C 166 111, 164 110, 158 107
                   C 152 104, 148 94, 148 84 Z"
                fill="#93C5FD"
              />

              {/* Determined Calm Eyebrows */}
              <path d="M 154 85 L 165 86" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M 186 85 L 175 86" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />

              {/* Serene Meditative Eyes (Calm focused look with shiny glint) */}
              <ellipse cx="160" cy="92" rx="4.5" ry="5.5" fill="#0F172A" />
              <circle cx="161.5" cy="90.5" r="1.8" fill="#FFFFFF" />
              <circle cx="159" cy="94" r="0.9" fill="#38BDF8" />

              <ellipse cx="180" cy="92" rx="4.5" ry="5.5" fill="#0F172A" />
              <circle cx="181.5" cy="90.5" r="1.8" fill="#FFFFFF" />
              <circle cx="179" cy="94" r="0.9" fill="#38BDF8" />

              {/* Sculpted Nose */}
              <path d="M 170 92 L 169 98 L 172 98" stroke="#1E40AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

              {/* Serene Confident Smile */}
              <path
                d="M 164 102
                   Q 170 106 176 102"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />

              {/* Chin Cleft Accent */}
              <ellipse cx="170" cy="108" rx="2" ry="1.2" fill="#1E40AF" opacity="0.4" />
            </g>

            {/* 8. CUTE 3D ZEN MEDITATING BRAIN (Floating above Head) */}
            <g id="meditating-brain" transform="translate(138, 12)">
              {/* Zen Halo Aura */}
              <ellipse cx="32" cy="22" rx="40" ry="22" fill="url(#zenAuraGrad)" />
              <ellipse cx="32" cy="20" rx="30" ry="10" stroke="#F472B6" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" fill="none" />

              {/* Brain Left Hemisphere */}
              <path
                d="M 22 28
                   C 6 28, 4 10, 20 8
                   C 22 3, 30 5, 32 10
                   C 32 18, 30 26, 22 28 Z"
                fill="url(#brainGrad)"
                stroke="#DB2777"
                strokeWidth="1.8"
              />
              {/* Brain Right Hemisphere */}
              <path
                d="M 42 28
                   C 58 28, 60 10, 44 8
                   C 42 3, 34 5, 32 10
                   C 32 18, 34 26, 42 28 Z"
                fill="url(#brainGrad)"
                stroke="#DB2777"
                strokeWidth="1.8"
              />

              {/* Brain Convolutions (Grooves) */}
              <path d="M 16 18 Q 22 14 26 18" stroke="#BE185D" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              <path d="M 48 18 Q 42 14 38 18" stroke="#BE185D" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              <path d="M 18 24 Q 24 20 28 23" stroke="#BE185D" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M 46 24 Q 40 20 36 23" stroke="#BE185D" strokeWidth="1.6" fill="none" strokeLinecap="round" />

              {/* Cute Closed Zen Meditating Eyes (^ ^) */}
              <path d="M 20 18 Q 24 14 28 18" stroke="#831843" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M 36 18 Q 40 14 44 18" stroke="#831843" strokeWidth="2" fill="none" strokeLinecap="round" />

              {/* Serene Smile */}
              <path d="M 30 23 Q 32 25 34 23" stroke="#831843" strokeWidth="1.8" fill="none" strokeLinecap="round" />

              {/* Rosy Cheeks */}
              <circle cx="16" cy="20" r="2.5" fill="#FDA4AF" opacity="0.8" />
              <circle cx="48" cy="20" r="2.5" fill="#FDA4AF" opacity="0.8" />

              {/* Meditating Crossed Little Feet */}
              <ellipse cx="26" cy="30" rx="4" ry="2.5" fill="#F472B6" stroke="#DB2777" strokeWidth="1" />
              <ellipse cx="38" cy="30" rx="4" ry="2.5" fill="#F472B6" stroke="#DB2777" strokeWidth="1" />
            </g>
          </g>
        )}

        {/* ======================================================== */}
        {/* 2.5 COACH PUSHUPS POSE (Coach Gordol doing pushups with companion on back) */}
        {/* ======================================================== */}
        {isCoachPushups && (
          <g id="coach-pushups-pose">
            {/* Floor Ambient Shadows */}
            <ellipse cx="205" cy="292" rx="145" ry="14" fill="url(#compGroundShadow)" />
            {/* Hand shadow */}
            <ellipse cx="106" cy="289" rx="24" ry="7" fill="#0F172A" opacity="0.35" />
            <ellipse cx="156" cy="287" rx="20" ry="6" fill="#0F172A" opacity="0.25" />
            {/* Feet toe shadow */}
            <ellipse cx="328" cy="289" rx="26" ry="7" fill="#0F172A" opacity="0.35" />

            {/* Subtle Workout Mat Edge Line */}
            <line x1="50" y1="291" x2="355" y2="291" stroke="#334155" strokeWidth="1.5" strokeDasharray="8 6" opacity="0.4" />

            {/* Coach Gordol Body in Athletic Pushup Plank */}
            <g id="coach-pushup-body">
              {/* 1. BACK LEG (Left Leg in background) */}
              <g id="pushup-left-leg">
                {/* Thigh & Quad */}
                <path
                  d="M 226 182
                     C 255 204, 280 226, 298 245
                     L 288 258
                     C 270 240, 245 218, 218 198 Z"
                  fill="#1E40AF"
                />
                {/* Calf & Shin */}
                <path
                  d="M 294 242
                     C 306 254, 318 268, 324 278
                     L 314 285
                     C 306 274, 294 260, 284 250 Z"
                  fill="#1E3A8A"
                />
                {/* Left Sneaker resting on toes */}
                <path
                  d="M 314 272
                     C 318 266, 328 272, 332 278
                     L 326 287
                     C 318 287, 312 280, 314 272 Z"
                  fill="#0F172A"
                />
                <path d="M 318 277 L 330 282" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M 320 285 L 328 285" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
              </g>

              {/* 2. FRONT LEG (Right Leg in foreground) */}
              <g id="pushup-right-leg">
                {/* Defined Thigh / Quad */}
                <path
                  d="M 216 190
                     C 245 212, 275 235, 294 252
                     C 290 264, 276 262, 268 255
                     C 248 238, 225 218, 204 204 Z"
                  fill="url(#coachGrad)"
                />
                {/* Quad muscle separation */}
                <path d="M 230 205 Q 260 226 280 244" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
                <path d="M 235 200 Q 258 218 275 232" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />

                {/* Knee Joint */}
                <ellipse cx="288" cy="250" rx="9" ry="7" fill="url(#coachGrad)" transform="rotate(35 288 250)" />
                <ellipse cx="288" cy="249" rx="5.5" ry="4" fill="#93C5FD" opacity="0.35" transform="rotate(35 288 250)" />

                {/* Calf (Gastrocnemius) */}
                <path
                  d="M 288 252
                     C 304 263, 318 274, 326 281
                     L 316 288
                     C 306 280, 292 268, 280 258 Z"
                  fill="url(#coachGrad)"
                />
                <path d="M 292 258 Q 306 268 318 278" stroke="#1E40AF" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />

                {/* Sneaker resting firmly on flexed toes */}
                <g id="pushup-sneaker">
                  <path
                    d="M 314 274
                       C 320 268, 332 270, 338 276
                       C 342 280, 342 285, 336 288
                       C 330 290, 320 290, 316 284 Z"
                    fill="#0F172A"
                  />
                  {/* Cyan Tech Accents */}
                  <path d="M 322 277 Q 332 278 338 283" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" fill="none" />
                  {/* Sneaker Sole Cushion */}
                  <path
                    d="M 324 286
                       C 328 286, 336 286, 340 284
                       L 338 288
                       C 334 290, 326 290, 322 288 Z"
                    fill="#E2E8F0"
                  />
                  <line x1="324" y1="289" x2="338" y2="287" stroke="#38BDF8" strokeWidth="1" />
                </g>
              </g>

              {/* 3. ATHLETIC COMPRESSION SHORTS */}
              <g id="pushup-shorts">
                <path
                  d="M 190 178
                     C 225 186, 245 194, 252 208
                     C 248 226, 230 232, 218 228
                     C 198 222, 178 206, 180 192 Z"
                  fill="url(#coachShortsGrad)"
                />
                {/* Cyan Athletic Trim Lines */}
                <path d="M 218 226 Q 236 226 250 208" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M 194 180 Q 218 190 236 200" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.8" />
                {/* Waistband */}
                <path d="M 182 188 Q 190 180 202 180" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
              </g>

              {/* 4. ATHLETIC V-TAPER TORSO IN PLANK */}
              <g id="pushup-torso">
                {/* Torso Core Body Mass */}
                <path
                  d="M 94 168
                     C 120 162, 160 168, 194 180
                     C 196 195, 186 214, 162 220
                     C 134 224, 108 214, 90 188
                     C 86 178, 88 170, 94 168 Z"
                  fill="url(#coachGrad)"
                />

                {/* Back Lats Shelf (Carrying Companion) */}
                <path
                  d="M 120 164
                     C 145 166, 172 172, 194 180
                     L 190 190
                     C 168 182, 142 176, 118 174 Z"
                  fill="#1E40AF"
                  opacity="0.75"
                />

                {/* Pectorals (Chest contracted in pushup tension) */}
                <path
                  d="M 95 174
                     C 110 170, 130 178, 136 194
                     C 138 202, 126 208, 115 208
                     C 100 204, 92 190, 95 174 Z"
                  fill="url(#coachGrad)"
                />
                {/* Pec Sheen */}
                <ellipse cx="114" cy="188" rx="14" ry="9" fill="url(#coachMuscleSheen)" opacity="0.4" transform="rotate(-15 114 188)" />
                <path d="M 100 196 C 108 205, 124 206, 135 198" stroke="#172554" strokeWidth="2.4" strokeLinecap="round" />

                {/* Serratus Anterior / Ribs & Obliques */}
                <g stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.7">
                  <path d="M 136 196 Q 146 198 155 194" />
                  <path d="M 142 205 Q 152 206 160 202" />
                  <path d="M 150 213 Q 158 214 166 210" />
                </g>

                {/* Plank-engaged 6-Pack Tiles */}
                <rect x="135" y="184" width="13" height="9" rx="3" fill="url(#coachGrad)" stroke="#1E40AF" strokeWidth="1.2" transform="rotate(10 141 188)" />
                <rect x="151" y="187" width="13" height="9" rx="3" fill="url(#coachGrad)" stroke="#1E40AF" strokeWidth="1.2" transform="rotate(10 157 191)" />
                <rect x="167" y="190" width="13" height="9" rx="3" fill="url(#coachGrad)" stroke="#1E40AF" strokeWidth="1.2" transform="rotate(10 173 194)" />
              </g>

              {/* 5. ARMS (Weight-bearing pillars) */}
              {/* Left Arm (Background arm planted on floor) */}
              <g id="pushup-left-arm">
                <path
                  d="M 144 170
                     L 158 225
                     L 152 284
                     L 166 284
                     L 172 225
                     L 160 172 Z"
                  fill="#1E40AF"
                />
                <rect x="150" y="274" width="16" height="7" rx="2.5" fill="#0F172A" />
                <line x1="151" y1="277.5" x2="165" y2="277.5" stroke="#38BDF8" strokeWidth="1.2" />
                {/* Flat Palm */}
                <ellipse cx="158" cy="286" rx="14" ry="6" fill="#1D4ED8" stroke="#172554" strokeWidth="1.5" />
              </g>

              {/* Right Arm (Foreground arm - main athletic focal point) */}
              <g id="pushup-right-arm">
                {/* Massive 3D Deltoid (Shoulder) */}
                <circle cx="102" cy="172" r="20" fill="url(#coachGrad)" />
                <ellipse cx="100" cy="168" rx="12" ry="14" fill="url(#coachMuscleSheen)" opacity="0.45" />
                <path d="M 88 182 C 94 190, 110 192, 118 182" stroke="#172554" strokeWidth="2.2" strokeLinecap="round" />

                {/* Upper Arm (Bicep/Tricep) */}
                <path
                  d="M 90 180
                     C 86 195, 88 214, 94 226
                     L 112 224
                     C 114 212, 116 195, 114 180 Z"
                  fill="url(#coachGrad)"
                />
                {/* Tricep Definition Line */}
                <path d="M 90 192 Q 88 210 94 224" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.6" />

                {/* Forearm straight down to floor */}
                <path
                  d="M 93 222
                     C 91 240, 93 260, 96 276
                     L 112 276
                     C 114 260, 115 240, 113 222 Z"
                  fill="url(#coachGrad)"
                />
                <path d="M 104 226 L 104 270" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />

                {/* High-Tech Wristband */}
                <rect x="92" y="272" width="22" height="7.5" rx="3" fill="#0F172A" />
                <line x1="93" y1="275.5" x2="113" y2="275.5" stroke="#38BDF8" strokeWidth="1.5" />

                {/* Anatomical Palm firmly planted on floor */}
                <path
                  d="M 90 282
                     C 86 286, 90 290, 102 290
                     C 116 290, 126 288, 126 284
                     C 126 280, 118 280, 108 280
                     C 98 280, 94 280, 90 282 Z"
                  fill="url(#coachGrad)"
                  stroke="#1D4ED8"
                  strokeWidth="1.6"
                />
                {/* Finger knuckles gripping floor */}
                <line x1="110" y1="284" x2="124" y2="284" stroke="#172554" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="108" y1="287" x2="120" y2="287" stroke="#172554" strokeWidth="1.5" strokeLinecap="round" />
              </g>

              {/* 6. CHARISMATIC ATHLETIC HEAD WITH CYAN HEADBAND */}
              <g id="pushup-head" transform="translate(48, 118)">
                {/* Muscular Neck under effort */}
                <path
                  d="M 36 34
                     C 38 48, 42 62, 48 70
                     L 64 64
                     C 58 52, 54 38, 50 30 Z"
                  fill="url(#coachGrad)"
                />
                <path d="M 42 42 Q 48 56 54 66" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />

                {/* Head Base */}
                <path
                  d="M 16 24
                     C 16 12, 26 4, 40 4
                     C 54 4, 64 12, 64 24
                     C 64 36, 60 46, 52 52
                     C 46 56, 42 58, 38 58
                     C 32 58, 26 54, 22 48
                     C 18 40, 16 32, 16 24 Z"
                  fill="url(#coachGrad)"
                />

                {/* Stylish Hair Fade */}
                <path
                  d="M 18 18
                     C 22 8, 30 2, 40 2
                     C 50 2, 58 8, 62 18
                     C 56 12, 48 10, 40 10
                     C 32 10, 24 12, 18 18 Z"
                  fill="#0F172A"
                />

                {/* Iconic Cyberpunk Cyan Headband */}
                <path
                  d="M 15 22
                     C 24 18, 42 18, 52 18
                     C 58 18, 63 19, 65 22
                     L 64 28
                     C 56 25, 42 25, 36 25
                     C 26 25, 18 26, 16 28 Z"
                  fill="#0F172A"
                />
                <path d="M 16 24 Q 40 22 64 24" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />

                {/* Light Face Mask Area */}
                <path
                  d="M 22 29
                     C 22 26, 26 25, 40 25
                     C 52 25, 56 26, 56 29
                     C 56 38, 52 48, 46 52
                     C 42 54, 40 55, 38 55
                     C 34 55, 32 54, 28 52
                     C 24 48, 22 38, 22 29 Z"
                  fill="#93C5FD"
                />

                {/* Determined Athletic Eyebrows */}
                <path d="M 26 31 L 36 33" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M 52 31 L 42 33" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />

                {/* Focused Eyes */}
                <ellipse cx="32" cy="37" rx="3.8" ry="4.8" fill="#0F172A" />
                <circle cx="33" cy="35.5" r="1.5" fill="#FFFFFF" />
                <circle cx="31" cy="38.5" r="0.8" fill="#38BDF8" />

                <ellipse cx="46" cy="37" rx="3.8" ry="4.8" fill="#0F172A" />
                <circle cx="47" cy="35.5" r="1.5" fill="#FFFFFF" />
                <circle cx="45" cy="38.5" r="0.8" fill="#38BDF8" />

                {/* Nose */}
                <path d="M 39 37 L 38 42 L 41 42" stroke="#1E40AF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />

                {/* Confident Pushup Grin with Teeth */}
                <path d="M 33 46 Q 39 51 45 46" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                <path d="M 35 46.5 Q 39 49 43 46.5" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" fill="none" />

                {/* Dynamic Sweat Droplet of Intense Effort */}
                <g transform="translate(62, 34)">
                  <path d="M 4 0 C 0 5, 0 9, 4 9 C 8 9, 8 5, 4 0 Z" fill="#38BDF8" />
                  <circle cx="3" cy="6" r="1" fill="#FFFFFF" opacity="0.8" />
                </g>
                <g transform="translate(18, 44)">
                  <path d="M 3 0 C 0 3, 0 6, 3 6 C 6 6, 6 3, 3 0 Z" fill="#38BDF8" opacity="0.85" />
                </g>
              </g>
            </g>

            {/* Little Companion Riding Joyfully on Coach's Back! */}
            <motion.g
              animate={{
                y: [0, -5, 0],
                rotate: [0, 1.5, 0],
              }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              transform="translate(138, 86)"
            >
              {/* Soft contact shadow on Gordol's back */}
              <ellipse cx="40" cy="80" rx="22" ry="6" fill="#0F172A" opacity="0.28" />

              {/* Companion scaled by chosen morph */}
              <g
                transform={`scale(${morph.scaleX * 0.72}, ${morph.scaleY * 0.72})`}
                style={{ transformOrigin: '40px 60px' }}
              >
                {/* Companion pear body */}
                <path
                  d="M 40 12
                     C 58 12, 68 24, 68 42
                     C 68 54, 65 65, 70 80
                     C 74 91, 65 106, 40 106
                     C 15 106, 6 91, 10 80
                     C 15 65, 12 54, 12 42
                     C 12 24, 22 12, 40 12 Z"
                  fill="url(#compBodyGrad)"
                />
                {/* Specular head highlight */}
                <ellipse cx="40" cy="32" rx="22" ry="18" fill="url(#compHeadHighlight)" />

                {/* Name Morph Accessories on little companion */}
                {morph.accessory === 'lion_ears' && (
                  <g>
                    <circle cx="18" cy="18" r="8" fill="#F59E0B" stroke="#D97706" strokeWidth="1.5" />
                    <circle cx="62" cy="18" r="8" fill="#F59E0B" stroke="#D97706" strokeWidth="1.5" />
                  </g>
                )}
                {morph.accessory === 'sprout' && (
                  <g>
                    <path d="M 40 14 Q 38 4 40 -2" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <circle cx="40" cy="10" r="3" fill="#EF4444" />
                  </g>
                )}
                {morph.accessory === 'headband' && (
                  <path d="M 16 30 Q 40 26 64 30" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                )}

                {/* Female Bow if chosen */}
                {isFemale && (
                  <g transform="translate(56, 22) scale(0.65) rotate(14)">
                    <path d="M 0 0 C -18 -18, -26 6, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="2" />
                    <path d="M 0 0 C 18 -18, 26 6, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="2" />
                    <circle cx="0" cy="2" r="4" fill="#E11D48" />
                  </g>
                )}

                {/* Big joyful eyes */}
                <ellipse cx="30" cy="38" rx="6" ry="8" fill="#0F172A" />
                <circle cx="32" cy="35" r="2.2" fill="#FFFFFF" />
                <ellipse cx="50" cy="38" rx="6" ry="8" fill="#0F172A" />
                <circle cx="52" cy="35" r="2.2" fill="#FFFFFF" />

                {/* Eyelashes if female */}
                {isFemale && (
                  <g stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" fill="none">
                    <path d="M 24 33 Q 20 28 18 31" />
                    <path d="M 56 33 Q 60 28 62 31" />
                  </g>
                )}

                {/* Rosy Cheeks */}
                <ellipse cx="22" cy="45" rx="5" ry="3.5" fill="#F472B6" opacity="0.5" />
                <ellipse cx="58" cy="45" rx="5" ry="3.5" fill="#F472B6" opacity="0.5" />

                {/* Joyful open mouth */}
                <path d="M 36 47 Q 40 54 44 47 Z" fill="#E11D48" />

                {/* Both arms raised in cheering celebration (\o/) */}
                {/* Left Arm cheering up */}
                <path
                  d="M 18 52 C 4 36, -2 16, 8 10 C 14 6, 18 20, 22 42 Z"
                  fill={palette.primary}
                  stroke={palette.secondary}
                  strokeWidth="1.8"
                />
                <circle cx="8" cy="10" r="4.5" fill={palette.primary} />

                {/* Right Arm cheering up */}
                <path
                  d="M 62 52 C 76 36, 82 16, 72 10 C 66 6, 62 20, 58 42 Z"
                  fill={palette.primary}
                  stroke={palette.secondary}
                  strokeWidth="1.8"
                />
                <circle cx="72" cy="10" r="4.5" fill={palette.primary} />

                {/* Little feet resting on Coach's back */}
                <ellipse cx="28" cy="104" rx="7" ry="5" fill={palette.secondary} />
                <ellipse cx="52" cy="104" rx="7" ry="5" fill={palette.secondary} />
              </g>
            </motion.g>
          </g>
        )}

        {/* ======================================================== */}
        {/* 3. SHADOW MONSTER (Pose: shadow_monster) */}
        {/* ======================================================== */}
        {isMonster && (
          <g filter="url(#monsterGlow)" opacity="0.95">
            <path
              d="M 170 40
                 C 210 25, 250 50, 245 95
                 C 275 110, 285 155, 265 190
                 C 290 220, 275 270, 240 280
                 C 210 320, 150 330, 130 300
                 C 90 310, 60 265, 75 220
                 C 45 190, 65 130, 95 115
                 C 90 60, 135 30, 170 40 Z"
              fill="#1E293B"
            />
            <circle cx="170" cy="110" r="65" fill="#0F172A" />
            <circle cx="215" cy="140" r="45" fill="#1E293B" opacity="0.8" />
            <circle cx="125" cy="140" r="45" fill="#1E293B" opacity="0.8" />

            <path d="M 85 170 C 40 190, 30 240, 65 260 C 80 270, 110 240, 105 210 Z" fill="#0F172A" />
            <path d="M 255 170 C 300 190, 310 240, 275 260 C 260 270, 230 240, 235 210 Z" fill="#0F172A" />

            <ellipse cx="145" cy="115" rx="11" ry="8" transform="rotate(-10 145 115)" fill="#F59E0B" />
            <ellipse cx="195" cy="115" rx="11" ry="8" transform="rotate(10 195 115)" fill="#F59E0B" />
            <ellipse cx="145" cy="115" rx="5" ry="3.5" fill="#FEF08A" />
            <ellipse cx="195" cy="115" rx="5" ry="3.5" fill="#FEF08A" />

            <g transform="translate(48, 220) rotate(-12)">
              <rect x="0" y="0" width="34" height="60" rx="7" fill="#020617" stroke="#475569" strokeWidth="2.5" />
              <rect x="3" y="4" width="28" height="52" rx="4" fill="#E2E8F0" />
              <line x1="8" y1="18" x2="26" y2="18" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
              <line x1="8" y1="26" x2="20" y2="26" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            </g>

            <g transform="translate(262, 230)">
              <circle cx="8" cy="2" r="6" fill="#64748B" />
              <circle cx="26" cy="2" r="6" fill="#64748B" />
              <path d="M 12 4 L 22 4" stroke="#475569" strokeWidth="2.5" />
              <circle cx="17" cy="18" r="16" fill="#F8FAFC" stroke="#475569" strokeWidth="3" />
              <line x1="17" y1="18" x2="17" y2="9" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="17" y1="18" x2="23" y2="18" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="8" y1="32" x2="4" y2="38" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="26" y1="32" x2="30" y2="38" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          </g>
        )}

        {/* ======================================================== */}
        {/* 4. STANDARD MASCOT BODY (Used in standing, card, shy, heart, glasses, thinking) */}
        {/* ======================================================== */}
        {!isCoachKneel && !isCoachMeditate && !isCoachPushups && (
          <g transform={isMonster ? 'translate(10, 80) scale(0.92)' : isThinking ? 'translate(0, 40)' : undefined}>
            {/* 1. Floor Ambient Occlusion Shadow */}
            <ellipse cx="160" cy="358" rx="82" ry="14" fill="url(#compGroundShadow)" />

            {/* Thought Bubble for 'thinking_bubble' (Image 16) */}
            {isThinking && (
              <g transform="translate(0, -35)">
                <ellipse cx="160" cy="40" rx="46" ry="32" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" filter="url(#compCardShadow)" />
                <circle cx="180" cy="85" r="7" fill="#60A5FA" />
                <circle cx="176" cy="100" r="4.5" fill="#60A5FA" />
              </g>
            )}

            {/* Mascot Scaled Core Body and Accessories via morph */}
            <motion.g
              animate={{
                scaleX: morph.scaleX,
                scaleY: morph.scaleY,
              }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              style={{ transformOrigin: '160px 220px' }}
            >
              {/* 2. Feet / Legs */}
              <g>
                <ellipse cx="116" cy="338" rx="22" ry="18" fill={palette.secondary} />
                <ellipse cx="116" cy="336" rx="20" ry="16" fill={palette.primary} />
              </g>
              <g>
                <ellipse cx="204" cy="338" rx="22" ry="18" fill={palette.secondary} />
                <ellipse cx="204" cy="336" rx="20" ry="16" fill={palette.primary} />
              </g>

              {/* 3. Main Chubby Pear Body */}
              <path
                d="M 160 48
                   C 215 48, 246 86, 246 142
                   C 246 178, 238 214, 252 260
                   C 262 295, 238 344, 160 344
                   C 82 344, 58 295, 68 260
                   C 82 214, 74 178, 74 142
                   C 74 86, 105 48, 160 48 Z"
                fill="url(#compBodyGrad)"
              />

              {/* 4. Head Top Soft Lighting Dome */}
              <ellipse cx="160" cy="115" rx="74" ry="60" fill="url(#compHeadHighlight)" />

              {/* Pointy Almond Peak for 'بادوم' */}
              {morph.pointyHead && (
                <path
                  d="M 148 56 Q 160 36 172 56"
                  stroke={palette.secondary}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.6"
                />
              )}

              {/* Character Accessories based on Name */}
              {morph.accessory === 'lion_ears' && (
                <g>
                  {/* Left lion ear */}
                  <circle cx="94" cy="62" r="18" fill="#F59E0B" stroke="#D97706" strokeWidth="2.5" />
                  <circle cx="94" cy="62" r="10" fill="#FEF3C7" />
                  {/* Right lion ear */}
                  <circle cx="226" cy="62" r="18" fill="#F59E0B" stroke="#D97706" strokeWidth="2.5" />
                  <circle cx="226" cy="62" r="10" fill="#FEF3C7" />
                </g>
              )}

              {morph.accessory === 'sprout' && (
                <g>
                  {/* Little plant sprout */}
                  <path d="M 160 52 Q 158 32 160 20" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                  <path d="M 160 24 C 146 20, 142 10, 150 6 C 158 6, 160 16, 160 24 Z" fill="#22C55E" />
                  <path d="M 160 22 C 174 18, 178 8, 170 4 C 162 4, 160 14, 160 22 Z" fill="#16A34A" />
                  <circle cx="160" cy="46" r="4.5" fill="#EF4444" />
                </g>
              )}

              {morph.accessory === 'headband' && (
                <g>
                  {/* Athletic champion red headband */}
                  <path
                    d="M 86 98 Q 160 88 234 98"
                    stroke="#EF4444"
                    strokeWidth="12"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <circle cx="160" cy="93" r="5.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1" />
                </g>
              )}

              {morph.accessory === 'pistachio_cap' && (
                <g transform="rotate(-6 160 45)">
                  {/* Pistachio shell cap */}
                  <path
                    d="M 112 60 Q 160 22 208 60 Q 160 48 112 60 Z"
                    fill="#FEF08A"
                    stroke="#CA8A04"
                    strokeWidth="2.5"
                  />
                  <path d="M 160 28 L 160 48" stroke="#EAB308" strokeWidth="2" strokeLinecap="round" />
                </g>
              )}

              {/* Rosy Cheeks */}
              {morph.cheeks && (
                <g>
                  <ellipse
                    cx="100"
                    cy="146"
                    rx={morph.id === 'topolche' ? 18 : 13}
                    ry={morph.id === 'topolche' ? 11 : 8}
                    fill={morph.cheekColor || '#F472B6'}
                    opacity={morph.cheekOpacity || 0.45}
                  />
                  <ellipse
                    cx="220"
                    cy="146"
                    rx={morph.id === 'topolche' ? 18 : 13}
                    ry={morph.id === 'topolche' ? 11 : 8}
                    fill={morph.cheekColor || '#F472B6'}
                    opacity={morph.cheekOpacity || 0.45}
                  />
                </g>
              )}

              {/* Feminine Pink Bow Hairpin for Female Gender */}
              {isFemale && (
                <g transform="translate(216, 76) rotate(16)">
                  {/* Silver Hairpin Slide */}
                  <path d="M -18 8 L 18 -6" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="18" cy="-6" r="2" fill="#E2E8F0" />

                  {/* Left Bow Loop */}
                  <path
                    d="M 0 0 C -18 -18, -26 6, 0 4 Z"
                    fill="#F472B6"
                    stroke="#DB2777"
                    strokeWidth="1.8"
                  />
                  <path d="M -3 1 C -12 -9, -16 3, -2 3" stroke="#FBCFE8" strokeWidth="1.2" fill="none" />

                  {/* Right Bow Loop */}
                  <path
                    d="M 0 0 C 18 -18, 26 6, 0 4 Z"
                    fill="#F472B6"
                    stroke="#DB2777"
                    strokeWidth="1.8"
                  />
                  <path d="M 3 1 C 12 -9, 16 3, 2 3" stroke="#FBCFE8" strokeWidth="1.2" fill="none" />

                  {/* Ribbon Tails */}
                  <path d="M -2 4 Q -8 18 -12 22 L -7 19 L -3 23 Q -1 12 0 4" fill="#F472B6" stroke="#DB2777" strokeWidth="1.2" />
                  <path d="M 2 4 Q 8 18 12 22 L 7 19 L 3 23 Q 1 12 0 4" fill="#F472B6" stroke="#DB2777" strokeWidth="1.2" />

                  {/* Center Knot & Pearl */}
                  <ellipse cx="0" cy="2" rx="4.5" ry="5" fill="#E11D48" stroke="#BE123C" strokeWidth="1.2" />
                  <circle cx="-1" cy="0.5" r="1.4" fill="#FFFFFF" />
                </g>
              )}

              {/* Occupation Tailored Layered Accessories */}
              {occupation === 'student' && pose !== 'wearing_glasses' && (
                <g>
                  {/* Round Student Glasses */}
                  <circle cx="128" cy="126" r="26" stroke="#475569" strokeWidth="3.5" fill="none" />
                  <circle cx="192" cy="126" r="26" stroke="#475569" strokeWidth="3.5" fill="none" />
                  <path d="M 154 124 Q 160 120 166 124" stroke="#475569" strokeWidth="3.5" fill="none" />
                  <path d="M 102 126 L 86 128" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M 218 126 L 234 128" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
                  {/* Yellow Study Pencil tucked behind ear */}
                  <g transform="translate(76, 75) rotate(-35)">
                    <rect x="0" y="0" width="7" height="28" rx="2" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
                    <polygon points="0,28 7,28 3.5,35" fill="#FDE68A" stroke="#D97706" strokeWidth="0.8" />
                    <polygon points="2,32 5,32 3.5,35" fill="#1E293B" />
                    <rect x="0" y="0" width="7" height="7" rx="1.5" fill="#F472B6" />
                  </g>
                </g>
              )}

              {occupation === 'student' && pose === 'wearing_glasses' && (
                <g>
                  {/* Pencil behind ear when already wearing glasses */}
                  <g transform="translate(76, 75) rotate(-35)">
                    <rect x="0" y="0" width="7" height="28" rx="2" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
                    <polygon points="0,28 7,28 3.5,35" fill="#FDE68A" stroke="#D97706" strokeWidth="0.8" />
                    <polygon points="2,32 5,32 3.5,35" fill="#1E293B" />
                    <rect x="0" y="0" width="7" height="7" rx="1.5" fill="#F472B6" />
                  </g>
                </g>
              )}

              {occupation === 'desk_job' && (
                <g>
                  {/* Lanyard Strap around neck */}
                  <path d="M 132 154 Q 160 215 158 238" stroke="#0284C7" strokeWidth="3.2" fill="none" strokeLinecap="round" />
                  <path d="M 188 154 Q 160 215 162 238" stroke="#0284C7" strokeWidth="3.2" fill="none" strokeLinecap="round" />
                  <rect x="156" y="235" width="8" height="6" rx="1.5" fill="#94A3B8" />
                  {/* ID Card Badge */}
                  <rect x="146" y="241" width="28" height="36" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" filter="url(#compCardShadow)" />
                  <rect x="146" y="241" width="28" height="9" rx="3" fill="#0284C7" />
                  <rect x="150" y="254" width="8" height="9" rx="1.5" fill="#93C5FD" />
                  <line x1="161" y1="256" x2="170" y2="256" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
                  <line x1="161" y1="260" x2="168" y2="260" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
                </g>
              )}

              {occupation === 'physical_job' && (
                <g>
                  {/* Sporty Orange Sweatband */}
                  <path d="M 100 86 Q 160 76 220 86" stroke="#EA580C" strokeWidth="9" strokeLinecap="round" fill="none" />
                  <circle cx="160" cy="81" r="4.5" fill="#FED7AA" />
                  {/* Utility Wristband */}
                  <rect x="74" y="270" width="16" height="8" rx="3" fill="#EA580C" stroke="#C2410C" strokeWidth="1" />
                </g>
              )}

              {occupation === 'business_owner' && (
                <g>
                  {/* Collar notch */}
                  <polygon points="144,166 160,174 146,180" fill="#1E293B" />
                  <polygon points="176,166 160,174 174,180" fill="#1E293B" />
                  {/* Tie Knot */}
                  <polygon points="154,174 166,174 163,184 157,184" fill="#0F172A" />
                  {/* Tie Body */}
                  <polygon points="156,184 164,184 168,228 160,236 152,228" fill="#1E293B" stroke="#0F172A" strokeWidth="1" />
                  {/* Gold Tie Clip */}
                  <line x1="154" y1="198" x2="166" y2="198" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                  {/* Golden watch */}
                  <rect x="230" y="272" width="14" height="6" rx="2" fill="#F59E0B" stroke="#D97706" strokeWidth="1" />
                  <circle cx="237" cy="275" r="4" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1" />
                </g>
              )}

              {occupation === 'homemaker' && (
                <g>
                  <path d="M 132 205 Q 160 212 188 205 L 196 280 Q 160 290 124 280 Z" fill="#FDF2F8" stroke="#F472B6" strokeWidth="1.8" opacity="0.92" />
                  <path d="M 138 205 L 126 170" stroke="#F472B6" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M 182 205 L 194 170" stroke="#F472B6" strokeWidth="2.5" strokeLinecap="round" />
                  <rect x="146" y="235" width="28" height="24" rx="4" fill="#FCE7F3" stroke="#F472B6" strokeWidth="1.4" />
                  <path d="M 160 248 C 160 244, 154 241, 152 244 C 150 247, 154 251, 160 254 C 166 251, 170 247, 168 244 C 166 241, 160 244, 160 248 Z" fill="#EC4899" />
                </g>
              )}

              {occupation === 'shift_worker' && (
                <g transform="translate(160, 74) rotate(-5)">
                  <path d="M -50 2 Q 0 -12 50 2" stroke="#6366F1" strokeWidth="3" fill="none" strokeLinecap="round" />
                  <rect x="-38" y="-12" width="76" height="24" rx="12" fill="#4F46E5" stroke="#3730A3" strokeWidth="2" />
                  <path d="M -8 -4 A 6 6 0 1 0 1 5 A 4.5 4.5 0 1 1 -8 -4 Z" fill="#FDE047" />
                  <text x="12" y="4" fill="#C7D2FE" fontSize="11" fontWeight="900" fontFamily="sans-serif">z</text>
                </g>
              )}

              {occupation === 'retired' && (
                <g>
                  <circle cx="128" cy="126" r="22" stroke="#D97706" strokeWidth="2.8" fill="none" />
                  <circle cx="192" cy="126" r="22" stroke="#D97706" strokeWidth="2.8" fill="none" />
                  <path d="M 150 124 Q 160 120 170 124" stroke="#D97706" strokeWidth="2.8" fill="none" />
                  <path d="M 106 128 C 96 150, 102 180, 114 190" stroke="#F59E0B" strokeWidth="1.6" fill="none" strokeDasharray="3 2" />
                  <path d="M 214 128 C 224 150, 218 180, 206 190" stroke="#F59E0B" strokeWidth="1.6" fill="none" strokeDasharray="3 2" />
                </g>
              )}

              {occupation === 'job_seeker' && (
                <g transform="translate(68, 225) rotate(10)">
                  <rect x="0" y="0" width="26" height="42" rx="4" fill="#334155" stroke="#1E293B" strokeWidth="1.5" />
                  <rect x="3" y="3" width="20" height="36" rx="2" fill="#F8FAFC" />
                  <line x1="6" y1="12" x2="18" y2="12" stroke="#64748B" strokeWidth="1.6" strokeLinecap="round" />
                  <line x1="6" y1="18" x2="16" y2="18" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="6" y1="24" x2="14" y2="24" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
                  <rect x="8" y="-3" width="10" height="5" rx="1.5" fill="#F59E0B" />
                </g>
              )}

              {occupation === 'life_transition' && (
                <g transform="translate(160, 185)">
                  <path d="M 0 0 C -14 -14, -20 4, 0 6 Z" fill="#A855F7" stroke="#7E22CE" strokeWidth="1.2" />
                  <path d="M 0 0 C 14 -14, 20 4, 0 6 Z" fill="#EC4899" stroke="#BE185D" strokeWidth="1.2" />
                  <ellipse cx="0" cy="3" rx="2.5" ry="5.5" fill="#581C87" />
                </g>
              )}

              {occupation === 'other' && (
                <g transform="translate(160, 185)">
                  <circle cx="0" cy="0" r="11" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5" />
                  <polygon points="0,-7 2.5,-2 8,-2 3.5,1.5 5.5,7 0,3.5 -5.5,7 -3.5,1.5 -8,-2 -2.5,-2" fill="#FFFFFF" />
                </g>
              )}

            {/* 5. Expressions & Accessories */}
            {pose === 'shy_thinking' && (
              <>
                <g>
                  <ellipse cx="146" cy="120" rx="22" ry="26" fill="#FFFFFF" />
                  <ellipse cx="154" cy="122" rx="14.5" ry="17" fill="#0F172A" />
                  <circle cx="158" cy="116" r="5" fill="#FFFFFF" />
                  <ellipse cx="204" cy="120" rx="18.5" ry="23" fill="#FFFFFF" />
                  <ellipse cx="209" cy="122" rx="12" ry="15" fill="#0F172A" />
                  <circle cx="212" cy="116" r="4" fill="#FFFFFF" />
                </g>
                {isFemale && (
                  <g stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none">
                    <path d="M 132 108 Q 124 100 120 104" />
                    <path d="M 138 102 Q 132 94 130 98" />
                    <path d="M 216 110 Q 222 102 226 106" />
                    <path d="M 210 104 Q 214 96 216 100" />
                  </g>
                )}
                <path d="M 172 136 Q 178 142 184 136" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M 94 186 C 88 206, 114 238, 154 218 C 165 212, 170 188, 168 165" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <path d="M 236 195 C 240 215, 218 238, 185 218 C 176 212, 172 188, 174 165" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <ellipse cx="166" cy="166" rx="15" ry="16" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
                <ellipse cx="192" cy="168" rx="15" ry="16" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
              </>
            )}

            {pose === 'holding_card' && (
              <>
                <g>
                  <ellipse cx="126" cy="130" rx="19" ry="24" fill="#0F172A" />
                  <circle cx="132" cy="122" r="7.5" fill="#FFFFFF" />
                  <circle cx="120" cy="138" r="3.2" fill="#FFFFFF" opacity="0.85" />
                </g>
                <g>
                  <ellipse cx="194" cy="130" rx="19" ry="24" fill="#0F172A" />
                  <circle cx="200" cy="122" r="7.5" fill="#FFFFFF" />
                  <circle cx="188" cy="138" r="3.2" fill="#FFFFFF" opacity="0.85" />
                </g>
                {isFemale && (
                  <g stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" fill="none">
                    <path d="M 112 118 Q 104 112 101 116" />
                    <path d="M 118 110 Q 112 102 110 106" />
                    <path d="M 208 118 Q 216 112 219 116" />
                    <path d="M 202 110 Q 208 102 210 106" />
                  </g>
                )}
                <path d="M 152 144 Q 160 151 168 144" stroke="#0F172A" strokeWidth="3.6" strokeLinecap="round" />
                <path d="M 88 196 C 76 208, 78 240, 104 246 C 114 248, 122 240, 124 232" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <path d="M 232 196 C 244 208, 242 240, 216 246 C 206 248, 198 240, 196 232" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <g filter="url(#compCardShadow)">
                  <rect x="96" y="174" width="128" height="70" rx="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
                  <rect x="100" y="178" width="120" height="62" rx="12" fill="#FAFAFA" stroke="#F1F5F9" strokeWidth="1" />
                  <text x="160" y="216" textAnchor="middle" fill="#0F172A" fontWeight="900" fontSize="26" fontFamily="'IRANYekanX', 'IRANYekan', 'Vazirmatn', Tahoma, sans-serif" direction="rtl">
                    {name || 'فندق'}
                  </text>
                </g>
                <ellipse cx="100" cy="209" rx="14" ry="15" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
                <ellipse cx="220" cy="209" rx="14" ry="15" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
              </>
            )}

            {pose === 'holding_heart' && (
              <>
                <g>
                  <ellipse cx="126" cy="126" rx="20" ry="16" fill="#FFFFFF" />
                  <ellipse cx="127" cy="127" rx="13" ry="10" fill="#0F172A" />
                  <path d="M 106 122 C 112 110, 140 110, 146 122" stroke={palette.secondary} strokeWidth="3" fill="none" />
                  <ellipse cx="194" cy="126" rx="20" ry="16" fill="#FFFFFF" />
                  <ellipse cx="193" cy="127" rx="13" ry="10" fill="#0F172A" />
                  <path d="M 174 122 C 180 110, 208 110, 214 122" stroke={palette.secondary} strokeWidth="3" fill="none" />
                </g>
                {isFemale && (
                  <g stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none">
                    <path d="M 112 116 Q 104 108 100 112" />
                    <path d="M 118 108 Q 112 100 110 104" />
                    <path d="M 208 116 Q 216 108 220 112" />
                    <path d="M 202 108 Q 208 100 210 104" />
                  </g>
                )}
                <path d="M 152 140 Q 160 146 168 140" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
                <g filter="url(#compCardShadow)">
                  <path d="M 160 186 C 160 162, 124 150, 120 184 C 116 216, 144 242, 160 262 C 176 242, 204 216, 200 184 C 196 150, 160 162, 160 186 Z" fill="url(#heartGrad)" />
                  <circle cx="148" cy="194" r="3.2" fill="#0F172A" />
                  <circle cx="172" cy="194" r="3.2" fill="#0F172A" />
                  <circle cx="149" cy="192.5" r="1" fill="#FFFFFF" />
                  <circle cx="173" cy="192.5" r="1" fill="#FFFFFF" />
                  <path d="M 156 200 Q 160 203 164 200" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="132" cy="214" r="4.5" fill="#EF4444" />
                  <circle cx="188" cy="214" r="4.5" fill="#EF4444" />
                </g>
                <path d="M 88 190 C 76 210, 95 240, 135 242 C 144 242, 148 234, 142 226" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <path d="M 232 190 C 244 210, 225 240, 185 242 C 176 242, 172 234, 178 226" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <ellipse cx="134" cy="230" rx="13" ry="14" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
                <ellipse cx="186" cy="230" rx="13" ry="14" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
              </>
            )}

            {isThinking && (
              <>
                {/* Thinking Pose (Image 16): Eyes Looking Up at Thought Bubble */}
                <g>
                  <ellipse cx="128" cy="122" rx="22" ry="26" fill="#FFFFFF" />
                  <ellipse cx="132" cy="116" rx="14" ry="17" fill="#0F172A" />
                  <circle cx="134" cy="110" r="4.5" fill="#FFFFFF" />

                  <ellipse cx="192" cy="122" rx="22" ry="26" fill="#FFFFFF" />
                  <ellipse cx="196" cy="116" rx="14" ry="17" fill="#0F172A" />
                  <circle cx="198" cy="110" r="4.5" fill="#FFFFFF" />
                </g>
                {isFemale && (
                  <g stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none">
                    <path d="M 114 110 Q 106 102 102 106" />
                    <path d="M 120 102 Q 114 94 112 98" />
                    <path d="M 206 110 Q 214 102 218 106" />
                    <path d="M 200 102 Q 206 94 208 98" />
                  </g>
                )}
                {/* Thoughtful Smile */}
                <path d="M 154 142 Q 160 146 166 142" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
                {/* Hand on Chin / Cheek */}
                <path d="M 80 200 C 65 240, 110 260, 140 230 C 150 220, 155 190, 148 170" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <ellipse cx="146" cy="170" rx="14" ry="14" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
                {/* Right Arm relaxed */}
                <path d="M 240 180 C 255 210, 256 260, 242 288 C 236 300, 222 296, 224 280 C 226 256, 222 214, 218 188 Z" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <ellipse cx="234" cy="286" rx="13" ry="15" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
              </>
            )}

            {(pose === 'standing' || pose === 'wearing_glasses' || (!['shy_thinking', 'holding_card', 'holding_heart', 'thinking_bubble'].includes(pose))) && (
              <>
                <g>
                  <ellipse cx="128" cy="126" rx="22" ry="27" fill="#FFFFFF" />
                  <ellipse cx="130" cy="127" rx="15" ry="19" fill="#0F172A" />
                  <circle cx="134" cy="120" r="5" fill="#FFFFFF" />
                  <circle cx="124" cy="132" r="2.2" fill="#FFFFFF" opacity="0.8" />

                  <ellipse cx="192" cy="126" rx="22" ry="27" fill="#FFFFFF" />
                  <ellipse cx="190" cy="127" rx="15" ry="19" fill="#0F172A" />
                  <circle cx="194" cy="120" r="5" fill="#FFFFFF" />
                  <circle cx="184" cy="132" r="2.2" fill="#FFFFFF" opacity="0.8" />
                </g>
                {isFemale && (
                  <g stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none">
                    <path d="M 112 114 Q 104 106 100 110" />
                    <path d="M 118 106 Q 112 98 110 102" />
                    <path d="M 208 114 Q 216 106 220 110" />
                    <path d="M 202 106 Q 208 98 210 102" />
                  </g>
                )}

                {isMonster ? (
                  <path d="M 152 152 Q 160 146 168 152" stroke="#0F172A" strokeWidth="3.4" strokeLinecap="round" />
                ) : (
                  <path d="M 152 144 Q 160 152 168 144" stroke="#0F172A" strokeWidth="3.4" strokeLinecap="round" />
                )}

                {/* Round Nerd Glasses for 'wearing_glasses' (Image 17) */}
                {pose === 'wearing_glasses' && (
                  <g>
                    {/* Left Frame */}
                    <circle cx="128" cy="126" r="26" stroke="#475569" strokeWidth="3.5" fill="none" />
                    {/* Right Frame */}
                    <circle cx="192" cy="126" r="26" stroke="#475569" strokeWidth="3.5" fill="none" />
                    {/* Bridge */}
                    <path d="M 154 124 Q 160 120 166 124" stroke="#475569" strokeWidth="3.5" fill="none" />
                    {/* Left & Right Temples */}
                    <path d="M 102 126 L 86 128" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M 218 126 L 234 128" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
                  </g>
                )}

                {/* Relaxed Arms at Sides */}
                <g>
                  <path d="M 80 180 C 65 210, 64 260, 78 288 C 84 300, 98 296, 96 280 C 94 256, 98 214, 102 188 Z" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                  <ellipse cx="86" cy="286" rx="13" ry="15" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
                </g>
                <g>
                  <path d="M 240 180 C 255 210, 256 260, 242 288 C 236 300, 222 296, 224 280 C 226 256, 222 214, 218 188 Z" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                  <ellipse cx="234" cy="286" rx="13" ry="15" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
                </g>
              </>
            )}
            </motion.g>
          </g>
        )}
      </motion.svg>
    </div>
  )
}
