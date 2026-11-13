import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../lib/i18n/i18n.js'
import Icon from './Icon.jsx'
import CardIcon from './CardIcon.jsx'

/**
 * Unified, centralized PageHeader headline component across all views in the application.
 *
 * Implements:
 * 1. Sticky Navigation on Scroll (with frosted glass / backdrop blur and border-bottom on scroll).
 * 2. Icon Sizing (supports 'lg' [46px] by default for prominent prominence alongside 2-line title/sub).
 * 3. Mandatory Standard Actions:
 *    - Back button (showBack / onBack / backTo)
 *    - Info button (onInfo / infoTitle)
 *    - Share button (onShare / shareTitle)
 *    - Custom actions (actions)
 *
 * Layout:
 * - The icon squircle, title and subtitle hold the row's start (RIGHT in RTL, LEFT in LTR).
 * - Custom actions, Info and Share follow them, then the Back button closes the row on its end
 *   (LEFT in RTL, RIGHT in LTR).
 *
 * @param {object} props
 * @param {React.ReactNode} props.title - Main page title
 * @param {React.ReactNode} [props.subtitle] - Subtitle description
 * @param {React.ReactNode} [props.sub] - Alias for subtitle
 * @param {string} [props.icon] - Icon name (e.g. 'scale', 'dumbbell', 'apple', 'drop', 'coffee', 'moon')
 * @param {string} [props.iconColor='peach'] - Squircle color ('peach' | 'blue' | 'emerald' | 'purple' | 'mint' | 'amber' | 'cyan' | 'pink' | 'slate' | 'neutral')
 * @param {boolean} [props.iconSquircle=true] - Whether to render icon in a rounded squircle box
 * @param {'sm' | 'md' | 'lg'} [props.iconSize='lg'] - Squircle size ('sm': 32px, 'md': 40px, 'lg': 46px)
 * @param {boolean} [props.sticky=true] - Whether header remains fixed/sticky at the top during scroll
 * @param {boolean} [props.showBack=true] - Whether to display the back button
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
  icon,
  iconColor = 'peach',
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
  className = '',
}) {
  const nav = useNavigate()
  const resolvedSub = subtitle || sub
  const [isScrolled, setIsScrolled] = useState(false)

  // Track scroll state to add elevated border and background opacity when scrolled
  useEffect(() => {
    if (!sticky) return
    const handleScroll = () => {
      const offset = window.scrollY || document.documentElement.scrollTop || 0
      setIsScrolled(offset > 10)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [sticky])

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
    <div className={`page-header flex items-center justify-between gap-2 sm:gap-3 w-full my-0 ${className}`}>
      {/* Title & Icon Group: at the row's start (RIGHT in RTL) */}
      <div className="page-header-title-group flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        {icon && (
          iconSquircle ? (
            <CardIcon
              name={icon}
              tone={iconColor}
              size={iconSize}
              className="!w-9 !h-9 sm:!w-[46px] sm:!h-[46px] !text-[19px] sm:!text-[25px] !rounded-[11px] sm:!rounded-[14px]"
            />
          ) : (
            <span className="flex-none shrink-0 text-[var(--label-2)] flex items-center justify-center">
              <Icon name={icon} style={{ fontSize: iconSize === 'lg' ? 26 : 22 }} />
            </span>
          )
        )}

        <div className="min-w-0 flex-1 text-start">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <h1 className="text-[15px] sm:text-xl md:text-2xl font-black text-[var(--label)] m-0 truncate tracking-tight leading-tight min-w-0">
              {title}
            </h1>
            {badge && <span className="flex-none shrink-0">{badge}</span>}
          </div>
          {resolvedSub && (
            <div className="sub text-[11px] sm:text-xs text-[var(--label-3)] mt-0.5 sm:mt-1 font-medium leading-relaxed truncate min-w-0">
              {resolvedSub}
            </div>
          )}
        </div>
      </div>

      {/* Standard Actions: Custom Actions, Info, and Share — on the row's end (LEFT in RTL) */}
      <div className="page-header-actions flex items-center gap-1 sm:gap-1.5 flex-none shrink-0">
        {/* 1. Custom page-specific actions (e.g. Sliders, Settings) */}
        {actions}

        {/* 2. Info Button */}
        {onInfo && (
          <button
            type="button"
            className="iconbtn page-header-info-btn"
            onClick={onInfo}
            aria-label={infoTitle || t('Info') || 'راهنما و اطلاعات'}
            title={infoTitle || t('Info') || 'راهنما و اطلاعات'}
          >
            <Icon name="info" style={{ fontSize: 14 }} />
          </button>
        )}

        {/* 3. Share Button */}
        {onShare && (
          <button
            type="button"
            className="iconbtn page-header-share-btn"
            onClick={onShare}
            aria-label={shareTitle || t('Share') || 'اشتراک‌گذاری'}
            title={shareTitle || t('Share') || 'اشتراک‌گذاری'}
          >
            <Icon name="share" style={{ fontSize: 14, transform: 'scaleX(-1)' }} />
          </button>
        )}
      </div>

      {/* Back Button: on the row's end (LEFT in RTL, RIGHT in LTR) */}
      {showBack && (
        <button
          type="button"
          className="iconbtn page-header-back-btn"
          onClick={handleBack}
          aria-label={backAriaLabel || t('Back')}
          title={backAriaLabel || t('Back')}
        >
          <Icon name="chevronRight" />
        </button>
      )}

      {children}
    </div>
  )

  if (sticky) {
    return (
      <div className={`page-header-sticky-wrapper ${isScrolled ? 'is-scrolled' : ''} mb-4`}>
        {headerContent}
      </div>
    )
  }

  return <div className="mb-4">{headerContent}</div>
}
