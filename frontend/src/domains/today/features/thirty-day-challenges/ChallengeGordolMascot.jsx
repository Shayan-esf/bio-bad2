import React from 'react'

/**
 * ChallengeGordolMascot
 * 3D-styled Blue Titan Bodybuilder mascot standing proudly with crossed arms.
 * Matches exact aesthetics from the user's reference mockup.
 */
export default function ChallengeGordolMascot({ className = '', size = 180 }) {
  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none ${className}`}
      style={{ width: size, height: size * 1.15 }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 280 340"
        className="w-full h-full overflow-visible drop-shadow-md"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Floor Shadow */}
          <radialGradient id="gordolFloorShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0f172a" stopOpacity="0.35" />
            <stop offset="60%" stopColor="#0f172a" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </radialGradient>

          {/* 3D Blue Titan Skin Gradient */}
          <linearGradient id="titanSkinGrad" x1="140" y1="20" x2="140" y2="310" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="25%" stopColor="#60A5FA" />
            <stop offset="65%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          {/* Pectorals & Muscle Highlight Specular */}
          <linearGradient id="muscleSpecular" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
            <stop offset="40%" stopColor="#DBEAFE" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </linearGradient>

          {/* Dark Athletic Shorts */}
          <linearGradient id="shortsGrad" x1="140" y1="180" x2="140" y2="240" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="60%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
        </defs>

        {/* Floor Ambient Shadow */}
        <ellipse cx="140" cy="322" rx="72" ry="12" fill="url(#gordolFloorShadow)" />

        {/* Feet */}
        <path d="M110 310 C100 310 94 316 98 322 C102 328 122 328 126 322 C128 318 122 310 110 310 Z" fill="#2563EB" />
        <path d="M170 310 C180 310 186 316 182 322 C178 328 158 328 154 322 C152 318 158 310 170 310 Z" fill="#2563EB" />

        {/* Legs / Calves / Quads */}
        <path d="M106 230 C104 260 102 285 110 315 C116 315 124 285 126 230 Z" fill="#3B82F6" />
        <path d="M174 230 C176 260 178 285 170 315 C164 315 156 285 154 230 Z" fill="#3B82F6" />

        {/* Athletic Patterned Shorts */}
        <path
          d="M100 185 C112 182 168 182 180 185 L186 232 C172 236 156 236 146 226 C136 236 120 236 94 232 Z"
          fill="url(#shortsGrad)"
        />
        {/* Shorts texture accents */}
        <path d="M110 196 Q115 198 118 205" stroke="#475569" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        <path d="M162 196 Q167 198 170 205" stroke="#475569" strokeWidth="2" strokeLinecap="round" opacity="0.6" />

        {/* Muscular Abdominals (6-pack) */}
        <g opacity="0.9">
          <rect x="122" y="145" width="16" height="11" rx="3" fill="#2563EB" />
          <rect x="142" y="145" width="16" height="11" rx="3" fill="#2563EB" />
          <rect x="122" y="159" width="16" height="11" rx="3" fill="#1D4ED8" />
          <rect x="142" y="159" width="16" height="11" rx="3" fill="#1D4ED8" />
          <rect x="124" y="173" width="14" height="9" rx="2" fill="#1E40AF" />
          <rect x="142" y="173" width="14" height="9" rx="2" fill="#1E40AF" />
        </g>

        {/* Torso & Huge Shoulders (Delts) */}
        <path
          d="M72 108 C64 125 68 155 86 175 C94 184 106 186 112 186 L168 186 C174 186 186 184 194 175 C212 155 216 125 208 108 C198 90 178 86 160 86 L120 86 C102 86 82 90 72 108 Z"
          fill="url(#titanSkinGrad)"
        />

        {/* Massive Pectoral Muscles (Chest) */}
        {/* Left Pec */}
        <path
          d="M86 106 C86 94 120 92 136 98 C138 122 136 138 122 142 C104 146 86 130 86 106 Z"
          fill="url(#titanSkinGrad)"
        />
        <path
          d="M92 104 C94 98 116 96 130 102 C132 118 126 130 118 134 C104 136 94 124 92 104 Z"
          fill="url(#muscleSpecular)"
        />

        {/* Right Pec */}
        <path
          d="M194 106 C194 94 160 92 144 98 C142 122 144 138 158 142 C176 146 194 130 194 106 Z"
          fill="url(#titanSkinGrad)"
        />
        <path
          d="M188 104 C186 98 164 96 150 102 C148 118 154 130 162 134 C176 136 186 124 188 104 Z"
          fill="url(#muscleSpecular)"
        />

        {/* Crossed Muscular Arms in Front */}
        {/* Left Bicep & Forearm folding over */}
        <path
          d="M68 112 C60 130 68 162 86 172 C102 180 148 180 162 165 C166 160 164 150 154 150 C138 150 104 154 94 146 C84 138 80 120 84 112 Z"
          fill="#3B82F6"
        />
        {/* Right Bicep & Forearm folding across */}
        <path
          d="M212 112 C220 130 212 162 194 172 C178 180 132 180 118 165 C114 160 116 150 126 150 C142 150 176 154 186 146 C196 138 200 120 196 112 Z"
          fill="#2563EB"
        />

        {/* Head & Neck */}
        {/* Neck */}
        <path d="M120 74 L120 90 L160 90 L160 74 Z" fill="#2563EB" />

        {/* Cute Mascot Head */}
        <ellipse cx="140" cy="54" rx="28" ry="32" fill="url(#titanSkinGrad)" />
        <ellipse cx="136" cy="46" rx="20" ry="22" fill="url(#muscleSpecular)" opacity="0.6" />

        {/* Friendly Expressive Cute Eyes */}
        <g>
          {/* Left Eye */}
          <ellipse cx="130" cy="52" rx="4.5" ry="5.5" fill="#FFFFFF" />
          <circle cx="131" cy="52" r="2.8" fill="#0F172A" />
          <circle cx="132" cy="50.5" r="1.1" fill="#FFFFFF" />

          {/* Right Eye */}
          <ellipse cx="150" cy="52" rx="4.5" ry="5.5" fill="#FFFFFF" />
          <circle cx="149" cy="52" r="2.8" fill="#0F172A" />
          <circle cx="150" cy="50.5" r="1.1" fill="#FFFFFF" />

          {/* Cute Smile */}
          <path
            d="M135 63 Q140 68 145 63"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Subtle Cheerful Cheeks */}
          <ellipse cx="123" cy="58" rx="3.5" ry="2" fill="#F43F5E" opacity="0.4" />
          <ellipse cx="157" cy="58" rx="3.5" ry="2" fill="#F43F5E" opacity="0.4" />
        </g>
      </svg>
    </div>
  )
}
