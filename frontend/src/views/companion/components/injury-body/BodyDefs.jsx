// Gradients, sheens, the shoe sole and the red hotspot glow. Drawn once, before the body, so
// every piece of the silhouette paints from the same defs.
export default function BodyDefs() {
  return (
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
  )
}
