import { useId } from 'react'
import { motion } from 'framer-motion'

const FORMS = {
  underweight: {
    shoulder: 20, hip: 18, arm: 7, legGap: 10, headTilt: -2,
    belly: false, pose: 'rest', gear: 'battery', core: 'battery',
    accent: '#0ea5e9', mid: '#7dd3fc', dark: '#0369a1', glow: '#38bdf8',
    expression: 'gentle', particles: 'leaf',
  },
  lean_fit: {
    shoulder: 28, hip: 20, arm: 8, legGap: 12, headTilt: 1,
    belly: false, pose: 'thumbsUp', gear: 'fins', core: 'bolt',
    accent: '#10b981', mid: '#6ee7b7', dark: '#047857', glow: '#34d399',
    expression: 'determined', particles: 'spark',
  },
  athletic: {
    shoulder: 26, hip: 24, arm: 9, legGap: 13, headTilt: 0,
    belly: false, pose: 'ready', gear: 'headset', core: 'shield',
    accent: '#155dfc', mid: '#93c5fd', dark: '#1e3a8a', glow: '#60a5fa',
    expression: 'happy', particles: 'star',
  },
  bulking: {
    shoulder: 35, hip: 25, arm: 13, legGap: 15, headTilt: 0,
    belly: false, pose: 'flex', gear: 'crest', core: 'power',
    accent: '#8b5cf6', mid: '#c4b5fd', dark: '#5b21b6', glow: '#a78bfa',
    expression: 'power', particles: 'power',
  },
  soft_bulk: {
    shoulder: 30, hip: 32, arm: 10, legGap: 15, headTilt: 1,
    belly: true, pose: 'bottle', gear: 'belt', core: 'drop',
    accent: '#f59e0b', mid: '#fcd34d', dark: '#b45309', glow: '#fbbf24',
    expression: 'calm', particles: 'drop',
  },
  overweight: {
    shoulder: 32, hip: 37, arm: 11, legGap: 17, headTilt: 1,
    belly: true, pose: 'walk', gear: 'steps', core: 'step',
    accent: '#f97316', mid: '#fdba74', dark: '#c2410c', glow: '#fb923c',
    expression: 'cheerful', particles: 'step',
  },
  obese: {
    shoulder: 36, hip: 43, arm: 12, legGap: 20, headTilt: 0,
    belly: true, pose: 'support', gear: 'halo', core: 'heart',
    accent: '#155dfc', mid: '#bfdbfe', dark: '#1e40af', glow: '#93c5fd',
    expression: 'supportive', particles: 'calm',
  },
}

function CoreGlyph({ kind }) {
  if (kind === 'battery') return <path d="M95 124h9v8h-9zM105 126.5v3" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />
  if (kind === 'bolt') return <path d="M101 121l-5 8h4l-2 7 6-9h-4z" fill="#fff" />
  if (kind === 'shield') return <path d="M100 121l6 2.5v5c0 4-3 6.5-6 8-3-1.5-6-4-6-8v-5z" fill="#fff" />
  if (kind === 'power') return <><circle cx="100" cy="128" r="5" stroke="#fff" strokeWidth="1.6" fill="none" /><path d="M100 122v4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></>
  if (kind === 'drop') return <path d="M100 121c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9z" fill="#fff" />
  if (kind === 'step') return <path d="M96 132l3-8 3 3 3-6" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  return <path d="M100 134c-4-3-7-5.5-7-9a4 4 0 0 1 7-2.5 4 4 0 0 1 7 2.5c0 3.5-3 6-7 9z" fill="#fff" />
}

