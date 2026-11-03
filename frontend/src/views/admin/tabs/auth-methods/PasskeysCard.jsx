import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function PasskeysCard({ config, handleToggle, handleFieldChange }) {
  return (
    <div
      className="card"
      style={{
        margin: 0,
        padding: 18,
        borderTop: '4px solid #0284c7',
        background: config.passkeys?.enabled ? 'var(--surface)' : 'var(--surface-2)',
        opacity: config.passkeys?.enabled ? 1 : 0.75,
      }}
    >
      <div className="row between" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(2, 132, 199, 0.15)',
              color: '#0284c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="key" size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
              {config.passkeys?.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>پیشنهادی و امن‌ترین روش</div>
          </div>
        </div>

        <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={!!config.passkeys?.enabled}
            onChange={() => handleToggle('passkeys')}
          />
          <span className="slider round" />
        </label>
      </div>

      <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
        {config.passkeys?.descFa}
      </p>

      <div style={{ borderTop: '1px solid var(--sep)', paddingTop: 12 }}>
        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
          الزام تایید هویت بیومتریک (User Verification)
        </label>
        <select
          value={config.passkeys?.userVerification || 'required'}
          onChange={e => handleFieldChange('passkeys', 'userVerification', e.target.value)}
          disabled={!config.passkeys?.enabled}
          style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
        >
          <option value="required">الزامی (اثرانگشت، FaceID یا پین اجباری است)</option>
          <option value="preferred">ترجیحی (در صورت پشتیبانی سخت‌افزار)</option>
        </select>
      </div>
    </div>
  )
}