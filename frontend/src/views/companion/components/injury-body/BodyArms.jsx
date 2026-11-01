// Arms: biceps, forearms, fists and deltoids.
export default function BodyArms() {
  return (
    <>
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
    </>
  )
}
