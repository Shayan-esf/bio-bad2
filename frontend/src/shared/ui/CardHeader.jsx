import IllustratedIcon from './IllustratedIcon.jsx'
import Icon from './Icon.jsx'
import CardOpenButton from './CardOpenButton.jsx'
import { normalizeHeaderTone } from './PageHeader.jsx'
import './card-header.css'

/**
 * Core UI CardHeader — unified header primitive for dashboard & summary cards.
 *
 * Matches the reference visual language:
 * - Soft directional pastel wash at the card's start corner (RIGHT in RTL, LEFT in LTR).
 * - Frosted white glass squircle icon badge (`50×50`, rounded `17px`) with a tone-colored glyph.
 * - Crisp bold title paired with a short, single-line muted subtitle.
 * - Floating circular white open chevron (`CardOpenButton`) on the trailing edge (LEFT in RTL).
 *
 * @param {object} props
 * @param {React.ReactNode} props.title - Short, punchy card title
 * @param {React.ReactNode} [props.subtitle] - Concise single-line subtitle (e.g. "آخرین محاسبه در ۱۲:۴۵")
 * @param {string} [props.icon] - Icon glyph name from `@shared/ui/Icon`
 * @param {React.ReactNode} [props.iconNode] - Optional custom icon node instead of `icon`
 * @param {string} [props.tone='blue'] - Semantic tone ('blue' | 'amber' | 'peach' | 'mint' | 'emerald' | 'purple' | 'indigo' | 'cyan' | 'pink' | 'rose' | 'coffee' | 'slate' | 'neutral')
 * @param {'sm' | 'md'} [props.size='md'] - Squircle size ('md': 50px, 'sm': 42px)
 * @param {React.ReactNode} [props.badge] - Optional compact tag rendered beside the title
 * @param {React.ReactNode} [props.actions] - Optional extra controls rendered beside the open button
 * @param {() => void} [props.onOpen] - Handler for the circular open chevron button
 * @param {string} [props.openLabel] - Accessible label for the open button
 * @param {boolean} [props.showOpen] - Explicitly show/hide the open button (defaults to true when `onOpen` or `openLabel` is provided)
 * @param {object} [props.openButtonProps] - Extra props forwarded to `CardOpenButton`
 * @param {string} [props.className=''] - Extra classes for the header row
 * @param {object} [props.style] - Optional inline styles for the header row
 */
export default function CardHeader({
  title,
  subtitle,
  showSubtitle = false,
  icon,
  iconNode,
  tone = 'blue',
  size = 'md',
  badge,
  actions,
  onOpen,
  openLabel,
  showOpen,
  openButtonProps,
  className = '',
  style,
}) {
  const resolvedTone = normalizeHeaderTone(tone)
  const shouldShowOpen = showOpen ?? Boolean(onOpen || openLabel)
  const hasVisibleSubtitle = Boolean(showSubtitle && subtitle)
  const squircleClass = size === 'sm'
    ? 'card-header-squircle card-header-squircle--sm'
    : hasVisibleSubtitle
      ? 'card-header-squircle card-header-squircle--tall'
      : 'card-header-squircle'

  return (
    <div
      className={`card-header-core ${className}`.trim()}
      data-tone={resolvedTone}
      style={style}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1 text-start">
        {(iconNode || icon) && (
          <span className={squircleClass} aria-hidden="true">
            {iconNode || <IllustratedIcon name={icon} className="card-header-glyph" />}
          </span>
        )}
        <div className="min-w-0 flex-1 flex flex-col justify-center">
          <div className="flex items-center gap-1.5 min-w-0">
            <h3 className="card-header-title truncate min-w-0">{title}</h3>
            {badge && <span className="flex-none shrink-0">{badge}</span>}
          </div>
          {hasVisibleSubtitle && (
            <div className="card-header-sub truncate min-w-0">{subtitle}</div>
          )}
        </div>
      </div>

      {(actions || shouldShowOpen) && (
        <div className="flex items-center gap-1.5 flex-none shrink-0">
          {actions}
          {shouldShowOpen && (
            <CardOpenButton
              label={openLabel || (typeof title === 'string' ? title : '')}
              onClick={onOpen}
              className="card-header-open-btn"
              {...openButtonProps}
            />
          )}
        </div>
      )}
    </div>
  )
}
