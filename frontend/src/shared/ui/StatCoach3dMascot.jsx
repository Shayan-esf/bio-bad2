import React, { useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'

/**
 * StatCoach3dMascot
 * Dedicated 3D coach mascot for stat insight modals.
 * Completely independent from app companion.
 * 3 highly expressive states:
 * - energetic: High power, pumped up, lightning decals, thumbs up.
 * - focused: Analytical HUD visor, smart glasses, holographic data tablet.
 * - recovery: Zen meditation halo, peaceful curved eyes, healing glow.
 */

const THEMES = {
  energetic: {
    id: 'energetic',
    glow: '#38BDF8',
    glowSecondary: '#F59E0B',
    shell: {
      light: '#FFFFFF',
      specular: '#E0F2FE',
      mid: '#7DD3FC',
      accent: '#0284C7',
      dark: '#0369A1',
    },
    visor: '#0F172A',
    iris: '#38BDF8',
    core: '#F59E0B',
    haloColor: 'rgba(56, 189, 248, 0.4)',
  },
  focused: {
    id: 'focused',
    glow: '#8B5CF6',
    glowSecondary: '#EC4899',
    shell: {
      light: '#FFFFFF',
      specular: '#EDE9FE',
      mid: '#C4B5FD',
      accent: '#7C3AED',
      dark: '#5B21B6',
    },
    visor: '#0F172A',
    iris: '#A78BFA',
    core: '#EC4899',
    haloColor: 'rgba(139, 92, 246, 0.4)',
  },
  recovery: {
    id: 'recovery',
    glow: '#10B981',
    glowSecondary: '#34D399',
    shell: {
      light: '#FFFFFF',
      specular: '#DCFCE7',
      mid: '#6EE7B7',
      accent: '#059669',
      dark: '#047857',
    },
    visor: '#0F172A',
    iris: '#34D399',
    core: '#10B981',
    haloColor: 'rgba(16, 185, 129, 0.4)',
  },
}

export default function StatCoach3dMascot({
  state = 'energetic', // 'energetic' | 'focused' | 'recovery'
  size = 150,
  onTap,
  interactive = true,
  className = '',
}) {
  const containerRef = useRef(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const theme = THEMES[state] || THEMES.energetic
  const p = `coach3d_${state}`

  const handleMouseMove = useCallback((e) => {
    if (!interactive || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    const rx = -(y / (rect.height / 2)) * 12
    const ry = (x / (rect.width / 2)) * 14
    setTilt({ rx, ry })
  }, [interactive])

  const handleMouseLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 })
  }, [])

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onTap}
      style={{
        width: size,
        height: size,
        perspective: 800,
      }}
      className={`relative inline-flex items-center justify-center select-none cursor-pointer ${className}`}
      title="برای تغییر حالت کاراکتر ضربه بزنید"
    >
      <motion.div
        animate={{
          rotateX: tilt.rx,
          rotateY: tilt.ry,
          y: [0, -6, 0],
        }}
        transition={{
          rotateX: { type: 'spring', stiffness: 300, damping: 20 },
          rotateY: { type: 'spring', stiffness: 300, damping: 20 },
          y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
        }}
        whileTap={interactive ? { scale: 0.92, y: 4 } : undefined}
        whileHover={interactive ? { scale: 1.04 } : undefined}
        className="w-full h-full flex items-center justify-center"
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 160 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          <defs>
            {/* Ambient Ground Shadow */}
            <radialGradient id={`${p}_shadow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={theme.glow} stopOpacity="0.45" />
              <stop offset="60%" stopColor={theme.glow} stopOpacity="0.15" />
              <stop offset="100%" stopColor={theme.glow} stopOpacity="0" />
            </radialGradient>

            {/* 3D Head Sphere Ceramic Shader */}
            <radialGradient id={`${p}_head`} cx="36%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="40%" stopColor={theme.shell.specular} />
              <stop offset="75%" stopColor={theme.shell.mid} />
              <stop offset="95%" stopColor={theme.shell.accent} />
              <stop offset="100%" stopColor={theme.shell.dark} />
            </radialGradient>

            {/* 3D Torso Shader */}
            <radialGradient id={`${p}_body`} cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="42%" stopColor={theme.shell.specular} />
              <stop offset="80%" stopColor={theme.shell.mid} />
              <stop offset="100%" stopColor={theme.shell.accent} />
            </radialGradient>

            {/* Visor Deep Screen */}
            <linearGradient id={`${p}_visor`} x1="45" y1="40" x2="115" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0B132B" />
              <stop offset="50%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0B132B" />
            </linearGradient>

            {/* Visor Glass Gleam */}
            <linearGradient id={`${p}_glassGleam`} x1="48" y1="42" x2="105" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Core Reactor Glow */}
            <radialGradient id={`${p}_coreGlow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor={theme.core} />
              <stop offset="100%" stopColor={theme.core} stopOpacity="0" />
            </radialGradient>

            {/* Limb Sphere Shader */}
            <radialGradient id={`${p}_limb`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor={theme.shell.specular} />
              <stop offset="90%" stopColor={theme.shell.accent} />
              <stop offset="100%" stopColor={theme.shell.dark} />
            </radialGradient>

            {/* Bloom Filter */}
            <filter id={`${p}_bloom`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* 1. Ground Shadow with State Hue */}
          <ellipse cx="80" cy="148" rx="44" ry="10" fill={`url(#${p}_shadow)`} />

          {/* 2. State-Specific Aura / Halo */}
          {state === 'recovery' && (
            <g className="animate-spin-slow" style={{ transformOrigin: '80px 24px' }}>
              <ellipse
                cx="80"
                cy="24"
                rx="34"
                ry="8"
                fill="none"
                stroke={theme.glow}
                strokeWidth="3.5"
                strokeDasharray="6 3"
                filter={`url(#${p}_bloom)`}
              />
            </g>
          )}

          {state === 'energetic' && (
            <g>
              {/* Lightning aura sparks */}
              <circle cx="28" cy="46" r="3" fill="#FBBF24" filter={`url(#${p}_bloom)`} />
              <circle cx="132" cy="52" r="3.5" fill="#38BDF8" filter={`url(#${p}_bloom)`} />
              <circle cx="125" cy="115" r="2.5" fill="#FBBF24" />
              <path d="M26 40 L30 46 L27 48 L32 56" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}

          {state === 'focused' && (
            <g>
              {/* Floating holographic nodes */}
              <circle cx="25" cy="68" r="3" fill="#A78BFA" filter={`url(#${p}_bloom)`} />
              <circle cx="135" cy="64" r="3" fill="#EC4899" filter={`url(#${p}_bloom)`} />
              <rect x="22" y="74" width="8" height="2" rx="1" fill="#C4B5FD" opacity="0.7" />
              <rect x="130" y="72" width="10" height="2" rx="1" fill="#F472B6" opacity="0.7" />
            </g>
          )}

          {/* 3. Ear Cushions / Cyber Antennas */}
          <rect x="30" y="52" width="10" height="22" rx="5" fill={`url(#${p}_limb)`} />
          <rect x="120" y="52" width="10" height="22" rx="5" fill={`url(#${p}_limb)`} />
          <circle cx="35" cy="63" r="3" fill={theme.glow} filter={`url(#${p}_bloom)`} />
          <circle cx="125" cy="63" r="3" fill={theme.glow} filter={`url(#${p}_bloom)`} />

          {/* 4. Torso (Chibi 3D Capsule) */}
          <path
            d="M58 92 C58 84 102 84 102 92 L106 120 C106 130 54 130 54 120 Z"
            fill={`url(#${p}_body)`}
          />

          {/* Torso Belt / Accent seam */}
          <path d="M57 114 Q80 120 103 114" stroke={theme.shell.accent} strokeWidth="2.5" fill="none" />

          {/* Chest Reactor */}
          <circle cx="80" cy="104" r="9" fill="#0F172A" />
          <circle cx="80" cy="104" r="7" fill={`url(#${p}_coreGlow)`} filter={`url(#${p}_bloom)`} />

          {/* Core Glyph by State */}
          {state === 'energetic' && (
            <path d="M80 99 L77 104 L81 104 L79 109" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          )}
          {state === 'focused' && (
            <polygon points="80,99 84,104 80,109 76,104" fill="#FFFFFF" />
          )}
          {state === 'recovery' && (
            <path
              d="M80 107 C77 104 75 102 75 100 C75 98.5 76.5 97.5 78 97.5 C79 97.5 79.7 98 80 98.7 C80.3 98 81 97.5 82 97.5 C83.5 97.5 85 98.5 85 100 C85 102 83 104 80 107 Z"
              fill="#FFFFFF"
            />
          )}

          {/* 5. 3D Head Sphere */}
          <circle cx="80" cy="62" r="40" fill={`url(#${p}_head)`} />

          {/* 6. Visor Frame & Screen */}
          <rect x="46" y="44" width="68" height="36" rx="18" fill="#1E293B" />
          <rect x="48" y="46" width="64" height="32" rx="16" fill={`url(#${p}_visor)`} />

          {/* Visor Glass Specular Arc */}
          <path
            d="M52 56 C56 50 72 48 94 48 C104 48 108 50 110 52 C102 51 86 52 70 56 C58 59 53 62 52 56 Z"
            fill={`url(#${p}_glassGleam)`}
          />

          {/* 7. Visor Facial Expressions by State */}
          {state === 'energetic' && (
            <g>
              {/* Determined / Cheerful Oval Eyes with White Specular */}
              <ellipse cx="64" cy="62" rx="6" ry="7.5" fill={theme.iris} filter={`url(#${p}_bloom)`} />
              <circle cx="62" cy="59" r="2.2" fill="#FFFFFF" />
              <ellipse cx="96" cy="62" rx="6" ry="7.5" fill={theme.iris} filter={`url(#${p}_bloom)`} />
              <circle cx="94" cy="59" r="2.2" fill="#FFFFFF" />
              {/* Cute Confident Smile */}
              <path d="M75 66 Q80 70 85 66" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              {/* Energy Cheeks */}
              <ellipse cx="56" cy="66" rx="3.5" ry="1.8" fill="rgba(245, 158, 11, 0.6)" />
              <ellipse cx="104" cy="66" rx="3.5" ry="1.8" fill="rgba(245, 158, 11, 0.6)" />
            </g>
          )}

          {state === 'focused' && (
            <g>
              {/* Analytical HUD Targeting Grid */}
              <circle cx="64" cy="62" r="8" stroke={theme.iris} strokeWidth="1.2" strokeDasharray="3 2" fill="none" />
              <circle cx="64" cy="62" r="3" fill="#FFFFFF" filter={`url(#${p}_bloom)`} />
              <circle cx="96" cy="62" r="8" stroke={theme.iris} strokeWidth="1.2" strokeDasharray="3 2" fill="none" />
              <circle cx="96" cy="62" r="3" fill="#FFFFFF" filter={`url(#${p}_bloom)`} />
              {/* Focused Cyber Line Brows */}
              <line x1="56" y1="52" x2="72" y2="55" stroke={theme.iris} strokeWidth="2" strokeLinecap="round" />
              <line x1="104" y1="52" x2="88" y2="55" stroke={theme.iris} strokeWidth="2" strokeLinecap="round" />
              {/* Smart Smirk */}
              <path d="M76 68 L84 68" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}

          {state === 'recovery' && (
            <g>
              {/* Peaceful Zen Arcs (Closed Happy Eyes) */}
              <path d="M57 63 Q64 56 71 63" stroke={theme.iris} strokeWidth="3" strokeLinecap="round" fill="none" filter={`url(#${p}_bloom)`} />
              <path d="M89 63 Q96 56 103 63" stroke={theme.iris} strokeWidth="3" strokeLinecap="round" fill="none" filter={`url(#${p}_bloom)`} />
              {/* Relaxed Gentle Smile */}
              <path d="M76 67 Q80 71 84 67" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
              {/* Pink Zen Blush */}
              <ellipse cx="55" cy="66" rx="4" ry="2" fill="rgba(52, 211, 153, 0.5)" />
              <ellipse cx="105" cy="66" rx="4" ry="2" fill="rgba(52, 211, 153, 0.5)" />
            </g>
          )}

          {/* 8. Limbs / Hands by State */}
          {state === 'energetic' && (
            <g>
              {/* Right Hand Thumbs-Up 👍 */}
              <ellipse cx="118" cy="98" rx="8" ry="8" fill={`url(#${p}_limb)`} />
              <path d="M120 92 L120 86 Q122 84 124 86 L124 94" stroke={theme.shell.dark} strokeWidth="2" strokeLinecap="round" />
              {/* Left Hand Ready/Flex */}
              <ellipse cx="42" cy="98" rx="8" ry="8" fill={`url(#${p}_limb)`} />
            </g>
          )}

          {state === 'focused' && (
            <g>
              {/* Holding Futuristic Holographic Tablet */}
              <rect x="66" y="112" width="28" height="20" rx="3" fill="#1E293B" stroke={theme.glow} strokeWidth="1.5" />
              <line x1="70" y1="117" x2="90" y2="117" stroke="#A78BFA" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="70" y1="122" x2="84" y2="122" stroke="#60A5FA" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="70" y1="127" x2="88" y2="127" stroke="#34D399" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="62" cy="118" r="6" fill={`url(#${p}_limb)`} />
              <circle cx="98" cy="118" r="6" fill={`url(#${p}_limb)`} />
            </g>
          )}

          {state === 'recovery' && (
            <g>
              {/* Peaceful Meditation Hands Folded at Center */}
              <ellipse cx="73" cy="122" rx="7" ry="6" fill={`url(#${p}_limb)`} />
              <ellipse cx="87" cy="122" rx="7" ry="6" fill={`url(#${p}_limb)`} />
            </g>
          )}
        </svg>
      </motion.div>
    </div>
  )
}
