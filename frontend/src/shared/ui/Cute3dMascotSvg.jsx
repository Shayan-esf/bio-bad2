import React from 'react'
import { MORPH_CONFIGS, STATE_THEMES } from './cute3d-mascot-theme.js'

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
