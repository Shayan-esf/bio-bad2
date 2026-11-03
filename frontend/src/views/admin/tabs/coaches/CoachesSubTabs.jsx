import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CoachesSubTabs({
  activeSubTab,
  onSelect,
  coachCount,
  pendingCoachesCount = 0,
  pendingProfileRequestsCount = 0,
  pendingRequestsCount = 0,
}) {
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
      <button
        onClick={() => onSelect('coaches')}
        style={{
          flex: 1,
          minWidth: 150,
          padding: '10px 14px',
          borderRadius: 10,
          border: 0,
          cursor: 'pointer',
          fontWeight: 800,
          fontSize: 13,
          background: activeSubTab === 'coaches' ? 'var(--acc)' : 'transparent',
          color: activeSubTab === 'coaches' ? 'var(--on-acc)' : 'var(--label-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          transition: 'all 0.15s ease',
        }}
      >
        <Icon name="dumbbell" size={16} />
        <span>لیست مربیان</span>
        <span style={{ fontSize: 11, opacity: 0.9 }}>({toPersianDigits(coachCount)})</span>
      </button>

      <button
        onClick={() => onSelect('pending')}
        style={{
          flex: 1,
          minWidth: 170,
          padding: '10px 14px',
          borderRadius: 10,
          border: 0,
          cursor: 'pointer',
          fontWeight: 800,
          fontSize: 13,
          background: activeSubTab === 'pending' ? 'var(--acc)' : 'transparent',
          color: activeSubTab === 'pending' ? 'var(--on-acc)' : 'var(--label-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          transition: 'all 0.15s ease',
        }}
      >
        <Icon name="personCircle" size={16} />
        <span>صف انتظار و نقش‌های مربی</span>
        {pendingCoachesCount > 0 && (
          <span
            style={{
              background: '#8B5CF6',
              color: '#ffffff',
              fontSize: 10.5,
              fontWeight: 900,
              padding: '2px 7px',
              borderRadius: 999,
            }}
          >
            {toPersianDigits(pendingCoachesCount)} در صف
          </span>
        )}
      </button>

      <button
        onClick={() => onSelect('profile-updates')}
        style={{
          flex: 1,
          minWidth: 180,
          padding: '10px 14px',
          borderRadius: 10,
          border: 0,
          cursor: 'pointer',
          fontWeight: 800,
          fontSize: 13,
          background: activeSubTab === 'profile-updates' ? 'var(--acc)' : 'transparent',
          color: activeSubTab === 'profile-updates' ? 'var(--on-acc)' : 'var(--label-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          transition: 'all 0.15s ease',
        }}
      >
        <Icon name="pencil" size={16} />
        <span>درخواست‌های ویرایش پروفایل</span>
        {pendingProfileRequestsCount > 0 && (
          <span
            style={{
              background: '#F59E0B',
              color: '#1c1917',
              fontSize: 10.5,
              fontWeight: 900,
              padding: '2px 7px',
              borderRadius: 999,
            }}
          >
            {toPersianDigits(pendingProfileRequestsCount)} جدید
          </span>
        )}
      </button>

      <button
        onClick={() => onSelect('requests')}
        style={{
          flex: 1,
          minWidth: 160,
          padding: '10px 14px',
          borderRadius: 10,
          border: 0,
          cursor: 'pointer',
          fontWeight: 800,
          fontSize: 13,
          background: activeSubTab === 'requests' ? 'var(--acc)' : 'transparent',
          color: activeSubTab === 'requests' ? 'var(--on-acc)' : 'var(--label-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          transition: 'all 0.15s ease',
        }}
      >
        <Icon name="personCircle" size={16} />
        <span>درخواست‌های شاگردان</span>
        {pendingRequestsCount > 0 && (
          <span
            style={{
              background: '#EF4444',
              color: '#fff',
              fontSize: 10.5,
              fontWeight: 900,
              padding: '2px 7px',
              borderRadius: 999,
            }}
          >
            {toPersianDigits(pendingRequestsCount)} جدید
          </span>
        )}
      </button>
    </div>
  )
}
