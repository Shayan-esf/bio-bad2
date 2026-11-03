import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function InviteOnlyCard({ config, handleToggle }) {
  return (
    <div
      className="card"
      style={{
        margin: 0,
        padding: 18,
        borderTop: '4px solid #6366f1',
        background: config.inviteOnly?.enabled ? 'var(--surface)' : 'var(--surface-2)',
      }}
    >
      <div className="row between" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(99, 102, 241, 0.15)',
              color: '#6366f1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="shield" size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
              {config.inviteOnly?.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>کنترل ثبت‌نام اعضای جدید</div>
          </div>
        </div>

        <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={!!config.inviteOnly?.enabled}
            onChange={() => handleToggle('inviteOnly')}
          />
          <span className="slider round" />
        </label>
      </div>

      <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
        {config.inviteOnly?.descFa}
      </p>

      <div
        style={{
          padding: '10px 12px',
          borderRadius: 10,
          background: config.inviteOnly?.enabled ? 'rgba(99, 102, 241, 0.1)' : 'var(--surface-3)',
          fontSize: 12,
          color: 'var(--label)',
          border: '1px solid var(--sep)',
        }}
      >
        {config.inviteOnly?.enabled
          ? '🔒 ثبت‌نام آزاد غیرفعال است؛ فقط کاربرانی که کد دعوت معتبر داشته باشند می‌توانند حساب بسازند.'
          : '🌍 ثبت‌نام عمومی فعال است؛ هر فردی می‌تواند بدون نیاز به کد دعوت در بیوپاد ثبت‌نام کند.'}
      </div>
    </div>
  )
}