import React, { useState } from 'react'
import AdminSubscription from '../AdminSubscription.jsx'
import AdminSubscriptionCodes from './AdminSubscriptionCodes.jsx'
import Icon from '../../../components/ui/Icon.jsx'
import { BIOPOD_ADDONS, ADDON_ACCESS } from '../../../lib/addons/addons-data.js'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'

export default function AdminSubscriptionsTab() {
  const [subTab, setSubTab] = useState('plans') // plans | codes | addons

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Sub-navigation Header */}
      <div className="card" style={{ margin: 0, padding: '16px 20px' }}>
        <div className="row between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 17 }}>پلن‌های اشتراک، کدهای هدیه و ماژول‌ها</h2>
            <div className="adm-lead" style={{ margin: '4px 0 0' }}>
              پیکربندی قیمت‌گذاری تومانی، تولید کدهای اشتراک مدت‌دار و مشاهده وضعیت ماژول‌های بیوپاد.
            </div>
          </div>

          <div className="chips" style={{ margin: 0 }}>
            <button
              type="button"
              className={`chip ${subTab === 'plans' ? 'on' : ''}`}
              onClick={() => setSubTab('plans')}
            >
              <Icon name="star" size={14} />
              <span>پلن‌ها و تعرفه‌ها</span>
            </button>
            <button
              type="button"
              className={`chip ${subTab === 'codes' ? 'on' : ''}`}
              onClick={() => setSubTab('codes')}
            >
              <Icon name="key" size={14} />
              <span>کدهای اشتراک و کارت هدیه</span>
            </button>
            <button
              type="button"
              className={`chip ${subTab === 'addons' ? 'on' : ''}`}
              onClick={() => setSubTab('addons')}
            >
              <Icon name="grid" size={14} />
              <span>ماژول‌های مارکت‌پلیس ({toPersianDigits(BIOPOD_ADDONS.length)})</span>
            </button>
          </div>
        </div>
      </div>

      {subTab === 'plans' ? (
        <AdminSubscription />
      ) : subTab === 'codes' ? (
        <AdminSubscriptionCodes />
      ) : (
        <div className="card" style={{ margin: 0, padding: 20 }}>
          <div className="row between" style={{ marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>کاتالوگ افزودنی‌های فعال در کلاینت ({toPersianDigits(BIOPOD_ADDONS.length)} ماژول)</h3>
            <span className="adm-pill ok">کاتالوگ رسمی بیوپاد</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
            {BIOPOD_ADDONS.map(addon => {
              const accessInfo = ADDON_ACCESS[addon.access] || ADDON_ACCESS.free
              return (
                <div
                  key={addon.id}
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 10,
                            background: accessInfo.bg,
                            color: accessInfo.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Icon name={addon.icon || 'star'} size={18} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
                            {addon.name}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
                            {addon.englishName}
                          </div>
                        </div>
                      </div>

                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: 999,
                          background: accessInfo.bg,
                          color: accessInfo.color,
                          border: `1px solid ${accessInfo.border}`,
                        }}
                      >
                        {accessInfo.label}
                      </span>
                    </div>

                    <div style={{ fontSize: 12.5, color: 'var(--label-2)', lineHeight: 1.45 }}>
                      {addon.tagline}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--sep)', paddingTop: 10, fontSize: 11.5, color: 'var(--label-3)' }}>
                    <span>نصب‌ها: {toPersianDigits(addon.installs || 0)} کاربر</span>
                    <span>شناسه: {addon.id}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
