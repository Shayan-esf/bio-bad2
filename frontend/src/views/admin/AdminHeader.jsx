import React from 'react'
import Icon from '../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'

export const ADMIN_TABS = [
  { id: 'analytics', label: 'آمار و تحلیل', icon: 'activity' },
  { id: 'subscriptions', label: 'اشتراک و مالی', icon: 'star' },
  { id: 'coaches', label: 'مدیریت مربیان', icon: 'dumbbell' },
  { id: 'gyms', label: 'باشگاه‌داران', icon: 'tag' },
  { id: 'users', label: 'کاربران و امنیت', icon: 'users' },
]

export default function AdminHeader({
  usersCount = 0,
  activeCount = 0,
  activeTab = 'analytics',
  onTabChange,
  onRefresh,
  onBack,
  usersErr = null,
}) {
  return (
    <div style={{ marginBottom: 18 }}>
      {/* Top Bar Card */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--sep)',
          borderRadius: 'var(--r, 16px)',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          boxShadow: 'var(--shadow-xs, 0 1px 2px rgba(0,0,0,0.05))',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            className="iconbtn"
            onClick={onBack}
            aria-label="Back"
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--label)',
            }}
          >
            <Icon name="chevronLeft" size={18} />
          </button>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: 'var(--label)', letterSpacing: '-0.02em' }}>
                پنل مدیریت کل سیستم
              </h1>
        
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--green)',
                  background: 'color-mix(in srgb, var(--green) 12%, transparent)',
                  padding: '2px 7px',
                  borderRadius: 999,
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
                سرور فعال
              </span>
            </div>
            <div className="sub" style={{ fontSize: 12.5, color: 'var(--label-2)', marginTop: 3 }}>
              {usersErr
                ? 'خطا در بارگذاری اطلاعات'
                : `${toPersianDigits(usersCount)} کاربر ثبت‌شده • ${toPersianDigits(activeCount)} فعال هفتگی`}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="iconbtn"
            onClick={onRefresh}
            aria-label="refresh"
            style={{
              padding: '8px 14px',
              borderRadius: 10,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
              color: 'var(--label)',
              fontSize: 13,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
            }}
          >
            <Icon name="reset" size={14} />
            <span>بروزرسانی داده‌ها</span>
          </button>
        </div>
      </div>

      {/* Clean Flat Tabs Switcher */}
      <div
        role="tablist"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          marginTop: 12,
          padding: 4,
          background: 'var(--surface-2)',
          borderRadius: 12,
          border: '1px solid var(--sep)',
          overflowX: 'auto',
          scrollbarWidth: 'none',
        }}
      >
        {ADMIN_TABS.map(tab => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(tab.id)}
              style={{
                flex: 1,
                minWidth: 120,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                padding: '8px 12px',
                borderRadius: 9,
                fontSize: 12.5,
                fontWeight: isActive ? 700 : 600,
                cursor: 'pointer',
                border: 0,
                background: isActive ? 'var(--surface)' : 'transparent',
                color: isActive ? 'var(--label)' : 'var(--label-3)',
                boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap',
              }}
            >
              <Icon name={tab.icon} size={15} style={{ color: isActive ? 'var(--acc)' : 'inherit' }} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
