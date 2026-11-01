export default function MeditationBody() {
  return (
    <>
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
    </>
  )
}
