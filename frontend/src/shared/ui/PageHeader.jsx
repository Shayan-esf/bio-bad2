import { useEffect, useState } from 'react'
import RoutineIllustration, { ROUTINE_ILLUSTRATIONS } from './RoutineIllustration.jsx'
import IllustratedIcon from './IllustratedIcon.jsx'
import { useNavigate } from 'react-router-dom'
import { t } from '../lib/i18n/i18n.js'
import Icon from './Icon.jsx'
import './page-header.css'

/**
 * Resolves a page hero wallpaper filename (stored under `public/assets/page-heroes/`)
 * or passes through an absolute/data/http URL as-is.
 */
export function pageHeroAsset(name) {
  if (!name) return ''
  if (/^(https?:|data:|blob:|\/)/.test(name)) return name
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/'
  return `${base.replace(/\/$/, '')}/assets/page-heroes/${name}`
}

/**
 * Canonical tone keys supported by PageHeader and HeaderIconBadge.
 * Aliases (green, emerald, teal, orange, red) normalize to these tokens.
 */
export const PAGE_HEADER_TONES = [
  'blue',
  'amber',
  'peach',
  'mint',
  'purple',
  'indigo',
  'cyan',
  'pink',
  'rose',
  'coffee',
  'slate',
  'neutral',
]

const TONE_ALIASES = {
  green: 'mint',
  emerald: 'mint',
  teal: 'cyan',
  orange: 'peach',
  red: 'rose',
}

export function normalizeHeaderTone(tone = 'blue') {
  const key = String(tone || 'blue').toLowerCase()
  const mapped = TONE_ALIASES[key] || key
  return PAGE_HEADER_TONES.includes(mapped) ? mapped : 'blue'
}

/**
 * Core UI frosted-glass squircle icon badge used in PageHeader (and reusable across
 * section headers / hero cards). Renders a luminous white glass squircle with a crisp
 * rim and a tone-colored icon glyph floating inside.
 */
export function HeaderIconBadge({
  name,
  tone = 'blue',
  size = 'lg',
  className = '',
  style,
  ...rest
}) {
  if (!name) return null
  const resolvedTone = normalizeHeaderTone(tone)
  const sizeClass =
    size === 'sm'
      ? 'page-header-icon-badge--sm'
      : size === 'md'
        ? 'page-header-icon-badge--md'
        : 'page-header-icon-badge--lg'

  return (
    <span
      className={`page-header-icon-badge ${sizeClass} ${className}`.trim()}
      data-tone={resolvedTone}
      style={style}
      aria-hidden="true"
      {...rest}
    >
      {className.includes('plan-day-icon') && ROUTINE_ILLUSTRATIONS.includes(name) ? <RoutineIllustration name={name} size={25} /> : <IllustratedIcon name={name} className="page-header-icon-glyph" />}
    </span>
  )
}

/**
 * Unified, centralized core UI PageHeader component across all views in the application.
 *
 * Visual language:
 * 1. Soft directional atmospheric glow behind the start edge (RIGHT in RTL, LEFT in LTR),
 *    matched to the page's semantic tone and fading smoothly into the page background.
 * 2. Frosted-glass white squircle icon badge (`HeaderIconBadge`) with a crisp highlight rim
 *    and luminous tone-colored icon glyph.
 * 3. Bold high-contrast title paired with a concise, single-line muted subtitle.
 * 4. Circular floating white action & back buttons on the trailing edge (LEFT in RTL).
 *
 * @param {object} props
 * @param {React.ReactNode} props.title - Main page title (short & punchy)
 * @param {React.ReactNode} [props.subtitle] - Concise subtitle (1 short line)
 * @param {React.ReactNode} [props.sub] - Alias for subtitle
 * @param {string} [props.icon] - Icon name (e.g. 'thermometer', 'heart', 'moon', 'scale', 'dumbbell')
 * @param {string} [props.iconColor='blue'] - Semantic tone ('blue' | 'amber' | 'peach' | 'mint' | 'emerald' | 'purple' | 'indigo' | 'cyan' | 'pink' | 'rose' | 'coffee' | 'slate' | 'neutral')
 * @param {boolean} [props.iconSquircle=true] - Render icon inside the frosted squircle badge
 * @param {'sm' | 'md' | 'lg'} [props.iconSize='lg'] - Squircle size ('sm' | 'md' | 'lg')
 * @param {boolean} [props.sticky=true] - Whether header remains sticky at the top during scroll
 * @param {boolean} [props.showBack=true] - Whether to display the circular back button
 * @param {() => void} [props.onBack] - Custom back handler
 * @param {string} [props.backTo] - Fallback route if history back is not available
 * @param {string} [props.backAriaLabel] - Accessible label for back button
 * @param {() => void} [props.onShare] - Optional handler for contextual page sharing
 * @param {string} [props.shareTitle] - Tooltip/aria-label for share button
 * @param {() => void} [props.onInfo] - Optional handler for contextual science/metric modal
 * @param {string} [props.infoTitle] - Tooltip/aria-label for info button
 * @param {React.ReactNode} [props.badge] - Optional badge or tag next to title
 * @param {React.ReactNode} [props.actions] - Optional action buttons placed beside the back button
 * @param {React.ReactNode} [props.children] - Additional elements
 * @param {string} [props.className=''] - Extra classes for header container
 */
