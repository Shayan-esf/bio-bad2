import { useId } from 'react'
import { FOLDER_HUES } from '@shared/ui'

const H = FOLDER_HUES // 0:peach, 1:lavender, 2:sage, 3:sky, 4:sand, 5:rose

const TILE_THEMES = {
  rm: {
    tile: 'linear-gradient(145deg, #fff1e6 0%, #fed7aa 100%)',
    glow: 'rgba(234, 88, 12, 0.24)',
    cardGrad: 'linear-gradient(155deg, rgba(255, 237, 213, 0.42) 0%, var(--surface) 62%)',
  },
  plate: {
    tile: 'linear-gradient(145deg, #eef2ff 0%, #c7d2fe 100%)',
    glow: 'rgba(79, 70, 229, 0.22)',
    cardGrad: 'linear-gradient(155deg, rgba(224, 231, 255, 0.42) 0%, var(--surface) 62%)',
  },
  warmup: {
    tile: 'linear-gradient(145deg, #fef3c7 0%, #fde68a 100%)',
    glow: 'rgba(217, 119, 6, 0.22)',
    cardGrad: 'linear-gradient(155deg, rgba(254, 243, 199, 0.42) 0%, var(--surface) 62%)',
  },
  rpe: {
    tile: 'linear-gradient(145deg, #ffe4e6 0%, #fecdd3 100%)',
    glow: 'rgba(225, 29, 72, 0.22)',
    cardGrad: 'linear-gradient(155deg, rgba(255, 228, 230, 0.42) 0%, var(--surface) 62%)',
  },
  dots: {
    tile: 'linear-gradient(145deg, #e0f2fe 0%, #bae6fd 100%)',
    glow: 'rgba(2, 132, 199, 0.22)',
    cardGrad: 'linear-gradient(155deg, rgba(224, 242, 254, 0.42) 0%, var(--surface) 62%)',
  },
  wilks: {
    tile: 'linear-gradient(145deg, #fef3c7 0%, #fcd34d 100%)',
    glow: 'rgba(217, 119, 6, 0.24)',
    cardGrad: 'linear-gradient(155deg, rgba(254, 243, 199, 0.42) 0%, var(--surface) 62%)',
  },
  'strength-ratio': {
    tile: 'linear-gradient(145deg, #f3e8ff 0%, #ddd6fe 100%)',
    glow: 'rgba(124, 58, 237, 0.22)',
    cardGrad: 'linear-gradient(155deg, rgba(243, 232, 255, 0.45) 0%, var(--surface) 62%)',
  },
  bmi: {
    tile: 'linear-gradient(145deg, #dcfce7 0%, #bbf7d0 100%)',
    glow: 'rgba(22, 163, 74, 0.22)',
    cardGrad: 'linear-gradient(155deg, rgba(220, 252, 231, 0.42) 0%, var(--surface) 62%)',
  },
  bf: {
    tile: 'linear-gradient(145deg, #fce7f3 0%, #fbcfe8 100%)',
    glow: 'rgba(219, 39, 119, 0.22)',
    cardGrad: 'linear-gradient(155deg, rgba(252, 231, 243, 0.42) 0%, var(--surface) 62%)',
  },
  ffmi: {
    tile: 'linear-gradient(145deg, #d1fae5 0%, #a7f3d0 100%)',
    glow: 'rgba(5, 150, 105, 0.22)',
    cardGrad: 'linear-gradient(155deg, rgba(209, 250, 229, 0.42) 0%, var(--surface) 62%)',
  },
  cal: {
    tile: 'linear-gradient(145deg, #ffedd5 0%, #fdba74 100%)',
    glow: 'rgba(234, 88, 12, 0.24)',
    cardGrad: 'linear-gradient(155deg, rgba(255, 237, 213, 0.45) 0%, var(--surface) 62%)',
  },
  protein: {
    tile: 'linear-gradient(145deg, #dbeafe 0%, #bfdbfe 100%)',
    glow: 'rgba(37, 99, 235, 0.22)',
    cardGrad: 'linear-gradient(155deg, rgba(219, 234, 254, 0.42) 0%, var(--surface) 62%)',
  },
  water: {
    tile: 'linear-gradient(145deg, #e0f2fe 0%, #7dd3fc 100%)',
    glow: 'rgba(2, 132, 199, 0.24)',
    cardGrad: 'linear-gradient(155deg, rgba(224, 242, 254, 0.45) 0%, var(--surface) 62%)',
  },
  'caloric-pace': {
    tile: 'linear-gradient(145deg, #d1fae5 0%, #6ee7b7 100%)',
    glow: 'rgba(5, 150, 105, 0.24)',
    cardGrad: 'linear-gradient(155deg, rgba(209, 250, 229, 0.45) 0%, var(--surface) 62%)',
  },
  'food-swap': {
    tile: 'linear-gradient(145deg, #fef9c3 0%, #fde047 100%)',
    glow: 'rgba(202, 138, 4, 0.22)',
    cardGrad: 'linear-gradient(155deg, rgba(254, 249, 195, 0.42) 0%, var(--surface) 62%)',
  },
}

