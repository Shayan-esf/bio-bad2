import Icon from '@shared/ui/Icon.jsx'

export const toEnglishDigits = value => String(value ?? '')
  .replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
  .replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit))

export function Field({ label, hint, required, children, style }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6, ...style }}>
      <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--label-2)' }}>
        {label}
        {required && <span style={{ color: 'var(--red)', marginInlineStart: 3 }}>*</span>}
      </span>
      {children}
      {hint && <span style={{ fontSize: 10.5, color: 'var(--label-3)', lineHeight: 1.7 }}>{hint}</span>}
    </label>
  )
}

export function TextInput({ value, onChange, ...props }) {
  return (
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      className="ce-input"
      {...props}
    />
  )
}

export function TextArea({ value, onChange, rows = 4, ...props }) {
  return (
    <textarea
      rows={rows}
      value={value}
      onChange={e => onChange(e.target.value)}
      className="ce-input ce-textarea"
      {...props}
    />
  )
}

export function Select({ value, onChange, options = [], ...props }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} className="ce-input" {...props}>
      {options.map(option => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  )
}

export function SectionCard({ title, subtitle, icon, action, children, tone }) {
  return (
    <section className="ce-card">
      <header style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, minWidth: 0 }}>
          {icon && (
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: 11,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                background: tone ? `color-mix(in srgb, ${tone} 12%, transparent)` : 'var(--surface-2)',
                color: tone || 'var(--label-2)',
              }}
            >
              <Icon name={icon} size={17} />
            </span>
          )}
          <div style={{ minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 900, color: 'var(--label)' }}>{title}</h3>
            {subtitle && (
              <p style={{ margin: '3px 0 0', fontSize: 11, color: 'var(--label-3)', lineHeight: 1.7 }}>{subtitle}</p>
            )}
          </div>
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

export function PresetPills({ options, selected = [], onToggle }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {options.map(option => {
        const isOn = selected.includes(option)
        return (
          <button
            key={option}
            type="button"
            onClick={() => onToggle(option)}
            className={'ce-pill' + (isOn ? ' is-on' : '')}
          >
            {isOn ? '✓ ' : '+ '}
            {option}
          </button>
        )
      })}
    </div>
  )
}

export function ToggleRow({ label, hint, checked, onChange }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        padding: '12px 14px',
        borderRadius: 14,
        background: 'var(--surface-2)',
        border: '1px solid var(--sep)',
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label)' }}>{label}</div>
        {hint && <div style={{ fontSize: 10.5, color: 'var(--label-3)', marginTop: 3, lineHeight: 1.7 }}>{hint}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={'ce-switch' + (checked ? ' is-on' : '')}
      >
        <span className="ce-switch-knob" />
      </button>
    </div>
  )
}

export function EmptyState({ icon = 'plus', title, text, actionLabel, onAction }) {
  return (
    <div className="ce-empty">
      <div className="ce-empty-icon"><Icon name={icon} size={20} /></div>
      <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label)' }}>{title}</div>
      {text && <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4, lineHeight: 1.7 }}>{text}</div>}
      {actionLabel && (
        <button type="button" onClick={onAction} className="ce-btn ce-btn-soft" style={{ marginTop: 10 }}>
          <Icon name="plus" size={13} />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  )
}