export default function PageHeader({
  title,
  subtitle,
  sub,
  showSubtitle = false,
  icon,
  iconColor = 'blue',
  iconSquircle = true,
  iconSize = 'lg',
  sticky = true,
  showBack = true,
  onBack,
  backTo,
  backAriaLabel,
  onShare,
  shareTitle,
  onInfo,
  infoTitle,
  badge,
  actions,
  children,
  heroImage,
  className = '',
}) {
  const nav = useNavigate()
  const resolvedSub = showSubtitle ? (subtitle || sub) : null
  const resolvedTone = normalizeHeaderTone(iconColor)
  const resolvedHeroSrc = pageHeroAsset(heroImage)
  const hasHero = Boolean(resolvedHeroSrc)
  const [scrollY, setScrollY] = useState(0)
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    if (!hasHero || typeof window === 'undefined') return undefined
    const onScroll = (e) => {
      const target = e?.target && e.target !== document && e.target !== window ? e.target : null
      const elScrollTop = target && typeof target.scrollTop === 'number' ? target.scrollTop : 0
      const winY = window.scrollY || document.documentElement?.scrollTop || 0
      const y = Math.max(winY, elScrollTop)
      const maxScroll = target && target.scrollHeight > target.clientHeight
        ? Math.max(1, target.scrollHeight - target.clientHeight)
        : Math.max(1, (document.documentElement?.scrollHeight || 1) - window.innerHeight)
      setScrollY(y)
      setScrollProgress(Math.max(0, Math.min(1, y / maxScroll)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })
    return () => window.removeEventListener('scroll', onScroll, { capture: true })
  }, [hasHero])

  const isPinned = hasHero && scrollY > 12

  const handleBack = () => {
    if (typeof onBack === 'function') {
      onBack()
      return
    }
    if (backTo) {
      nav(backTo)
      return
    }
    if (typeof window !== 'undefined' && window.history.length > 1) {
      nav(-1)
    } else {
      nav('/home')
    }
  }

  const headerContent = (
    <div className={`page-header flex items-center justify-between gap-2.5 sm:gap-3.5 w-full my-0 ${className}`.trim()}>
      {/* Title & Icon Group: at the row's start (RIGHT in RTL) */}
      <div className="page-header-title-group flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
        {icon && (
          iconSquircle ? (
            <HeaderIconBadge name={icon} tone={resolvedTone} size={iconSize} />
          ) : (
            <span className="flex-none shrink-0 text-[var(--label-2)] flex items-center justify-center">
              <Icon name={icon} style={{ fontSize: iconSize === 'lg' ? 26 : 22 }} />
            </span>
          )
        )}

        <div className="min-w-0 flex-1 text-start">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <h1
              className="page-header-title text-[18px] sm:text-[22px] font-black text-[var(--label)] m-0 truncate tracking-tight leading-[1.2] min-w-0"
            >
              {title}
            </h1>
            {badge && <span className="flex-none shrink-0">{badge}</span>}
          </div>
          {resolvedSub && (
            <div className="sub page-header-sub text-[11.5px] sm:text-[13px] text-[var(--label-3)] mt-0.5 font-medium leading-snug truncate min-w-0">
              {resolvedSub}
            </div>
          )}
        </div>
      </div>

      {/* Standard Actions & Back Button: on the row's end (LEFT in RTL, RIGHT in LTR) */}
      <div className="page-header-controls flex items-center gap-1.5 sm:gap-2 flex-none shrink-0">
        {(actions || onInfo || onShare) && (
          <div className="page-header-actions flex items-center gap-1.5 flex-none shrink-0">
            {actions}

            {onInfo && (
              <button
                type="button"
                className="iconbtn page-header-btn page-header-info-btn"
                onClick={onInfo}
                aria-label={infoTitle || t('Info') || 'راهنما و اطلاعات'}
                title={infoTitle || t('Info') || 'راهنما و اطلاعات'}
              >
                <Icon name="info" style={{ fontSize: 16 }} />
              </button>
            )}

            {onShare && (
              <button
                type="button"
                className="iconbtn page-header-btn page-header-share-btn"
                onClick={onShare}
                aria-label={shareTitle || t('Share') || 'اشتراک‌گذاری'}
                title={shareTitle || t('Share') || 'اشتراک‌گذاری'}
              >
                <Icon name="share" style={{ fontSize: 16, transform: 'scaleX(-1)' }} />
              </button>
            )}
          </div>
        )}

        {showBack && (
          <button
            type="button"
            className="iconbtn page-header-btn page-header-back-btn"
            onClick={handleBack}
            aria-label={backAriaLabel || t('Back')}
            title={backAriaLabel || t('Back')}
          >
            <Icon name="chevronLeft" style={{ fontSize: 18 }} />
          </button>
        )}
      </div>

      {children}
    </div>
  )

  const heroBackdrop = hasHero ? (
    <div aria-hidden="true" className="page-hero-backdrop">
      <img
        src={resolvedHeroSrc}
        alt=""
        className="page-hero-backdrop-img"
        loading="eager"
        decoding="async"
      />
      <div className="page-hero-backdrop-scrim" />
      <div className="page-hero-backdrop-fade" />
    </div>
  ) : null

  const heroSurface = hasHero ? (
    <div aria-hidden="true" className="page-header-hero-surface">
      <div className="page-header-hero-progress">
        <div
          className="page-header-hero-progress-fill"
          style={{
            width: `${Math.round(scrollProgress * 100)}%`,
            opacity: isPinned ? 0.72 : 0,
          }}
        />
      </div>
    </div>
  ) : null

  const shellClass = [
    'page-header-shell',
    sticky ? 'page-header-sticky-wrapper' : '',
    hasHero ? 'page-header-hero-mode' : '',
    'mb-4',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <>
      {heroBackdrop}
      <div
        className={shellClass}
        data-tone={resolvedTone}
        data-pinned={hasHero ? (isPinned ? 'true' : 'false') : undefined}
      >
        {heroSurface}
        {headerContent}
      </div>
    </>
  )
}