export function getToolCardGradient(id) {
  return (TILE_THEMES[id] || TILE_THEMES.rm).cardGrad
}

const ART_MAP = {
  rm: {
    bg: H[0],
    render: () => (
      <>
        <rect x="8" y="25" width="48" height="4" rx="2" fill="#94a3b8" />
        <rect x="13" y="14" width="7" height="26" rx="3" fill={H[0]} stroke="#7c2d12" strokeOpacity="0.25" />
        <rect x="44" y="14" width="7" height="26" rx="3" fill={H[0]} stroke="#7c2d12" strokeOpacity="0.25" />
        <rect x="21" y="18" width="5" height="18" rx="2" fill={H[4]} />
        <rect x="38" y="18" width="5" height="18" rx="2" fill={H[4]} />
      </>
    ),
  },
  plate: {
    bg: H[1],
    render: () => (
      <>
        <circle cx="24" cy="27" r="15" fill={H[1]} stroke="#312e81" strokeOpacity="0.22" strokeWidth="1.5" />
        <circle cx="24" cy="27" r="5" fill="var(--surface)" />
        <circle cx="42" cy="29" r="11" fill={H[3]} stroke="#1e3a8a" strokeOpacity="0.22" strokeWidth="1.5" />
        <circle cx="42" cy="29" r="3.5" fill="var(--surface)" />
      </>
    ),
  },
  warmup: {
    bg: H[4],
    render: () => (
      <>
        <rect x="10" y="34" width="9" height="10" rx="3" fill={H[4]} opacity="0.65" />
        <rect x="22" y="27" width="9" height="17" rx="3" fill={H[4]} opacity="0.82" />
        <rect x="34" y="19" width="9" height="25" rx="3" fill={H[0]} />
        <rect x="46" y="11" width="9" height="33" rx="3" fill="#ef6c48" />
      </>
    ),
  },
  rpe: {
    bg: H[5],
    render: () => (
      <>
        <path d="M12 38 A20 20 0 0 1 52 38" fill="none" stroke="var(--sep)" strokeWidth="6" strokeLinecap="round" />
        <path d="M12 38 A20 20 0 0 1 46 22" fill="none" stroke={H[5]} strokeWidth="6" strokeLinecap="round" />
        <line x1="32" y1="38" x2="44" y2="23" stroke="var(--label)" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="32" cy="38" r="3.5" fill="var(--label)" />
      </>
    ),
  },
  dots: {
    bg: H[3],
    render: () => (
      <>
        <path d="M32 10 L38 22 L51 24 L41 33 L44 46 L32 39 L20 46 L23 33 L13 24 L26 22 Z" fill={H[3]} stroke="#1e3a8a" strokeOpacity="0.2" strokeWidth="1.5" />
      </>
    ),
  },
  wilks: {
    bg: H[4],
    render: () => (
      <>
        <path d="M22 14 H42 V24 C42 30 37.5 34 32 34 C26.5 34 22 30 22 24 Z" fill={H[4]} stroke="#78350f" strokeOpacity="0.22" strokeWidth="1.5" />
        <path d="M22 18 H16 C16 24 19 26 22 26 M42 18 H48 C48 24 45 26 42 26" fill="none" stroke={H[4]} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="29" y="34" width="6" height="6" fill={H[4]} />
        <rect x="23" y="40" width="18" height="4" rx="2" fill={H[0]} />
      </>
    ),
  },
  'strength-ratio': {
    bg: H[1],
    render: () => (
      <>
        <line x1="14" y1="39" x2="50" y2="39" stroke="var(--sep)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M22 39 L32 16 L42 39 Z" fill={H[1]} opacity="0.35" />
        <circle cx="20" cy="24" r="6" fill={H[0]} />
        <circle cx="44" cy="20" r="8" fill={H[1]} />
        <line x1="20" y1="24" x2="44" y2="20" stroke="var(--label)" strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
  },
  bmi: {
    bg: H[2],
    render: () => (
      <>
        <rect x="14" y="12" width="36" height="32" rx="8" fill={H[2]} opacity="0.32" stroke={H[2]} strokeWidth="2" />
        <path d="M22 26 A10 10 0 0 1 42 26" fill="none" stroke="var(--label)" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="32" y1="26" x2="38" y2="20" stroke="#ef6c48" strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
  },
  bf: {
    bg: H[5],
    render: () => (
      <>
        <circle cx="32" cy="27" r="15" fill={H[5]} opacity="0.28" stroke={H[5]} strokeWidth="2" />
        <path d="M32 12 A15 15 0 0 1 47 27 L32 27 Z" fill={H[5]} />
        <circle cx="32" cy="27" r="4" fill="var(--surface)" />
      </>
    ),
  },
  ffmi: {
    bg: H[2],
    render: () => (
      <>
        <rect x="13" y="13" width="38" height="28" rx="7" fill={H[2]} opacity="0.25" />
        <path d="M18 34 L27 25 L34 29 L46 17" fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="46" cy="17" r="3" fill="#16a34a" />
      </>
    ),
  },
  cal: {
    bg: H[0],
    render: () => (
      <>
        <path d="M33 10 C35 18 29 21 29 27 C29 31 32 34 36 34 C40 34 42 30 40 26 C46 30 46 43 33 43 C21 43 18 33 22 24 C25 18 30 15 33 10 Z" fill={H[0]} stroke="#ea580c" strokeOpacity="0.4" strokeWidth="1.5" />
      </>
    ),
  },
  protein: {
    bg: H[3],
    render: () => (
      <>
        <rect x="20" y="16" width="24" height="28" rx="6" fill={H[3]} stroke="#1d4ed8" strokeOpacity="0.25" strokeWidth="1.5" />
        <rect x="24" y="10" width="16" height="6" rx="2.5" fill={H[1]} />
        <rect x="25" y="25" width="14" height="8" rx="2.5" fill="var(--surface)" opacity="0.85" />
      </>
    ),
  },
  water: {
    bg: H[3],
    render: () => (
      <>
        <path d="M32 10 C32 10 19 25 19 33 C19 40 24.8 45 32 45 C39.2 45 45 40 45 33 C45 25 32 10 32 10 Z" fill={H[3]} stroke="#0284c7" strokeOpacity="0.35" strokeWidth="1.5" />
        <path d="M26 33 C26 36.5 28.5 39 32 39" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
      </>
    ),
  },
  'caloric-pace': {
    bg: H[2],
    render: () => (
      <>
        <rect x="13" y="15" width="38" height="28" rx="7" fill={H[2]} opacity="0.3" stroke={H[2]} strokeWidth="1.8" />
        <line x1="13" y1="23" x2="51" y2="23" stroke={H[2]} strokeWidth="1.8" />
        <circle cx="24" cy="32" r="3" fill="#059669" />
        <path d="M31 32 H43" stroke="var(--label)" strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
  },
  'food-swap': {
    bg: H[4],
    render: () => (
      <>
        <circle cx="22" cy="24" r="9" fill={H[4]} />
        <circle cx="42" cy="32" r="9" fill={H[2]} />
        <path d="M33 17 H44 M41 14 L44 17 L41 20" fill="none" stroke="var(--label)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M31 39 H20 M23 36 L20 39 L23 42" fill="none" stroke="var(--label)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  'structural-balance': {
    bg: H[1],
    render: () => (
      <>
        <line x1="32" y1="14" x2="32" y2="42" stroke="var(--label)" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="14" y1="22" x2="50" y2="22" stroke="var(--label)" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="17" cy="31" r="6" fill={H[1]} />
        <circle cx="47" cy="31" r="6" fill={H[3]} />
      </>
    ),
  },
  'volume-tonnage': {
    bg: H[0],
    render: () => (
      <>
        <rect x="13" y="31" width="38" height="9" rx="3" fill={H[0]} />
        <rect x="17" y="21" width="30" height="9" rx="3" fill={H[4]} />
        <rect x="22" y="11" width="20" height="9" rx="3" fill={H[1]} />
      </>
    ),
  },
  whtr: {
    bg: H[2],
    render: () => (
      <>
        <rect x="14" y="18" width="36" height="18" rx="9" fill={H[2]} opacity="0.35" stroke={H[2]} strokeWidth="2" />
        <line x1="22" y1="18" x2="22" y2="26" stroke="var(--label)" strokeWidth="2" />
        <line x1="30" y1="18" x2="30" y2="29" stroke="var(--label)" strokeWidth="2" />
        <line x1="38" y1="18" x2="38" y2="26" stroke="var(--label)" strokeWidth="2" />
      </>
    ),
  },
  'creatine-dose': {
    bg: H[3],
    render: () => (
      <>
        <path d="M22 20 H42 L39 42 H25 Z" fill={H[3]} stroke="#0369a1" strokeOpacity="0.3" strokeWidth="1.5" />
        <path d="M40 24 L50 18" stroke="var(--label)" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="32" cy="15" r="3" fill={H[1]} />
      </>
    ),
  },
  'calorie-balance': {
    bg: H[4],
    render: () => (
      <>
        <rect x="13" y="28" width="8" height="14" rx="2.5" fill={H[2]} />
        <rect x="24" y="16" width="8" height="26" rx="2.5" fill={H[0]} />
        <rect x="35" y="24" width="8" height="18" rx="2.5" fill={H[4]} />
        <rect x="46" y="24" width="8" height="18" rx="2.5" fill={H[3]} />
        <line x1="11" y1="24" x2="55" y2="24" stroke="var(--label)" strokeDasharray="3 3" strokeWidth="1.5" />
      </>
    ),
  },
  'fasting-window': {
    bg: H[1],
    render: () => (
      <>
        <circle cx="32" cy="27" r="15" fill="none" stroke="var(--sep)" strokeWidth="4" />
        <path d="M32 12 A15 15 0 1 1 19 35" fill="none" stroke={H[1]} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M32 20 V27 L37 30" fill="none" stroke="var(--label)" strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
  },
  'hr-zones': {
    bg: H[5],
    render: () => (
      <>
        <path d="M32 42 C22 34 15 28 15 21 C15 16 19 12 24 12 C27.5 12 30.5 14 32 16.5 C33.5 14 36.5 12 40 12 C45 12 49 16 49 21 C49 28 42 34 32 42 Z" fill={H[5]} />
        <path d="M21 26 H27 L29.5 21 L33 30 L35.5 26 H43" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  'caffeine-cutoff': {
    bg: H[4],
    render: () => (
      <>
        <rect x="17" y="18" width="24" height="22" rx="5" fill={H[4]} stroke="#78350f" strokeOpacity="0.28" strokeWidth="1.5" />
        <path d="M41 22 H46 C48.5 22 48.5 32 46 32 H41" fill="none" stroke={H[4]} strokeWidth="2.8" />
        <path d="M25 14 C25 11 27 11 27 8 M32 14 C32 11 34 11 34 8" fill="none" stroke="var(--label-2)" strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
  },
  'sleep-cycles': {
    bg: H[1],
    render: () => (
      <>
        <path d="M37 13 A14 14 0 1 0 47 34 A11 11 0 1 1 37 13 Z" fill={H[1]} />
        <circle cx="44" cy="17" r="2.2" fill={H[4]} />
        <circle cx="49" cy="24" r="1.5" fill={H[4]} />
      </>
    ),
  },
  'bar-dumbbell': {
    bg: H[0],
    render: () => (
      <>
        <rect x="12" y="18" width="16" height="4" rx="2" fill="var(--label)" />
        <rect x="10" y="14" width="4" height="12" rx="1.5" fill={H[0]} />
        <rect x="26" y="14" width="4" height="12" rx="1.5" fill={H[0]} />
        <rect x="36" y="34" width="16" height="4" rx="2" fill="var(--label)" />
        <rect x="34" y="30" width="4" height="12" rx="1.5" fill={H[3]} />
        <rect x="50" y="30" width="4" height="12" rx="1.5" fill={H[3]} />
        <path d="M36 16 L44 22 L38 22" fill="none" stroke="var(--label-2)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  'rest-timer': {
    bg: H[3],
    render: () => (
      <>
        <circle cx="32" cy="29" r="14" fill={H[3]} opacity="0.28" stroke={H[3]} strokeWidth="2.2" />
        <rect x="28" y="10" width="8" height="3.5" rx="1.5" fill="var(--label)" />
        <path d="M32 21 V29 L38 32" fill="none" stroke="var(--label)" strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
  },
  'workout-burn': {
    bg: H[0],
    render: () => (
      <>
        <path d="M32 10 C36 17 44 22 44 31 A12 12 0 1 1 20 31 C20 24 25 19 28 15 C28 19 31 20 32 10 Z" fill={H[0]} />
        <path d="M32 24 C34 28 37 30 37 34 A5 5 0 1 1 27 34 C27 30 30 28 32 24 Z" fill={H[4]} />
      </>
    ),
  },
  'pace-predictor': {
    bg: H[2],
    render: () => (
      <>
        <path d="M14 38 L25 26 L34 31 L48 15" fill="none" stroke={H[2]} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="48" cy="15" r="3.5" fill="#16a34a" />
        <line x1="14" y1="42" x2="50" y2="42" stroke="var(--sep)" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  'steps-distance': {
    bg: H[2],
    render: () => (
      <>
        <ellipse cx="23" cy="22" rx="5" ry="9" transform="rotate(-12 23 22)" fill={H[2]} />
        <ellipse cx="41" cy="31" rx="5" ry="9" transform="rotate(12 41 31)" fill={H[3]} />
      </>
    ),
  },
  'protein-cost': {
    bg: H[4],
    render: () => (
      <>
        <rect x="13" y="15" width="38" height="24" rx="6" fill={H[4]} opacity="0.35" stroke={H[4]} strokeWidth="2" />
        <circle cx="32" cy="27" r="6" fill={H[2]} />
        <circle cx="20" cy="27" r="2" fill="var(--label)" />
        <circle cx="44" cy="27" r="2" fill="var(--label)" />
      </>
    ),
  },
  'meal-protein-split': {
    bg: H[3],
    render: () => (
      <>
        <circle cx="32" cy="27" r="15" fill={H[3]} opacity="0.28" stroke={H[3]} strokeWidth="2" />
        <line x1="32" y1="12" x2="32" y2="42" stroke="var(--surface)" strokeWidth="2.5" />
        <line x1="17" y1="27" x2="47" y2="27" stroke="var(--surface)" strokeWidth="2.5" />
      </>
    ),
  },
  electrolytes: {
    bg: H[3],
    render: () => (
      <>
        <path d="M32 10 C32 10 19 25 19 33 A13 13 0 0 0 45 33 C45 25 32 10 32 10 Z" fill={H[3]} opacity="0.4" />
        <path d="M34 18 L26 30 H32 L30 40 L39 27 H33 Z" fill="#f59e0b" />
      </>
    ),
  },
  'glp1-protein': {
    bg: H[1],
    render: () => (
      <>
        <path d="M32 11 L46 17 V28 C46 36 39.5 41.5 32 44 C24.5 41.5 18 36 18 28 V17 Z" fill={H[1]} opacity="0.35" stroke={H[1]} strokeWidth="2" />
        <path d="M26 27 L30 31 L39 22" fill="none" stroke="var(--label)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  'sleep-need': {
    bg: H[1],
    render: () => (
      <>
        <rect x="13" y="25" width="38" height="14" rx="4" fill={H[1]} opacity="0.35" />
        <rect x="17" y="19" width="13" height="8" rx="3" fill={H[3]} />
        <path d="M40 13 H47 L40 20 H47" fill="none" stroke="var(--label)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  'cycle-training': {
    bg: H[5],
    render: () => (
      <>
        <circle cx="32" cy="27" r="14" fill="none" stroke={H[5]} strokeWidth="3.5" strokeDasharray="24 8" />
        <circle cx="32" cy="27" r="5" fill={H[5]} />
      </>
    ),
  },
}

export default function ToolArt({ id, size, width = 50, height = 50, className = '' }) {
  const uid = useId().replace(/:/g, '')
  const shadowId = `ta-sh-${uid}`
  const entry = ART_MAP[id] || ART_MAP.rm
  const theme = TILE_THEMES[id] || TILE_THEMES.rm
  const boxSize = size ?? Math.min(width, height)

  return (
    <div
      style={{
        width: boxSize,
        height: boxSize,
        background: theme.tile,
        boxShadow: `0 6px 14px -3px ${theme.glow}, inset 0 1.5px 0 rgba(255,255,255,0.85), inset 0 -2px 0 rgba(0,0,0,0.08)`,
      }}
      className={`relative grid aspect-square shrink-0 place-items-center rounded-2xl border border-white/60 transition-transform duration-200 group-hover:scale-105 dark:border-white/20 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 54"
        preserveAspectRatio="xMidYMid meet"
        className="h-[72%] w-[72%] overflow-visible"
      >
        <defs>
          <filter id={shadowId} x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#000000" floodOpacity="0.18" />
          </filter>
        </defs>
        <g filter={`url(#${shadowId})`}>
          {entry.render()}
        </g>
      </svg>
    </div>
  )
}
