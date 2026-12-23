import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function Toggle({ on, onToggle, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      style={{
        width: 36,
        height: 21,
        borderRadius: 999,
        border: '1px solid ' + (on ? 'transparent' : 'var(--sep)'),
        background: on ? '#059669' : 'var(--surface-2)',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background 0.15s ease',
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 2,
          insetInlineStart: on ? 17 : 3,
          width: 15,
          height: 15,
          borderRadius: '50%',
          background: '#fff',
          transition: 'inset-inline-start 0.15s ease',
          boxShadow: '0 1px 2px rgba(0,0,0,0.25)',
        }}
      />
    </button>
  )
}

export function NumberInput({ value, onChange, min = 0, step = 1 }) {
  return (
    <input
      type="number"
      value={value}
      min={min}
      step={step}
      onChange={e => onChange(Number(e.target.value))}
      style={{
        width: 90,
        padding: '5px 10px',
        borderRadius: 8,
        border: '1px solid var(--sep)',
        background: 'var(--surface-2)',
        color: 'var(--label)',
        fontSize: 12,
        fontWeight: 800,
        textAlign: 'center',
      }}
    />
  )
}

export function StepperInput({ value = 0, onChange, min = 0, step = 1, presets = [3, 5, 10, 15, 20, 30, 50] }) {
  const current = Number(value) || 0
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          type="button"
          onClick={() => onChange(Math.max(min, current - step))}
          aria-label="کاهش سقف شاگرد"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface)',
            color: 'var(--label)',
            fontSize: 18,
            fontWeight: 900,
            cursor: 'pointer',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          –
        </button>
        <input
          type="number"
          value={current}
          min={min}
          step={step}
          onChange={e => onChange(Math.max(min, Number(e.target.value) || 0))}
          style={{
            width: 80,
            height: 36,
            padding: '0 8px',
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface)',
            color: 'var(--label)',
            fontSize: 14,
            fontWeight: 900,
            textAlign: 'center',
          }}
        />
        <button
          type="button"
          onClick={() => onChange(current + step)}
          aria-label="افزایش سقف شاگرد"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface)',
            color: 'var(--label)',
            fontSize: 18,
            fontWeight: 900,
            cursor: 'pointer',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          +
        </button>
        <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label-2)', marginInlineStart: 4 }}>
          شاگرد فعال
        </span>
      </div>

      {presets?.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: 'var(--label-3)', fontWeight: 700 }}>انتخاب سریع:</span>
          {presets.map(p => {
            const isSelected = current === p
            return (
              <button
                key={p}
                type="button"
                onClick={() => onChange(p)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 8,
                  border: '1px solid ' + (isSelected ? 'var(--brand-blue, #3b82f6)' : 'var(--sep)'),
                  background: isSelected ? 'var(--brand-blue, #3b82f6)' : 'var(--surface)',
                  color: isSelected ? '#ffffff' : 'var(--label)',
                  fontSize: 11.5,
                  fontWeight: 900,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {toPersianDigits(p)} شاگرد
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function SectionTitle({ icon, title }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
      <span style={{
        display: 'grid', placeItems: 'center',
        width: 30, height: 30, borderRadius: 10,
        background: 'var(--surface-2)', color: 'var(--label-2)',
      }}>
        <Icon name={icon} size={14} />
      </span>
      <span style={{ fontSize: 13, fontWeight: 900, color: 'var(--label)' }}>{title}</span>
    </div>
  )
}

const textFieldStyle = {
  flex: 1,
  minWidth: 0,
  padding: '5px 10px',
  borderRadius: 8,
  border: '1px solid var(--sep)',
  background: 'var(--surface-2)',
  color: 'var(--label)',
  fontSize: 12,
  fontWeight: 700,
  direction: 'rtl',
}

export function TextInput({ value, onChange, placeholder, style }) {
  return (
    <input
      type="text"
      value={value ?? ''}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{ ...textFieldStyle, ...style }}
    />
  )
}

export function StringListEditor({ title, items = [], onChange, placeholder }) {
  const list = Array.isArray(items) ? items : []
  const setAt = (i, v) => { const next = [...list]; next[i] = v; onChange(next) }
  const removeAt = i => onChange(list.filter((_, j) => j !== i))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
      <div style={{ fontSize: 11.5, fontWeight: 900, color: 'var(--label-2)' }}>{title}</div>
      {list.map((val, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <TextInput value={val} onChange={v => setAt(i, v)} placeholder={placeholder} />
          <button
            type="button"
            onClick={() => removeAt(i)}
            aria-label="حذف مورد"
            style={{
              width: 30, height: 30, flexShrink: 0, borderRadius: 8,
              border: '1px solid var(--sep)', background: 'var(--surface-2)',
              color: 'var(--label-3)', fontSize: 13, fontWeight: 900, cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...list, ''])}
        style={{
          alignSelf: 'flex-start', padding: '5px 12px', borderRadius: 8, border: 0,
          background: 'var(--acc)', color: 'var(--on-acc)',
          fontSize: 11.5, fontWeight: 900, cursor: 'pointer',
        }}
      >
        + افزودن مورد
      </button>
    </div>
  )
}

export function PriceRow({ label, baseKey, festivalKey, pricing, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--sep)' }}>
      <div style={{ flex: 1, fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--label-3)', marginBottom: 2 }}>قیمت پایه</div>
          <NumberInput
            value={pricing[baseKey] || 0}
            onChange={v => onChange({ ...pricing, [baseKey]: v })}
          />
        </div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--label-3)', marginBottom: 2 }}>قیمت جشنواره</div>
          <NumberInput
            value={pricing[festivalKey] || 0}
            onChange={v => onChange({ ...pricing, [festivalKey]: v })}
          />
        </div>
      </div>
    </div>
  )
}
