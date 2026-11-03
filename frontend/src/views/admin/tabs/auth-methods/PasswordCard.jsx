import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function PasswordCard({ config, handleToggle, handleFieldChange }) {
  return (
    <div
      className="card"
      style={{
        margin: 0,
        padding: 18,
        borderTop: '4px solid #10b981',
        background: config.password?.enabled ? 'var(--surface)' : 'var(--surface-2)',
        opacity: config.password?.enabled ? 1 : 0.75,
      }}
    >
      <div className="row between" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="lock" size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
              {config.password?.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>استاندارد رمزعبور و ایمیل</div>
          </div>
        </div>

        <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={!!config.password?.enabled}
            onChange={() => handleToggle('password')}
          />
          <span className="slider round" />
        </label>
      </div>

      <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
        {config.password?.descFa}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, borderTop: '1px solid var(--sep)', paddingTop: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            حداقل طول رمزعبور
          </label>
          <input
            type="number"
            min="4"
            max="32"
            value={config.password?.minLength || 6}
            onChange={e => handleFieldChange('password', 'minLength', Number(e.target.value))}
            disabled={!config.password?.enabled}
            style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            سقف تلاش اشتباه
          </label>
          <input
            type="number"
            min="3"
            max="20"
            value={config.password?.maxAttempts || 5}
            onChange={e => handleFieldChange('password', 'maxAttempts', Number(e.target.value))}
            disabled={!config.password?.enabled}
            style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
          />
        </div>
      </div>
    </div>
  )
}