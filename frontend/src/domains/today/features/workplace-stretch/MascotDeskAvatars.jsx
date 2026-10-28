import React from 'react'

/**
 * DeskWorkerMascotSvg
 * Lovable BioTitan 3D companion mascot sitting on an ergonomic office chair,
 * hands arched behind head in a relaxing desk stretch.
 * Perfectly framed within 100x100 viewBox so nothing clips in circular avatars.
 */
export function DeskWorkerMascotSvg({ size = 56, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      aria-label="کشش پشت میز"
    >
      <defs>
        {/* Soft Circular Backdrop */}
        <linearGradient id="deskCircleBg" x1="50" y1="2" x2="50" y2="98" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0F9FF" />
          <stop offset="50%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>

        {/* Mascot Body Gradient */}
        <linearGradient id="deskTitanBody" x1="50" y1="20" x2="50" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="40%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>

        {/* Head Shell Gradient */}
        <radialGradient id="deskHeadGlow" cx="48" cy="30" r="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="70%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </radialGradient>

        {/* Visor Screen Gradient */}
        <linearGradient id="deskVisorGrad" x1="50" y1="27" x2="50" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>

        {/* Office Chair Gradient */}
        <linearGradient id="deskChairMesh" x1="50" y1="24" x2="50" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="50%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>

        {/* Chrome / Silver Base Gradient */}
        <linearGradient id="deskChromeBase" x1="30" y1="80" x2="70" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="50%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>

        {/* Soft Drop Shadow Filter */}
        <filter id="deskSoftShadow" x="0" y="0" width="100" height="100" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#0F172A" floodOpacity="0.12" />
        </filter>
      </defs>

      {/* 1. Backdrop Circle with Rim */}
      <circle cx="50" cy="50" r="47" fill="url(#deskCircleBg)" />
      <circle cx="50" cy="50" r="46.5" stroke="#BAE6FD" strokeWidth="1" opacity="0.6" />

      {/* 2. Office Ergonomic Chair Backrest (Layered behind character) */}
      <g filter="url(#deskSoftShadow)">
        {/* Headrest */}
        <rect x="42" y="16" width="16" height="6.5" rx="3.25" fill="#334155" />
        <rect x="44" y="17.5" width="12" height="3.5" rx="1.75" fill="#475569" opacity="0.8" />
        <rect x="48.5" y="22.5" width="3" height="3" fill="#1E293B" />

        {/* Mesh Curved Backrest Frame */}
        <path
          d="M 33 27 C 33 24, 67 24, 67 27 L 64 54 C 64 57, 36 57, 36 54 Z"
          fill="url(#deskChairMesh)"
        />
        {/* Inner Ergonomic Lumbar Mesh Pattern */}
        <path
          d="M 36 29 C 36 27, 64 27, 64 29 L 62 52 C 62 54, 38 54, 38 52 Z"
          fill="#1E293B"
          opacity="0.3"
        />
        <line x1="42" y1="36" x2="58" y2="36" stroke="#64748B" strokeWidth="1" opacity="0.4" strokeDasharray="2 1.5" />
        <line x1="40" y1="42" x2="60" y2="42" stroke="#64748B" strokeWidth="1" opacity="0.4" strokeDasharray="2 1.5" />
        <line x1="42" y1="48" x2="58" y2="48" stroke="#64748B" strokeWidth="1" opacity="0.4" strokeDasharray="2 1.5" />

        {/* Chair Armrests */}
        <rect x="25" y="44" width="7" height="3" rx="1.5" fill="#334155" />
        <path d="M 28 47 L 28 54 L 34 54" stroke="#475569" strokeWidth="2" strokeLinecap="round" fill="none" />
        <rect x="68" y="44" width="7" height="3" rx="1.5" fill="#334155" />
        <path d="M 72 47 L 72 54 L 66 54" stroke="#475569" strokeWidth="2" strokeLinecap="round" fill="none" />
      </g>

      {/* 3. Office Chair Base & Wheels (Clean Ergonomic Star-Base) */}
      <g>
        {/* Gas Lift Cylinder */}
        <rect x="48" y="68" width="4" height="8" rx="1" fill="url(#deskChromeBase)" />
        {/* Central Hub */}
        <ellipse cx="50" cy="76" rx="5" ry="2" fill="#1E293B" />
        {/* 5-Spoke Modern Star Base (Curved Smooth Legs) */}
        <path d="M 50 76 Q 40 78 30 82" stroke="url(#deskChromeBase)" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M 50 76 Q 60 78 70 82" stroke="url(#deskChromeBase)" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M 50 76 Q 50 80 50 85" stroke="url(#deskChromeBase)" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* Smooth Wheels */}
        <ellipse cx="29" cy="83" rx="2.8" ry="2.2" fill="#1E293B" />
        <ellipse cx="71" cy="83" rx="2.8" ry="2.2" fill="#1E293B" />
        <ellipse cx="50" cy="86" rx="2.8" ry="2.2" fill="#1E293B" />
      </g>

      {/* 4. Chair Padded Cushion Seat */}
      <path
        d="M 31 59 C 31 56, 69 56, 69 59 L 66 67 C 66 69, 34 69, 34 67 Z"
        fill="#0F172A"
      />
      <ellipse cx="50" cy="60" rx="18" ry="3.5" fill="#334155" />

      {/* 5. Blue Titan Character - Torso, Chest, Shoulders */}
      <g filter="url(#deskSoftShadow)">
        {/* Muscular Torso */}
        <path
          d="M 37 38 C 35 34, 65 34, 63 38 L 60 62 C 60 65, 40 65, 40 62 Z"
          fill="url(#deskTitanBody)"
        />

        {/* Chest Pecs & Definition */}
        <path
          d="M 43 45 C 47 49, 50 49, 50 46 C 50 49, 53 49, 57 45"
          stroke="#1E3A8A"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
          opacity="0.75"
        />
        <path d="M 50 47 L 50 56" stroke="#1E3A8A" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />

        {/* Sitting Thighs & Shorts */}
        <rect x="38" y="60" width="24" height="6" rx="2" fill="#1E293B" />
        <path d="M 34 63 C 31 66, 32 72, 36 74 C 40 75, 43 72, 42 66 Z" fill="url(#deskTitanBody)" />
        <path d="M 66 63 C 69 66, 68 72, 64 74 C 60 75, 57 72, 58 66 Z" fill="url(#deskTitanBody)" />

        {/* 6. Arms Stretching Behind Head */}
        {/* Left Arm (Arched high behind neck) */}
        <path
          d="M 38 41 C 28 36, 26 21, 38 21 C 43 21, 46 25, 46 30"
          fill="none"
          stroke="url(#deskTitanBody)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <circle cx="45" cy="27" r="3.2" fill="#60A5FA" />

        {/* Right Arm (Arched high behind neck) */}
        <path
          d="M 62 41 C 72 36, 74 21, 62 21 C 57 21, 54 25, 54 30"
          fill="none"
          stroke="url(#deskTitanBody)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <circle cx="55" cy="27" r="3.2" fill="#60A5FA" />

        {/* 7. Cute Round Mascot Head */}
        {/* Ears / Antenna Pods */}
        <ellipse cx="36" cy="31" rx="2.5" ry="4" fill="#3B82F6" transform="rotate(-15 36 31)" />
        <circle cx="36" cy="31" r="1.5" fill="#93C5FD" />
        <ellipse cx="64" cy="31" rx="2.5" ry="4" fill="#3B82F6" transform="rotate(15 64 31)" />
        <circle cx="64" cy="31" r="1.5" fill="#93C5FD" />

        {/* Head Shell */}
        <circle cx="50" cy="32" r="10.5" fill="url(#deskHeadGlow)" />
        {/* Specular Head highlight */}
        <ellipse cx="48" cy="25" rx="5" ry="2" fill="#BFDBFE" opacity="0.6" />

        {/* Cyber Visor Screen */}
        <rect x="42" y="27" width="16" height="10" rx="5" fill="url(#deskVisorGrad)" />

        {/* Relaxed Happy Closed Eyes (^ ^) */}
        <path d="M 44.5 32 Q 46.5 29.5 48.5 32" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <path d="M 51.5 32 Q 53.5 29.5 55.5 32" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" fill="none" />

        {/* Sweet Relaxing Smile */}
        <path d="M 48 34.5 Q 50 36.5 52 34.5" stroke="#38BDF8" strokeWidth="1.2" strokeLinecap="round" fill="none" />

        {/* Cute Pink Blush */}
        <circle cx="43.5" cy="33.5" r="1.2" fill="#FB7185" opacity="0.75" />
        <circle cx="56.5" cy="33.5" r="1.2" fill="#FB7185" opacity="0.75" />
      </g>

      {/* 8. Refreshing Relief Sparkles */}
      <path d="M 23 28 L 24.5 24 L 26 28 L 30 29.5 L 26 31 L 24.5 35 L 23 31 L 19 29.5 Z" fill="#38BDF8" opacity="0.85" />
      <path d="M 74 25 L 75 22 L 76 25 L 79 26 L 76 27 L 75 30 L 74 27 L 71 26 Z" fill="#60A5FA" opacity="0.8" />
    </svg>
  )
}

/**
 * MorningMascotSvg
 * Lovable BioTitan 3D companion mascot in a cozy morning stretch,
 * wearing a nightcap, holding a steaming coffee mug, stretching high.
 * Perfectly framed within 100x100 viewBox so nothing clips in circular avatars.
 */
export function MorningMascotSvg({ size = 56, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      aria-label="کشش صبحگاهی"
    >
      <defs>
        {/* Soft Lavender / Dawn Circular Backdrop */}
        <linearGradient id="mornCircleBg" x1="50" y1="2" x2="50" y2="98" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FAF5FF" />
          <stop offset="50%" stopColor="#F3E8FF" />
          <stop offset="100%" stopColor="#E9D5FF" />
        </linearGradient>

        {/* Mascot Body Gradient */}
        <linearGradient id="mornTitanBody" x1="50" y1="25" x2="50" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="40%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>

        {/* Head Shell Gradient */}
        <radialGradient id="mornHeadGlow" cx="48" cy="33" r="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="70%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </radialGradient>

        {/* Cozy Nightcap Gradient */}
        <linearGradient id="mornNightcapGrad" x1="30" y1="12" x2="60" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="50%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>

        {/* Coffee Mug Gradient */}
        <linearGradient id="mornMugGrad" x1="24" y1="58" x2="36" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>

        {/* Visor Screen Gradient */}
        <linearGradient id="mornVisorGrad" x1="50" y1="31" x2="50" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>

        {/* Soft Drop Shadow Filter */}
        <filter id="mornSoftShadow" x="0" y="0" width="100" height="100" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#3B0764" floodOpacity="0.12" />
        </filter>
      </defs>

      {/* 1. Backdrop Circle with Rim */}
      <circle cx="50" cy="50" r="47" fill="url(#mornCircleBg)" />
      <circle cx="50" cy="50" r="46.5" stroke="#DDD6FE" strokeWidth="1" opacity="0.6" />

      {/* Morning Sunbeam Ray Accent */}
      <circle cx="78" cy="22" r="10" fill="#FEF08A" opacity="0.4" />
      <path d="M 78 12 L 78 7M 78 32 L 78 37M 68 22 L 63 22M 88 22 L 93 22" stroke="#FDE047" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />

      {/* 2. Character Torso & Legs */}
      <g filter="url(#mornSoftShadow)">
        {/* Muscular Torso */}
        <path
          d="M 37 42 C 34 37, 66 37, 63 42 L 60 67 C 60 70, 40 70, 40 67 Z"
          fill="url(#mornTitanBody)"
        />

        {/* Pecs Definition */}
        <path
          d="M 43 49 C 47 52, 50 52, 50 50 C 50 52, 53 52, 57 49"
          stroke="#1E3A8A"
          strokeWidth="1.3"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />

        {/* Cozy Morning Shorts */}
        <rect x="38" y="66" width="24" height="8" rx="2.5" fill="#312E81" />
        {/* Standing Legs */}
        <rect x="40" y="73" width="7" height="11" rx="3.5" fill="url(#mornTitanBody)" />
        <rect x="53" y="73" width="7" height="11" rx="3.5" fill="url(#mornTitanBody)" />

        {/* 3. Left Arm Holding Coffee Mug */}
        {/* Arm curled inward */}
        <path
          d="M 38 45 C 30 48, 28 55, 32 63 C 34 66, 38 65, 40 61"
          fill="none"
          stroke="url(#mornTitanBody)"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Steaming Coffee Mug */}
        <rect x="23" y="56" width="11" height="12" rx="3" fill="url(#mornMugGrad)" />
        <rect x="25" y="55" width="7" height="2" rx="1" fill="#D97706" />
        {/* Mug Handle */}
        <path d="M 23 58 C 19 58, 19 65, 23 65" stroke="#78350F" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Rising Warm Steam (Delicate S-curves) */}
        <path d="M 26 52 Q 28 48 26 44" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.85" />
        <path d="M 31 53 Q 33 49 31 45" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.85" />

        {/* 4. Right Arm Stretching High into the Air */}
        <path
          d="M 62 44 C 71 40, 75 30, 77 22 C 78 18, 82 19, 82 23 C 82 30, 77 44, 65 52"
          fill="none"
          stroke="url(#mornTitanBody)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        {/* Fist Reaching Up with Glow */}
        <circle cx="78" cy="20" r="3.5" fill="#60A5FA" />

        {/* 5. Mascot Head */}
        <circle cx="50" cy="35" r="10.5" fill="url(#mornHeadGlow)" />
        {/* Specular Gleam */}
        <ellipse cx="48" cy="28" rx="4.5" ry="1.8" fill="#BFDBFE" opacity="0.5" />

        {/* Cyber Visor Screen */}
        <rect x="42" y="30" width="16" height="10" rx="5" fill="url(#mornVisorGrad)" />

        {/* Sleepy Cute Closed Eyes (Gentle downward arches) */}
        <path d="M 44.5 34.5 Q 46.5 36.5 48.5 34.5" stroke="#A78BFA" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        <path d="M 51.5 34.5 Q 53.5 36.5 55.5 34.5" stroke="#A78BFA" strokeWidth="1.5" strokeLinecap="round" fill="none" />

        {/* Yawn Mouth (Cute little open ellipse) */}
        <ellipse cx="50" cy="37" rx="2" ry="1.8" fill="#F43F5E" />

        {/* Pink Morning Cheeks */}
        <circle cx="43.5" cy="36.5" r="1.3" fill="#F472B6" opacity="0.75" />
        <circle cx="56.5" cy="36.5" r="1.3" fill="#F472B6" opacity="0.75" />

        {/* 6. Cozy Drooping Nightcap on Head */}
        {/* Curving conical sleeping cap drooping left */}
        <path
          d="M 42 27 C 43 14, 28 11, 23 15 C 20 18, 22 23, 38 27 Z"
          fill="url(#mornNightcapGrad)"
        />
        {/* Soft Fluffy White Brim */}
        <ellipse cx="44" cy="27" rx="8" ry="3" fill="#FFFFFF" transform="rotate(-15 44 27)" />
        {/* Dangling White Pompom */}
        <circle cx="21" cy="15" r="3.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
      </g>

      {/* 7. Morning Energy Sparkles */}
      <path d="M 83 31 L 84 28 L 85 31 L 88 32 L 85 33 L 84 36 L 83 33 L 80 32 Z" fill="#FBBF24" opacity="0.9" />
      <path d="M 68 14 L 69 12 L 70 14 L 72 15 L 70 16 L 69 18 L 68 16 L 66 15 Z" fill="#C084FC" opacity="0.8" />
    </svg>
  )
}
