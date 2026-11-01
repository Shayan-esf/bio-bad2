export default function ShadowMonster() {
  return (
    <>
          <g filter="url(#monsterGlow)" opacity="0.95">
            <path
              d="M 170 40
                 C 210 25, 250 50, 245 95
                 C 275 110, 285 155, 265 190
                 C 290 220, 275 270, 240 280
                 C 210 320, 150 330, 130 300
                 C 90 310, 60 265, 75 220
                 C 45 190, 65 130, 95 115
                 C 90 60, 135 30, 170 40 Z"
              fill="#1E293B"
            />
            <circle cx="170" cy="110" r="65" fill="#0F172A" />
            <circle cx="215" cy="140" r="45" fill="#1E293B" opacity="0.8" />
            <circle cx="125" cy="140" r="45" fill="#1E293B" opacity="0.8" />

            <path d="M 85 170 C 40 190, 30 240, 65 260 C 80 270, 110 240, 105 210 Z" fill="#0F172A" />
            <path d="M 255 170 C 300 190, 310 240, 275 260 C 260 270, 230 240, 235 210 Z" fill="#0F172A" />

            <ellipse cx="145" cy="115" rx="11" ry="8" transform="rotate(-10 145 115)" fill="#F59E0B" />
            <ellipse cx="195" cy="115" rx="11" ry="8" transform="rotate(10 195 115)" fill="#F59E0B" />
            <ellipse cx="145" cy="115" rx="5" ry="3.5" fill="#FEF08A" />
            <ellipse cx="195" cy="115" rx="5" ry="3.5" fill="#FEF08A" />

            <g transform="translate(48, 220) rotate(-12)">
              <rect x="0" y="0" width="34" height="60" rx="7" fill="#020617" stroke="#475569" strokeWidth="2.5" />
              <rect x="3" y="4" width="28" height="52" rx="4" fill="#E2E8F0" />
              <line x1="8" y1="18" x2="26" y2="18" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
              <line x1="8" y1="26" x2="20" y2="26" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            </g>

            <g transform="translate(262, 230)">
              <circle cx="8" cy="2" r="6" fill="#64748B" />
              <circle cx="26" cy="2" r="6" fill="#64748B" />
              <path d="M 12 4 L 22 4" stroke="#475569" strokeWidth="2.5" />
              <circle cx="17" cy="18" r="16" fill="#F8FAFC" stroke="#475569" strokeWidth="3" />
              <line x1="17" y1="18" x2="17" y2="9" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="17" y1="18" x2="23" y2="18" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="8" y1="32" x2="4" y2="38" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="26" y1="32" x2="30" y2="38" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          </g>
    </>
  )
}
