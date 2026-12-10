import { useEffect, useId, useRef, useState } from 'react'
import './home-folder-peek.css'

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
  indigo: {
    backTint: 'rgba(99, 102, 241, 0.17)',
    frontTint: 'rgba(99, 102, 241, 0.06)',
    rimGlow: 'rgba(129, 140, 248, 0.35)',
  },
  rose: {
    backTint: 'rgba(244, 63, 94, 0.15)',
    frontTint: 'rgba(244, 63, 94, 0.05)',
    rimGlow: 'rgba(251, 113, 133, 0.32)',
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
      `L ${w} ${h - r}`,
      `Q ${w} ${h} ${w - r} ${h}`,
      `L ${r} ${h}`,
      `Q 0 ${h} 0 ${h - r}`,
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
    `L ${w} ${h - r}`,
    `Q ${w} ${h} ${w - r} ${h}`,
    `L ${r} ${h}`,
    `Q 0 ${h} 0 ${h - r}`,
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

export function HomeFolder({ title, detail, peek, onTap, tone = 'neutral', className = '' }) {
  const uid = useId().replace(/:/g, '')
  const btnRef = useRef(null)
  const [boxWidth, setBoxWidth] = useState(200)

  useEffect(() => {
    const el = btnRef.current
    if (!el) return undefined
    const syncWidth = () => {
      const next = Math.round(el.getBoundingClientRect().width)
      if (next > 0) setBoxWidth(prev => (prev === next ? prev : next))
    }
    syncWidth()
    if (typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(syncWidth)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const backGradId = `hf-back-${uid}`
  const frontGradId = `hf-front-${uid}`
  const tintGradId = `hf-tint-${uid}`
  const shadowId = `hf-sh-${uid}`
  const palette = TONE_STYLES[tone] || TONE_STYLES.neutral

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onTap}
      aria-label={detail ? `${title} - ${detail}` : title}
      className={`group relative isolate block h-[156px] w-full cursor-pointer select-none border-0 bg-transparent p-0 text-start transition-transform duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 motion-reduce:transform-none motion-reduce:transition-none ${className}`}
    >
      {/* 1. Back folder pocket (strictly behind peek items) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[24px] z-0">
        <svg
          viewBox={`0 0 ${boxWidth} 132`}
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
            d={folderPath({ tabLeft: false, tab: 12, w: boxWidth, h: 132, r: 16 })}
            fill={`url(#${backGradId})`}
          />
          <path
            d={folderPath({ tabLeft: false, tab: 12, w: boxWidth, h: 132, r: 16 })}
            fill={palette.backTint}
            stroke="var(--sep)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* 2. Peek slot — isolated in z-10 so ALL icons/images stay tucked BEHIND the z-20 front flap */}
      <div aria-hidden="true" className="home-folder-peek pointer-events-none absolute inset-x-0 top-[20px] z-10 isolate h-[68px] overflow-visible transition-transform duration-200 ease-out group-hover:-translate-y-1.5 motion-reduce:transform-none motion-reduce:transition-none">
        {peek}
      </div>

      {/* 3. Front folder flap (strictly in front of peek items, casting realistic pocket shadow) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[60px] z-20">
        <svg
          viewBox={`0 0 ${boxWidth} 96`}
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
            d={folderPath({ tabLeft: false, tab: 13, w: boxWidth, h: 96, r: 16 })}
            fill={`url(#${frontGradId})`}
            filter={`url(#${shadowId})`}
          />
          <path
            d={folderPath({ tabLeft: false, tab: 13, w: boxWidth, h: 96, r: 16 })}
            fill={`url(#${tintGradId})`}
            stroke="var(--sep)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={frontTopRimPath({ tabLeft: false, tab: 13, w: boxWidth, r: 16 })}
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
                <svg viewBox="0 0 16 16" className="h-3 w-3 ltr:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

export function HomeFolderImagePeek({ items, assetFolder, bottomPadding = 'pb-3', wide = false, className = '' }) {
  return (
    <div className={`home-folder-peek-grid h-full items-end px-[6%] ${bottomPadding} ${wide ? 'home-folder-peek-wide' : ''} ${className}`}>
      {items.map(({ name, lift, angle, featured, optional, imageClassName = '' }) => (
        <div key={name} className={`relative min-w-0 ${featured ? 'col-span-2 z-10' : ''} ${optional ? 'home-folder-peek-optional' : ''}`}>
          <img
            src={`/img/${assetFolder}/${name}.webp`}
            alt=""
            loading="lazy"
            decoding="async"
            style={{ bottom: lift, rotate: `${angle}deg` }}
            className={`home-folder-peek-image absolute left-1/2 max-w-none -translate-x-1/2 object-contain drop-shadow-sm ${featured ? 'home-folder-peek-featured' : ''} ${imageClassName}`}
          />
        </div>
      ))}
    </div>
  )
}

const NUTRITION_PEEK_ITEMS = [
  { src: '/img/peek-yogurt.webp', h: 38, rot: -10, aspect: 1.03, lift: -2 },
  { src: '/img/peek-protein.webp', h: 48, rot: -4, aspect: 0.68, lift: 5 },
  { src: '/img/peek-water.webp', h: 56, rot: 4, aspect: 0.42, lift: 9 },
  { src: '/img/peek-pan.webp', h: 40, rot: -6, aspect: 1.17, lift: 1 },
  { src: '/img/peek-shake.webp', h: 54, rot: 6, aspect: 0.54, lift: 5 },
  { src: '/img/peek-can.webp', h: 46, rot: -10, aspect: 0.71, lift: 0, optional: true },
  { src: '/img/peek-choco.webp', h: 42, rot: 12, aspect: 0.84, lift: -2 },
]

export function NutritionPeek() {
  return (
    <div dir="ltr" className="home-folder-peek-grid h-full px-[8%]" aria-hidden="true">
      {NUTRITION_PEEK_ITEMS.map(item => {
        const w = Math.round(item.h * item.aspect)
        const top = Math.round(36 - item.h * 0.55 - item.lift)
        return (
          <div key={item.src} className={`relative min-w-0 ${item.optional ? 'home-folder-peek-optional' : ''}`}>
            <img
              src={item.src}
              alt=""
              width={w}
              height={item.h}
              loading="lazy"
              decoding="async"
              style={{ top, width: w, height: item.h, rotate: `${item.rot}deg` }}
              className="home-folder-nutrition-image absolute left-1/2 max-w-none -translate-x-1/2 object-contain drop-shadow-sm"
            />
          </div>
        )
      })}
    </div>
  )
}

export default HomeFolder
