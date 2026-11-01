export default function MeditationProps() {
  return (
    <>
            {/* 5. CUTE 3D FLOATING DUMBBELL (Levitating above Left Hand) */}
            <g id="floating-dumbbell" transform="translate(42, 178)">
              {/* Energy Sparkles */}
              <circle cx="12" cy="10" r="1.5" fill="#38BDF8" opacity="0.8" />
              <circle cx="50" cy="8" r="1.2" fill="#38BDF8" opacity="0.8" />
              <polygon points="28,2 30,6 34,7 30,8 28,12 26,8 22,7 26,6" fill="#38BDF8" opacity="0.75" />

              {/* Dumbbell Metal Bar */}
              <rect x="16" y="15" width="28" height="6" rx="2.5" fill="url(#dumbbellGrad)" stroke="#334155" strokeWidth="1.2" />
              {/* Grip Knurling */}
              <line x1="26" y1="16" x2="26" y2="20" stroke="#94A3B8" strokeWidth="1" strokeDasharray="1.5 1.5" />
              <line x1="30" y1="16" x2="30" y2="20" stroke="#94A3B8" strokeWidth="1" strokeDasharray="1.5 1.5" />
              <line x1="34" y1="16" x2="34" y2="20" stroke="#94A3B8" strokeWidth="1" strokeDasharray="1.5 1.5" />

              {/* Left Plates */}
              <rect x="7" y="4" width="10" height="28" rx="4" fill="url(#dumbbellGrad)" stroke="#1E293B" strokeWidth="1.4" />
              <rect x="9" y="6" width="3" height="24" rx="1.5" fill="#94A3B8" opacity="0.4" />

              {/* Right Plates */}
              <rect x="43" y="4" width="10" height="28" rx="4" fill="url(#dumbbellGrad)" stroke="#1E293B" strokeWidth="1.4" />
              <rect x="45" y="6" width="3" height="24" rx="1.5" fill="#94A3B8" opacity="0.4" />

              {/* Cute Energetic Dumbbell Face */}
              <circle cx="26" cy="18" r="2.2" fill="#FFFFFF" />
              <circle cx="26" cy="18" r="1.2" fill="#0F172A" />
              <circle cx="34" cy="18" r="2.2" fill="#FFFFFF" />
              <circle cx="34" cy="18" r="1.2" fill="#0F172A" />
              <path d="M 28 21 Q 30 23 32 21" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" fill="none" />
            </g>

            {/* 6. FRESH GLOSSY 3D APPLE (Levitating above Right Hand) */}
            <g id="floating-apple" transform="translate(254, 176)">
              {/* Energy Sparkles */}
              <circle cx="8" cy="8" r="1.4" fill="#A3E635" opacity="0.8" />
              <circle cx="38" cy="12" r="1.2" fill="#A3E635" opacity="0.8" />
              <polygon points="34,2 35,5 38,6 35,7 34,10 33,7 30,6 33,5" fill="#FACC15" opacity="0.85" />

              {/* Stem & Leaf */}
              <path d="M 20 8 Q 23 2 28 3" stroke="#4D7C0F" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <path d="M 23 5 C 28 2, 33 4, 32 8 C 28 8, 25 7, 23 5 Z" fill="#84CC16" stroke="#4D7C0F" strokeWidth="1" />

              {/* 3D Apple Body */}
              <path
                d="M 20 8
                   C 26 8, 36 12, 36 22
                   C 36 32, 28 36, 20 35
                   C 12 36, 4 32, 4 22
                   C 4 12, 14 8, 20 8 Z"
                fill="url(#appleBodyGrad)"
                stroke="#365314"
                strokeWidth="1.2"
              />
              {/* Specular Glint */}
              <ellipse cx="14" cy="16" rx="4.5" ry="3" fill="#FFFFFF" opacity="0.55" transform="rotate(-25 14 16)" />

              {/* Cute Nutrition Smile Face */}
              <circle cx="16" cy="22" r="2.2" fill="#FFFFFF" />
              <circle cx="16.5" cy="21.5" r="1.2" fill="#0F172A" />
              <circle cx="24" cy="22" r="2.2" fill="#FFFFFF" />
              <circle cx="24.5" cy="21.5" r="1.2" fill="#0F172A" />
              <path d="M 18 26 Q 20.5 28.5 23 26" stroke="#0F172A" strokeWidth="1.4" strokeLinecap="round" fill="none" />
              {/* Cheerful Blushes */}
              <circle cx="12" cy="24" r="2" fill="#EF4444" opacity="0.4" />
              <circle cx="28" cy="24" r="2" fill="#EF4444" opacity="0.4" />
            </g>
    </>
  )
}
