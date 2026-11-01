export default function MeditationHead() {
  return (
    <>
            {/* 7. CHARISMATIC ATHLETIC HEAD & SERENE MEDITATIVE FACE */}
            <g id="meditate-head">
              {/* Muscular Neck with Throat Shadow */}
              <path
                d="M 152 98
                   C 152 114, 148 136, 150 146
                   L 190 146
                   C 192 136, 188 114, 188 98 Z"
                fill="url(#coachGrad)"
              />
              <path d="M 158 112 Q 166 132 168 146" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
              <path d="M 182 112 Q 174 132 172 146" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.6" />

              {/* Head Base Silhouette */}
              <path
                d="M 144 76
                   C 144 62, 154 56, 170 56
                   C 186 56, 196 62, 196 76
                   C 196 88, 194 98, 186 106
                   C 180 112, 176 114, 170 114
                   C 164 114, 160 112, 154 106
                   C 146 98, 144 88, 144 76 Z"
                fill="url(#coachGrad)"
              />

              {/* Athletic Cyber Headband */}
              <path
                d="M 143 74
                   C 151 71, 169 71, 177 71
                   C 185 71, 193 72, 197 74
                   L 196 81
                   C 188 78, 172 78, 168 78
                   C 156 78, 148 79, 144 81 Z"
                fill="#0F172A"
              />
              <path
                d="M 144 77 Q 170 74 196 77"
                stroke="#38BDF8"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Styled Hair Texture Fade */}
              <path
                d="M 146 70
                   C 148 58, 156 52, 170 52
                   C 184 52, 192 58, 194 70
                   C 188 64, 178 62, 170 62
                   C 162 62, 152 64, 146 70 Z"
                fill="#0F172A"
              />

              {/* Light Face Mask Area */}
              <path
                d="M 148 84
                   C 148 80, 154 79, 170 79
                   C 186 79, 192 80, 192 84
                   C 192 94, 188 104, 182 107
                   C 176 110, 174 111, 170 111
                   C 166 111, 164 110, 158 107
                   C 152 104, 148 94, 148 84 Z"
                fill="#93C5FD"
              />

              {/* Determined Calm Eyebrows */}
              <path d="M 154 85 L 165 86" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M 186 85 L 175 86" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />

              {/* Serene Meditative Eyes (Calm focused look with shiny glint) */}
              <ellipse cx="160" cy="92" rx="4.5" ry="5.5" fill="#0F172A" />
              <circle cx="161.5" cy="90.5" r="1.8" fill="#FFFFFF" />
              <circle cx="159" cy="94" r="0.9" fill="#38BDF8" />

              <ellipse cx="180" cy="92" rx="4.5" ry="5.5" fill="#0F172A" />
              <circle cx="181.5" cy="90.5" r="1.8" fill="#FFFFFF" />
              <circle cx="179" cy="94" r="0.9" fill="#38BDF8" />

              {/* Sculpted Nose */}
              <path d="M 170 92 L 169 98 L 172 98" stroke="#1E40AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

              {/* Serene Confident Smile */}
              <path
                d="M 164 102
                   Q 170 106 176 102"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />

              {/* Chin Cleft Accent */}
              <ellipse cx="170" cy="108" rx="2" ry="1.2" fill="#1E40AF" opacity="0.4" />
            </g>

            {/* 8. CUTE 3D ZEN MEDITATING BRAIN (Floating above Head) */}
            <g id="meditating-brain" transform="translate(138, 12)">
              {/* Zen Halo Aura */}
              <ellipse cx="32" cy="22" rx="40" ry="22" fill="url(#zenAuraGrad)" />
              <ellipse cx="32" cy="20" rx="30" ry="10" stroke="#F472B6" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" fill="none" />

              {/* Brain Left Hemisphere */}
              <path
                d="M 22 28
                   C 6 28, 4 10, 20 8
                   C 22 3, 30 5, 32 10
                   C 32 18, 30 26, 22 28 Z"
                fill="url(#brainGrad)"
                stroke="#DB2777"
                strokeWidth="1.8"
              />
              {/* Brain Right Hemisphere */}
              <path
                d="M 42 28
                   C 58 28, 60 10, 44 8
                   C 42 3, 34 5, 32 10
                   C 32 18, 34 26, 42 28 Z"
                fill="url(#brainGrad)"
                stroke="#DB2777"
                strokeWidth="1.8"
              />

              {/* Brain Convolutions (Grooves) */}
              <path d="M 16 18 Q 22 14 26 18" stroke="#BE185D" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              <path d="M 48 18 Q 42 14 38 18" stroke="#BE185D" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              <path d="M 18 24 Q 24 20 28 23" stroke="#BE185D" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M 46 24 Q 40 20 36 23" stroke="#BE185D" strokeWidth="1.6" fill="none" strokeLinecap="round" />

              {/* Cute Closed Zen Meditating Eyes (^ ^) */}
              <path d="M 20 18 Q 24 14 28 18" stroke="#831843" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M 36 18 Q 40 14 44 18" stroke="#831843" strokeWidth="2" fill="none" strokeLinecap="round" />

              {/* Serene Smile */}
              <path d="M 30 23 Q 32 25 34 23" stroke="#831843" strokeWidth="1.8" fill="none" strokeLinecap="round" />

              {/* Rosy Cheeks */}
              <circle cx="16" cy="20" r="2.5" fill="#FDA4AF" opacity="0.8" />
              <circle cx="48" cy="20" r="2.5" fill="#FDA4AF" opacity="0.8" />

              {/* Meditating Crossed Little Feet */}
              <ellipse cx="26" cy="30" rx="4" ry="2.5" fill="#F472B6" stroke="#DB2777" strokeWidth="1" />
              <ellipse cx="38" cy="30" rx="4" ry="2.5" fill="#F472B6" stroke="#DB2777" strokeWidth="1" />
            </g>
    </>
  )
}
