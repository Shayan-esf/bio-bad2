import { useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

/**
 * RecoveryBattery3dSvg
 * Minimalist, ultra-clean 3D animated energy cell component.
 * Features fluid undulating wave, neon breathing glow, specular glass refraction,
 * and floating micro-particles.
 * Strict Zero-Purple Ever Health palette.
 */
import { useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

/**
 * RecoveryBattery3dSvg
 * Sleek, seamless 3D biological energy battery cell.
 * Features volumetric cylindrical shading, 3D meniscus curvature,
 * adaptive tier colors (Emerald, Sky, Amber, Crimson), state-specific glyphs,
 * and zero harsh lines or tick artifacts.
 */
export default function RecoveryBattery3dSvg({
  score = 85,
  size = 58,
  className = '',
  showPercent = false,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)))

  // Score tier color styling and dynamic state
  const theme = useMemo(() => {
    if (clampedScore >= 85) {
      return {
        state: 'optimal',
        liquidTop: '#34D399',
        liquidMid: '#10B981',
        liquidBottom: '#047857',
        highlight: '#A7F3D0',
        glowColor: '#10B981',
        glowRgba: 'rgba(16, 185, 129, 0.45)',
        badgeBg: 'rgba(16, 185, 129, 0.12)',
        badgeBorder: 'rgba(16, 185, 129, 0.35)',
        pulseSpeed: '3.4s',
        hasAura: true,
      }
    }
    if (clampedScore >= 68) {
      return {
        state: 'good',
        liquidTop: '#38BDF8',
        liquidMid: '#0284C7',
        liquidBottom: '#0369A1',
        highlight: '#BAE6FD',
        glowColor: '#0EA5E9',
        glowRgba: 'rgba(14, 165, 233, 0.45)',
        badgeBg: 'rgba(2, 132, 199, 0.12)',
        badgeBorder: 'rgba(2, 132, 199, 0.35)',
        pulseSpeed: '3.6s',
        hasAura: false,
      }
    }
    if (clampedScore >= 50) {
      return {
        state: 'moderate',
        liquidTop: '#FBBF24',
        liquidMid: '#F59E0B',
        liquidBottom: '#B45309',
        highlight: '#FDE68A',
        glowColor: '#F59E0B',
        glowRgba: 'rgba(245, 158, 11, 0.45)',
        badgeBg: 'rgba(245, 158, 11, 0.12)',
        badgeBorder: 'rgba(245, 158, 11, 0.35)',
        pulseSpeed: '2.8s',
        hasAura: false,
      }
    }
    return {
      state: 'low',
      liquidTop: '#F87171',
      liquidMid: '#EF4444',
      liquidBottom: '#B91C1C',
      highlight: '#FECACA',
      glowColor: '#EF4444',
      glowRgba: 'rgba(239, 68, 68, 0.55)',
      badgeBg: 'rgba(239, 68, 68, 0.14)',
      badgeBorder: 'rgba(239, 68, 68, 0.35)',
      pulseSpeed: '1.6s',
      hasAura: false,
    }
  }, [clampedScore])

  // Internal chamber: Y=19 to Y=95 (height 76px)
  const chamberHeight = 76
  const chamberBottom = 95
  const fillHeight = Math.max(7, Math.round((clampedScore / 100) * chamberHeight))
  const fillY = chamberBottom - fillHeight

  const uniqueId = useMemo(() => Math.random().toString(36).slice(2, 7), [])

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center select-none flex-none ${className}`}
      style={{ width: size, height: size * 1.38 }}
    >
      <svg
        viewBox="0 0 72 108"
        className="w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <style>{`
            @keyframes battPulse-${uniqueId} {
              0%, 100% { opacity: 0.92; filter: drop-shadow(0 0 4px ${theme.glowRgba}); }
              50% { opacity: 1; filter: drop-shadow(0 0 10px ${theme.glowColor}); }
            }
            @keyframes boltShimmer-${uniqueId} {
              0%, 100% { opacity: 0.88; transform: scale(1); }
              50% { opacity: 1; transform: scale(1.04); }
            }
            @keyframes alertPulse-${uniqueId} {
              0%, 100% { opacity: 0.7; transform: scale(0.96); }
              50% { opacity: 1; transform: scale(1.06); }
            }
            .batt-glow-pulse-${uniqueId} {
              animation: battPulse-${uniqueId} ${theme.pulseSpeed} ease-in-out infinite;
            }
            .batt-bolt-${uniqueId} {
              animation: boltShimmer-${uniqueId} 2.4s ease-in-out infinite;
              transform-origin: 36px 54px;
            }
            .batt-alert-${uniqueId} {
              animation: alertPulse-${uniqueId} 1.4s ease-in-out infinite;
              transform-origin: 36px 54px;
            }
          `}</style>

          {/* Ambient Glow Filter */}
          <filter id={`ambient-glow-${uniqueId}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* 3D Cylindrical Horizontal Gradient (Curved Volume, Darker Edges, Bright Core) */}
          <linearGradient id={`liquid-3d-${uniqueId}`} x1="15" y1="0" x2="57" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.liquidBottom} />
            <stop offset="18%" stopColor={theme.liquidMid} />
            <stop offset="50%" stopColor={theme.liquidTop} />
            <stop offset="82%" stopColor={theme.liquidMid} />
            <stop offset="100%" stopColor={theme.liquidBottom} />
          </linearGradient>

          {/* Vertical Depth Gradient for Liquid Core */}
          <linearGradient id={`liquid-vert-${uniqueId}`} x1="0" y1={fillY} x2="0" y2={chamberBottom} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
            <stop offset="25%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="80%" stopColor="#000000" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.32" />
          </linearGradient>

          {/* Metallic Top Cap (3D Brushed Chrome) */}
          <linearGradient id={`cap-metal-${uniqueId}`} x1="26" y1="5" x2="46" y2="15" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="25%" stopColor="#CBD5E1" />
            <stop offset="55%" stopColor="#94A3B8" />
            <stop offset="85%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          {/* Base Metal Ring Gradient */}
          <linearGradient id={`base-metal-${uniqueId}`} x1="18" y1="96" x2="54" y2="102" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="30%" stopColor="#CBD5E1" />
            <stop offset="65%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>

          {/* 3D Glass Cylindrical Specular Glint (Smooth Gradient, Zero Hard Lines) */}
          <linearGradient id={`glass-spec-${uniqueId}`} x1="12" y1="0" x2="60" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.38" />
            <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="55%" stopColor="#000000" stopOpacity="0.04" />
            <stop offset="85%" stopColor="#000000" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.28" />
          </linearGradient>

          {/* Interior Cavity Clip for Seamless Fill */}
          <clipPath id={`cavity-clip-${uniqueId}`}>
            <rect x="15" y="19" width="42" height="76" rx="11" />
          </clipPath>
        </defs>

        {/* 1. Ambient Volumetric Glow Behind Battery */}
        <ellipse
          cx="36"
          cy={fillY + fillHeight * 0.5}
          rx="24"
          ry={Math.max(14, fillHeight * 0.45)}
          fill={theme.glowColor}
          opacity="0.34"
          filter={`url(#ambient-glow-${uniqueId})`}
        />

        {/* 2. Top Terminal Anode (3D Metallic Nipple & Collar) */}
        <g>
          {/* Base Collar */}
          <rect
            x="26"
            y="11"
            width="20"
            height="5"
            rx="2.5"
            fill={`url(#cap-metal-${uniqueId})`}
            stroke="#475569"
            strokeWidth="0.6"
          />
          {/* Top Positive Nipple */}
          <rect
            x="29"
            y="5"
            width="14"
            height="8"
            rx="3"
            fill={`url(#cap-metal-${uniqueId})`}
            stroke="#334155"
            strokeWidth="0.6"
          />
          {/* Chrome Glint */}
          <ellipse cx="36" cy="7.5" rx="4" ry="1.2" fill="#FFFFFF" opacity="0.9" />

          {/* Radiant Aura for Optimal State (>=85%) */}
          {theme.hasAura && (
            <ellipse
              cx="36"
              cy="9"
              rx="12"
              ry="3.5"
              fill={theme.glowColor}
              opacity="0.4"
              className={`batt-glow-pulse-${uniqueId}`}
            />
          )}
        </g>

        {/* 3. Outer Glass Cylinder Chamber Backdrop (Clean Smoked Translucent) */}
        <rect
          x="12"
          y="16"
          width="48"
          height="81"
          rx="13.5"
          fill="#0B132B"
          fillOpacity="0.45"
          stroke="rgba(255, 255, 255, 0.12)"
          strokeWidth="0.8"
        />

        {/* 4. Active Seamless 3D Liquid Charge Fill (NO LINES, NO TICKS) */}
        <g clipPath={`url(#cavity-clip-${uniqueId})`}>
          {/* 3D Curvature Body */}
          <rect
            x="15"
            y={fillY}
            width="42"
            height={fillHeight + 6}
            fill={`url(#liquid-3d-${uniqueId})`}
            className={`batt-glow-pulse-${uniqueId}`}
          />

          {/* Vertical Depth Sheen */}
          <rect
            x="15"
            y={fillY}
            width="42"
            height={fillHeight + 6}
            fill={`url(#liquid-vert-${uniqueId})`}
            pointerEvents="none"
          />

          {/* 3D Liquid Surface Meniscus (Curved Ellipse Top) */}
          {clampedScore > 4 && clampedScore < 98 && (
            <ellipse
              cx="36"
              cy={fillY}
              rx="20"
              ry="3.2"
              fill={theme.highlight}
              opacity="0.9"
            />
          )}

          {/* State-Specific Energy Glyphs */}
          {clampedScore >= 50 ? (
            /* Standard / High State: 3D Energetic Lightning Bolt */
            <path
              d="M 37.5 44 L 32 55 H 36.5 L 33.5 66 L 42 52 H 37 L 39 44 Z"
              fill="#FFFFFF"
              className={`batt-bolt-${uniqueId}`}
              filter="drop-shadow(0 0 3px rgba(255,255,255,0.8))"
            />
          ) : (
            /* Low / Critical State: Warning Alert Glyph */
            <g className={`batt-alert-${uniqueId}`} fill="#FFFFFF">
              <rect
                x="34.5"
                y="43"
                width="3"
                height="12"
                rx="1.5"
                filter="drop-shadow(0 0 4px #EF4444)"
              />
              <circle
                cx="36"
                cy="60"
                r="1.8"
                filter="drop-shadow(0 0 4px #EF4444)"
              />
            </g>
          )}
        </g>

        {/* 5. 3D Glass Cylindrical Specular Front Glint (Smooth and Seamless) */}
        <rect
          x="12"
          y="16"
          width="48"
          height="81"
          rx="13.5"
          fill={`url(#glass-spec-${uniqueId})`}
          stroke="rgba(255, 255, 255, 0.22)"
          strokeWidth="0.8"
          pointerEvents="none"
        />

        {/* 6. Base Terminal Cathode (Brushed Chrome Ring) */}
        <rect
          x="18"
          y="96"
          width="36"
          height="5.5"
          rx="2.5"
          fill={`url(#base-metal-${uniqueId})`}
          stroke="#475569"
          strokeWidth="0.6"
        />
      </svg>

      {/* Percentage Pill Badge */}
      {showPercent && (
        <div
          className="mt-1 px-1.5 py-0.5 rounded-full text-[10.5px] font-black leading-none tabular-nums shadow-xs border transition-colors"
          style={{
            backgroundColor: theme.badgeBg,
            borderColor: theme.badgeBorder,
            color: theme.glowColor,
          }}
        >
          {isFa ? `${toPersianDigits(clampedScore)}٪` : `${clampedScore}%`}
        </div>
      )}
    </div>
  )
}
