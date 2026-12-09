import { useId } from 'react'

export const FOLDER_HUES = [
  '#F3C7B1',
  '#A78BDA',
  '#A8C99E',
  '#9CC2E8',
  '#E8CF98',
  '#E6A4B9',
]

const TONE_STYLES = {
  neutral: {
    backTint: 'var(--surface-2)',
    frontTint: 'transparent',
    rimGlow: 'rgba(255,255,255,0.22)',
    dot: 'var(--label-2)',
  },
  amber: {
    backTint: 'rgba(245, 158, 11, 0.14)',
    frontTint: 'rgba(245, 158, 11, 0.05)',
    rimGlow: 'rgba(251, 191, 36, 0.32)',
    dot: '#f59e0b',
  },
  emerald: {
    backTint: 'rgba(16, 185, 129, 0.14)',
    frontTint: 'rgba(16, 185, 129, 0.05)',
    rimGlow: 'rgba(52, 211, 153, 0.30)',
    dot: '#10b981',
  },
  blue: {
    backTint: 'rgba(21, 93, 252, 0.14)',
    frontTint: 'rgba(21, 93, 252, 0.05)',
    rimGlow: 'rgba(59, 130, 246, 0.30)',
    dot: '#155dfc',
  },
}

/**
 * Folder silhouette SVG path matching GymMane's `_folderPath`.
 * Drawn in a 200x100 normalized viewBox with preserveAspectRatio="none"
 * so the tab curve and rounded corners scale cleanly at any card width.
 */
function folderPath({ tabLeft, tab = 12, w = 200, h = 100, r = 16 }) {
  const split = w * 0.48
  if (tabLeft) {
    return [
      `M 0 ${r}`,
      `Q 0 0 ${r} 0`,
      `L ${split - 10} 0`,
      `C ${split + 2} 0 ${split + 4} ${tab} ${split + 18} ${tab}`,
      `L ${w - r} ${tab}`,
      `Q ${w} ${tab} ${w} ${tab + r}`,
      `L ${w} ${h - r - 2}`,
      `Q ${w} ${h} ${w - r - 2} ${h}`,
      `L ${r + 2} ${h}`,
      `Q 0 ${h} 0 ${h - r - 2}`,
      'Z',
    ].join(' ')
  }
  return [
    `M 0 ${tab + r}`,
    `Q 0 ${tab} ${r} ${tab}`,
    `L ${w - split - 18} ${tab}`,
    `C ${w - split - 4} ${tab} ${w - split - 2} 0 ${w - split + 10} 0`,
    `L ${w - r} 0`,
    `Q ${w} 0 ${w} ${r}`,
    `L ${w} ${h - r - 2}`,
    `Q ${w} ${h} ${w - r - 2} ${h}`,
    `L ${r + 2} ${h}`,
    `Q 0 ${h} 0 ${h - r - 2}`,
    'Z',
  ].join(' ')
}

/** Top rim highlight stroke path for the front flap */
function frontTopRimPath({ tabLeft = false, tab = 13, w = 200, r = 16 }) {
  const split = w * 0.48
  if (tabLeft) {
    return [
      `M 1 ${r}`,
      `Q 1 1 ${r} 1`,
      `L ${split - 10} 1`,
      `C ${split + 2} 1 ${split + 4} ${tab + 1} ${split + 18} ${tab + 1}`,
      `L ${w - r} ${tab + 1}`,
      `Q ${w - 1} ${tab + 1} ${w - 1} ${tab + r}`,
    ].join(' ')
  }
  return [
    `M 1 ${tab + r}`,
    `Q 1 ${tab + 1} ${r} ${tab + 1}`,
    `L ${w - split - 18} ${tab + 1}`,
    `C ${w - split - 4} ${tab + 1} ${w - split - 2} 1 ${w - split + 10} 1`,
    `L ${w - r} 1`,
    `Q ${w - 1} 1 ${w - 1} ${r}`,
  ].join(' ')
}

