import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import AdminCoach from '../../AdminCoach.jsx'

export default function AiLegacyWizardCard({ showLegacyWizard, setShowLegacyWizard }) {
  return (
    <div className="card" style={{ margin: 0, padding: '14px 18px' }}>
      <div className="row between">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Icon name="wrench" size={16} style={{ color: 'var(--label-3)' }} />
          <div>
            <div style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--label)' }}>
              ویزارد و لاگ‌های سطح پایین جاب‌های مربی (Coach Jobs & Runtime)
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
              مشاهده وضعیت تفصیلی صف، مجوزهای سیستمی پروسه و لاگ خطاهای داخلی موتور.
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowLegacyWizard(!showLegacyWizard)}
          className="btn"
          style={{ fontSize: 12, padding: '6px 14px', borderRadius: 8 }}
        >
          {showLegacyWizard ? 'بستن ویزارد' : 'نمایش تنظیمات پیشرفته'}
        </button>
      </div>

      {showLegacyWizard && (
        <div style={{ marginTop: 16, borderTop: '1px solid var(--sep)', paddingTop: 16 }}>
          <AdminCoach />
        </div>
      )}
    </div>
  )
}
