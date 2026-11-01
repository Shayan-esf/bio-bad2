import Icon from '@shared/ui/Icon.jsx'

export default function CustomSelect({ value, onChange, options = [], style, ...props }) {
  return (
    <div style={{ position: 'relative', width: '100%', ...style }}>
      <select
        value={value}
        onChange={onChange}
        style={{
          width: '100%',
          padding: '10px 14px 10px 36px',
          borderRadius: 12,
          background: 'var(--surface-2, var(--surface))',
          border: '1.5px solid var(--sep)',
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--label)',
          outline: 'none',
          appearance: 'none',
          WebkitAppearance: 'none',
          cursor: 'pointer',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        }}
        {...props}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} style={{ background: 'var(--surface)', color: 'var(--label)' }}>
            {opt.label}
          </option>
        ))}
      </select>
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: 12,
          transform: 'translateY(-50%)',
          pointerEvents: 'none',
          color: 'var(--label-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="chevronDown" size={13} />
      </div>
    </div>
  )
}
