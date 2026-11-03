import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function GuestModeCard({ config, handleToggle }) {
  return (
    <div
      className="card"
      style={{
        margin: 0,
        padding: 18,
        borderTop: '4px solid #64748b',
        background: config.guestMode?.enabled ? 'var(--surface)' : 'var(--surface-2)',
      }}
    >
      <div className="row between" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(100, 116, 139, 0.15)',
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="users" size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
              {config.guestMode?.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>تمرین فوری بدون نیاز به لاگین</div>
          </div>
        </div>

        <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={!!config.guestMode?.enabled}
            onChange={() => handleToggle('guestMode')}
          />
          <span className="slider round" />
        </label>
      </div>

      <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
        {config.guestMode?.descFa}
      </p>

      <div
        style={{
          padding: '10px 12px',
          borderRadius: 10,
          background: 'var(--surface-3)',
          fontSize: 12,
          color: 'var(--label)',
          border: '1px solid var(--sep)',
        }}
      >
        {config.guestMode?.enabled
          ? '✅ ورزشکاران می‌توانند قبل از ساخت حساب، برنامه تمرینی خود را تست و تمرین را شروع کنند.'
          : '⛔ ورود مهمان غیرفعال است؛ ثبت‌نام برای هرگونه استفاده الزامی می‌باشد.'}
      </div>
    </div>
  )
}