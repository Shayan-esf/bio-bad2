export default function PushupTorso() {
  return (
    <>
              {/* 3. ATHLETIC COMPRESSION SHORTS */}
              <g id="pushup-shorts">
                <path
                  d="M 190 178
                     C 225 186, 245 194, 252 208
                     C 248 226, 230 232, 218 228
                     C 198 222, 178 206, 180 192 Z"
                  fill="url(#coachShortsGrad)"
                />
                {/* Cyan Athletic Trim Lines */}
                <path d="M 218 226 Q 236 226 250 208" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M 194 180 Q 218 190 236 200" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.8" />
                {/* Waistband */}
                <path d="M 182 188 Q 190 180 202 180" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
              </g>

              {/* 4. ATHLETIC V-TAPER TORSO IN PLANK */}
              <g id="pushup-torso">
                {/* Torso Core Body Mass */}
                <path
                  d="M 94 168
                     C 120 162, 160 168, 194 180
                     C 196 195, 186 214, 162 220
                     C 134 224, 108 214, 90 188
                     C 86 178, 88 170, 94 168 Z"
                  fill="url(#coachGrad)"
                />

                {/* Back Lats Shelf (Carrying Companion) */}
                <path
                  d="M 120 164
                     C 145 166, 172 172, 194 180
                     L 190 190
                     C 168 182, 142 176, 118 174 Z"
                  fill="#1E40AF"
                  opacity="0.75"
                />

                {/* Pectorals (Chest contracted in pushup tension) */}
                <path
                  d="M 95 174
                     C 110 170, 130 178, 136 194
                     C 138 202, 126 208, 115 208
                     C 100 204, 92 190, 95 174 Z"
                  fill="url(#coachGrad)"
                />
                {/* Pec Sheen */}
                <ellipse cx="114" cy="188" rx="14" ry="9" fill="url(#coachMuscleSheen)" opacity="0.4" transform="rotate(-15 114 188)" />
                <path d="M 100 196 C 108 205, 124 206, 135 198" stroke="#172554" strokeWidth="2.4" strokeLinecap="round" />

                {/* Serratus Anterior / Ribs & Obliques */}
                <g stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.7">
                  <path d="M 136 196 Q 146 198 155 194" />
                  <path d="M 142 205 Q 152 206 160 202" />
                  <path d="M 150 213 Q 158 214 166 210" />
                </g>

                {/* Plank-engaged 6-Pack Tiles */}
                <rect x="135" y="184" width="13" height="9" rx="3" fill="url(#coachGrad)" stroke="#1E40AF" strokeWidth="1.2" transform="rotate(10 141 188)" />
                <rect x="151" y="187" width="13" height="9" rx="3" fill="url(#coachGrad)" stroke="#1E40AF" strokeWidth="1.2" transform="rotate(10 157 191)" />
                <rect x="167" y="190" width="13" height="9" rx="3" fill="url(#coachGrad)" stroke="#1E40AF" strokeWidth="1.2" transform="rotate(10 173 194)" />
              </g>
    </>
  )
}
