import { useId, useMemo } from 'react'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'

/**
 * VascularGauge3dSvg
 * 3D Radial Arterial Gauge for Blood Pressure telemetry.
 * Displays metallic chamfered bezel, dual systolic/diastolic pressure arcs,
 * and illuminated central mmHg digital readout.
 */
export default function VascularGauge3dSvg({
  systolic = 118,
  diastolic = 78,
  pulse = 68,
  label = 'BPM نبض',
  size = 86,
  className = '',
}) {
  const rawId = useId()
  const uid = useMemo(() => rawId.replace(/[^a-zA-Z0-9]/g, ''), [rawId])

  const statusColor = useMemo(() => {
    if (systolic == null || diastolic == null) return '#6366F1'
    if (systolic <= 120 && diastolic <= 80) return '#10B981'
    if (systolic <= 130 && diastolic <= 85) return '#6366F1'
    return '#F59E0B'
  }, [systolic, diastolic])

  // Map 118/78 into radial sweep angles
  const hasValidData = systolic != null && diastolic != null
  const sysPct = hasValidData ? Math.min(100, Math.max(0, ((systolic - 80) / 100) * 100)) : 0
  const radius = 32
  const circ = 2 * Math.PI * radius
  const sysOffset = circ - (sysPct / 100) * circ * 0.75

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
          <radialGradient id={`gaugeCore-${uid}`} cx="45" cy="45" r="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={statusColor} stopOpacity="0.3" />
            <stop offset="100%" stopColor={statusColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`bezelGrad-${uid}`} x1="0" y1="0" x2="90" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
          <filter id={`gaugeShadow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#4F46E5" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Ambient radial glow */}
        <circle cx="45" cy="45" r="38" fill={`url(#gaugeCore-${uid})`} />

        {/* Outer track */}
        <circle
          cx="45"
          cy="45"
          r={radius}
          stroke="var(--surface-3, rgba(99, 102, 241, 0.15))"
          strokeWidth="7"
          strokeDasharray={`${circ * 0.75} ${circ * 0.25}`}
          strokeLinecap="round"
          transform="rotate(135 45 45)"
        />

        {/* Active systolic pressure arc */}
        <circle
          cx="45"
          cy="45"
          r={radius}
          stroke={`url(#bezelGrad-${uid})`}
          strokeWidth="7.5"
          strokeDasharray={circ}
          strokeDashoffset={sysOffset}
          strokeLinecap="round"
          transform="rotate(135 45 45)"
          filter={`url(#gaugeShadow-${uid})`}
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />

        {/* Center Display Pod */}
        <circle cx="45" cy="45" r="23" fill="var(--surface)" stroke="var(--border)" strokeWidth="1" />

        {pulse != null ? (
          <>
            <text
              x="45"
              y="40"
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--label)"
              fontSize="16"
              fontWeight="900"
              letterSpacing="-0.03em"
            >
              {toPersianDigits(pulse)}
            </text>
            <text
              x="45"
              y="52"
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--label-2)"
              fontSize="7.5"
              fontWeight="800"
            >
              {label}
            </text>
          </>
        ) : hasValidData ? (
          <>
            {/* Big Bold Systolic / Diastolic readout */}
            <text
              x="45"
              y="38"
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--label)"
              fontSize="14"
              fontWeight="900"
              letterSpacing="-0.03em"
            >
              {toPersianDigits(systolic)}
            </text>

            {/* Divider */}
            <line x1="33" y1="44" x2="57" y2="44" stroke="var(--border)" strokeWidth="1.2" />

            {/* Diastolic */}
            <text
              x="45"
              y="52"
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--label-2)"
              fontSize="11"
              fontWeight="800"
            >
              {toPersianDigits(diastolic)}
            </text>

            {/* Unit */}
            <text
              x="45"
              y="60"
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--label-3)"
              fontSize="6.5"
              fontWeight="700"
            >
              mmHg
            </text>
          </>
        ) : (
          <text
            x="45"
            y="45"
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--label-2)"
            fontSize="16"
            fontWeight="900"
            letterSpacing="-0.03em"
          >
            --
          </text>
        )}
      </svg>
    </div>
  )
}
