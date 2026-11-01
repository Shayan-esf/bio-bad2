export default function MeditationArms() {
  return (
    <>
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
    </>
  )
}