function Face({ expression, iris }) {
  if (expression === 'cheerful' || expression === 'calm') {
    return (
      <g>
        <path d="M82 72q5-6 10 0" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M108 72q5-6 10 0" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M94 80q6 5 12 0" stroke={iris} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>
    )
  }
  if (expression === 'determined' || expression === 'power') {
    return (
      <g>
        <path d="M80 63l12 3" stroke={iris} strokeWidth="2" strokeLinecap="round" />
        <path d="M120 63l-12 3" stroke={iris} strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="87" cy="72" rx="5" ry="6" fill="#fff" />
        <ellipse cx="113" cy="72" rx="5" ry="6" fill="#fff" />
        <circle cx="88" cy="71" r="2.4" fill={iris} />
        <circle cx="114" cy="71" r="2.4" fill={iris} />
        <path d={expression === 'power' ? 'M94 81q7 3 13-2' : 'M95 81q5 3 10 0'} stroke={iris} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>
    )
  }
  if (expression === 'supportive' || expression === 'gentle') {
    return (
      <g>
        <ellipse cx="87" cy="72" rx="5.4" ry="6.4" fill="#fff" />
        <ellipse cx="113" cy="72" rx="5.4" ry="6.4" fill="#fff" />
        <circle cx="88" cy="73" r="2.6" fill={iris} />
        <circle cx="114" cy="73" r="2.6" fill={iris} />
        <circle cx="86.5" cy="70.5" r="1.2" fill="#fff" />
        <circle cx="112.5" cy="70.5" r="1.2" fill="#fff" />
        <path d="M94 81q6 4 12 0" stroke={iris} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>
    )
  }
  return (
    <g>
      <ellipse cx="87" cy="72" rx="6" ry="7" fill="#fff" />
      <ellipse cx="113" cy="72" rx="6" ry="7" fill="#fff" />
      <circle cx="88" cy="71" r="3" fill={iris} />
      <circle cx="114" cy="71" r="3" fill={iris} />
      <circle cx="86" cy="69" r="1.5" fill="#fff" />
      <circle cx="112" cy="69" r="1.5" fill="#fff" />
      <path d="M93 80q7 7 14 0" stroke={iris} strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </g>
  )
}

