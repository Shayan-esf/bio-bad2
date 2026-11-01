// Legs and shorts — everything below the waist of the coach body.
export default function BodyLowerBody() {
  return (
    <>
          {/* 1. ATHLETIC LEGS (QUADS, KNEES, CALVES & SNEAKERS) */}
          {/* Left Leg (Viewer's Left) */}
          <g id="left-leg">
            {/* Thigh / Quadriceps */}
            <path
              d="M 124 252
                 C 114 275, 112 300, 126 322
                 C 130 328, 140 332, 148 328
                 C 158 322, 160 300, 160 258 Z"
              fill="url(#injCoachGrad)"
            />
            {/* Vastus Medialis (Teardrop muscle above knee) */}
            <path
              d="M 144 296
                 C 142 312, 146 324, 154 322
                 C 158 316, 158 302, 152 296 Z"
              fill="#60A5FA"
              opacity="0.35"
            />
            {/* Quad Muscle Division line */}
            <path d="M 134 262 Q 132 292 142 318" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

            {/* Knee Joint & Patella */}
            <ellipse cx="140" cy="328" rx="12" ry="9" fill="url(#injCoachGrad)" />
            <ellipse cx="140" cy="327" rx="8" ry="5.5" fill="#93C5FD" opacity="0.35" />
            <path d="M 132 333 Q 140 336 148 333" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" />

            {/* Calf / Gastrocnemius (Muscular lower leg) */}
            <path
              d="M 128 332
                 C 118 350, 118 372, 128 392
                 L 146 392
                 C 156 372, 156 350, 148 332 Z"
              fill="url(#injCoachGrad)"
            />
            <path d="M 146 342 Q 152 360 144 382" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />

            {/* Left Sneaker (High Performance Gym Shoe) */}
            <path d="M 127 388 Q 137 385 147 388 L 148 398 L 126 398 Z" fill="#1E293B" />
            <path
              d="M 124 396
                 C 118 402, 116 410, 118 414
                 L 158 414
                 C 162 411, 160 401, 152 396
                 C 146 394, 132 393, 124 396 Z"
              fill="#0F172A"
            />
            <path d="M 126 405 Q 138 401 154 406" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            <path
              d="M 116 412
                 C 116 416, 122 417, 138 417
                 C 154 417, 160 416, 162 412
                 L 160 410 L 118 410 Z"
              fill="url(#injSneakerSoleGrad)"
            />
            <line x1="120" y1="417" x2="158" y2="417" stroke="#0F172A" strokeWidth="1.5" />
          </g>

          {/* Right Leg (Viewer's Right) */}
          <g id="right-leg">
            {/* Thigh / Quadriceps */}
            <path
              d="M 216 252
                 C 226 275, 228 300, 214 322
                 C 210 328, 200 332, 192 328
                 C 182 322, 180 300, 180 258 Z"
              fill="url(#injCoachGrad)"
            />
            {/* Vastus Medialis (Teardrop) */}
            <path
              d="M 196 296
                 C 198 312, 194 324, 186 322
                 C 182 316, 182 302, 188 296 Z"
              fill="#60A5FA"
              opacity="0.35"
            />
            {/* Quad Muscle Division line */}
            <path d="M 206 262 Q 208 292 198 318" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

            {/* Knee Joint & Patella */}
            <ellipse cx="200" cy="328" rx="12" ry="9" fill="url(#injCoachGrad)" />
            <ellipse cx="200" cy="327" rx="8" ry="5.5" fill="#93C5FD" opacity="0.35" />
            <path d="M 192 333 Q 200 336 208 333" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" />

            {/* Calf / Gastrocnemius */}
            <path
              d="M 212 332
                 C 222 350, 222 372, 212 392
                 L 194 392
                 C 184 350, 184 350, 192 332 Z"
              fill="url(#injCoachGrad)"
            />
            <path d="M 194 342 Q 188 360 196 382" stroke="#1E40AF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />

            {/* Right Sneaker */}
            <path d="M 193 388 Q 203 385 213 388 L 214 398 L 192 398 Z" fill="#1E293B" />
            <path
              d="M 188 396
                 C 180 401, 178 411, 182 414
                 L 222 414
                 C 224 410, 222 402, 216 396
                 C 208 393, 194 394, 188 396 Z"
              fill="#0F172A"
            />
            <path d="M 186 406 Q 202 401 214 405" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            <path
              d="M 178 412
                 C 180 416, 186 417, 202 417
                 C 218 417, 224 416, 224 412
                 L 222 410 L 180 410 Z"
              fill="url(#injSneakerSoleGrad)"
            />
            <line x1="182" y1="417" x2="220" y2="417" stroke="#0F172A" strokeWidth="1.5" />
          </g>

          {/* 2. MODERN ATHLETIC SHORTS (FIT & ERGONOMIC) */}
          <g id="athletic-shorts">
            <path
              d="M 128 214
                 C 114 238, 110 262, 154 266
                 C 166 267, 169 256, 170 248
                 C 171 256, 174 267, 186 266
                 C 230 262, 226 238, 212 214 Z"
              fill="url(#injShortsGrad)"
            />
            <path d="M 112 258 Q 134 267 155 264" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M 185 264 Q 206 267 228 258" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M 170 216 L 170 248" stroke="#475569" strokeWidth="2" strokeDasharray="3 2" />
            <rect x="127" y="210" width="86" height="8" rx="4" fill="#0F172A" />
            <path d="M 130 214 L 210 214" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
            <polygon points="124,244 130,242 128,247" fill="#38BDF8" />
          </g>
    </>
  )
}
