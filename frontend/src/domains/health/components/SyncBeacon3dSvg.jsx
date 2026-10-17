import { useId, useMemo } from 'react'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'

/**
 * SyncBeacon3dSvg
 * 3D Holographic Telemetry Beacon for Health Connect sensor sync.
 * Multi-state:
 * - Connected: Emerald pulsing rings & bright beacon showing active sensors
 * - Action Needed: Amber warning beacon
 * - Syncing: Cyan / Sky spinning radar sweep
 */
export default function SyncBeacon3dSvg({
  connected = true,
  syncing = false,
  activeSensors = 6,
  label = 'سنسور',
  size = 86,
  className = '',
}) {
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])

  const theme = useMemo(() => {
    if (syncing) {
      return {
        core: '#0284C7',
        glow: 'rgba(2, 132, 199, 0.45)',
        ring: '#38BDF8',
        satellite: '#7DD3FC',
        dur: '1.2s',
      }
    }
    if (connected) {
      return {
        core: '#10B981',
        glow: 'rgba(16, 185, 129, 0.45)',
        ring: '#34D399',
        satellite: '#A7F3D0',
        dur: '2.5s',
      }
    }
    return {
      core: '#F59E0B',
      glow: 'rgba(245, 158, 11, 0.45)',
      ring: '#FBBF24',
      satellite: '#FDE68A',
      dur: '3s',
    }
  }, [connected, syncing])

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none group active:scale-95 transition-transform duration-200 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 90 90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        <defs>
          <style>{`
            @keyframes orbitSpin-${uid} {
              from { transform: rotate(0deg); }
              to { transform: rotate(360deg); }
            }
            @keyframes pulseWave-${uid} {
              0% { transform: scale(0.85); opacity: 0.8; }
              50% { transform: scale(1.18); opacity: 0.2; }
              100% { transform: scale(0.85); opacity: 0.8; }
            }
          `}</style>
          <radialGradient id={`beaconGlow-${uid}`} cx="45" cy="45" r="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={theme.core} stopOpacity="0.45" />
            <stop offset="100%" stopColor={theme.core} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient aura */}
        <circle cx="45" cy="45" r="38" fill={`url(#beaconGlow-${uid})`} />

        {/* Outer orbital ellipse 1 */}
        <ellipse
          cx="45"
          cy="45"
          rx="38"
          ry="16"
          stroke={theme.ring}
          strokeWidth="2"
          strokeDasharray="5 3"
          opacity="0.6"
          transform="rotate(-25 45 45)"
        />

        {/* Outer orbital ellipse 2 */}
        <ellipse
          cx="45"
          cy="45"
          rx="38"
          ry="16"
          stroke={theme.ring}
          strokeWidth="2"
          opacity="0.4"
          transform="rotate(35 45 45)"
        />

        {/* Pulsing radar wave */}
        <circle
          cx="45"
          cy="45"
          r="26"
          stroke={theme.core}
          strokeWidth="2.5"
          fill="none"
          opacity="0.5"
          style={{
            transformOrigin: '45px 45px',
            animation: `pulseWave-${uid} ${theme.dur} ease-in-out infinite`,
          }}
        />

        {/* Central 3D Glass Beacon Sphere with Active Sensor Readout */}
        <circle cx="45" cy="45" r="20" fill={theme.core} />
        <circle cx="41" cy="38" r="16" fill="#FFFFFF" fillOpacity="0.2" />

        {connected ? (
          <>
            <text
              x="45"
              y="40"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#FFFFFF"
              fontSize="14"
              fontWeight="900"
              letterSpacing="-0.03em"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}
            >
              {toPersianDigits(activeSensors)}
            </text>
            <text
              x="45"
              y="51"
              textAnchor="middle"
              dominantBaseline="central"
              fill="rgba(255, 255, 255, 0.9)"
              fontSize="7"
              fontWeight="800"
            >
              {label}
            </text>
          </>
        ) : (
          <circle cx="39" cy="39" r="4.5" fill="#FFFFFF" fillOpacity="0.8" />
        )}

        {/* Rotating satellite node */}
        <g style={{ transformOrigin: '45px 45px', animation: `orbitSpin-${uid} ${syncing ? '1.5s' : '4s'} linear infinite` }}>
          <circle cx="45" cy="11" r="5" fill={theme.satellite} />
          <circle cx="45" cy="11" r="2.5" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  )
}
