export default function MascotCore({ palette }) {
  return (
    <>
              {/* 2. Feet / Legs */}
              <g>
                <ellipse cx="116" cy="338" rx="22" ry="18" fill={palette.secondary} />
                <ellipse cx="116" cy="336" rx="20" ry="16" fill={palette.primary} />
              </g>
              <g>
                <ellipse cx="204" cy="338" rx="22" ry="18" fill={palette.secondary} />
                <ellipse cx="204" cy="336" rx="20" ry="16" fill={palette.primary} />
              </g>

              {/* 3. Main Chubby Pear Body */}
              <path
                d="M 160 48
                   C 215 48, 246 86, 246 142
                   C 246 178, 238 214, 252 260
                   C 262 295, 238 344, 160 344
                   C 82 344, 58 295, 68 260
                   C 82 214, 74 178, 74 142
                   C 74 86, 105 48, 160 48 Z"
                fill="url(#compBodyGrad)"
              />

              {/* 4. Head Top Soft Lighting Dome */}
              <ellipse cx="160" cy="115" rx="74" ry="60" fill="url(#compHeadHighlight)" />
    </>
  )
}
