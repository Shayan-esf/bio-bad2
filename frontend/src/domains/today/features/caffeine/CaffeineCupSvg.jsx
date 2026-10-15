export default function CaffeineCupSvg({ size = 96, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* Drop shadow underneath saucer */}
        <radialGradient id="cup3dGroundShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4A2E1B" stopOpacity="0.32" />
          <stop offset="60%" stopColor="#4A2E1B" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#4A2E1B" stopOpacity="0" />
        </radialGradient>

        {/* 3D Saucer Gradients */}
        <linearGradient id="saucerTopGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="40%" stopColor="#F5ECE0" />
          <stop offset="100%" stopColor="#DFC3A9" />
        </linearGradient>

        <linearGradient id="saucerRimGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#C49B75" />
          <stop offset="30%" stopColor="#FDF7EE" />
          <stop offset="70%" stopColor="#D2AA85" />
          <stop offset="100%" stopColor="#966D46" />
        </linearGradient>

        {/* 3D Ceramic Cup Body Cylindrical Light */}
        <linearGradient id="cup3dBodyGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D9B796" />
          <stop offset="18%" stopColor="#FFFDFB" />
          <stop offset="45%" stopColor="#EAD2B8" />
          <stop offset="75%" stopColor="#B88E67" />
          <stop offset="92%" stopColor="#8A603B" />
          <stop offset="100%" stopColor="#674324" />
        </linearGradient>

        {/* 3D Ceramic Handle Cylindrical Gradient */}
        <linearGradient id="cup3dHandleGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDFB" />
          <stop offset="40%" stopColor="#D7B594" />
          <stop offset="85%" stopColor="#8E6540" />
          <stop offset="100%" stopColor="#5E3E24" />
        </linearGradient>

        {/* Cup Inner Cavity Depth */}
        <radialGradient id="cupInnerDepth" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#2A160A" />
          <stop offset="70%" stopColor="#190B04" />
          <stop offset="100%" stopColor="#0D0502" />
        </radialGradient>

        {/* Espresso Crema Surface */}
        <radialGradient id="cremaSurface" cx="42%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#E2A76F" />
          <stop offset="35%" stopColor="#B3733E" />
          <stop offset="75%" stopColor="#6A3B18" />
          <stop offset="100%" stopColor="#3B1C08" />
        </radialGradient>

        {/* Steam Gradient */}
        <linearGradient id="steamGrad1" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#C49A76" stopOpacity="0.75" />
          <stop offset="50%" stopColor="#DEC2A8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFF" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="steamGrad2" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#B48259" stopOpacity="0.6" />
          <stop offset="60%" stopColor="#DFC3A9" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#FFF" stopOpacity="0" />
        </linearGradient>

        {/* Animations */}
        <style>{`
          @keyframes steamRiseLeft {
            0% {
              transform: translateY(0px) translateX(0px) scale(0.9);
              opacity: 0;
            }
            25% {
              opacity: 0.75;
            }
            60% {
              transform: translateY(-10px) translateX(-3px) scale(1.08);
              opacity: 0.45;
            }
            100% {
              transform: translateY(-20px) translateX(-5px) scale(1.22);
              opacity: 0;
            }
          }

          @keyframes steamRiseCenter {
            0% {
              transform: translateY(0px) translateX(0px) scale(0.85);
              opacity: 0;
            }
            30% {
              opacity: 0.85;
            }
            65% {
              transform: translateY(-12px) translateX(3px) scale(1.12);
              opacity: 0.5;
            }
            100% {
              transform: translateY(-24px) translateX(5px) scale(1.3);
              opacity: 0;
            }
          }

          @keyframes steamRiseRight {
            0% {
              transform: translateY(0px) translateX(0px) scale(0.9);
              opacity: 0;
            }
            35% {
              opacity: 0.7;
            }
            70% {
              transform: translateY(-11px) translateX(2px) scale(1.05);
              opacity: 0.35;
            }
            100% {
              transform: translateY(-22px) translateX(4px) scale(1.25);
              opacity: 0;
            }
          }

          @keyframes cup3dBreathe {
            0%, 100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-2px);
            }
          }

          .steam-left {
            animation: steamRiseLeft 3.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
            transform-origin: center bottom;
          }

          .steam-center {
            animation: steamRiseCenter 3.2s cubic-bezier(0.4, 0, 0.2, 1) infinite 0.7s;
            transform-origin: center bottom;
          }

          .steam-right {
            animation: steamRiseRight 3.8s cubic-bezier(0.4, 0, 0.2, 1) infinite 1.4s;
            transform-origin: center bottom;
          }

          .cup-group-animated {
            animation: cup3dBreathe 4.5s ease-in-out infinite;
          }
        `}</style>
      </defs>

      {/* Floating Animated Cup Assembly */}
      <g className="cup-group-animated">
        {/* Ground ambient occlusion shadow */}
        <ellipse cx="58" cy="110" rx="44" ry="7.5" fill="url(#cup3dGroundShadow)" />

        {/* 3D Saucer Base Plate */}
        {/* Saucer Outer Lip Depth */}
        <ellipse cx="55" cy="103" rx="47" ry="8" fill="url(#saucerRimGrad)" />
        {/* Saucer Top Glaze */}
        <ellipse cx="55" cy="101" rx="46" ry="7.5" fill="url(#saucerTopGrad)" />
        {/* Saucer Inner Ring Depression */}
        <ellipse cx="55" cy="101" rx="30" ry="4.5" fill="none" stroke="#CDB092" strokeWidth="1.2" strokeOpacity="0.6" />

        {/* Handle Shadow on Cup */}
        <path
          d="M74 48 C82 52 82 74 74 80"
          stroke="#422510"
          strokeWidth="6"
          strokeLinecap="round"
          strokeOpacity="0.25"
          fill="none"
        />

        {/* 3D Curved Handle */}
        <path
          d="M72 46 C95 48 98 84 72 84"
          fill="none"
          stroke="url(#cup3dHandleGrad)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Handle Specular Light Edge */}
        <path
          d="M73 44 C93 46 96 82 73 82"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.75"
        />

        {/* 3D Cup Outer Body */}
        <path
          d="M20 40
             C20 40 26 88 32 98
             C38 104 70 104 76 98
             C82 88 88 40 88 40
             Z"
          fill="url(#cup3dBodyGrad)"
        />

        {/* Cup Body Left Specular Vertical Reflection */}
        <path
          d="M28 44 C29 60 33 86 36 94"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeOpacity="0.55"
          fill="none"
        />

        {/* Cup Body Bottom Rim Contact Shadow */}
        <ellipse cx="54" cy="99" rx="22" ry="3.5" fill="#58341A" fillOpacity="0.35" />

        {/* Cup Inner Ceramic Cavity */}
        <ellipse cx="54" cy="40" rx="34" ry="11" fill="url(#cupInnerDepth)" stroke="#A67B54" strokeWidth="1" />

        {/* 3D Liquid / Rich Crema */}
        <ellipse cx="54" cy="41" rx="30" ry="9" fill="url(#cremaSurface)" />

        {/* Crema Heart / Leaf Swirl Accent */}
        <path
          d="M44 41 C47 38 61 38 64 42 C59 44 49 43 44 41 Z"
          fill="#F5D0A9"
          fillOpacity="0.65"
        />
        <circle cx="49" cy="40.5" r="1.5" fill="#FFEEDB" fillOpacity="0.8" />
        <circle cx="56" cy="41" r="2" fill="#FFEEDB" fillOpacity="0.75" />

        {/* Inner Liquid Gloss Specular Arch */}
        <path
          d="M28 40 C34 46 72 46 80 40"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeOpacity="0.4"
          fill="none"
        />

        {/* 3 Animated Wisps of Warm Steam */}
        {/* Steam 1: Left */}
        <path
          className="steam-left"
          d="M42 28 C38 22 46 16 42 9 C40 5 44 2 46 0"
          stroke="url(#steamGrad1)"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />

        {/* Steam 2: Center (taller, denser) */}
        <path
          className="steam-center"
          d="M54 27 C50 19 60 13 55 6 C52 2 56 -2 58 -4"
          stroke="url(#steamGrad1)"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Steam 3: Right */}
        <path
          className="steam-right"
          d="M66 29 C63 23 71 17 67 10 C64 5 68 2 70 0"
          stroke="url(#steamGrad2)"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  )
}
