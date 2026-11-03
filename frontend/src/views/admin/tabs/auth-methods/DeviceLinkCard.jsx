import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function DeviceLinkCard({ config, handleToggle, handleFieldChange }) {
  return (
    <div
      className="card"
      style={{
        margin: 0,
        padding: 18,
        borderTop: '4px solid #8b5cf6',
        background: config.deviceLink?.enabled ? 'var(--surface)' : 'var(--surface-2)',
        opacity: config.deviceLink?.enabled ? 1 : 0.75,
      }}
    >
      <div className="row between" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(139, 92, 246, 0.15)',
              color: '#8b5cf6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="sparkles" size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
              {config.deviceLink?.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>انتقال آسان حساب به گوشی</div>
          </div>
        </div>

        <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={!!config.deviceLink?.enabled}
            onChange={() => handleToggle('deviceLink')}
          />
          <span className="slider round" />
        </label>
      </div>

      <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
        {config.deviceLink?.descFa}
      </p>

      <div style={{ borderTop: '1px solid var(--sep)', paddingTop: 12 }}>
        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          مدت زمان اعتبار هر کد اتصال (دقیقه)
        </label>
        <select
          value={config.deviceLink?.ttlMinutes || 5}
          onChange={e => handleFieldChange('deviceLink', 'ttlMinutes', Number(e.target.value))}
          disabled={!config.deviceLink?.enabled}
          style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
        >
          <option value="3">۳ دقیقه (بسیار امن)</option>
          <option value="5">۵ دقیقه (پیش‌فرض)</option>
          <option value="15">۱۵ دقیقه</option>
        </select>
      </div>
    </div>
  )
}