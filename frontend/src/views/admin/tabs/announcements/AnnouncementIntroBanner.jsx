import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function AnnouncementIntroBanner() {
  return (
    <div className="card" style={{ margin: 0, padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 16,
            background: 'linear-gradient(135deg, #0284c7, #8b5cf6)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 16px color-mix(in srgb, #0284c7 35%, transparent)',
            flexShrink: 0,
          }}
        >
          <Icon name="bell" size={24} />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>مرکز مدیریت پوش‌نوتیفیکیشن و پیام‌های همگانی</h2>
          <div className="adm-lead" style={{ margin: '4px 0 0', fontSize: 13 }}>
            طراحی، زمان‌بندی و انتشار هدفمند اعلان‌ها و وب‌پوش لحظه‌ای برای گروه‌های مختلف کاربران با استیت‌های بصری متنوع.
          </div>
        </div>
      </div>
    </div>
  )
}