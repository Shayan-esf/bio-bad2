import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function MagicLinkCard({ config, handleToggle, handleFieldChange }) {
  return (
    <div
      className="card"
      style={{
        margin: 0,
        padding: 18,
        borderTop: '4px solid #f59e0b',
        background: config.magicLink?.enabled ? 'var(--surface)' : 'var(--surface-2)',
        opacity: config.magicLink?.enabled ? 1 : 0.75,
      }}
    >
      <div className="row between" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(245, 158, 11, 0.15)',
              color: '#f59e0b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="note" size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
              {config.magicLink?.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>ورود امن با یک کلیک از ایمیل</div>
          </div>
        </div>

        <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={!!config.magicLink?.enabled}
            onChange={() => handleToggle('magicLink')}
          />
          <span className="slider round" />
        </label>
      </div>

      <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
        {config.magicLink?.descFa}
      </p>

      <div style={{ borderTop: '1px solid var(--sep)', paddingTop: 12 }}>
        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          مدت زمان اعتبار لینک ارسالی (دقیقه)
        </label>
        <select
          value={config.magicLink?.ttlMinutes || 15}
          onChange={e => handleFieldChange('magicLink', 'ttlMinutes', Number(e.target.value))}
          disabled={!config.magicLink?.enabled}
          style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
        >
          <option value="10">۱۰ دقیقه</option>
          <option value="15">۱۵ دقیقه (پیش‌فرض)</option>
          <option value="30">۳۰ دقیقه</option>
        </select>
      </div>
    </div>
  )
}