export function HomeFolder({ title, detail, peek, onTap, badge, tone = 'neutral', className = '' }) {
  const uid = useId().replace(/:/g, '')
  const backGradId = `hf-back-${uid}`
  const frontGradId = `hf-front-${uid}`
  const tintGradId = `hf-tint-${uid}`
  const shadowId = `hf-sh-${uid}`
  const palette = TONE_STYLES[tone] || TONE_STYLES.neutral

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label={detail ? `${title} — ${detail}` : title}
      className={`group relative isolate block h-[156px] w-full cursor-pointer select-none border-0 bg-transparent p-0 text-start transition-transform duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${className}`}
    >
      {/* 1. Back folder pocket (strictly behind peek items) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[24px] z-0">
        <svg
          viewBox="0 0 200 132"
          preserveAspectRatio="none"
          className="h-full w-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.08)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={backGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--surface-2)" />
              <stop offset="100%" stopColor="var(--bg)" stopOpacity="0.92" />
            </linearGradient>
          </defs>
          <path
            d={folderPath({ tabLeft: false, tab: 12, w: 200, h: 132, r: 16 })}
            fill={`url(#${backGradId})`}
          />
          <path
            d={folderPath({ tabLeft: false, tab: 12, w: 200, h: 132, r: 16 })}
            fill={palette.backTint}
            stroke="var(--sep)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* 2. Peek slot — isolated in z-10 so ALL icons/images stay tucked BEHIND the z-20 front flap */}
      <div className="pointer-events-none absolute inset-x-0 top-[20px] z-10 isolate h-[68px] overflow-visible transition-transform duration-200 ease-out group-hover:-translate-y-1.5">
        {peek}
      </div>

      {/* 3. Front folder flap (strictly in front of peek items, casting realistic pocket shadow) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[60px] z-20">
        <svg
          viewBox="0 0 200 96"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={frontGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--surface)" />
              <stop offset="100%" stopColor="var(--surface-2)" />
            </linearGradient>
            <linearGradient id={tintGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={palette.frontTint} />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
            <filter id={shadowId} x="-8%" y="-24%" width="116%" height="148%">
              <feDropShadow dx="0" dy="-3" stdDeviation="4.5" floodColor="#000000" floodOpacity="0.22" />
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.08" />
            </filter>
          </defs>
          <path
            d={folderPath({ tabLeft: false, tab: 13, w: 200, h: 96, r: 16 })}
            fill={`url(#${frontGradId})`}
            filter={`url(#${shadowId})`}
          />
          <path
            d={folderPath({ tabLeft: false, tab: 13, w: 200, h: 96, r: 16 })}
            fill={`url(#${tintGradId})`}
            stroke="var(--sep)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={frontTopRimPath({ tabLeft: false, tab: 13, w: 200, r: 16 })}
            fill="none"
            stroke={palette.rimGlow}
            strokeWidth="1.4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col justify-between px-3.5 pb-3 pt-[24px]">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-[14.5px] font-extrabold leading-tight tracking-tight text-[var(--label)]">
              {title}
            </span>
            {badge ? <span className="shrink-0">{badge}</span> : null}
          </div>
          {detail ? (
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[11px] font-semibold leading-tight text-[var(--label-2)]">
                {detail}
              </span>
              <span
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--surface-2)]/80 text-[var(--label-2)] transition-transform duration-200 group-hover:-translate-x-0.5"
                aria-hidden="true"
              >
                <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9.5 3.5 5 8l4.5 4.5" />
                </svg>
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </button>
  )
}

export function FolderFan({ children, cardWidth = 46, cardHeight = 52 }) {
  const items = Array.isArray(children) ? children : [children]
  const configs3 = [
    { x: -30, y: 10, rot: -14, z: 1 },
    { x: 0, y: 2, rot: 0, z: 3 },
    { x: 30, y: 10, rot: 14, z: 2 },
  ]
  const configs5 = [
    { x: -46, y: 13, rot: -16, z: 1 },
    { x: -23, y: 5, rot: -8, z: 2 },
    { x: 0, y: 1, rot: 0, z: 5 },
    { x: 23, y: 5, rot: 8, z: 3 },
    { x: 46, y: 13, rot: 16, z: 1 },
  ]
  const configs7 = [
    { x: -66, y: 15, rot: -16, z: 1 },
    { x: -44, y: 8, rot: -11, z: 2 },
    { x: -22, y: 3, rot: -5, z: 3 },
    { x: 0, y: 0, rot: 0, z: 6 },
    { x: 22, y: 3, rot: 5, z: 4 },
    { x: 44, y: 8, rot: 11, z: 2 },
    { x: 66, y: 15, rot: 16, z: 1 },
  ]
  const configs = items.length > 5 ? configs7 : items.length > 3 ? configs5 : configs3
  const visible = items.slice(0, configs.length)

  return (
    <div className="relative flex h-full w-full items-start justify-center">
      {visible.map((child, idx) => {
        const c = configs[idx] || configs[Math.floor(configs.length / 2)]
        return (
          <div
            key={idx}
            style={{
              width: cardWidth,
              height: cardHeight,
              transform: `translate(${c.x}px, ${c.y}px) rotate(${c.rot}deg)`,
              zIndex: c.z,
            }}
            className="absolute top-0 transition-transform duration-200 ease-out"
          >
            {child}
          </div>
        )
      })}
    </div>
  )
}

export function ToolsPeek() {
  const cards = [
    {
      bg: 'linear-gradient(180deg, #ffe4e6 0%, #fecdd3 100%)',
      darkRing: 'rgba(225, 29, 72, 0.25)',
      color: '#e11d48',
      icon: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v18M5 8h14M7 13h10M9 18h6" />
        </svg>
      ),
    },
    {
      bg: 'linear-gradient(180deg, #e0f2fe 0%, #bae6fd 100%)',
      darkRing: 'rgba(2, 132, 199, 0.25)',
      color: '#0284c7',
      icon: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
          <path d="M12 2.7c-3.5 4.2-6 7.5-6 11a6 6 0 0 0 12 0c0-3.5-2.5-6.8-6-11Z" />
        </svg>
      ),
    },
    {
      bg: 'linear-gradient(180deg, #ffedd5 0%, #fed7aa 100%)',
      darkRing: 'rgba(239, 108, 72, 0.28)',
      color: '#ea580c',
      icon: (
        <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="currentColor" aria-hidden="true">
          <path d="M13.5 2.3c.4 2.7-.8 4.4-2.2 5.9-1.2 1.3-2.3 2.6-2.3 4.5a3 3 0 0 0 6 0c0-1-.4-1.9-1.1-2.7 2.4.8 4.1 3.1 4.1 5.8a6 6 0 1 1-12 0c0-3.5 2.2-6.1 4.3-8.4 1.3-1.4 2.5-2.8 3.2-5.1Z" />
        </svg>
      ),
    },
    {
      bg: 'linear-gradient(180deg, #fef3c7 0%, #fde68a 100%)',
      darkRing: 'rgba(217, 119, 6, 0.28)',
      color: '#b45309',
      icon: (
        <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
          <circle cx="12" cy="7" r="3.2" />
          <circle cx="7" cy="15.5" r="3.2" />
          <circle cx="17" cy="15.5" r="3.2" />
        </svg>
      ),
    },
    {
      bg: 'linear-gradient(180deg, #d1fae5 0%, #a7f3d0 100%)',
      darkRing: 'rgba(5, 150, 105, 0.25)',
      color: '#059669',
      icon: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20.5s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10.5c0 5.5-7 10-7 10Z" />
        </svg>
      ),
    },
    {
      bg: 'linear-gradient(180deg, #f3e8ff 0%, #e9d5ff 100%)',
      darkRing: 'rgba(124, 58, 237, 0.25)',
      color: '#7c3aed',
      icon: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="13" r="7" />
          <path d="M12 10v3l2 1.5M9.5 3h5" />
        </svg>
      ),
    },
    {
      bg: 'linear-gradient(180deg, #e0e7ff 0%, #c7d2fe 100%)',
      darkRing: 'rgba(79, 70, 229, 0.25)',
      color: '#4338ca',
      icon: (
        <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6.5 7.5v9M17.5 7.5v9M3.5 9.5v5M20.5 9.5v5M6.5 12h11" />
        </svg>
      ),
    },
  ]

  return (
    <FolderFan cardWidth={40} cardHeight={48}>
      {cards.map((card, i) => (
        <div
          key={i}
          style={{
            background: card.bg,
            color: card.color,
            boxShadow: `0 4px 10px rgba(0,0,0,0.14), inset 0 1px 0 rgba(255,255,255,0.75)`,
            borderColor: card.darkRing,
          }}
          className="flex h-full w-full items-start justify-center rounded-xl border pt-2.5"
        >
          {card.icon}
        </div>
      ))}
    </FolderFan>
  )
}

const NUTRITION_PEEK_ITEMS = [
  { src: '/img/peek-yogurt.webp', leftPct: 14, h: 38, rot: -10, aspect: 1.03, lift: -2 },
  { src: '/img/peek-protein.webp', leftPct: 27, h: 48, rot: -4, aspect: 0.68, lift: 5 },
  { src: '/img/peek-water.webp', leftPct: 40, h: 56, rot: 4, aspect: 0.42, lift: 9 },
  { src: '/img/peek-pan.webp', leftPct: 52, h: 40, rot: -6, aspect: 1.17, lift: 1 },
  { src: '/img/peek-shake.webp', leftPct: 65, h: 54, rot: 6, aspect: 0.54, lift: 5 },
  { src: '/img/peek-can.webp', leftPct: 78, h: 46, rot: -10, aspect: 0.71, lift: 0 },
  { src: '/img/peek-choco.webp', leftPct: 88, h: 42, rot: 12, aspect: 0.84, lift: -2 },
]

export function NutritionPeek() {
  return (
    <div className="relative h-full w-full overflow-visible" aria-hidden="true">
      {NUTRITION_PEEK_ITEMS.map(item => {
        const w = Math.round(item.h * item.aspect)
        const top = Math.round(36 - item.h * 0.55 - item.lift)
        return (
          <img
            key={item.src}
            src={item.src}
            alt=""
            width={w}
            height={item.h}
            loading="lazy"
            decoding="async"
            style={{
              left: `${item.leftPct}%`,
              top,
              width: w,
              height: item.h,
              transform: `translateX(-50%) rotate(${item.rot}deg)`,
            }}
            className="pointer-events-none absolute object-contain drop-shadow-sm"
          />
        )
      })}
    </div>
  )
}

export default HomeFolder
