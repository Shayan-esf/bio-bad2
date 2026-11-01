// V-taper torso, pecs and the six-pack.
export default function BodyTorso() {
  return (
    <>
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
    </>
  )
}
