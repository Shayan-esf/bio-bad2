import { useNavigate } from 'react-router-dom'
import { t } from '../../lib/i18n/i18n.js'
import Icon from './Icon.jsx'
import CardIcon from './CardIcon.jsx'

/**
 * Unified PageHeader component for consistent top-bar navigation & titles across views.
 *
 * In RTL (Persian):
 * - Title, icon squircle, and subtitle are aligned on the RIGHT (start of row).
 * - Back button (chevronLeft) and custom actions are aligned on the LEFT (end of row).
 *
 * @param {object} props
 * @param {React.ReactNode} props.title - Main page title
 * @param {React.ReactNode} [props.subtitle] - Subtitle description
 * @param {React.ReactNode} [props.sub] - Alias for subtitle
 * @param {string} [props.icon] - Icon name (e.g. 'scale', 'dumbbell', 'trophy')
 * @param {string} [props.iconColor='peach'] - Squircle color ('peach' | 'blue' | 'emerald' | 'purple' | 'mint' | 'pink' | 'slate' | 'neutral')
 * @param {boolean} [props.iconSquircle=true] - Whether to render icon in a rounded squircle box
 * @param {boolean} [props.showBack=true] - Whether to display the back button
 * @param {() => void} [props.onBack] - Custom back handler (defaults to history back or fallback)
 * @param {string} [props.backTo] - Fallback route if history back is not available
 * @param {string} [props.backAriaLabel] - Accessible label for back button
 * @param {React.ReactNode} [props.badge] - Optional badge or tag next to title
 * @param {React.ReactNode} [props.actions] - Optional trailing action buttons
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
  showBack = true,
  onBack,
  backTo,
  backAriaLabel,
  badge,
  actions,
  children,
  className = '',
}) {
  const nav = useNavigate()
  const resolvedSub = subtitle || sub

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

  return (
    <div className={`page-header hdr flex items-center justify-between gap-3 mb-4 w-full ${className}`}>
      {/* Title & Icon Group: Starts at the inline-start (RIGHT in RTL) */}
      <div className="page-header-title-group flex items-center gap-3 min-w-0 flex-1">
        {icon && (
          iconSquircle ? (
            <CardIcon name={icon} tone={iconColor} size="md" />
          ) : (
            <span className="flex-none shrink-0 text-[var(--label-2)] flex items-center justify-center">
              <Icon name={icon} style={{ fontSize: 22 }} />
            </span>
          )
        )}

        <div className="min-w-0 flex-1 text-start">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-black text-[var(--label)] m-0 truncate tracking-tight leading-tight">
              {title}
            </h1>
            {badge}
          </div>
          {resolvedSub && (
            <div className="sub text-xs text-[var(--label-3)] mt-1 font-medium leading-relaxed">
              {resolvedSub}
            </div>
          )}
        </div>
      </div>

      {/* Actions and Back Button Group: Positioned at the inline-end (LEFT in RTL) */}
      <div className="page-header-actions flex items-center gap-1.5 flex-none shrink-0">
        {actions}
        {showBack && (
          <button
            type="button"
            className="iconbtn page-header-back-btn"
            onClick={handleBack}
            aria-label={backAriaLabel || t('Back')}
            title={backAriaLabel || t('Back')}
          >
            <Icon name="chevronLeft" />
          </button>
        )}
      </div>

      {children}
    </div>
  )
}
