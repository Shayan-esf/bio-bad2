import { useId } from 'react'

export default function WeightScale3dSvg({
  size = 76,
  className = '',
  weight = '75.4',
  unit = 'kg',
  isLoggedToday = false,
}) {
  const uid = useId().replace(/:/g, '_')

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none drop-shadow-md transition-transform duration-300 hover:scale-105 ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* Soft ground drop shadow */}
        <radialGradient id={`scaleGroundShadow_${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--weight-accent, #F97316)" stopOpacity="0.28" />
          <stop offset="65%" stopColor="var(--weight-accent, #F97316)" stopOpacity="0.08" />
          <stop offset="100%" stopColor="var(--weight-accent, #F97316)" stopOpacity="0" />
        </radialGradient>

        {/* Outer Bevel / Base Metallic Gradient */}
        <linearGradient id={`scaleOuterBevel_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>

        {/* Tempered Glass Surface Gradient */}
        <linearGradient id={`scaleGlassSurface_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.97" />
          <stop offset="40%" stopColor="#F5F7FB" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--weight-accent, #F97316)" stopOpacity="0.14" />
        </linearGradient>

        {/* LED Display Screen Gradient */}
        <linearGradient id={`scaleLedScreen_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0B1220" />
          <stop offset="100%" stopColor="#16233C" />
        </linearGradient>

        {/* Electrodes / Bio-impedance ITO pads gradient */}
        <linearGradient id={`scaleItoPad_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.4" />
        </linearGradient>

        {/* Specular Glare Path */}
        <linearGradient id={`scaleGlassGlare_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 1. Ground Shadow */}
      <ellipse cx="50" cy="88" rx="42" ry="7" fill={`url(#scaleGroundShadow_${uid})`} />

      {/* 2. Scale Base Body (Chassis) */}
      <rect
        x="12"
        y="12"
        width="76"
        height="76"
        rx="20"
        fill={`url(#scaleOuterBevel_${uid})`}
      />

      {/* 3. Scale Tempered Glass Top Surface */}
      <rect
        x="13.5"
        y="13.5"
        width="73"
        height="73"
        rx="18.5"
        fill={`url(#scaleGlassSurface_${uid})`}
        stroke="#FFFFFF"
        strokeWidth="1.2"
      />

      {/* 4. Bio-impedance ITO Sensor Pads (4 Corner Electrodes) */}
      {/* Top Left Electrode */}
      <rect
        x="18"
        y="19"
        width="16"
        height="26"
        rx="6"
        fill={`url(#scaleItoPad_${uid})`}
        stroke="#CBD5E1"
        strokeWidth="0.5"
      />
      {/* Top Right Electrode */}
      <rect
        x="66"
        y="19"
        width="16"
        height="26"
        rx="6"
        fill={`url(#scaleItoPad_${uid})`}
        stroke="#CBD5E1"
        strokeWidth="0.5"
      />
      {/* Bottom Left Electrode */}
      <rect
        x="18"
        y="53"
        width="16"
        height="26"
        rx="6"
        fill={`url(#scaleItoPad_${uid})`}
        stroke="#CBD5E1"
        strokeWidth="0.5"
      />
      {/* Bottom Right Electrode */}
      <rect
        x="66"
        y="53"
        width="16"
        height="26"
        rx="6"
        fill={`url(#scaleItoPad_${uid})`}
        stroke="#CBD5E1"
        strokeWidth="0.5"
      />

      {/* 5. Center Core Cross Dividing Accent */}
      <circle cx="50" cy="50" r="4.5" fill="var(--weight-accent, #F97316)" fillOpacity="0.85" />
      <circle cx="50" cy="50" r="2.2" fill="#FFFFFF" />

      {/* 6. LED Display Window */}
      <rect
        x="33"
        y="20"
        width="34"
        height="18"
        rx="5"
        fill={`url(#scaleLedScreen_${uid})`}
        stroke="#334155"
        strokeWidth="0.8"
      />

      {/* LED Digital Weight Readout */}
      <text
        x="50"
        y="30.5"
        textAnchor="middle"
        dominantBaseline="central"
        fill="var(--weight-display, #6EA8FF)"
        fontSize="8"
        fontWeight="bold"
        fontFamily="monospace"
        letterSpacing="-0.3"
      >
        {weight}
      </text>

      {/* LED Unit Indicator & Status Light */}
      <text
        x="50"
        y="35"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#94A3B8"
        fontSize="4.2"
        fontWeight="600"
      >
        {unit}
      </text>

      {/* Status indicator LED: green when recorded today, orange otherwise */}
      <circle
        cx="63"
        cy="23"
        r="1.2"
        fill={isLoggedToday ? 'var(--weight-accent, #10B981)' : '#F59E0B'}
      />

      {/* 7. Diagonal Surface Specular Glare (Glass Reflection) */}
      <path
        d="M 14 18 C 14 15, 16 14, 20 14 L 80 14 C 65 30, 30 75, 14 80 Z"
        fill={`url(#scaleGlassGlare_${uid})`}
        pointerEvents="none"
      />
    </svg>
  )
}
