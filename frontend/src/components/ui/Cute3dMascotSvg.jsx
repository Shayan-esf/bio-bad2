import React from 'react'

/**
 * Cute3dMascotSvg
 * Highly expressive, lovable 3D companion mascot (Astro/Chibi-Bot style).
 * Deep visual differentiation across 7 Biometric States:
 * - Color Theme (Entire shell, visor gleam, core reactor, aura, ears, shadow)
 * - Head Structure & Cyber Headgear / Antennas
 * - Visor Screen & Facial Expressions (Eyes, Smiles, Decals, Sweat/Battery status)
 * - Upper Body, Shoulders & Hand silhouettes (Slender -> Agile -> Standard -> Armored Pauldrons -> Chubby -> Maxi Sphere)
 * - Chest Reactor (Low battery, Lightning bolt, Crystal star, Heavy Arc Reactor, Alert Beacon)
 * - Ambient Floating Particles (Frost, Lightning, Stars, Power sparks, Hearts, Sweat drops)
 */

const STATE_THEMES = {
  underweight: {
    male: {
      glow: '#38BDF8',
      shell: { start: '#F0FDFF', mid1: '#BAE6FD', mid2: '#38BDF8', dark: '#0284C7', specular: '#E0F2FE' },
      iris: '#0284C7',
      pupil: '#082F49',
      earInner: '#E0F2FE',
      blush: 'rgba(56, 189, 248, 0.35)',
    },
    female: {
      glow: '#C084FC',
      shell: { start: '#FAF5FF', mid1: '#E9D5FF', mid2: '#C084FC', dark: '#9333EA', specular: '#F3E8FF' },
      iris: '#9333EA',
      pupil: '#3B0764',
      earInner: '#F3E8FF',
      blush: 'rgba(192, 132, 252, 0.35)',
    },
  },
  lean_fit: {
    male: {
      glow: '#10B981',
      shell: { start: '#F0FDF4', mid1: '#6EE7B7', mid2: '#10B981', dark: '#047857', specular: '#D1FAE5' },
      iris: '#059669',
      pupil: '#064E3B',
      earInner: '#D1FAE5',
      blush: 'rgba(16, 185, 129, 0.40)',
    },
    female: {
      glow: '#22C55E',
      shell: { start: '#F0FDF4', mid1: '#86EFAC', mid2: '#22C55E', dark: '#15803D', specular: '#DCFCE7' },
      iris: '#16A34A',
      pupil: '#14532D',
      earInner: '#DCFCE7',
      blush: 'rgba(34, 197, 94, 0.42)',
    },
  },
  athletic: {
    male: {
      glow: '#0EA5E9',
      shell: { start: '#F0F9FF', mid1: '#7DD3FC', mid2: '#0284C7', dark: '#0369A1', specular: '#E0F2FE' },
      iris: '#0284C7',
      pupil: '#0C4A6E',
      earInner: '#E0F2FE',
      blush: 'rgba(14, 165, 233, 0.40)',
    },
    female: {
      glow: '#FB7185',
      shell: { start: '#FFF1F2', mid1: '#FDA4AF', mid2: '#F43F5E', dark: '#BE123C', specular: '#FFE4E6' },
      iris: '#FB7185',
      pupil: '#881337',
      earInner: '#FFF1F2',
      blush: 'rgba(244, 63, 94, 0.45)',
    },
  },
  bulking: {
    male: {
      glow: '#8B5CF6',
      shell: { start: '#F5F3FF', mid1: '#C4B5FD', mid2: '#8B5CF6', dark: '#5B21B6', specular: '#EDE9FE' },
      iris: '#7C3AED',
      pupil: '#2E1065',
      earInner: '#EDE9FE',
      blush: 'rgba(139, 92, 246, 0.42)',
    },
    female: {
      glow: '#D946EF',
      shell: { start: '#FDF4FF', mid1: '#F0ABFC', mid2: '#D946EF', dark: '#86198F', specular: '#FAE8FF' },
      iris: '#C026D3',
      pupil: '#4A044E',
      earInner: '#FAE8FF',
      blush: 'rgba(217, 70, 239, 0.45)',
    },
  },
  soft_bulk: {
    male: {
      glow: '#F59E0B',
      shell: { start: '#FFFBEB', mid1: '#FDE68A', mid2: '#F59E0B', dark: '#B45309', specular: '#FEF3C7' },
      iris: '#D97706',
      pupil: '#451A03',
      earInner: '#FEF3C7',
      blush: 'rgba(245, 158, 11, 0.42)',
    },
    female: {
      glow: '#FB923C',
      shell: { start: '#FFF7ED', mid1: '#FED7AA', mid2: '#FB923C', dark: '#C2410C', specular: '#FFEDD5' },
      iris: '#EA580C',
      pupil: '#431407',
      earInner: '#FFEDD5',
      blush: 'rgba(251, 146, 60, 0.45)',
    },
  },
  overweight: {
    male: {
      glow: '#EA580C',
      shell: { start: '#FFF7ED', mid1: '#FDBA74', mid2: '#EA580C', dark: '#9A3412', specular: '#FFEDD5' },
      iris: '#C2410C',
      pupil: '#431407',
      earInner: '#FFEDD5',
      blush: 'rgba(234, 88, 12, 0.48)',
    },
    female: {
      glow: '#FB7185',
      shell: { start: '#FFF1F2', mid1: '#FECDD3', mid2: '#FB7185', dark: '#BE123C', specular: '#FFE4E6' },
      iris: '#F43F5E',
      pupil: '#881337',
      earInner: '#FFE4E6',
      blush: 'rgba(251, 113, 133, 0.50)',
    },
  },
  obese: {
    male: {
      glow: '#EF4444',
      shell: { start: '#FEF2F2', mid1: '#FCA5A5', mid2: '#EF4444', dark: '#991B1B', specular: '#FEE2E2' },
      iris: '#DC2626',
      pupil: '#450A0A',
      earInner: '#FEE2E2',
      blush: 'rgba(239, 68, 68, 0.52)',
    },
    female: {
      glow: '#E11D48',
      shell: { start: '#FFF1F2', mid1: '#FDA4AF', mid2: '#E11D48', dark: '#9F1239', specular: '#FFE4E6' },
      iris: '#BE123C',
      pupil: '#4C0519',
      earInner: '#FFE4E6',
      blush: 'rgba(225, 29, 72, 0.52)',
    },
  },
}

