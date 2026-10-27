import { motion } from 'framer-motion'
import { COMPANION_PALETTES } from '../store/companion-store.js'

export default function CompanionSvgRenderer({
  name = 'فندق',
  colorKey = 'blue',
  size = 300,
  mood = 'happy',
  pose = 'holding_card', // 'holding_card' | 'shy_thinking' | 'standing' | 'holding_heart' | 'shadow_monster' | 'coach_kneeling' | 'coach_meditation' | 'thinking_bubble' | 'wearing_glasses'
  onTap,
  interactive = true,
  className = '',
}) {
  const palette = COMPANION_PALETTES[colorKey] || COMPANION_PALETTES.blue

  const isMonster = pose === 'shadow_monster'
  const isCoachKneel = pose === 'coach_kneeling'
  const isCoachMeditate = pose === 'coach_meditation'
  const isThinking = pose === 'thinking_bubble'

  const viewBox = isMonster
    ? '0 0 340 460'
    : isCoachKneel
    ? '0 0 340 420'
    : isCoachMeditate
    ? '0 0 340 400'
    : isThinking
    ? '0 0 320 420'
    : '0 0 320 380'

  const height = isMonster
    ? size * 1.35
    : isCoachKneel
    ? size * 1.25
    : isCoachMeditate
    ? size * 1.2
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
        {/* 1. COACH KNEELING POSE (Image 12: Big Coach Gordol + Tiny Mascot) */}
        {/* ======================================================== */}
        {isCoachKneel && (
          <g>
            {/* Ground Shadow */}
            <ellipse cx="170" cy="396" rx="140" ry="18" fill="url(#compGroundShadow)" />

            {/* Giant Muscular Coach Body */}
            {/* Left Knee on ground */}
            <ellipse cx="90" cy="365" rx="36" ry="24" fill="#1D4ED8" />
            <ellipse cx="80" cy="360" rx="20" ry="14" fill="#2563EB" />

            {/* Right Upright Knee */}
            <path
              d="M 175 385 C 175 330, 205 270, 230 260 C 255 250, 265 295, 250 360 C 240 395, 185 395, 175 385 Z"
              fill="url(#coachGrad)"
            />

            {/* Shorts */}
            <path
              d="M 110 270 C 130 255, 190 255, 215 270 L 225 320 L 165 315 L 105 320 Z"
              fill="#1E293B"
            />
            {/* Shorts texture/camo */}
            <path d="M 120 280 Q 140 295 130 305" stroke="#334155" strokeWidth="3" fill="none" />
            <path d="M 180 280 Q 200 290 190 305" stroke="#334155" strokeWidth="3" fill="none" />

            {/* Massive Torso and Abs */}
            <path
              d="M 115 160
                 C 100 210, 105 260, 160 270
                 C 215 260, 220 210, 205 160
                 C 195 120, 135 120, 115 160 Z"
              fill="url(#coachGrad)"
            />
            {/* Pectoral & Ab Lines */}
            <path d="M 125 195 Q 160 210 195 195" stroke="#1E40AF" strokeWidth="3.5" fill="none" />
            <line x1="160" y1="195" x2="160" y2="255" stroke="#1E40AF" strokeWidth="3" />
            <path d="M 138 220 Q 160 226 182 220" stroke="#1E40AF" strokeWidth="2.5" fill="none" />
            <path d="M 142 242 Q 160 248 178 242" stroke="#1E40AF" strokeWidth="2.5" fill="none" />

            {/* Muscular Left Arm */}
            <path
              d="M 120 150 C 70 170, 60 230, 80 270 C 95 300, 120 270, 115 240 Z"
              fill="url(#coachGrad)"
            />

            {/* Muscular Right Arm resting gently on knee */}
            <path
              d="M 195 150 C 245 170, 260 230, 240 270 C 220 310, 180 290, 175 270 Z"
              fill="url(#coachGrad)"
            />
            {/* Gentle Hand resting on knee */}
            <ellipse cx="215" cy="275" rx="22" ry="15" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />

            {/* Coach Head looking down warmly */}
            <path
              d="M 135 90 C 135 50, 185 50, 185 90 C 185 125, 135 125, 135 90 Z"
              fill="url(#coachGrad)"
            />
            {/* Light blue face circle */}
            <ellipse cx="166" cy="98" rx="24" ry="22" fill="#93C5FD" />
            {/* Coach Eyes looking down at tiny companion */}
            <ellipse cx="158" cy="98" rx="7" ry="9" fill="#0F172A" />
            <circle cx="160" cy="96" r="2.5" fill="#FFFFFF" />
            <ellipse cx="178" cy="98" rx="7" ry="9" fill="#0F172A" />
            <circle cx="180" cy="96" r="2.5" fill="#FFFFFF" />
            {/* Coach Warm Smile */}
            <path d="M 164 108 Q 170 114 176 108" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />

            {/* Tiny Companion (Fandogh) Standing Looking Up in Awe */}
            <g transform="translate(230, 290) scale(0.38)">
              {/* Feet */}
              <ellipse cx="116" cy="338" rx="22" ry="18" fill="#1D4ED8" />
              <ellipse cx="116" cy="336" rx="20" ry="16" fill="#2563EB" />
              <ellipse cx="204" cy="338" rx="22" ry="18" fill="#1D4ED8" />
              <ellipse cx="204" cy="336" rx="20" ry="16" fill="#2563EB" />
              {/* Body */}
              <path
                d="M 160 48 C 215 48, 246 86, 246 142 C 246 178, 238 214, 252 260 C 262 295, 238 344, 160 344 C 82 344, 58 295, 68 260 C 82 214, 74 178, 74 142 C 74 86, 105 48, 160 48 Z"
                fill="url(#compBodyGrad)"
              />
              {/* Eyes Looking Up and Left at Coach */}
              <ellipse cx="132" cy="120" rx="20" ry="24" fill="#FFFFFF" />
              <ellipse cx="128" cy="116" rx="13" ry="16" fill="#0F172A" />
              <circle cx="124" cy="112" r="4.5" fill="#FFFFFF" />
              <ellipse cx="190" cy="120" rx="20" ry="24" fill="#FFFFFF" />
              <ellipse cx="186" cy="116" rx="13" ry="16" fill="#0F172A" />
              <circle cx="182" cy="112" r="4.5" fill="#FFFFFF" />
              <path d="M 152 142 Q 160 148 168 142" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        )}

        {/* ======================================================== */}
        {/* 2. COACH MEDITATION POSE (Image 13 & 14: Levitating Coach + Dumbbell + Apple + Brain) */}
        {/* ======================================================== */}
        {isCoachMeditate && (
          <g>
            {/* Ground Shadow */}
            <ellipse cx="170" cy="370" rx="90" ry="14" fill="url(#compGroundShadow)" />

            {/* Meditating Crossed Legs (Lotus Pose) */}
            <path
              d="M 90 320
                 C 80 290, 130 280, 170 300
                 C 210 280, 260 290, 250 320
                 C 240 350, 190 355, 170 345
                 C 150 355, 100 350, 90 320 Z"
              fill="url(#coachGrad)"
            />
            {/* Crossed Feet */}
            <ellipse cx="115" cy="328" rx="16" ry="12" fill="#2563EB" />
            <ellipse cx="225" cy="328" rx="16" ry="12" fill="#2563EB" />

            {/* Shorts */}
            <path d="M 125 260 Q 170 275 215 260 L 220 295 Q 170 310 120 295 Z" fill="#1E293B" />

            {/* Muscular Torso */}
            <path
              d="M 115 150
                 C 105 200, 115 260, 170 265
                 C 225 260, 235 200, 225 150
                 C 210 115, 130 115, 115 150 Z"
              fill="url(#coachGrad)"
            />
            {/* Pecs & Abs */}
            <path d="M 125 180 Q 170 195 215 180" stroke="#1E40AF" strokeWidth="3" fill="none" />
            <line x1="170" y1="180" x2="170" y2="245" stroke="#1E40AF" strokeWidth="2.5" />
            <path d="M 145 205 Q 170 212 195 205" stroke="#1E40AF" strokeWidth="2.2" fill="none" />
            <path d="M 148 226 Q 170 233 192 226" stroke="#1E40AF" strokeWidth="2.2" fill="none" />

            {/* Left Arm extended holding Dumbbell */}
            <path d="M 125 145 C 75 160, 50 205, 80 235 C 105 255, 130 215, 130 185 Z" fill="url(#coachGrad)" />
            {/* Open Palm */}
            <ellipse cx="76" cy="235" rx="18" ry="12" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />
            {/* Cute Smiling Gray Dumbbell */}
            <g transform="translate(48, 196)">
              <rect x="18" y="14" width="28" height="6" rx="2" fill="#64748B" />
              <rect x="8" y="4" width="10" height="26" rx="4" fill="#475569" />
              <rect x="46" y="4" width="10" height="26" rx="4" fill="#475569" />
              {/* Dumbbell Eyes & Smile */}
              <circle cx="28" cy="17" r="1.8" fill="#FFFFFF" />
              <circle cx="36" cy="17" r="1.8" fill="#FFFFFF" />
              <circle cx="28" cy="17" r="1" fill="#0F172A" />
              <circle cx="36" cy="17" r="1" fill="#0F172A" />
              <path d="M 30 20 Q 32 22 34 20" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" />
            </g>

            {/* Right Arm extended holding Apple */}
            <path d="M 215 145 C 265 160, 290 205, 260 235 C 235 255, 210 215, 210 185 Z" fill="url(#coachGrad)" />
            {/* Open Palm */}
            <ellipse cx="264" cy="235" rx="18" ry="12" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />
            {/* Cute Smiling Green Apple */}
            <g transform="translate(245, 195)">
              {/* Leaf and stem */}
              <path d="M 20 6 Q 24 0 28 2" stroke="#65A30D" strokeWidth="2" fill="none" />
              <ellipse cx="25" cy="4" rx="4" ry="2" fill="#84CC16" transform="rotate(-30 25 4)" />
              {/* Apple Body */}
              <circle cx="20" cy="18" r="15" fill="#84CC16" />
              {/* Apple Face */}
              <circle cx="15" cy="17" r="2.2" fill="#FFFFFF" />
              <circle cx="25" cy="17" r="2.2" fill="#FFFFFF" />
              <circle cx="15" cy="17" r="1.2" fill="#0F172A" />
              <circle cx="25" cy="17" r="1.2" fill="#0F172A" />
              <path d="M 18 21 Q 20 23 22 21" stroke="#0F172A" strokeWidth="1.4" strokeLinecap="round" />
            </g>

            {/* Coach Head */}
            <path d="M 140 85 C 140 45, 200 45, 200 85 C 200 120, 140 120, 140 85 Z" fill="url(#coachGrad)" />
            <ellipse cx="170" cy="92" rx="22" ry="20" fill="#93C5FD" />
            <ellipse cx="160" cy="90" rx="7" ry="9" fill="#0F172A" />
            <circle cx="162" cy="88" r="2.5" fill="#FFFFFF" />
            <ellipse cx="180" cy="90" rx="7" ry="9" fill="#0F172A" />
            <circle cx="182" cy="88" r="2.5" fill="#FFFFFF" />
            <path d="M 166 100 Q 170 104 174 100" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />

            {/* Cute Smiling Pink Brain Meditating on Head */}
            <g transform="translate(142, 10)">
              {/* Brain Left Hemisphere */}
              <path
                d="M 28 32 C 10 32, 6 12, 24 10 C 26 4, 38 6, 40 12"
                fill="#F472B6"
                stroke="#EC4899"
                strokeWidth="2.5"
              />
              {/* Brain Right Hemisphere */}
              <path
                d="M 40 12 C 42 6, 54 4, 56 10 C 74 12, 70 32, 52 32"
                fill="#F472B6"
                stroke="#EC4899"
                strokeWidth="2.5"
              />
              <path d="M 24 24 Q 32 20 40 24" stroke="#DB2777" strokeWidth="2" fill="none" />
              <path d="M 40 24 Q 48 20 56 24" stroke="#DB2777" strokeWidth="2" fill="none" />
              {/* Happy closed eyes (^ ^) */}
              <path d="M 28 22 Q 32 18 36 22" stroke="#831843" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M 44 22 Q 48 18 52 22" stroke="#831843" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M 38 27 Q 40 29 42 27" stroke="#831843" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              {/* Little feet dangling */}
              <circle cx="32" cy="35" r="3" fill="#F472B6" />
              <circle cx="48" cy="35" r="3" fill="#F472B6" />
            </g>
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
        {!isCoachKneel && !isCoachMeditate && (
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
          </g>
        )}
      </motion.svg>
    </div>
  )
}