export default function BioTitanCharacterSvg({
  state = 'athletic',
  gender = 'female',
  size = 180,
  reactionKey = 0,
  className = '',
}) {
  const uid = useId().replace(/:/g, '_')
  const p = `btk_${uid}_${state}`
  const f = FORMS[state] || FORMS.athletic
  const isFemale = gender === 'female'
  const s = f.shoulder
  const h = f.hip
  const torso = `M ${100 - s} 112 C ${100 - s} 103 ${100 + s} 103 ${100 + s} 112 L ${100 + h} 150 C ${100 + h} 166 ${100 - h} 166 ${100 - h} 150 Z`
  const leftHand = f.pose === 'flex' ? { x: 100 - s - 15, y: 100 }
    : f.pose === 'thumbsUp' ? { x: 100 - s - 7, y: 144 }
    : f.pose === 'support' ? { x: 86, y: 140 }
    : f.pose === 'bottle' ? { x: 100 - s - 9, y: 138 }
    : { x: 100 - s - 7, y: 146 }
  const rightHand = f.pose === 'flex' ? { x: 100 + s + 15, y: 100 }
    : f.pose === 'thumbsUp' ? { x: 100 + s + 14, y: 96 }
    : f.pose === 'support' ? { x: 114, y: 140 }
    : { x: 100 + s + 7, y: 146 }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none overflow-visible ${className}`}
      aria-hidden="true"
      data-character-state={state}
    >
      <defs>
        <radialGradient id={`${p}_shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={f.glow} stopOpacity="0.4" />
          <stop offset="70%" stopColor={f.glow} stopOpacity="0.12" />
          <stop offset="100%" stopColor={f.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${p}_shell`} cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="38%" stopColor="#f8fafc" />
          <stop offset="72%" stopColor={f.mid} />
          <stop offset="100%" stopColor={f.dark} />
        </radialGradient>
        <radialGradient id={`${p}_body`} cx="40%" cy="28%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="42%" stopColor={f.mid} />
          <stop offset="100%" stopColor={f.dark} />
        </radialGradient>
        <linearGradient id={`${p}_visor`} x1="70" y1="58" x2="130" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0b1220" />
          <stop offset="55%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0b1220" />
        </linearGradient>
        <linearGradient id={`${p}_glass`} x1="74" y1="60" x2="118" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${p}_core`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor={f.glow} />
          <stop offset="100%" stopColor={f.accent} />
        </radialGradient>
        <filter id={`${p}_bloom`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feComposite in="SourceGraphic" in2="b" operator="over" />
        </filter>
      </defs>

      <style>{`
        @keyframes btkFloat { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-5px) } }
        @keyframes btkPulse { 0%,100% { transform: scale(.94); opacity:.85 } 50% { transform: scale(1.08); opacity:1 } }
        @keyframes btkBlink { 0%,92%,100% { transform: scaleY(1) } 95% { transform: scaleY(.12) } }
        @keyframes btkDrift { 0%,100% { transform: translateY(0); opacity:.5 } 50% { transform: translateY(-6px); opacity:1 } }
        .btk-float-${uid} { animation: btkFloat 3.4s ease-in-out infinite; transform-origin: 100px 140px; }
        .btk-core-${uid} { animation: btkPulse 1.9s ease-in-out infinite; transform-origin: 100px 128px; }
        .btk-eyes-${uid} { animation: btkBlink 5.2s ease-in-out infinite; transform-origin: 100px 72px; }
        .btk-p1-${uid} { animation: btkDrift 2.6s ease-in-out infinite; }
        .btk-p2-${uid} { animation: btkDrift 3.1s ease-in-out infinite .5s; }
        @media (prefers-reduced-motion: reduce) {
          .btk-float-${uid}, .btk-core-${uid}, .btk-eyes-${uid}, .btk-p1-${uid}, .btk-p2-${uid} { animation: none; }
        }
      `}</style>

      <ellipse cx="100" cy="180" rx={h + 26} ry="10" fill={`url(#${p}_shadow)`} />
      <ellipse cx="100" cy="176" rx={h + 16} ry="5" stroke={f.glow} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="5 4" fill="none" />

      <motion.g
        key={reactionKey}
        animate={reactionKey ? { y: [0, -9, 0], rotate: [0, -3, 3, 0], scale: [1, 1.05, 1] } : undefined}
        transition={{ duration: 0.7, ease: 'easeInOut' }}
        style={{ transformOrigin: '100px 150px' }}
      >
        <g className={`btk-float-${uid}`}>
          {f.gear === 'halo' && (
            <ellipse cx="100" cy="30" rx="26" ry="7" stroke={f.glow} strokeWidth="3" strokeDasharray="6 4" fill="none" filter={`url(#${p}_bloom)`} />
          )}

          <g className={`btk-p1-${uid}`}>
            {f.particles === 'spark' ? <path d="M158 44l3 6-3 6-3-6z" fill={f.glow} />
              : f.particles === 'drop' ? <path d="M160 48c2 3 3 4.5 3 6a3 3 0 0 1-6 0c0-1.5 1-3 3-6z" fill={f.glow} />
              : f.particles === 'calm' ? <circle cx="160" cy="50" r="3.5" stroke={f.glow} strokeWidth="1.5" fill="none" />
              : <path d="M158 42l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z" fill={f.glow} />}
          </g>
          <g className={`btk-p2-${uid}`}>
            <circle cx="40" cy="60" r="2.6" fill={f.mid} />
            <circle cx="46" cy="150" r="2" fill={f.glow} opacity="0.7" />
          </g>

          <g>
            <path d={`M ${100 - f.legGap - 6} 156 L ${100 - f.legGap - 8} 172`} stroke={`url(#${p}_body)`} strokeWidth={f.arm + 2} strokeLinecap="round" />
            <path d={`M ${100 + f.legGap + 6} 156 L ${100 + f.legGap + 8} 172`} stroke={`url(#${p}_body)`} strokeWidth={f.arm + 2} strokeLinecap="round" />
            <ellipse cx={100 - f.legGap - 9} cy="174" rx="9" ry="5" fill={f.dark} />
            <ellipse cx={100 + f.legGap + 9} cy="174" rx="9" ry="5" fill={f.dark} />
          </g>

          <path d={`M ${100 - s + 2} 114 Q ${leftHand.x} ${leftHand.y - 14} ${leftHand.x} ${leftHand.y}`} stroke={`url(#${p}_body)`} strokeWidth={f.arm} strokeLinecap="round" fill="none" />
          <path d={`M ${100 + s - 2} 114 Q ${rightHand.x} ${rightHand.y - 14} ${rightHand.x} ${rightHand.y}`} stroke={`url(#${p}_body)`} strokeWidth={f.arm} strokeLinecap="round" fill="none" />

          <path d={torso} fill={`url(#${p}_body)`} />
          <path d={`M ${100 - s + 5} 112 Q 100 ${104} ${100 + s - 5} 112`} stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2" fill="none" strokeLinecap="round" />
          {f.belly && <ellipse cx="100" cy="146" rx={h * 0.72} ry="13" fill="#ffffff" opacity="0.22" />}
          {f.gear === 'belt' && <path d={`M ${100 - h + 3} 140 Q 100 148 ${100 + h - 3} 140`} stroke={f.dark} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />}
          {state === 'lean_fit' && <path d="M92 116v20M108 116v20" stroke={f.dark} strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round" />}
          {state === 'bulking' && <path d="M84 118q16 8 32 0" stroke={f.dark} strokeOpacity="0.4" strokeWidth="2" fill="none" strokeLinecap="round" />}

          {state === 'bulking' && (
            <g>
              <ellipse cx={100 - s} cy="112" rx="9" ry="6" fill={`url(#${p}_shell)`} stroke={f.dark} strokeWidth="1" />
              <ellipse cx={100 + s} cy="112" rx="9" ry="6" fill={`url(#${p}_shell)`} stroke={f.dark} strokeWidth="1" />
            </g>
          )}

          <circle cx={leftHand.x} cy={leftHand.y} r={f.arm * 0.72} fill={`url(#${p}_shell)`} />
          <circle cx={rightHand.x} cy={rightHand.y} r={f.arm * 0.72} fill={`url(#${p}_shell)`} />
          {f.pose === 'thumbsUp' && <path d={`M ${rightHand.x + 2} ${rightHand.y - 4} v -7 q 2 -2 4 0 v 7`} stroke={f.dark} strokeWidth="2" strokeLinecap="round" fill="none" />}
          {f.pose === 'bottle' && <rect x={leftHand.x - 4} y={leftHand.y - 12} width="8" height="14" rx="3" fill={f.glow} opacity="0.9" />}
          {f.pose === 'support' && <path d="M100 146c-5-4-9-7-9-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 4-4 7-9 11z" fill={f.glow} filter={`url(#${p}_bloom)`} />}

          <g className={`btk-core-${uid}`}>
            <circle cx="100" cy="128" r="11" fill="#0b1220" />
            <circle cx="100" cy="128" r="8.5" fill={`url(#${p}_core)`} filter={`url(#${p}_bloom)`} />
            <CoreGlyph kind={f.core} />
          </g>

          <g transform={`rotate(${f.headTilt} 100 72)`}>
            {isFemale ? (
              <g>
                <path d="M132 52c14 4 18 22 10 34-4-10-10-16-16-20z" fill={`url(#${p}_shell)`} />
                <circle cx="130" cy="50" r="4.5" fill={f.glow} filter={`url(#${p}_bloom)`} />
                <circle cx="130" cy="50" r="2" fill="#fff" />
              </g>
            ) : (
              <g>
                <path d="M94 38c0-8 12-8 12 0l-2 8h-8z" fill={`url(#${p}_shell)`} />
                <circle cx="100" cy="32" r="4" fill={f.glow} filter={`url(#${p}_bloom)`} />
                <circle cx="100" cy="32" r="1.6" fill="#fff" />
              </g>
            )}
            {f.gear === 'fins' && <path d="M78 40l6 10h-10zM122 40l-6 10h10z" fill={f.mid} />}
            {f.gear === 'crest' && <path d="M88 40l12-12 12 12-5 8h-14z" fill={`url(#${p}_shell)`} stroke={f.dark} strokeWidth="1" />}

            <circle cx="100" cy="72" r="36" fill={`url(#${p}_shell)`} />
            <ellipse cx="86" cy="56" rx="11" ry="15" fill="#fff" opacity="0.55" transform="rotate(-28 86 56)" />
            <rect x="62" y="60" width="10" height="20" rx="5" fill={f.dark} />
            <rect x="128" y="60" width="10" height="20" rx="5" fill={f.dark} />
            <circle cx="67" cy="70" r="2.6" fill={f.glow} />
            <circle cx="133" cy="70" r="2.6" fill={f.glow} />

            <rect x="70" y="58" width="60" height="30" rx="15" fill={`url(#${p}_visor)`} stroke={f.dark} strokeWidth="1.2" />
            <path d="M74 64c10-5 42-5 52 0-12-2-40-2-52 0z" fill={`url(#${p}_glass)`} />
            <g className={`btk-eyes-${uid}`}>
              <Face expression={f.expression} iris={f.glow} />
            </g>
            <ellipse cx="78" cy="80" rx="4" ry="2" fill={f.glow} opacity="0.3" />
            <ellipse cx="122" cy="80" rx="4" ry="2" fill={f.glow} opacity="0.3" />
            {f.gear === 'battery' && <g opacity="0.85"><rect x="76" y="62" width="8" height="4" rx="1" stroke={f.glow} strokeWidth="0.8" fill="none" /><rect x="77.5" y="63" width="3" height="2" fill={f.glow} /></g>}
            {f.gear === 'steps' && <g fill={f.glow} opacity="0.8"><circle cx="118" cy="63" r="1.4" /><circle cx="122" cy="65" r="1.4" /><circle cx="126" cy="67" r="1.4" /></g>}
          </g>
        </g>
      </motion.g>
    </svg>
  )
}