const MORPH_CONFIGS = {
  underweight: {
    headR: 30,
    headCy: 58,
    visor: { x: 46, y: 44, w: 48, h: 28, rx: 14 },
    bodyRx: 15,
    bodyRy: 16,
    bodyCy: 97,
    bodySpecRx: 6,
    bodySpecRy: 9,
    bodySpecCx: 67,
    leftHand: { cx: 39, cy: 91, r: 6.2 },
    rightHand: { cx: 101, cy: 89, r: 6.2 },
    cheeks: { rx: 3.2, ry: 2.0, cy: 64 },
    shadow: { rx: 25, ry: 5.5, cy: 126 },
    coreScale: 0.85,
    ringDash: '4 4',
    expression: 'gentle_low_battery',
    gearType: 'delicate_antenna',
    tummyGleam: false,
    shoulderArmor: false,
    sweatDrop: false,
  },
  lean_fit: {
    headR: 31.5,
    headCy: 57,
    visor: { x: 44, y: 43, w: 52, h: 29, rx: 14.5 },
    bodyRx: 18,
    bodyRy: 16.5,
    bodyCy: 97,
    bodySpecRx: 7,
    bodySpecRy: 10,
    bodySpecCx: 66,
    leftHand: { cx: 37, cy: 92, r: 7.2 },
    rightHand: { cx: 103, cy: 90, r: 7.2 },
    cheeks: { rx: 4.0, ry: 2.4, cy: 64 },
    shadow: { rx: 30, ry: 6.5, cy: 126 },
    coreScale: 1.0,
    ringDash: '8 3',
    expression: 'athletic_speed',
    gearType: 'aero_fins',
    tummyGleam: false,
    shoulderArmor: false,
    sweatDrop: false,
  },
  athletic: {
    headR: 33,
    headCy: 56,
    visor: { x: 44, y: 42, w: 52, h: 31, rx: 15.5 },
    bodyRx: 20,
    bodyRy: 17,
    bodyCy: 98,
    bodySpecRx: 8,
    bodySpecRy: 11,
    bodySpecCx: 65,
    leftHand: { cx: 36, cy: 92, r: 7.5 },
    rightHand: { cx: 104, cy: 90, r: 7.5 },
    cheeks: { rx: 4.5, ry: 2.6, cy: 64 },
    shadow: { rx: 34, ry: 7, cy: 126 },
    coreScale: 1.0,
    ringDash: '8 4',
    expression: 'cheerful_sparkle',
    gearType: 'standard_cyber',
    tummyGleam: false,
    shoulderArmor: false,
    sweatDrop: false,
  },
  bulking: {
    headR: 33.5,
    headCy: 56,
    visor: { x: 43, y: 42, w: 54, h: 31, rx: 12 },
    bodyRx: 25.5,
    bodyRy: 18.5,
    bodyCy: 98,
    bodySpecRx: 10,
    bodySpecRy: 11,
    bodySpecCx: 64,
    leftHand: { cx: 31, cy: 93, r: 9.5 },
    rightHand: { cx: 109, cy: 91, r: 9.5 },
    cheeks: { rx: 5.2, ry: 2.8, cy: 64 },
    shadow: { rx: 43, ry: 8.2, cy: 126 },
    coreScale: 1.2,
    ringDash: '12 3',
    expression: 'power_smirk',
    gearType: 'armored_crest',
    tummyGleam: false,
    shoulderArmor: true,
    sweatDrop: false,
  },
  soft_bulk: {
    headR: 34,
    headCy: 56,
    visor: { x: 44, y: 42, w: 52, h: 31, rx: 15.5 },
    bodyRx: 24,
    bodyRy: 20,
    bodyCy: 99,
    bodySpecRx: 9.5,
    bodySpecRy: 12,
    bodySpecCx: 64,
    leftHand: { cx: 32, cy: 94, r: 8.5 },
    rightHand: { cx: 108, cy: 92, r: 8.5 },
    cheeks: { rx: 5.8, ry: 3.4, cy: 65 },
    shadow: { rx: 40, ry: 7.8, cy: 126 },
    coreScale: 1.05,
    ringDash: '6 3',
    expression: 'calm_smile',
    gearType: 'sturdy_discs',
    tummyGleam: true,
    shoulderArmor: false,
    sweatDrop: false,
  },
  overweight: {
    headR: 35,
    headCy: 56,
    visor: { x: 45, y: 42, w: 50, h: 30, rx: 15 },
    bodyRx: 28.5,
    bodyRy: 22.5,
    bodyCy: 100,
    bodySpecRx: 11,
    bodySpecRy: 13,
    bodySpecCx: 63,
    leftHand: { cx: 28, cy: 95, r: 9.2 },
    rightHand: { cx: 112, cy: 93, r: 9.2 },
    cheeks: { rx: 7.0, ry: 4.5, cy: 65 },
    shadow: { rx: 46, ry: 8.5, cy: 126 },
    coreScale: 1.0,
    ringDash: '5 3',
    expression: 'joyful_chubby_squint',
    gearType: 'droopy_cozy',
    tummyGleam: true,
    shoulderArmor: false,
    sweatDrop: false,
  },
  obese: {
    headR: 36.5,
    headCy: 55,
    visor: { x: 44, y: 41, w: 52, h: 32, rx: 16 },
    bodyRx: 33.5,
    bodyRy: 26,
    bodyCy: 102,
    bodySpecRx: 13,
    bodySpecRy: 14,
    bodySpecCx: 62,
    leftHand: { cx: 22, cy: 97, r: 10.5 },
    rightHand: { cx: 118, cy: 95, r: 10.5 },
    cheeks: { rx: 8.5, ry: 5.2, cy: 66 },
    shadow: { rx: 52, ry: 9.5, cy: 126 },
    coreScale: 0.95,
    ringDash: '4 4',
    expression: 'puffy_sweat_smile',
    gearType: 'alert_beacon',
    tummyGleam: true,
    shoulderArmor: false,
    sweatDrop: true,
  },
}

