import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from './Icon.jsx'

/** Shared directional action button used by summary cards to open their detail view. */
export default function CardOpenButton({
  as: Component = 'button',
  label,
  onClick,
  title = label,
  iconName,
  iconSize,
  size = 'md',
  showLabel = false,
  className = '',
  ...buttonProps
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const icon = iconName || (isFa ? 'chevronLeft' : 'chevronRight')
  const sizeClass = size === 'sm' ? ' sm' : ''
  const labelClass = showLabel ? ' with-label' : ''
  const isButton = Component === 'button'

  return (
    <Component
      {...buttonProps}
      {...(isButton ? { type: 'button' } : {})}
      className={`card-circle-open-btn${sizeClass}${labelClass}${className ? ` ${className}` : ''}`}
      onClick={event => {
        event.stopPropagation()
        onClick?.(event)
      }}
      aria-label={label}
      title={title}
    >
      <span className={showLabel ? 'card-open-label' : 'sr-only'}>{label}</span>
      <Icon name={icon} size={iconSize} />
    </Component>
  )
}
