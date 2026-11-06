import Icon from '@shared/ui/Icon.jsx'

export default function SheetShell({
  title,
  subtitle,
  icon,
  onClose,
  closeLabel = 'بستن',
  children,
  footer,
}) {
  return (
    <div className="sheet-shell">
      <div className="sheet-shell__head">
        {icon ? (
          <span className="sheet-shell__icon" aria-hidden="true">
            <Icon name={icon} size={18} />
          </span>
        ) : null}

        <div className="sheet-shell__titles">
          <h2 className="sheet-shell__title">{title}</h2>
          {subtitle ? <div className="sheet-shell__sub">{subtitle}</div> : null}
        </div>

        {onClose ? (
          <button type="button" onClick={onClose} className="sheet-shell__close" aria-label={closeLabel}>
            <Icon name="xmark" size={18} />
          </button>
        ) : null}
      </div>

      <div className="sheet-shell__body">{children}</div>

      {footer ? <div className="sheet-shell__foot">{footer}</div> : null}
    </div>
  )
}