export default function Cute3dMascotSvg({
  gender = 'female', // 'female' | 'male'
  state = 'athletic', // 'underweight' | 'lean_fit' | 'athletic' | 'bulking' | 'soft_bulk' | 'overweight' | 'obese'
  size = 135,
  className = '',
  idPrefix = 'cute3d',
}) {
  const isFemale = gender === 'female'
  const morph = MORPH_CONFIGS[state] || MORPH_CONFIGS.athletic
  const themeState = STATE_THEMES[state] || STATE_THEMES.athletic
  const theme = isFemale ? themeState.female : themeState.male
  const p = `${idPrefix}_${isFemale ? 'f' : 'm'}_${state}`

  const primaryGlow = theme.glow
  const accentGradient = theme.shell
  const earInner = theme.earInner
  const cheekBlush = theme.blush
  const eyePupil = theme.pupil
  const eyeIris = theme.iris
  const eyeSparkle = '#FFFFFF'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* State-Tinted Ambient Ground Shadow */}
        <radialGradient id={`${p}_groundShadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={primaryGlow} stopOpacity="0.45" />
          <stop offset="50%" stopColor={primaryGlow} stopOpacity="0.18" />
          <stop offset="100%" stopColor={primaryGlow} stopOpacity="0" />
        </radialGradient>

        {/* Head Sphere 3D Gradient */}
        <radialGradient id={`${p}_headSphere`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor={accentGradient.specular} />
          <stop offset="70%" stopColor={accentGradient.mid1} />
          <stop offset="92%" stopColor={accentGradient.mid2} />
          <stop offset="100%" stopColor={accentGradient.dark} />
        </radialGradient>

        {/* Visor Screen Gradient */}
        <linearGradient id={`${p}_screenGrad`} x1="45" y1="42" x2="95" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B132B" />
          <stop offset="60%" stopColor="#1C2541" />
          <stop offset="100%" stopColor="#0B132B" />
        </linearGradient>

        {/* Glass Screen Gleam */}
        <linearGradient id={`${p}_glassGleam`} x1="45" y1="42" x2="85" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Volumetric Body Gradient */}
        <radialGradient id={`${p}_bodySphere`} cx="42%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="38%" stopColor={accentGradient.specular} />
          <stop offset="75%" stopColor={accentGradient.mid1} />
          <stop offset="95%" stopColor={accentGradient.mid2} />
          <stop offset="100%" stopColor={accentGradient.dark} />
        </radialGradient>

        {/* Heart/Core Energy Badge Glow */}
        <radialGradient id={`${p}_coreEnergy`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor={primaryGlow} />
          <stop offset="100%" stopColor={accentGradient.dark} stopOpacity="0.9" />
        </radialGradient>

        {/* Floating Mini Hand Gradient */}
        <radialGradient id={`${p}_handGrad`} cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor={accentGradient.specular} />
          <stop offset="85%" stopColor={accentGradient.mid1} />
          <stop offset="100%" stopColor={accentGradient.mid2} />
        </radialGradient>

        {/* Ear / Headset Accessory Gradient */}
        <linearGradient id={`${p}_earGrad`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accentGradient.mid1} />
          <stop offset="50%" stopColor={accentGradient.mid2} />
          <stop offset="100%" stopColor={accentGradient.dark} />
        </linearGradient>

        {/* Halo / Orbit Ring Gradient */}
        <linearGradient id={`${p}_ringGrad`} x1="20" y1="65" x2="120" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={primaryGlow} stopOpacity="0.1" />
          <stop offset="50%" stopColor={primaryGlow} stopOpacity="0.9" />
          <stop offset="100%" stopColor={primaryGlow} stopOpacity="0.2" />
        </linearGradient>

        {/* Soft Glow Bloom Filter */}
        <filter id={`${p}_glowBloom`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <style>{`
        @keyframes cuteFloatAnim {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-5px) rotate(1.2deg);
          }
        }
        @keyframes cuteWaveLeftHand {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-4px) rotate(-10deg);
          }
        }
        @keyframes cuteWaveRightHand {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-6px) rotate(12deg);
          }
        }
        @keyframes cuteHeartPulse {
          0%, 100% {
            transform: scale(0.94);
            opacity: 0.88;
          }
          50% {
            transform: scale(1.12);
            opacity: 1;
          }
        }
        @keyframes cuteSparkleBlink {
          0%, 100% {
            transform: scale(0.8);
            opacity: 0.4;
          }
          50% {
            transform: scale(1.2);
            opacity: 1;
          }
        }
        .cute-mascot-float {
          animation: cuteFloatAnim 3.2s ease-in-out infinite;
          transform-origin: 70px 70px;
        }
        .cute-hand-left {
          animation: cuteWaveLeftHand 2.6s ease-in-out infinite;
          transform-origin: 40px 92px;
        }
        .cute-hand-right {
          animation: cuteWaveRightHand 2.4s ease-in-out infinite 0.3s;
          transform-origin: 100px 92px;
        }
        .cute-core-pulse {
          animation: cuteHeartPulse 1.8s ease-in-out infinite;
          transform-origin: 70px 99px;
        }
        .cute-sparkle-1 {
          animation: cuteSparkleBlink 2.2s ease-in-out infinite;
          transform-origin: 108px 30px;
        }
        .cute-sparkle-2 {
          animation: cuteSparkleBlink 2.8s ease-in-out infinite 0.6s;
          transform-origin: 32px 42px;
        }
      `}</style>

      {/* 1. Ground Shadow (Morphs dynamically with body volume & state accent) */}
      <ellipse
        cx="70"
        cy={morph.shadow.cy}
        rx={morph.shadow.rx}
        ry={morph.shadow.ry}
        fill={`url(#${p}_groundShadow)`}
      />

      {/* 2. Floating 3D Assembly */}
      <g className="cute-mascot-float">
        {/* Orbit Ring Halo (Themed color & dash array) */}
        <ellipse
          cx="70"
          cy="74"
          rx={morph.bodyRx > 24 ? 57 : 52}
          ry="15"
          fill="none"
          stroke={`url(#${p}_ringGrad)`}
          strokeWidth="2.5"
          strokeDasharray={morph.ringDash}
          transform="rotate(-10 70 74)"
        />

        {/* Floating Mini Hands (Volume & position adapt dynamically) */}
        {/* Left Hand */}
        <g className="cute-hand-left">
          <circle
            cx={morph.leftHand.cx}
            cy={morph.leftHand.cy}
            r={morph.leftHand.r}
            fill={`url(#${p}_handGrad)`}
          />
          <ellipse
            cx={morph.leftHand.cx - 1.5}
            cy={morph.leftHand.cy - 2}
            rx={morph.leftHand.r * 0.4}
            ry={morph.leftHand.r * 0.6}
            fill="#FFFFFF"
            opacity="0.65"
          />
          {/* Bulking knuckle armor band */}
          {morph.shoulderArmor && (
            <path
              d={`M${morph.leftHand.cx - morph.leftHand.r * 0.6} ${morph.leftHand.cy} Q${morph.leftHand.cx} ${morph.leftHand.cy - 2} ${morph.leftHand.cx + morph.leftHand.r * 0.6} ${morph.leftHand.cy}`}
              stroke="#FFFFFF"
              strokeWidth="1.2"
              fill="none"
              opacity="0.8"
            />
          )}
        </g>
        {/* Right Hand (Waving) */}
        <g className="cute-hand-right">
          <circle
            cx={morph.rightHand.cx}
            cy={morph.rightHand.cy}
            r={morph.rightHand.r}
            fill={`url(#${p}_handGrad)`}
          />
          <ellipse
            cx={morph.rightHand.cx + 1.5}
            cy={morph.rightHand.cy - 2}
            rx={morph.rightHand.r * 0.4}
            ry={morph.rightHand.r * 0.6}
            fill="#FFFFFF"
            opacity="0.65"
          />
          {/* Bulking knuckle armor band */}
          {morph.shoulderArmor && (
            <path
              d={`M${morph.rightHand.cx - morph.rightHand.r * 0.6} ${morph.rightHand.cy} Q${morph.rightHand.cx} ${morph.rightHand.cy - 2} ${morph.rightHand.cx + morph.rightHand.r * 0.6} ${morph.rightHand.cy}`}
              stroke="#FFFFFF"
              strokeWidth="1.2"
              fill="none"
              opacity="0.8"
            />
          )}
        </g>

        {/* Bulking: Cyber Shoulder Pauldrons (Broadens upper torso silhouette) */}
        {morph.shoulderArmor && (
          <g>
            <ellipse
              cx="43"
              cy="90"
              rx="7"
              ry="5"
              fill={`url(#${p}_bodySphere)`}
              stroke={accentGradient.mid2}
              strokeWidth="1.2"
            />
            <ellipse
              cx="97"
              cy="90"
              rx="7"
              ry="5"
              fill={`url(#${p}_bodySphere)`}
              stroke={accentGradient.mid2}
              strokeWidth="1.2"
            />
            {/* Glowing power vent */}
            <line x1="41" y1="90" x2="45" y2="90" stroke={primaryGlow} strokeWidth="1.5" strokeLinecap="round" />
            <line x1="95" y1="90" x2="99" y2="90" stroke={primaryGlow} strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {/* Adaptive 3D Torso / Body Sphere (Noticeably changes volume & mass by state!) */}
        <ellipse
          cx="70"
          cy={morph.bodyCy}
          rx={morph.bodyRx}
          ry={morph.bodyRy}
          fill={`url(#${p}_bodySphere)`}
        />
        {/* Body Specular Gleam */}
        <ellipse
          cx={morph.bodySpecCx}
          cy={morph.bodyCy - 5}
          rx={morph.bodySpecRx}
          ry={morph.bodySpecRy}
          fill="#FFFFFF"
          opacity="0.45"
        />

        {/* Chubby States: Soft Curved Tummy Gleam (Soft round belly accent) */}
        {morph.tummyGleam && (
          <g>
            <path
              d={`M${70 - morph.bodyRx * 0.55} ${morph.bodyCy + 4} Q70 ${morph.bodyCy + morph.bodyRy * 0.75} ${70 + morph.bodyRx * 0.55} ${morph.bodyCy + 4}`}
              stroke="#FFFFFF"
              strokeWidth="2.0"
              strokeLinecap="round"
              opacity="0.4"
              fill="none"
            />
            {state === 'obese' && (
              <path
                d={`M${70 - morph.bodyRx * 0.35} ${morph.bodyCy + 10} Q70 ${morph.bodyCy + morph.bodyRy * 0.9} ${70 + morph.bodyRx * 0.35} ${morph.bodyCy + 10}`}
                stroke="#FFFFFF"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.3"
                fill="none"
              />
            )}
          </g>
        )}

        {/* Chest Energy Reactor (Distinct structure by state!) */}
        <g
          className="cute-core-pulse"
          transform={morph.coreScale !== 1 ? `translate(${70 * (1 - morph.coreScale)}, ${96 * (1 - morph.coreScale)}) scale(${morph.coreScale})` : undefined}
        >
          {state === 'lean_fit' ? (
            /* Lean Fit: Dynamic Lightning Bolt Core */
            <g>
              <circle cx="70" cy="95" r="7" fill={`url(#${p}_coreEnergy)`} filter={`url(#${p}_glowBloom)`} />
              <polygon
                points="70,90 72,94 75,94 69,101 71,96 68,96"
                fill="#FFFFFF"
              />
            </g>
          ) : state === 'bulking' ? (
            /* Bulking: Heavy Arc Reactor */
            <g>
              <circle cx="70" cy="95" r="8" fill={`url(#${p}_coreEnergy)`} filter={`url(#${p}_glowBloom)`} />
              <circle cx="70" cy="95" r="5" stroke="#FFFFFF" strokeWidth="1.2" fill="none" strokeDasharray="3 2" />
              <circle cx="70" cy="95" r="2.5" fill="#FFFFFF" />
            </g>
          ) : isFemale ? (
            /* Female: Glowing Heart Core */
            <path
              d="M70 102 C68 99 64 96 64 93 C64 90.5 66 88.5 68.5 88.5 C70 88.5 70 90 70 90 C70 90 70 88.5 71.5 88.5 C74 88.5 76 90.5 76 93 C76 96 72 99 70 102 Z"
              fill={`url(#${p}_coreEnergy)`}
              filter={`url(#${p}_glowBloom)`}
            />
          ) : (
            /* Male: Glowing Diamond Core */
            <polygon
              points="70,88 76,94 70,100 64,94"
              fill={`url(#${p}_coreEnergy)`}
              filter={`url(#${p}_glowBloom)`}
            />
          )}
        </g>

        {/* Head Gear / Cyber Accessories (Varies by Gender AND State!) */}
        {isFemale ? (
          /* FEMALE HEAD ACCESSORIES */
          <g>
            {/* Left Cat Ear */}
            <path
              d="M44 48 C40 34 46 22 55 32 C50 38 46 44 44 48 Z"
              fill={`url(#${p}_earGrad)`}
            />
            <path
              d="M46 45 C43 35 48 26 53 34 Z"
              fill={earInner}
              opacity="0.85"
            />
            {/* Right Cat Ear */}
            <path
              d="M96 48 C100 34 94 22 85 32 C90 38 94 44 96 48 Z"
              fill={`url(#${p}_earGrad)`}
            />
            <path
              d="M94 45 C97 35 92 26 87 34 Z"
              fill={earInner}
              opacity="0.85"
            />
            {/* Gem / Ribbon */}
            <circle cx="88" cy="38" r="4.5" fill={primaryGlow} filter={`url(#${p}_glowBloom)`} />
            <circle cx="88" cy="38" r="2.5" fill="#FFFFFF" />
          </g>
        ) : (
          /* MALE HEAD ACCESSORIES */
          <g>
            {/* Left Headset Disc */}
            <ellipse cx="37" cy="56" rx="5" ry="9" fill={`url(#${p}_earGrad)`} />
            <circle cx="37" cy="56" r="3" fill={primaryGlow} filter={`url(#${p}_glowBloom)`} />
            {/* Right Headset Disc */}
            <ellipse cx="103" cy="56" rx="5" ry="9" fill={`url(#${p}_earGrad)`} />
            <circle cx="103" cy="56" r="3" fill={primaryGlow} filter={`url(#${p}_glowBloom)`} />
            {/* State-specific crest/antenna */}
            {state === 'lean_fit' ? (
              /* Aerodynamic dual fins */
              <g>
                <path d="M64 26 L68 35 L62 35 Z" fill={`url(#${p}_earGrad)`} />
                <path d="M76 26 L78 35 L72 35 Z" fill={`url(#${p}_earGrad)`} />
                <circle cx="70" cy="28" r="2.5" fill={primaryGlow} filter={`url(#${p}_glowBloom)`} />
              </g>
            ) : state === 'bulking' ? (
              /* Armored Power Crest */
              <g>
                <polygon points="62,28 70,20 78,28 74,36 66,36" fill={`url(#${p}_earGrad)`} />
                <circle cx="70" cy="26" r="3.5" fill={primaryGlow} filter={`url(#${p}_glowBloom)`} />
                <circle cx="70" cy="26" r="1.5" fill="#FFFFFF" />
              </g>
            ) : (
              /* Standard cyber antenna */
              <g>
                <path
                  d="M66 28 C66 22 74 22 74 28 L72 35 L68 35 Z"
                  fill={`url(#${p}_earGrad)`}
                />
                <circle cx="70" cy="22" r="3.5" fill={primaryGlow} filter={`url(#${p}_glowBloom)`} />
                <circle cx="70" cy="22" r="1.5" fill="#FFFFFF" />
              </g>
            )}
          </g>
        )}

        {/* 3D Round Cute Head Sphere (Radius varies by state!) */}
        <circle cx="70" cy={morph.headCy} r={morph.headR} fill={`url(#${p}_headSphere)`} />
        {/* Top-Left Specular Gleam on Head */}
        <ellipse
          cx={70 - morph.headR * 0.42}
          cy={morph.headCy - morph.headR * 0.48}
          rx={morph.headR * 0.3}
          ry={morph.headR * 0.45}
          transform={`rotate(-30 ${70 - morph.headR * 0.42} ${morph.headCy - morph.headR * 0.48})`}
          fill="#FFFFFF"
          opacity="0.6"
        />

        {/* Visor Screen Face (Glossy dark screen with state-specific dimensions) */}
        <rect
          x={morph.visor.x}
          y={morph.visor.y}
          width={morph.visor.w}
          height={morph.visor.h}
          rx={morph.visor.rx}
          fill={`url(#${p}_screenGrad)`}
          stroke={accentGradient.mid2}
          strokeWidth="1.2"
        />
        {/* Specular Curved Gleam across Visor */}
        <path
          d={`M${morph.visor.x + 3} ${morph.visor.y + 6} C${morph.visor.x + 14} ${morph.visor.y + 2} ${morph.visor.x + morph.visor.w - 14} ${morph.visor.y + 2} ${morph.visor.x + morph.visor.w - 3} ${morph.visor.y + 6} C${morph.visor.x + morph.visor.w - 10} ${morph.visor.y + 12} ${morph.visor.x + 10} ${morph.visor.y + 12} ${morph.visor.x + 3} ${morph.visor.y + 6} Z`}
          fill={`url(#${p}_glassGleam)`}
        />

        {/* Bulking Armored Brow Plate */}
        {state === 'bulking' && (
          <polygon
            points={`${morph.visor.x - 1},${morph.visor.y + 1} 70,${morph.visor.y + 4} ${morph.visor.x + morph.visor.w + 1},${morph.visor.y + 1} ${morph.visor.x + morph.visor.w - 2},${morph.visor.y - 3} 70,${morph.visor.y - 1} ${morph.visor.x + 2},${morph.visor.y - 3}`}
            fill={`url(#${p}_earGrad)`}
          />
        )}

        {/* Underweight: Low Battery Gauge in Visor */}
        {state === 'underweight' && (
          <g opacity="0.8">
            <rect x="49" y="46" width="7" height="3.5" rx="0.8" stroke={primaryGlow} strokeWidth="0.7" fill="none" />
            <rect x="56" y="47.2" width="0.8" height="1.1" fill={primaryGlow} />
            <rect x="50" y="47" width="2.2" height="1.5" rx="0.4" fill="#F59E0B" />
          </g>
        )}

        {/* Obese: Cooling Blue Sweat Droplet on Visor Temple */}
        {morph.sweatDrop && (
          <path
            d="M91 43 C91 41 94 38 94 38 C94 38 97 41 97 43 C97 44.6 95.6 46 94 46 C92.4 46 91 44.6 91 43 Z"
            fill="#38BDF8"
            opacity="0.9"
            filter={`url(#${p}_glowBloom)`}
          />
        )}

        {/* Rosy Glowing Cheeks (Scale dynamically with body volume!) */}
        <ellipse
          cx="50"
          cy={morph.cheeks.cy}
          rx={morph.cheeks.rx}
          ry={morph.cheeks.ry}
          fill={cheekBlush}
        />
        <ellipse
          cx="90"
          cy={morph.cheeks.cy}
          rx={morph.cheeks.rx}
          ry={morph.cheeks.ry}
          fill={cheekBlush}
        />

        {/* Expressive Eyes (Differentiated by state & gender!) */}
        {morph.expression === 'joyful_chubby_squint' ? (
          /* Overweight: Joyful Chubby Squint Eyes (^ _ ^) */
          <g>
            <path
              d="M52 56 Q57 49 62 56"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M78 56 Q83 49 88 56"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        ) : (
          /* Standard, Athletic, or Bulking Eyes */
          <g>
            {/* Left Eye */}
            <ellipse cx="57" cy="56" rx="6" ry="7.5" fill={eyePupil} />
            <ellipse cx="57" cy="55" rx="5" ry="6.5" fill={eyeIris} />
            <circle cx="55.5" cy="53" r="2.8" fill={eyeSparkle} />
            <circle cx="58.5" cy="58" r="1.4" fill={eyeSparkle} />
            {isFemale && (
              <path
                d="M57 52 L57.5 54 L59 54.5 L57.5 55 L57 57 L56.5 55 L55 54.5 L56.5 54 Z"
                fill="#FFFFFF"
                opacity="0.9"
              />
            )}

            {/* Right Eye */}
            <ellipse cx="83" cy="56" rx="6" ry="7.5" fill={eyePupil} />
            <ellipse cx="83" cy="55" rx="5" ry="6.5" fill={eyeIris} />
            <circle cx="81.5" cy="53" r="2.8" fill={eyeSparkle} />
            <circle cx="84.5" cy="58" r="1.4" fill={eyeSparkle} />
            {isFemale && (
              <path
                d="M83 52 L83.5 54 L85 54.5 L83.5 55 L83 57 L82.5 55 L81 54.5 L82.5 54 Z"
                fill="#FFFFFF"
                opacity="0.9"
              />
            )}
          </g>
        )}

        {/* Mouth Smile (Varies with expression!) */}
        {morph.expression === 'power_smirk' ? (
          <path
            d="M66 64.5 Q70 66 75 62"
            stroke={accentGradient.mid1}
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        ) : morph.expression === 'joyful_chubby_squint' ? (
          <path
            d="M65 63 Q70 68 75 63"
            stroke={accentGradient.mid1}
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <path
            d="M66.5 63.5 Q70 67 73.5 63.5"
            stroke={accentGradient.mid1}
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        )}

        {/* Floating Ambient Sparkles (Color-coordinated to state theme!) */}
        <g className="cute-sparkle-1">
          {state === 'lean_fit' ? (
            /* Lightning spark */
            <polygon
              points="108,24 111,28 107,31 113,30 109,36 114,35"
              fill={primaryGlow}
            />
          ) : (
            /* Star sparkle */
            <path
              d="M108 24 L109.5 28 L113.5 29.5 L109.5 31 L108 35 L106.5 31 L102.5 29.5 L106.5 28 Z"
              fill={primaryGlow}
            />
          )}
        </g>
        <g className="cute-sparkle-2">
          <path
            d="M32 38 L33 41 L36 42 L33 43 L32 46 L31 43 L28 42 L31 41 Z"
            fill={accentGradient.mid1}
          />
        </g>
      </g>
    </svg>
  )
}
