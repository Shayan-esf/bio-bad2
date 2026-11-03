import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function AuthMethodsHeader({ activeCount, saving, handleSave }) {
  return (
    <div className="card" style={{ margin: 0, padding: '18px 20px' }}>
      <div className="row between" style={{ flexWrap: 'wrap', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #0284c7, #10b981)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(2, 132, 199, 0.3)',
            }}
          >
            <Icon name="lock" size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: 17 }}>مدیریت روش‌های ورود و احراز هویت</h2>
              <span
                style={{
                  padding: '3px 8px',
                  borderRadius: 999,
                  background: 'rgba(2, 132, 199, 0.15)',
                  color: '#0284c7',
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                {toPersianDigits(activeCount)} روش فعال
              </span>
            </div>
            <div className="adm-lead" style={{ margin: '4px 0 0' }}>
              پیکربندی کلیدهای عبور بیومتریک، ورود سنتی با رمزعبور، لینک جادویی، پیامک، پیوند QR و سیاست کد دعوت.
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="btn primary"
          style={{
            padding: '10px 24px',
            borderRadius: 12,
            fontWeight: 800,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            cursor: 'pointer',
          }}
        >
          <Icon name="check" size={15} />
          <span>{saving ? 'درحال ذخیره...' : 'ذخیره تغییرات'}</span>
        </button>
      </div>
    </div>
  )
}