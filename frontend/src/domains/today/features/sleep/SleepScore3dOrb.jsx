import { useId, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

/**
 * SleepScore3dOrb
 * Interactive, tactile 3D Sleep Energy & Recovery Orb.
 * Displays the sleep score with volumetric glass sphere shading,
 * floating circadian orbital ring, particle stardust, and reactive tilt depth.
 */
export default function SleepScore3dOrb({
  score = 97,
  size = 80,
  className = '',
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = score != null && !isNaN(score)
  const clampedScore = isAvailable ? Math.max(0, Math.min(100, Math.round(score))) : null
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])

  // Tier Colors matching Recovery/Circadian palette
  const theme = useMemo(() => {
    if (!isAvailable) {
      return {
        coreGradStart: '#475569',
        coreGradMid: '#334155',
        coreGradEnd: '#1E293B',
        glow: '#475569',
        ring: '#64748B',
        highlight: '#94A3B8',
        glowOpacity: 0.25,
      }
    }
    if (clampedScore >= 85) {
      return {
        coreGradStart: '#38BDF8',
        coreGradMid: '#0284C7',
        coreGradEnd: '#0369A1',
        glow: '#0284C7',
        ring: '#7DD3FC',
        highlight: '#E0F2FE',
        glowOpacity: 0.5,
      }
    }
    if (clampedScore >= 70) {
      return {
        coreGradStart: '#60A5FA',
        coreGradMid: '#2563EB',
        coreGradEnd: '#1E40AF',
        glow: '#3B82F6',
        ring: '#93C5FD',
        highlight: '#DBEAFE',
        glowOpacity: 0.45,
      }
    }
    if (clampedScore >= 50) {
      return {
        coreGradStart: '#FBBF24',
        coreGradMid: '#F59E0B',
        coreGradEnd: '#B45309',
        glow: '#F59E0B',
        ring: '#FDE68A',
        highlight: '#FEF3C7',
        glowOpacity: 0.45,
      }
    }
    return {
      coreGradStart: '#F87171',
      coreGradMid: '#EF4444',
      coreGradEnd: '#B91C1C',
      glow: '#EF4444',
      ring: '#FECACA',
      highlight: '#FEE2E2',
      glowOpacity: 0.5,
    }
  }, [isAvailable, clampedScore])

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none group active:scale-95 transition-transform duration-200 cursor-pointer ${className}`}
      style={{ width: size, height: size }}
      role="meter"
      aria-valuenow={clampedScore}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`امتیاز خواب: ${clampedScore} از ۱۰۰`}
      title={isFa ? `امتیاز خواب: ${toPersianDigits(clampedScore)} از ۱۰۰` : `Sleep Score: ${clampedScore}/100`}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <style>{`
            @keyframes orbBreathe-${uid} {
              0%, 100% { transform: scale(1); opacity: 0.88; }
              50% { transform: scale(1.05); opacity: 1; }
            }
            @keyframes ringRotate-${uid} {
              0% { transform: rotate(-24deg); }
              50% { transform: rotate(-18deg) scale(1.03); }
              100% { transform: rotate(-24deg); }
            }
            @keyframes stardustPulse-${uid} {
              0%, 100% { opacity: 0.3; transform: translateY(0); }
              50% { opacity: 0.95; transform: translateY(-2px); }
            }
            .orb-pulse-${uid} {
              animation: orbBreathe-${uid} 3.6s ease-in-out infinite;
              transform-origin: 50px 50px;
            }
            .orbit-ring-${uid} {
              animation: ringRotate-${uid} 6s ease-in-out infinite;
              transform-origin: 50px 50px;
            }
            .stardust-${uid} {
              animation: stardustPulse-${uid} 2.8s ease-in-out infinite;
            }
          `}</style>

          {/* Deep Ambient Atmosphere Glow */}
          <radialGradient id={`atm-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={theme.glow} stopOpacity={theme.glowOpacity} />
            <stop offset="55%" stopColor={theme.glow} stopOpacity="0.2" />
            <stop offset="100%" stopColor={theme.glow} stopOpacity="0" />
          </radialGradient>

          {/* Volumetric 3D Glass Sphere Core */}
          <radialGradient id={`sphere-core-${uid}`} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="22%" stopColor={theme.coreGradStart} stopOpacity="0.95" />
            <stop offset="60%" stopColor={theme.coreGradMid} stopOpacity="0.95" />
            <stop offset="100%" stopColor={theme.coreGradEnd} stopOpacity="1" />
          </radialGradient>

          {/* Inner Light Shadow for Spherical Curvature */}
          <radialGradient id={`inner-depth-${uid}`} cx="62%" cy="68%" r="65%">
            <stop offset="0%" stopColor="#0B132B" stopOpacity="0.75" />
            <stop offset="50%" stopColor="#0369A1" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>

          {/* Top Specular Glint Reflection */}
          <linearGradient id={`specular-top-${uid}`} x1="0.3" y1="0.1" x2="0.7" y2="0.6">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Orbital Neon Circadian Ring */}
          <linearGradient id={`ring-glow-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.highlight} stopOpacity="0.95" />
            <stop offset="50%" stopColor={theme.ring} stopOpacity="0.4" />
            <stop offset="100%" stopColor={theme.glow} stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {/* 1. Volumetric Atmosphere Backlight */}
        <circle cx="50" cy="50" r="46" fill={`url(#atm-glow-${uid})`} className={`orb-pulse-${uid}`} />

        {/* 2. Floating Circadian Orbital Ring */}
        <ellipse
          cx="50"
          cy="50"
          rx="44"
          ry="15"
          stroke={`url(#ring-glow-${uid})`}
          strokeWidth="1.6"
          strokeDasharray="14 5 7 4"
          className={`orbit-ring-${uid}`}
          pointerEvents="none"
        />

        {/* 3. Main 3D Spherical Orb */}
        <circle cx="50" cy="50" r="32" fill={`url(#sphere-core-${uid})`} />

        {/* 4. Spherical Depth Shadow */}
        <circle cx="50" cy="50" r="32" fill={`url(#inner-depth-${uid})`} pointerEvents="none" />

        {/* 5. Rim Optical Border */}
        <circle
          cx="50"
          cy="50"
          r="31.5"
          stroke="rgba(255, 255, 255, 0.45)"
          strokeWidth="0.8"
          pointerEvents="none"
        />

        {/* 6. Top-Left Optical Specular Glint */}
        <ellipse cx="42" cy="36" rx="14" ry="7" transform="rotate(-30 42 36)" fill={`url(#specular-top-${uid})`} pointerEvents="none" />

        {/* 7. Stardust Micro Particles */}
        <g className={`stardust-${uid}`} pointerEvents="none">
          <circle cx="76" cy="30" r="1.5" fill="#FFFFFF" opacity="0.9" />
          <circle cx="26" cy="70" r="1.2" fill="#BAE6FD" opacity="0.8" />
          <circle cx="72" cy="72" r="1" fill="#7DD3FC" opacity="0.75" />
        </g>
      </svg>

      {/* 8. Center Holographic Score Value */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
        <span
          className="text-[20px] font-black leading-none text-white tracking-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]"
          style={{ fontFamily: 'var(--font-num, inherit)' }}
        >
          {score != null ? (isFa ? toPersianDigits(clampedScore) : clampedScore) : '--'}
        </span>
        <span className="text-[9px] font-extrabold uppercase text-sky-100 tracking-wider leading-none mt-0.5 opacity-90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
          {isFa ? 'امتیاز' : 'Score'}
        </span>
      </div>
    </div>
  )
}
