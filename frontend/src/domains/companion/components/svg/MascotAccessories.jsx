export default function MascotAccessories({ morph, isFemale, palette }) {
  return (
    <>
              {/* Pointy Almond Peak for 'بادوم' */}
              {morph.pointyHead && (
                <path
                  d="M 148 56 Q 160 36 172 56"
                  stroke={palette.secondary}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.6"
                />
              )}

              {/* Character Accessories based on Name */}
              {morph.accessory === 'lion_ears' && (
                <g>
                  {/* Left lion ear */}
                  <circle cx="94" cy="62" r="18" fill="#F59E0B" stroke="#D97706" strokeWidth="2.5" />
                  <circle cx="94" cy="62" r="10" fill="#FEF3C7" />
                  {/* Right lion ear */}
                  <circle cx="226" cy="62" r="18" fill="#F59E0B" stroke="#D97706" strokeWidth="2.5" />
                  <circle cx="226" cy="62" r="10" fill="#FEF3C7" />
                </g>
              )}

              {morph.accessory === 'sprout' && (
                <g>
                  {/* Little plant sprout */}
                  <path d="M 160 52 Q 158 32 160 20" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                  <path d="M 160 24 C 146 20, 142 10, 150 6 C 158 6, 160 16, 160 24 Z" fill="#22C55E" />
                  <path d="M 160 22 C 174 18, 178 8, 170 4 C 162 4, 160 14, 160 22 Z" fill="#16A34A" />
                  <circle cx="160" cy="46" r="4.5" fill="#EF4444" />
                </g>
              )}

              {morph.accessory === 'headband' && (
                <g>
                  {/* Athletic champion red headband */}
                  <path
                    d="M 86 98 Q 160 88 234 98"
                    stroke="#EF4444"
                    strokeWidth="12"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <circle cx="160" cy="93" r="5.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1" />
                </g>
              )}

              {morph.accessory === 'pistachio_cap' && (
                <g transform="rotate(-6 160 45)">
                  {/* Pistachio shell cap */}
                  <path
                    d="M 112 60 Q 160 22 208 60 Q 160 48 112 60 Z"
                    fill="#FEF08A"
                    stroke="#CA8A04"
                    strokeWidth="2.5"
                  />
                  <path d="M 160 28 L 160 48" stroke="#EAB308" strokeWidth="2" strokeLinecap="round" />
                </g>
              )}

              {/* Rosy Cheeks */}
              {morph.cheeks && (
                <g>
                  <ellipse
                    cx="100"
                    cy="146"
                    rx={morph.id === 'topolche' ? 18 : 13}
                    ry={morph.id === 'topolche' ? 11 : 8}
                    fill={morph.cheekColor || '#F472B6'}
                    opacity={morph.cheekOpacity || 0.45}
                  />
                  <ellipse
                    cx="220"
                    cy="146"
                    rx={morph.id === 'topolche' ? 18 : 13}
                    ry={morph.id === 'topolche' ? 11 : 8}
                    fill={morph.cheekColor || '#F472B6'}
                    opacity={morph.cheekOpacity || 0.45}
                  />
                </g>
              )}

              {/* Feminine Pink Bow Hairpin for Female Gender */}
              {isFemale && (
                <g transform="translate(216, 76) rotate(16)">
                  {/* Silver Hairpin Slide */}
                  <path d="M -18 8 L 18 -6" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="18" cy="-6" r="2" fill="#E2E8F0" />

                  {/* Left Bow Loop */}
                  <path
                    d="M 0 0 C -18 -18, -26 6, 0 4 Z"
                    fill="#F472B6"
                    stroke="#DB2777"
                    strokeWidth="1.8"
                  />
                  <path d="M -3 1 C -12 -9, -16 3, -2 3" stroke="#FBCFE8" strokeWidth="1.2" fill="none" />

                  {/* Right Bow Loop */}
                  <path
                    d="M 0 0 C 18 -18, 26 6, 0 4 Z"
                    fill="#F472B6"
                    stroke="#DB2777"
                    strokeWidth="1.8"
                  />
                  <path d="M 3 1 C 12 -9, 16 3, 2 3" stroke="#FBCFE8" strokeWidth="1.2" fill="none" />

                  {/* Ribbon Tails */}
                  <path d="M -2 4 Q -8 18 -12 22 L -7 19 L -3 23 Q -1 12 0 4" fill="#F472B6" stroke="#DB2777" strokeWidth="1.2" />
                  <path d="M 2 4 Q 8 18 12 22 L 7 19 L 3 23 Q 1 12 0 4" fill="#F472B6" stroke="#DB2777" strokeWidth="1.2" />

                  {/* Center Knot & Pearl */}
                  <ellipse cx="0" cy="2" rx="4.5" ry="5" fill="#E11D48" stroke="#BE123C" strokeWidth="1.2" />
                  <circle cx="-1" cy="0.5" r="1.4" fill="#FFFFFF" />
                </g>
              )}
    </>
  )
}
