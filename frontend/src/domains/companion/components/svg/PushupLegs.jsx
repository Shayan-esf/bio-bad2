export default function PushupLegs() {
  return (
    <>
              {/* 1. BACK LEG (Left Leg in background) */}
              <g id="pushup-left-leg">
                {/* Thigh & Quad */}
                <path
                  d="M 226 182
                     C 255 204, 280 226, 298 245
                     L 288 258
                     C 270 240, 245 218, 218 198 Z"
                  fill="#1E40AF"
                />
                {/* Calf & Shin */}
                <path
                  d="M 294 242
                     C 306 254, 318 268, 324 278
                     L 314 285
                     C 306 274, 294 260, 284 250 Z"
                  fill="#1E3A8A"
                />
                {/* Left Sneaker resting on toes */}
                <path
                  d="M 314 272
                     C 318 266, 328 272, 332 278
                     L 326 287
                     C 318 287, 312 280, 314 272 Z"
                  fill="#0F172A"
                />
                <path d="M 318 277 L 330 282" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M 320 285 L 328 285" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
              </g>

              {/* 2. FRONT LEG (Right Leg in foreground) */}
              <g id="pushup-right-leg">
                {/* Defined Thigh / Quad */}
                <path
                  d="M 216 190
                     C 245 212, 275 235, 294 252
                     C 290 264, 276 262, 268 255
                     C 248 238, 225 218, 204 204 Z"
                  fill="url(#coachGrad)"
                />
                {/* Quad muscle separation */}
                <path d="M 230 205 Q 260 226 280 244" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
                <path d="M 235 200 Q 258 218 275 232" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />

                {/* Knee Joint */}
                <ellipse cx="288" cy="250" rx="9" ry="7" fill="url(#coachGrad)" transform="rotate(35 288 250)" />
                <ellipse cx="288" cy="249" rx="5.5" ry="4" fill="#93C5FD" opacity="0.35" transform="rotate(35 288 250)" />

                {/* Calf (Gastrocnemius) */}
                <path
                  d="M 288 252
                     C 304 263, 318 274, 326 281
                     L 316 288
                     C 306 280, 292 268, 280 258 Z"
                  fill="url(#coachGrad)"
                />
                <path d="M 292 258 Q 306 268 318 278" stroke="#1E40AF" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />

                {/* Sneaker resting firmly on flexed toes */}
                <g id="pushup-sneaker">
                  <path
                    d="M 314 274
                       C 320 268, 332 270, 338 276
                       C 342 280, 342 285, 336 288
                       C 330 290, 320 290, 316 284 Z"
                    fill="#0F172A"
                  />
                  {/* Cyan Tech Accents */}
                  <path d="M 322 277 Q 332 278 338 283" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" fill="none" />
                  {/* Sneaker Sole Cushion */}
                  <path
                    d="M 324 286
                       C 328 286, 336 286, 340 284
                       L 338 288
                       C 334 290, 326 290, 322 288 Z"
                    fill="#E2E8F0"
                  />
                  <line x1="324" y1="289" x2="338" y2="287" stroke="#38BDF8" strokeWidth="1" />
                </g>
              </g>
    </>
  )
}
