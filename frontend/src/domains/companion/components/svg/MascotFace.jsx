export default function MascotFace({ pose, palette, isFemale, isMonster, isThinking, name }) {
  return (
    <>
            {/* 5. Expressions & Accessories */}
            {pose === 'shy_thinking' && (
              <>
                <g>
                  <ellipse cx="146" cy="120" rx="22" ry="26" fill="#FFFFFF" />
                  <ellipse cx="154" cy="122" rx="14.5" ry="17" fill="#0F172A" />
                  <circle cx="158" cy="116" r="5" fill="#FFFFFF" />
                  <ellipse cx="204" cy="120" rx="18.5" ry="23" fill="#FFFFFF" />
                  <ellipse cx="209" cy="122" rx="12" ry="15" fill="#0F172A" />
                  <circle cx="212" cy="116" r="4" fill="#FFFFFF" />
                </g>
                {isFemale && (
                  <g stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none">
                    <path d="M 132 108 Q 124 100 120 104" />
                    <path d="M 138 102 Q 132 94 130 98" />
                    <path d="M 216 110 Q 222 102 226 106" />
                    <path d="M 210 104 Q 214 96 216 100" />
                  </g>
                )}
                <path d="M 172 136 Q 178 142 184 136" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M 94 186 C 88 206, 114 238, 154 218 C 165 212, 170 188, 168 165" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <path d="M 236 195 C 240 215, 218 238, 185 218 C 176 212, 172 188, 174 165" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <ellipse cx="166" cy="166" rx="15" ry="16" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
                <ellipse cx="192" cy="168" rx="15" ry="16" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
              </>
            )}

            {pose === 'holding_card' && (
              <>
                <g>
                  <ellipse cx="126" cy="130" rx="19" ry="24" fill="#0F172A" />
                  <circle cx="132" cy="122" r="7.5" fill="#FFFFFF" />
                  <circle cx="120" cy="138" r="3.2" fill="#FFFFFF" opacity="0.85" />
                </g>
                <g>
                  <ellipse cx="194" cy="130" rx="19" ry="24" fill="#0F172A" />
                  <circle cx="200" cy="122" r="7.5" fill="#FFFFFF" />
                  <circle cx="188" cy="138" r="3.2" fill="#FFFFFF" opacity="0.85" />
                </g>
                {isFemale && (
                  <g stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" fill="none">
                    <path d="M 112 118 Q 104 112 101 116" />
                    <path d="M 118 110 Q 112 102 110 106" />
                    <path d="M 208 118 Q 216 112 219 116" />
                    <path d="M 202 110 Q 208 102 210 106" />
                  </g>
                )}
                <path d="M 152 144 Q 160 151 168 144" stroke="#0F172A" strokeWidth="3.6" strokeLinecap="round" />
                <path d="M 88 196 C 76 208, 78 240, 104 246 C 114 248, 122 240, 124 232" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <path d="M 232 196 C 244 208, 242 240, 216 246 C 206 248, 198 240, 196 232" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <g filter="url(#compCardShadow)">
                  <rect x="96" y="174" width="128" height="70" rx="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
                  <rect x="100" y="178" width="120" height="62" rx="12" fill="#FAFAFA" stroke="#F1F5F9" strokeWidth="1" />
                  <text x="160" y="216" textAnchor="middle" fill="#0F172A" fontWeight="900" fontSize="26" fontFamily="'IRANYekanX', 'IRANYekan', 'Vazirmatn', Tahoma, sans-serif" direction="rtl">
                    {name || 'فندق'}
                  </text>
                </g>
                <ellipse cx="100" cy="209" rx="14" ry="15" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
                <ellipse cx="220" cy="209" rx="14" ry="15" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
              </>
            )}

            {pose === 'holding_heart' && (
              <>
                <g>
                  <ellipse cx="126" cy="126" rx="20" ry="16" fill="#FFFFFF" />
                  <ellipse cx="127" cy="127" rx="13" ry="10" fill="#0F172A" />
                  <path d="M 106 122 C 112 110, 140 110, 146 122" stroke={palette.secondary} strokeWidth="3" fill="none" />
                  <ellipse cx="194" cy="126" rx="20" ry="16" fill="#FFFFFF" />
                  <ellipse cx="193" cy="127" rx="13" ry="10" fill="#0F172A" />
                  <path d="M 174 122 C 180 110, 208 110, 214 122" stroke={palette.secondary} strokeWidth="3" fill="none" />
                </g>
                {isFemale && (
                  <g stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none">
                    <path d="M 112 116 Q 104 108 100 112" />
                    <path d="M 118 108 Q 112 100 110 104" />
                    <path d="M 208 116 Q 216 108 220 112" />
                    <path d="M 202 108 Q 208 100 210 104" />
                  </g>
                )}
                <path d="M 152 140 Q 160 146 168 140" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
                <g filter="url(#compCardShadow)">
                  <path d="M 160 186 C 160 162, 124 150, 120 184 C 116 216, 144 242, 160 262 C 176 242, 204 216, 200 184 C 196 150, 160 162, 160 186 Z" fill="url(#heartGrad)" />
                  <circle cx="148" cy="194" r="3.2" fill="#0F172A" />
                  <circle cx="172" cy="194" r="3.2" fill="#0F172A" />
                  <circle cx="149" cy="192.5" r="1" fill="#FFFFFF" />
                  <circle cx="173" cy="192.5" r="1" fill="#FFFFFF" />
                  <path d="M 156 200 Q 160 203 164 200" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="132" cy="214" r="4.5" fill="#EF4444" />
                  <circle cx="188" cy="214" r="4.5" fill="#EF4444" />
                </g>
                <path d="M 88 190 C 76 210, 95 240, 135 242 C 144 242, 148 234, 142 226" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <path d="M 232 190 C 244 210, 225 240, 185 242 C 176 242, 172 234, 178 226" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <ellipse cx="134" cy="230" rx="13" ry="14" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
                <ellipse cx="186" cy="230" rx="13" ry="14" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
              </>
            )}

            {isThinking && (
              <>
                {/* Thinking Pose (Image 16): Eyes Looking Up at Thought Bubble */}
                <g>
                  <ellipse cx="128" cy="122" rx="22" ry="26" fill="#FFFFFF" />
                  <ellipse cx="132" cy="116" rx="14" ry="17" fill="#0F172A" />
                  <circle cx="134" cy="110" r="4.5" fill="#FFFFFF" />

                  <ellipse cx="192" cy="122" rx="22" ry="26" fill="#FFFFFF" />
                  <ellipse cx="196" cy="116" rx="14" ry="17" fill="#0F172A" />
                  <circle cx="198" cy="110" r="4.5" fill="#FFFFFF" />
                </g>
                {isFemale && (
                  <g stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none">
                    <path d="M 114 110 Q 106 102 102 106" />
                    <path d="M 120 102 Q 114 94 112 98" />
                    <path d="M 206 110 Q 214 102 218 106" />
                    <path d="M 200 102 Q 206 94 208 98" />
                  </g>
                )}
                {/* Thoughtful Smile */}
                <path d="M 154 142 Q 160 146 166 142" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
                {/* Hand on Chin / Cheek */}
                <path d="M 80 200 C 65 240, 110 260, 140 230 C 150 220, 155 190, 148 170" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <ellipse cx="146" cy="170" rx="14" ry="14" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
                {/* Right Arm relaxed */}
                <path d="M 240 180 C 255 210, 256 260, 242 288 C 236 300, 222 296, 224 280 C 226 256, 222 214, 218 188 Z" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                <ellipse cx="234" cy="286" rx="13" ry="15" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
              </>
            )}

            {(pose === 'standing' || pose === 'wearing_glasses' || (!['shy_thinking', 'holding_card', 'holding_heart', 'thinking_bubble'].includes(pose))) && (
              <>
                <g>
                  <ellipse cx="128" cy="126" rx="22" ry="27" fill="#FFFFFF" />
                  <ellipse cx="130" cy="127" rx="15" ry="19" fill="#0F172A" />
                  <circle cx="134" cy="120" r="5" fill="#FFFFFF" />
                  <circle cx="124" cy="132" r="2.2" fill="#FFFFFF" opacity="0.8" />

                  <ellipse cx="192" cy="126" rx="22" ry="27" fill="#FFFFFF" />
                  <ellipse cx="190" cy="127" rx="15" ry="19" fill="#0F172A" />
                  <circle cx="194" cy="120" r="5" fill="#FFFFFF" />
                  <circle cx="184" cy="132" r="2.2" fill="#FFFFFF" opacity="0.8" />
                </g>
                {isFemale && (
                  <g stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" fill="none">
                    <path d="M 112 114 Q 104 106 100 110" />
                    <path d="M 118 106 Q 112 98 110 102" />
                    <path d="M 208 114 Q 216 106 220 110" />
                    <path d="M 202 106 Q 208 98 210 102" />
                  </g>
                )}

                {isMonster ? (
                  <path d="M 152 152 Q 160 146 168 152" stroke="#0F172A" strokeWidth="3.4" strokeLinecap="round" />
                ) : (
                  <path d="M 152 144 Q 160 152 168 144" stroke="#0F172A" strokeWidth="3.4" strokeLinecap="round" />
                )}

                {/* Round Nerd Glasses for 'wearing_glasses' (Image 17) */}
                {pose === 'wearing_glasses' && (
                  <g>
                    {/* Left Frame */}
                    <circle cx="128" cy="126" r="26" stroke="#475569" strokeWidth="3.5" fill="none" />
                    {/* Right Frame */}
                    <circle cx="192" cy="126" r="26" stroke="#475569" strokeWidth="3.5" fill="none" />
                    {/* Bridge */}
                    <path d="M 154 124 Q 160 120 166 124" stroke="#475569" strokeWidth="3.5" fill="none" />
                    {/* Left & Right Temples */}
                    <path d="M 102 126 L 86 128" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M 218 126 L 234 128" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
                  </g>
                )}

                {/* Relaxed Arms at Sides */}
                <g>
                  <path d="M 80 180 C 65 210, 64 260, 78 288 C 84 300, 98 296, 96 280 C 94 256, 98 214, 102 188 Z" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                  <ellipse cx="86" cy="286" rx="13" ry="15" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
                </g>
                <g>
                  <path d="M 240 180 C 255 210, 256 260, 242 288 C 236 300, 222 296, 224 280 C 226 256, 222 214, 218 188 Z" fill={palette.primary} stroke={palette.secondary} strokeWidth="2.5" />
                  <ellipse cx="234" cy="286" rx="13" ry="15" fill={palette.primary} stroke={palette.secondary} strokeWidth="2" />
                </g>
              </>
            )}
    </>
  )
}
