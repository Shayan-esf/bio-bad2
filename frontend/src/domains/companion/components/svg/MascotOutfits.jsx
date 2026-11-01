export default function MascotOutfits({ occupation, pose }) {
  return (
    <>
              {/* Occupation Tailored Layered Accessories */}
              {occupation === 'student' && pose !== 'wearing_glasses' && (
                <g>
                  {/* Round Student Glasses */}
                  <circle cx="128" cy="126" r="26" stroke="#475569" strokeWidth="3.5" fill="none" />
                  <circle cx="192" cy="126" r="26" stroke="#475569" strokeWidth="3.5" fill="none" />
                  <path d="M 154 124 Q 160 120 166 124" stroke="#475569" strokeWidth="3.5" fill="none" />
                  <path d="M 102 126 L 86 128" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M 218 126 L 234 128" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
                  {/* Yellow Study Pencil tucked behind ear */}
                  <g transform="translate(76, 75) rotate(-35)">
                    <rect x="0" y="0" width="7" height="28" rx="2" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
                    <polygon points="0,28 7,28 3.5,35" fill="#FDE68A" stroke="#D97706" strokeWidth="0.8" />
                    <polygon points="2,32 5,32 3.5,35" fill="#1E293B" />
                    <rect x="0" y="0" width="7" height="7" rx="1.5" fill="#F472B6" />
                  </g>
                </g>
              )}

              {occupation === 'student' && pose === 'wearing_glasses' && (
                <g>
                  {/* Pencil behind ear when already wearing glasses */}
                  <g transform="translate(76, 75) rotate(-35)">
                    <rect x="0" y="0" width="7" height="28" rx="2" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
                    <polygon points="0,28 7,28 3.5,35" fill="#FDE68A" stroke="#D97706" strokeWidth="0.8" />
                    <polygon points="2,32 5,32 3.5,35" fill="#1E293B" />
                    <rect x="0" y="0" width="7" height="7" rx="1.5" fill="#F472B6" />
                  </g>
                </g>
              )}

              {occupation === 'desk_job' && (
                <g>
                  {/* Lanyard Strap around neck */}
                  <path d="M 132 154 Q 160 215 158 238" stroke="#0284C7" strokeWidth="3.2" fill="none" strokeLinecap="round" />
                  <path d="M 188 154 Q 160 215 162 238" stroke="#0284C7" strokeWidth="3.2" fill="none" strokeLinecap="round" />
                  <rect x="156" y="235" width="8" height="6" rx="1.5" fill="#94A3B8" />
                  {/* ID Card Badge */}
                  <rect x="146" y="241" width="28" height="36" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" filter="url(#compCardShadow)" />
                  <rect x="146" y="241" width="28" height="9" rx="3" fill="#0284C7" />
                  <rect x="150" y="254" width="8" height="9" rx="1.5" fill="#93C5FD" />
                  <line x1="161" y1="256" x2="170" y2="256" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
                  <line x1="161" y1="260" x2="168" y2="260" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
                </g>
              )}

              {occupation === 'physical_job' && (
                <g>
                  {/* Sporty Orange Sweatband */}
                  <path d="M 100 86 Q 160 76 220 86" stroke="#EA580C" strokeWidth="9" strokeLinecap="round" fill="none" />
                  <circle cx="160" cy="81" r="4.5" fill="#FED7AA" />
                  {/* Utility Wristband */}
                  <rect x="74" y="270" width="16" height="8" rx="3" fill="#EA580C" stroke="#C2410C" strokeWidth="1" />
                </g>
              )}

              {occupation === 'business_owner' && (
                <g>
                  {/* Collar notch */}
                  <polygon points="144,166 160,174 146,180" fill="#1E293B" />
                  <polygon points="176,166 160,174 174,180" fill="#1E293B" />
                  {/* Tie Knot */}
                  <polygon points="154,174 166,174 163,184 157,184" fill="#0F172A" />
                  {/* Tie Body */}
                  <polygon points="156,184 164,184 168,228 160,236 152,228" fill="#1E293B" stroke="#0F172A" strokeWidth="1" />
                  {/* Gold Tie Clip */}
                  <line x1="154" y1="198" x2="166" y2="198" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                  {/* Golden watch */}
                  <rect x="230" y="272" width="14" height="6" rx="2" fill="#F59E0B" stroke="#D97706" strokeWidth="1" />
                  <circle cx="237" cy="275" r="4" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1" />
                </g>
              )}

              {occupation === 'homemaker' && (
                <g>
                  <path d="M 132 205 Q 160 212 188 205 L 196 280 Q 160 290 124 280 Z" fill="#FDF2F8" stroke="#F472B6" strokeWidth="1.8" opacity="0.92" />
                  <path d="M 138 205 L 126 170" stroke="#F472B6" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M 182 205 L 194 170" stroke="#F472B6" strokeWidth="2.5" strokeLinecap="round" />
                  <rect x="146" y="235" width="28" height="24" rx="4" fill="#FCE7F3" stroke="#F472B6" strokeWidth="1.4" />
                  <path d="M 160 248 C 160 244, 154 241, 152 244 C 150 247, 154 251, 160 254 C 166 251, 170 247, 168 244 C 166 241, 160 244, 160 248 Z" fill="#EC4899" />
                </g>
              )}

              {occupation === 'shift_worker' && (
                <g transform="translate(160, 74) rotate(-5)">
                  <path d="M -50 2 Q 0 -12 50 2" stroke="#6366F1" strokeWidth="3" fill="none" strokeLinecap="round" />
                  <rect x="-38" y="-12" width="76" height="24" rx="12" fill="#4F46E5" stroke="#3730A3" strokeWidth="2" />
                  <path d="M -8 -4 A 6 6 0 1 0 1 5 A 4.5 4.5 0 1 1 -8 -4 Z" fill="#FDE047" />
                  <text x="12" y="4" fill="#C7D2FE" fontSize="11" fontWeight="900" fontFamily="sans-serif">z</text>
                </g>
              )}

              {occupation === 'retired' && (
                <g>
                  <circle cx="128" cy="126" r="22" stroke="#D97706" strokeWidth="2.8" fill="none" />
                  <circle cx="192" cy="126" r="22" stroke="#D97706" strokeWidth="2.8" fill="none" />
                  <path d="M 150 124 Q 160 120 170 124" stroke="#D97706" strokeWidth="2.8" fill="none" />
                  <path d="M 106 128 C 96 150, 102 180, 114 190" stroke="#F59E0B" strokeWidth="1.6" fill="none" strokeDasharray="3 2" />
                  <path d="M 214 128 C 224 150, 218 180, 206 190" stroke="#F59E0B" strokeWidth="1.6" fill="none" strokeDasharray="3 2" />
                </g>
              )}

              {occupation === 'job_seeker' && (
                <g transform="translate(68, 225) rotate(10)">
                  <rect x="0" y="0" width="26" height="42" rx="4" fill="#334155" stroke="#1E293B" strokeWidth="1.5" />
                  <rect x="3" y="3" width="20" height="36" rx="2" fill="#F8FAFC" />
                  <line x1="6" y1="12" x2="18" y2="12" stroke="#64748B" strokeWidth="1.6" strokeLinecap="round" />
                  <line x1="6" y1="18" x2="16" y2="18" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="6" y1="24" x2="14" y2="24" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
                  <rect x="8" y="-3" width="10" height="5" rx="1.5" fill="#F59E0B" />
                </g>
              )}

              {occupation === 'life_transition' && (
                <g transform="translate(160, 185)">
                  <path d="M 0 0 C -14 -14, -20 4, 0 6 Z" fill="#A855F7" stroke="#7E22CE" strokeWidth="1.2" />
                  <path d="M 0 0 C 14 -14, 20 4, 0 6 Z" fill="#EC4899" stroke="#BE185D" strokeWidth="1.2" />
                  <ellipse cx="0" cy="3" rx="2.5" ry="5.5" fill="#581C87" />
                </g>
              )}

              {occupation === 'other' && (
                <g transform="translate(160, 185)">
                  <circle cx="0" cy="0" r="11" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5" />
                  <polygon points="0,-7 2.5,-2 8,-2 3.5,1.5 5.5,7 0,3.5 -5.5,7 -3.5,1.5 -8,-2 -2.5,-2" fill="#FFFFFF" />
                </g>
              )}
    </>
  )
}
