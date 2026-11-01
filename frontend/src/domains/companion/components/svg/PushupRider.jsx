import { motion } from 'framer-motion'

export default function PushupRider({ palette, morph, isFemale }) {
  return (
    <>
            {/* Little Companion Riding Joyfully on Coach's Back! */}
            <motion.g
              animate={{
                y: [0, -5, 0],
                rotate: [0, 1.5, 0],
              }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              transform="translate(138, 86)"
            >
              {/* Soft contact shadow on Gordol's back */}
              <ellipse cx="40" cy="80" rx="22" ry="6" fill="#0F172A" opacity="0.28" />

              {/* Companion scaled by chosen morph */}
              <g
                transform={`scale(${morph.scaleX * 0.72}, ${morph.scaleY * 0.72})`}
                style={{ transformOrigin: '40px 60px' }}
              >
                {/* Companion pear body */}
                <path
                  d="M 40 12
                     C 58 12, 68 24, 68 42
                     C 68 54, 65 65, 70 80
                     C 74 91, 65 106, 40 106
                     C 15 106, 6 91, 10 80
                     C 15 65, 12 54, 12 42
                     C 12 24, 22 12, 40 12 Z"
                  fill="url(#compBodyGrad)"
                />
                {/* Specular head highlight */}
                <ellipse cx="40" cy="32" rx="22" ry="18" fill="url(#compHeadHighlight)" />

                {/* Name Morph Accessories on little companion */}
                {morph.accessory === 'lion_ears' && (
                  <g>
                    <circle cx="18" cy="18" r="8" fill="#F59E0B" stroke="#D97706" strokeWidth="1.5" />
                    <circle cx="62" cy="18" r="8" fill="#F59E0B" stroke="#D97706" strokeWidth="1.5" />
                  </g>
                )}
                {morph.accessory === 'sprout' && (
                  <g>
                    <path d="M 40 14 Q 38 4 40 -2" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <circle cx="40" cy="10" r="3" fill="#EF4444" />
                  </g>
                )}
                {morph.accessory === 'headband' && (
                  <path d="M 16 30 Q 40 26 64 30" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                )}

                {/* Female Bow if chosen */}
                {isFemale && (
                  <g transform="translate(56, 22) scale(0.65) rotate(14)">
                    <path d="M 0 0 C -18 -18, -26 6, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="2" />
                    <path d="M 0 0 C 18 -18, 26 6, 0 4 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="2" />
                    <circle cx="0" cy="2" r="4" fill="#E11D48" />
                  </g>
                )}

                {/* Big joyful eyes */}
                <ellipse cx="30" cy="38" rx="6" ry="8" fill="#0F172A" />
                <circle cx="32" cy="35" r="2.2" fill="#FFFFFF" />
                <ellipse cx="50" cy="38" rx="6" ry="8" fill="#0F172A" />
                <circle cx="52" cy="35" r="2.2" fill="#FFFFFF" />

                {/* Eyelashes if female */}
                {isFemale && (
                  <g stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" fill="none">
                    <path d="M 24 33 Q 20 28 18 31" />
                    <path d="M 56 33 Q 60 28 62 31" />
                  </g>
                )}

                {/* Rosy Cheeks */}
                <ellipse cx="22" cy="45" rx="5" ry="3.5" fill="#F472B6" opacity="0.5" />
                <ellipse cx="58" cy="45" rx="5" ry="3.5" fill="#F472B6" opacity="0.5" />

                {/* Joyful open mouth */}
                <path d="M 36 47 Q 40 54 44 47 Z" fill="#E11D48" />

                {/* Both arms raised in cheering celebration (\o/) */}
                {/* Left Arm cheering up */}
                <path
                  d="M 18 52 C 4 36, -2 16, 8 10 C 14 6, 18 20, 22 42 Z"
                  fill={palette.primary}
                  stroke={palette.secondary}
                  strokeWidth="1.8"
                />
                <circle cx="8" cy="10" r="4.5" fill={palette.primary} />

                {/* Right Arm cheering up */}
                <path
                  d="M 62 52 C 76 36, 82 16, 72 10 C 66 6, 62 20, 58 42 Z"
                  fill={palette.primary}
                  stroke={palette.secondary}
                  strokeWidth="1.8"
                />
                <circle cx="72" cy="10" r="4.5" fill={palette.primary} />

                {/* Little feet resting on Coach's back */}
                <ellipse cx="28" cy="104" rx="7" ry="5" fill={palette.secondary} />
                <ellipse cx="52" cy="104" rx="7" ry="5" fill={palette.secondary} />
              </g>
            </motion.g>
    </>
  )
}
