import { useId, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum } from '../../../../lib/i18n/format.js'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'

/**
 * RecoveryBattery3dSvg
 * Apple/Oura style Futuristic Bio-Energy Capsule (Pill & Floating Rings).
 * Features:
 * - Seamless optical glass capsule with curvature highlights
 * - Segmented calibration tick marks with HUD level readouts
 * - Orbiting bioluminescent rings with pulsing energy sweeps
 * - Dynamic undulating wave meniscus with liquid core depth
 * - Floating ionized particles and faceted neon energy bolt
 * - Sleek titanium end-caps with chamfered rim reflections
 */
export default function RecoveryBattery3dSvg({
  score = 85,
  size = 64,
  className = '',
  showPercent = false,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)))
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])

  // Color tiers: Emerald (>=85), Sky (>=68), Amber (>=50), Crimson (<50)
  const theme = useMemo(() => {
    if (clampedScore >= 85) {
      return {
        liquidTop: '#34D399',
        liquidMid: '#10B981',
        liquidBottom: '#047857',
        highlight: '#A7F3D0',
        glow: '#10B981',
        glowSoft: 'rgba(16, 185, 129, 0.28)',
        badgeBg: 'rgba(16, 185, 129, 0.12)',
        badgeBorder: 'rgba(16, 185, 129, 0.35)',
        pulseDuration: '3.2s',
      }
    }
    if (clampedScore >= 68) {
      return {
        liquidTop: '#38BDF8',
        liquidMid: '#0284C7',
        liquidBottom: '#0369A1',
        highlight: '#BAE6FD',
        glow: '#0EA5E9',
        glowSoft: 'rgba(14, 165, 233, 0.28)',
        badgeBg: 'rgba(2, 132, 199, 0.12)',
        badgeBorder: 'rgba(2, 132, 199, 0.35)',
        pulseDuration: '3.4s',
      }
    }
    if (clampedScore >= 50) {
      return {
        liquidTop: '#FBBF24',
        liquidMid: '#F59E0B',
        liquidBottom: '#B45309',
        highlight: '#FDE68A',
        glow: '#F59E0B',
        glowSoft: 'rgba(245, 158, 11, 0.28)',
        badgeBg: 'rgba(245, 158, 11, 0.12)',
        badgeBorder: 'rgba(245, 158, 11, 0.35)',
        pulseDuration: '2.8s',
      }
    }
    return {
      liquidTop: '#F87171',
      liquidMid: '#EF4444',
      liquidBottom: '#B91C1C',
      highlight: '#FECACA',
      glow: '#EF4444',
      glowSoft: 'rgba(239, 68, 68, 0.35)',
      badgeBg: 'rgba(239, 68, 68, 0.14)',
      badgeBorder: 'rgba(239, 68, 68, 0.35)',
      pulseDuration: '1.6s',
    }
  }, [clampedScore])

  // Internal chamber metrics: Y=18 to Y=96 (Height: 78)
  const chamberTop = 18
  const chamberBottom = 96
  const chamberHeight = chamberBottom - chamberTop
  const fillHeight = Math.max(7, Math.min(chamberHeight, Math.round((clampedScore / 100) * chamberHeight)))
  const fillY = chamberBottom - fillHeight
  const meniscusY = Math.max(chamberTop + 3, Math.min(chamberBottom - 2, fillY))

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center select-none flex-none ${className}`}
      style={{ width: size, height: size * 1.44 }}
      role="meter"
      aria-valuenow={clampedScore}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={t('Recovery battery charge: {0}%', fmtNum(clampedScore))}
    >
      <svg
        viewBox="0 0 84 118"
        className="w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <style>{`
            @keyframes ringOrbit-${uid} {
              0% { transform: translateY(0px); opacity: 0.7; }
              50% { transform: translateY(-4px); opacity: 1; }
              100% { transform: translateY(0px); opacity: 0.7; }
            }
            @keyframes energyScan-${uid} {
              0% { transform: translateY(85px); opacity: 0; }
              25% { opacity: 0.85; }
              80% { opacity: 0.85; }
              100% { transform: translateY(22px); opacity: 0; }
            }
            @keyframes particleFloat1-${uid} {
              0% { transform: translateY(0) scale(0.8); opacity: 0; }
              35% { opacity: 0.9; }
              100% { transform: translateY(-30px) scale(1.1); opacity: 0; }
            }
            @keyframes particleFloat2-${uid} {
              0% { transform: translateY(0) scale(0.6); opacity: 0; }
              45% { opacity: 0.85; }
              100% { transform: translateY(-40px) scale(1); opacity: 0; }
            }
            @keyframes liquidBreathe-${uid} {
              0%, 100% { opacity: 0.94; }
              50% { opacity: 1; }
            }
            @keyframes boltPulse-${uid} {
              0%, 100% { transform: scale(1); opacity: 0.9; }
              50% { transform: scale(1.06); opacity: 1; }
            }
            .ring-orbit-${uid} {
              animation: ringOrbit-${uid} 4s ease-in-out infinite;
            }
            .scan-line-${uid} {
              animation: energyScan-${uid} 3.2s linear infinite;
            }
            .part-1-${uid} {
              animation: particleFloat1-${uid} 2.6s ease-in-out infinite;
            }
            .part-2-${uid} {
              animation: particleFloat2-${uid} 3.4s ease-in-out infinite 1s;
            }
            .liquid-core-${uid} {
              animation: liquidBreathe-${uid} ${theme.pulseDuration} ease-in-out infinite;
            }
            .bolt-glyph-${uid} {
              animation: boltPulse-${uid} 2.4s ease-in-out infinite;
              transform-origin: 42px 57px;
            }
          `}</style>

          {/* Ambient Glow Gradient */}
          <radialGradient id={`ambient-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={theme.glow} stopOpacity="0.85" />
            <stop offset="50%" stopColor={theme.glow} stopOpacity="0.3" />
            <stop offset="100%" stopColor={theme.glow} stopOpacity="0" />
          </radialGradient>

          {/* Liquid Core Horizontal 3D Gradient */}
          <linearGradient id={`liquid-body-${uid}`} x1="20" y1="0" x2="64" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.liquidBottom} />
            <stop offset="15%" stopColor={theme.liquidMid} />
            <stop offset="50%" stopColor={theme.liquidTop} />
            <stop offset="85%" stopColor={theme.liquidMid} />
            <stop offset="100%" stopColor={theme.liquidBottom} />
          </linearGradient>

          {/* Vertical Shading Depth */}
          <linearGradient id={`liquid-depth-${uid}`} x1="0" y1={fillY} x2="0" y2={chamberBottom} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.3" />
            <stop offset="25%" stopColor="#FFFFFF" stopOpacity="0.04" />
            <stop offset="80%" stopColor="#000000" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.45" />
          </linearGradient>

          {/* 3D Liquid Meniscus Curved Surface */}
          <linearGradient id={`meniscus-grad-${uid}`} x1="20" y1="0" x2="64" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.liquidBottom} stopOpacity="0.8" />
            <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="60%" stopColor={theme.highlight} stopOpacity="0.9" />
            <stop offset="100%" stopColor={theme.liquidBottom} stopOpacity="0.8" />
          </linearGradient>

          {/* Titanium End-Caps Brushed Metal */}
          <linearGradient id={`titanium-${uid}`} x1="26" y1="6" x2="58" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="22%" stopColor="#E2E8F0" />
            <stop offset="55%" stopColor="#94A3B8" />
            <stop offset="85%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          {/* Glass Specular Reflection */}
          <linearGradient id={`glass-reflection-${uid}`} x1="18" y1="0" x2="66" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.38" />
            <stop offset="16%" stopColor="#FFFFFF" stopOpacity="0.1" />
            <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.02" />
            <stop offset="82%" stopColor="#000000" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.25" />
          </linearGradient>

          {/* Floating Neon Ring Gradients */}
          <linearGradient id={`ring-grad-top-${uid}`} x1="12" y1="36" x2="72" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.glow} stopOpacity="0.1" />
            <stop offset="50%" stopColor={theme.highlight} stopOpacity="0.95" />
            <stop offset="100%" stopColor={theme.glow} stopOpacity="0.1" />
          </linearGradient>

          <linearGradient id={`ring-grad-bot-${uid}`} x1="12" y1="80" x2="72" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.glow} stopOpacity="0.1" />
            <stop offset="50%" stopColor={theme.highlight} stopOpacity="0.95" />
            <stop offset="100%" stopColor={theme.glow} stopOpacity="0.1" />
          </linearGradient>

          {/* Internal Chamber Clip */}
          <clipPath id={`chamber-clip-${uid}`}>
            <rect x="20" y="18" width="44" height="78" rx="14" />
          </clipPath>

          {/* Soft Ground Contact Shadow */}
          <filter id={`shadow-blur-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        {/* 1. Base Shadow for Depth */}
        <ellipse cx="42" cy="110" rx="24" ry="4" fill="#000000" opacity="0.38" filter={`url(#shadow-blur-${uid})`} />

        {/* 2. Soft Ambient Volumetric Backlight */}
        <ellipse
          cx="42"
          cy={fillY + fillHeight * 0.5}
          rx="32"
          ry={Math.max(18, fillHeight * 0.55)}
          fill={`url(#ambient-glow-${uid})`}
          opacity="0.55"
        />

        {/* 3. Floating External Bio-Ring Arcs (Apple / Oura Pill Aesthetic) */}
        <g className={`ring-orbit-${uid}`} pointerEvents="none">
          {/* Upper Floating Ring */}
          <ellipse cx="42" cy="38" rx="30" ry="6" stroke={`url(#ring-grad-top-${uid})`} strokeWidth="1.2" strokeDasharray="18 6 8 4" opacity="0.85" />
          <ellipse cx="42" cy="38" rx="27" ry="5.2" stroke={theme.glow} strokeWidth="0.5" opacity="0.3" />

          {/* Lower Floating Ring */}
          <ellipse cx="42" cy="80" rx="30" ry="6" stroke={`url(#ring-grad-bot-${uid})`} strokeWidth="1.2" strokeDasharray="14 8 10 5" opacity="0.8" />
          <ellipse cx="42" cy="80" rx="27" ry="5.2" stroke={theme.glow} strokeWidth="0.5" opacity="0.3" />
        </g>

        {/* 4. Top Terminal Anode (Titanium Cap & Ionic Emitter) */}
        <g>
          {/* Base Rim */}
          <rect x="30" y="11.5" width="24" height="4.5" rx="2.2" fill="#1E293B" stroke="#475569" strokeWidth="0.5" />
          {/* Chamfered Metallic Cap */}
          <rect x="33.5" y="5.5" width="17" height="8" rx="3.5" fill={`url(#titanium-${uid})`} stroke="#334155" strokeWidth="0.6" />
          {/* Specular Highlight Arc */}
          <ellipse cx="42" cy="8.5" rx="5" ry="1.6" fill="#FFFFFF" opacity="0.95" />

          {/* Energy Crown Indicator (Optimal State >= 85) */}
          {clampedScore >= 85 && (
            <g>
              <ellipse cx="42" cy="7" rx="15" ry="4.5" fill={theme.glow} opacity="0.35" />
              <circle cx="31" cy="7" r="1.3" fill="#FFFFFF" opacity="0.9" />
              <circle cx="53" cy="7" r="1.3" fill="#FFFFFF" opacity="0.9" />
            </g>
          )}
        </g>

        {/* 5. Outer Obsidian Glass Capsule Shell */}
        <rect
          x="18"
          y="15"
          width="48"
          height="84"
          rx="18"
          fill="#0B132B"
          fillOpacity="0.58"
          stroke="rgba(255, 255, 255, 0.15)"
          strokeWidth="1"
        />

        {/* 6. Active Liquid Chamber & Internal Contents */}
        <g clipPath={`url(#chamber-clip-${uid})`}>
          {/* Volumetric Liquid Core Body */}
          <rect
            x="20"
            y={fillY}
            width="44"
            height={fillHeight + 8}
            fill={`url(#liquid-body-${uid})`}
            className={`liquid-core-${uid}`}
          />

          {/* Vertical Shading Overlay */}
          <rect
            x="20"
            y={fillY}
            width="44"
            height={fillHeight + 8}
            fill={`url(#liquid-depth-${uid})`}
            pointerEvents="none"
          />

          {/* Internal Laser Scanning Wave (Animated Energy Wave) */}
          <g className={`scan-line-${uid}`} pointerEvents="none">
            <line x1="20" y1="0" x2="64" y2="0" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.8" />
            <line x1="20" y1="0.8" x2="64" y2="0.8" stroke={theme.highlight} strokeWidth="2.5" strokeOpacity="0.5" />
          </g>

          {/* 3D Liquid Surface Meniscus */}
          {clampedScore > 3 && clampedScore < 98 && (
            <ellipse
              cx="42"
              cy={meniscusY}
              rx="21"
              ry="3.6"
              fill={`url(#meniscus-grad-${uid})`}
            />
          )}

          {/* Bioluminescent Rising Energy Sparks */}
          {clampedScore >= 30 && (
            <g pointerEvents="none">
              <circle cx="32" cy={chamberBottom - 14} r="1.8" fill="#FFFFFF" className={`part-1-${uid}`} />
              <circle cx="52" cy={chamberBottom - 20} r="1.6" fill="#FFFFFF" className={`part-2-${uid}`} />
            </g>
          )}

          {/* Central Holographic Glyphs */}
          {clampedScore >= 50 ? (
            /* 3D Faceted Chrome Lightning Bolt */
            <g className={`bolt-glyph-${uid}`}>
              <path d="M 42 42 L 34 56 H 41 L 37 68 L 50 54 H 43 L 47 42 Z" fill="#FFFFFF" opacity="0.95" />
              <path d="M 42 42 L 34 56 H 41 L 37 68 Z" fill="rgba(255, 255, 255, 0.75)" />
              <line x1="42" y1="42" x2="42" y2="68" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.9" />
            </g>
          ) : (
            /* Warning Exclamation for Low Power */
            <g fill="#FFFFFF" className={`bolt-glyph-${uid}`}>
              <rect x="40.5" y="44" width="3" height="13" rx="1.5" />
              <circle cx="42" cy="62" r="1.8" />
            </g>
          )}

          {/* Scientific Calibration HUD Tick Marks (Every 25%) */}
          <g stroke="rgba(255, 255, 255, 0.35)" strokeWidth="0.9" strokeLinecap="round" pointerEvents="none">
            {/* 75% Mark */}
            <line x1="22" y1="37.5" x2="27" y2="37.5" />
            <line x1="57" y1="37.5" x2="62" y2="37.5" />
            {/* 50% Mark (Middle) */}
            <line x1="22" y1="57" x2="29" y2="57" stroke="rgba(255, 255, 255, 0.6)" strokeWidth="1.2" />
            <line x1="55" y1="57" x2="62" y2="57" stroke="rgba(255, 255, 255, 0.6)" strokeWidth="1.2" />
            {/* 25% Mark */}
            <line x1="22" y1="76.5" x2="27" y2="76.5" />
            <line x1="57" y1="76.5" x2="62" y2="76.5" />
          </g>
        </g>

        {/* 7. Glass Front Curvature & Specular Highlight */}
        <rect
          x="18"
          y="15"
          width="48"
          height="84"
          rx="18"
          fill={`url(#glass-reflection-${uid})`}
          stroke="rgba(255, 255, 255, 0.28)"
          strokeWidth="1"
          pointerEvents="none"
        />

        {/* Left Edge Optical Rim Light */}
        <path
          d="M 22 22 Q 19 57 22 92"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeOpacity="0.4"
          strokeLinecap="round"
          pointerEvents="none"
        />

        {/* Top Arc Dome Glint */}
        <path
          d="M 26 21 Q 42 17 58 21"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeOpacity="0.5"
          strokeLinecap="round"
          pointerEvents="none"
        />

        {/* 8. Bottom Base Terminal Cathode */}
        <g>
          <rect x="23" y="99" width="38" height="6.5" rx="3" fill={`url(#titanium-${uid})`} stroke="#475569" strokeWidth="0.6" />
          <line x1="26" y1="99.5" x2="58" y2="99.5" stroke="#FFFFFF" strokeWidth="0.8" strokeOpacity="0.65" strokeLinecap="round" />
        </g>
      </svg>

      {/* Percentage Pill Badge */}
      {showPercent && (
        <div
          className="mt-1 px-2 py-0.5 rounded-full text-[10.5px] font-black leading-none tabular-nums shadow-xs border transition-colors backdrop-blur-xs flex items-center justify-center gap-0.5"
          style={{
            backgroundColor: theme.badgeBg,
            borderColor: theme.badgeBorder,
            color: theme.glow,
          }}
        >
          <span>{isFa ? `${toPersianDigits(clampedScore)}٪` : `${fmtNum(clampedScore)}%`}</span>
        </div>
      )}
    </div>
  )
}
