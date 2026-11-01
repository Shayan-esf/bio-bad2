export default function PushupArms() {
  return (
    <>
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
    </>
  )
}
