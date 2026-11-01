export default function CompanionSvgDefs({ palette }) {
  return (
    <>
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
    </>
  )
}
