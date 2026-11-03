import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function SmsOtpCard({ config, handleToggle, handleFieldChange }) {
  return (
    <div
      className="card"
      style={{
        margin: 0,
        padding: 18,
        borderTop: '4px solid #ec4899',
        background: config.smsOtp?.enabled ? 'var(--surface)' : 'var(--surface-2)',
        opacity: config.smsOtp?.enabled ? 1 : 0.75,
      }}
    >
      <div className="row between" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(236, 72, 153, 0.15)',
              color: '#ec4899',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="bell" size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
              {config.smsOtp?.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>ارسال کد تایید به موبایل</div>
          </div>
        </div>

        <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={!!config.smsOtp?.enabled}
            onChange={() => handleToggle('smsOtp')}
          />
          <span className="slider round" />
        </label>
      </div>

      <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
        {config.smsOtp?.descFa}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--sep)', paddingTop: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            ارائه‌دهنده پیامک
          </label>
          <select
            value={config.smsOtp?.provider || 'kavenegar'}
            onChange={e => handleFieldChange('smsOtp', 'provider', e.target.value)}
            disabled={!config.smsOtp?.enabled}
            style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
          >
            <option value="kavenegar">کاوه نگار (Kavenegar OTP)</option>
            <option value="melipayamak">ملی پیامک (Melipayamak)</option>
            <option value="faraz">فراز اس‌ام‌اس (FarazSMS)</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
            کلید API پنل پیامک
          </label>
          <input
            type="password"
            placeholder="کلید API وب‌سرویس پیامک"
            value={config.smsOtp?.apiKey || ''}
            onChange={e => handleFieldChange('smsOtp', 'apiKey', e.target.value)}
            disabled={!config.smsOtp?.enabled}
            style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12, direction: 'ltr' }}
          />
        </div>
      </div>
    </div>
  )
}