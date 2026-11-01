export default function CoachKneelingPose({ palette, morph }) {
  return (
    <>
          <g>
            {/* Ground Shadows */}
            <ellipse cx="130" cy="372" rx="110" ry="16" fill="url(#compGroundShadow)" />
            <ellipse cx="270" cy="372" rx="36" ry="9" fill="url(#compGroundShadow)" />

            {/* --- SMART ATHLETIC COACH --- */}
            {/* Left Knee on ground (back layer) */}
            <path
              d="M 76 295 C 55 315, 48 348, 64 362 C 82 368, 106 354, 98 320 Z"
              fill="url(#coachGrad)"
            />
            {/* Left athletic sneaker on ground */}
            <path
              d="M 50 354 C 44 358, 48 368, 62 368 C 76 368, 86 360, 80 352 Z"
              fill="#1E293B"
              stroke="#38BDF8"
              strokeWidth="1.5"
            />

            {/* Right Upright Leg (bent knee forward) */}
            <path
              d="M 142 290 C 168 294, 184 312, 176 342 C 168 366, 140 368, 132 344 C 128 328, 132 300, 142 290 Z"
              fill="url(#coachGrad)"
            />
            {/* Right athletic sneaker planted firmly */}
            <path
              d="M 130 358 C 130 350, 148 350, 168 354 C 174 358, 172 368, 154 368 C 138 368, 130 365, 130 358 Z"
              fill="#1E293B"
              stroke="#38BDF8"
              strokeWidth="1.5"
            />

            {/* Sporty Coach Shorts */}
            <path
              d="M 82 258 C 98 252, 150 252, 166 258 L 176 304 Q 124 316 74 304 Z"
              fill="#0F172A"
            />
            {/* Shorts Cyan Athletic Trim */}
            <path
              d="M 76 302 Q 124 313 174 302"
              stroke="#38BDF8"
              strokeWidth="2.5"
              fill="none"
            />

            {/* Left Arm (resting comfortably on left knee) */}
            <path
              d="M 70 170 C 48 195, 42 235, 58 260 C 68 270, 84 260, 80 238 Z"
              fill="url(#coachGrad)"
            />
            <ellipse cx="76" cy="266" rx="14" ry="10" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.8" />

            {/* Muscular Coach Torso Base */}
            <path
              d="M 68 168 C 64 225, 82 265, 124 270 C 166 265, 184 225, 180 168 Z"
              fill="url(#coachGrad)"
            />

            {/* Athletic Tank Top / Suit */}
            <path
              d="M 72 168 C 68 220, 86 260, 124 265 C 162 260, 180 220, 176 168 L 152 162 Q 124 176 96 162 Z"
              fill="url(#coachArmorGrad)"
            />
            {/* Athletic Seams & Chest Tone */}
            <path d="M 88 202 Q 124 216 160 202" stroke="#334155" strokeWidth="2" fill="none" />
            <line x1="124" y1="202" x2="124" y2="250" stroke="#334155" strokeWidth="1.8" />
            {/* Glowing BioPad Smart AI Core Emblem */}
            <circle cx="124" cy="190" r="9.5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
            <polygon points="124,183 130,190 124,197 118,190" fill="#38BDF8" />

            {/* Right Arm (extended warmly in greeting toward companion) */}
            <path
              d="M 178 170 C 206 195, 218 225, 206 246 C 196 256, 182 242, 178 220 Z"
              fill="url(#coachGrad)"
            />
            {/* Open Welcoming Hand */}
            <path
              d="M 204 238 C 215 242, 226 246, 230 252 C 232 258, 224 262, 212 258 Z"
              fill="#3B82F6"
              stroke="#1D4ED8"
              strokeWidth="1.8"
            />
            <ellipse cx="228" cy="249" rx="7" ry="5.5" fill="#60A5FA" />

            {/* Traps & Neck (smooth connection from shoulders to head) */}
            <path
              d="M 64 172 C 60 156, 90 142, 108 160 L 140 160 C 158 142, 188 156, 184 172 Z"
              fill="url(#coachGrad)"
            />
            <path
              d="M 110 132 Q 108 152 106 162 L 142 162 Q 140 152 138 132 Z"
              fill="url(#coachGrad)"
            />

            {/* Coach Head (Tilted warmly towards the companion) */}
            <g transform="rotate(4 124 108)">
              {/* Head Base */}
              <ellipse cx="124" cy="104" rx="36" ry="34" fill="url(#coachGrad)" />
              {/* Specular 3D Highlight */}
              <ellipse cx="114" cy="88" rx="22" ry="12" fill="#FFFFFF" opacity="0.32" />

              {/* Athletic AI Headband */}
              <path
                d="M 91 99 Q 124 88 157 99 L 158 107 Q 124 96 90 107 Z"
                fill="#0F172A"
              />
              <path
                d="M 95 103 Q 124 93 153 103"
                stroke="#38BDF8"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Face Area */}
              <ellipse cx="132" cy="112" rx="26" ry="20" fill="#93C5FD" />

              {/* Eyes looking down and right at tiny companion */}
              <ellipse cx="125" cy="110" rx="6.5" ry="8" fill="#0F172A" />
              <circle cx="127" cy="108" r="2.4" fill="#FFFFFF" />
              <circle cx="124" cy="114" r="1.2" fill="#FFFFFF" />

              <ellipse cx="143" cy="110" rx="6.5" ry="8" fill="#0F172A" />
              <circle cx="145" cy="108" r="2.4" fill="#FFFFFF" />
              <circle cx="142" cy="114" r="1.2" fill="#FFFFFF" />

              {/* Big Warm Encouraging Smile */}
              <path
                d="M 129 122 Q 137 129 146 122"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinecap="round"
              />

              {/* Cheerful Cheek Blushes */}
              <ellipse cx="118" cy="116" rx="4.5" ry="3" fill="#60A5FA" opacity="0.65" />
              <ellipse cx="150" cy="116" rx="4.5" ry="3" fill="#60A5FA" opacity="0.65" />
            </g>

            {/* --- USER'S CHOSEN COMPANION (Standing Happily on Right) --- */}
            <g
              transform={`translate(268, 305) scale(${morph.scaleX || 1}, ${morph.scaleY || 1}) translate(-268, -305)`}
            >
              {/* Companion Feet */}
              <ellipse cx="254" cy="364" rx="14" ry="9" fill={palette.secondary} />
              <ellipse cx="254" cy="362" rx="12" ry="7" fill={palette.primary} />
              <ellipse cx="282" cy="364" rx="14" ry="9" fill={palette.secondary} />
              <ellipse cx="282" cy="362" rx="12" ry="7" fill={palette.primary} />

              {/* Companion Body */}
              <path
                d="M 268 252
                   C 298 252, 308 278, 308 312
                   C 308 340, 298 360, 268 360
                   C 238 360, 228 340, 228 312
                   C 228 278, 238 252, 268 252 Z"
                fill="url(#compBodyGrad)"
              />

              {/* Head Highlight */}
              <ellipse cx="260" cy="265" rx="18" ry="10" fill="#FFFFFF" opacity="0.35" />

              {/* Blushing Cheeks */}
              <ellipse
                cx="246"
                cy="312"
                rx="6"
                ry="4"
                fill={morph.cheekColor || '#FB7185'}
                opacity={morph.cheekOpacity || 0.55}
              />
              <ellipse
                cx="290"
                cy="312"
                rx="6"
                ry="4"
                fill={morph.cheekColor || '#FB7185'}
                opacity={morph.cheekOpacity || 0.55}
              />

              {/* Adorable Big Shiny Eyes looking UP & LEFT at Coach */}
              <ellipse cx="252" cy="296" rx="9" ry="11" fill="#FFFFFF" />
              <ellipse cx="250" cy="293" rx="6.5" ry="8.5" fill="#0F172A" />
              <circle cx="248" cy="289" r="3" fill="#FFFFFF" />
              <circle cx="253" cy="296" r="1.3" fill="#FFFFFF" />

              <ellipse cx="278" cy="296" rx="9" ry="11" fill="#FFFFFF" />
              <ellipse cx="276" cy="293" rx="6.5" ry="8.5" fill="#0F172A" />
              <circle cx="274" cy="289" r="3" fill="#FFFFFF" />
              <circle cx="279" cy="296" r="1.3" fill="#FFFFFF" />

              {/* Happy Smiling Mouth looking up */}
              <path
                d="M 260 310 Q 266 318 272 310"
                stroke="#0F172A"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Little Cheering Arms */}
              <ellipse
                cx="226"
                cy="298"
                rx="8"
                ry="6"
                fill={palette.primary}
                stroke={palette.secondary}
                strokeWidth="1.2"
                transform="rotate(-20 226 298)"
              />
              <ellipse
                cx="310"
                cy="298"
                rx="8"
                ry="6"
                fill={palette.primary}
                stroke={palette.secondary}
                strokeWidth="1.2"
                transform="rotate(20 310 298)"
              />
            </g>
          </g>
    </>
  )
}
