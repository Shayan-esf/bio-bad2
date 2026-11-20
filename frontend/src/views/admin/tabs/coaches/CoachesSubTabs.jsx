import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const TABS = [
  { id: 'coaches', icon: 'dumbbell', label: 'لیست مربیان' },
  { id: 'pending', icon: 'personCircle', label: 'صف انتظار و نقش‌های مربی' },
  { id: 'profile-updates', icon: 'pencil', label: 'درخواست‌های ویرایش پروفایل' },
  { id: 'requests', icon: 'personCircle', label: 'درخواست‌های شاگردان' },
  { id: 'access', icon: 'shield', label: 'دسترسی فیچرها' },
  { id: 'packages', icon: 'creditCard', label: 'اشتراک و تعرفه‌ها (فریمیوم / PRO)' },
]

export default function CoachesSubTabs({
  activeSubTab,
  onSelect,
  coachCount,
  pendingCoachesCount = 0,
  pendingProfileRequestsCount = 0,
  pendingRequestsCount = 0,
}) {
  const badge = id => {
    if (id === 'coaches') return <span style={{ fontSize: 11, opacity: 0.9 }}>({toPersianDigits(coachCount)})</span>
    if (id === 'pending' && pendingCoachesCount > 0) {
      return (
        <span style={{ background: '#8B5CF6', color: '#ffffff', fontSize: 10.5, fontWeight: 900, padding: '2px 7px', borderRadius: 999 }}>
          {toPersianDigits(pendingCoachesCount)} در صف
        </span>
      )
    }
    if (id === 'profile-updates' && pendingProfileRequestsCount > 0) {
      return (
        <span style={{ background: '#F59E0B', color: '#1c1917', fontSize: 10.5, fontWeight: 900, padding: '2px 7px', borderRadius: 999 }}>
          {toPersianDigits(pendingProfileRequestsCount)} جدید
        </span>
      )
    }
    if (id === 'requests' && pendingRequestsCount > 0) {
      return (
        <span style={{ background: '#EF4444', color: '#fff', fontSize: 10.5, fontWeight: 900, padding: '2px 7px', borderRadius: 999 }}>
          {toPersianDigits(pendingRequestsCount)} جدید
        </span>
      )
    }
    return null
  }

  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--sep)',
        borderRadius: 14,
        padding: 6,
        display: 'flex',
        gap: 8,
        flexWrap: 'wrap',
      }}
    >
      {TABS.map(tab => (
        <button
          key={tab.id}
          onClick={() => onSelect(tab.id)}
          style={{
            flex: 1,
            minWidth: 150,
            padding: '10px 14px',
            borderRadius: 10,
            border: 0,
            cursor: 'pointer',
            fontWeight: 800,
            fontSize: 13,
            background: activeSubTab === tab.id ? 'var(--acc)' : 'transparent',
            color: activeSubTab === tab.id ? 'var(--on-acc)' : 'var(--label-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            transition: 'all 0.15s ease',
          }}
        >
          <Icon name={tab.icon} size={16} />
          <span>{tab.label}</span>
          {badge(tab.id)}
        </button>
      ))}
    </div>
  )
}
