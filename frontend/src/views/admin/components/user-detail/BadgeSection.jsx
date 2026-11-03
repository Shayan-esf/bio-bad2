import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import UserExclusiveBadge from '@shared/ui/UserExclusiveBadge.jsx'

export default function BadgeSection({ u, setShowBadgeModal }) {
  return (
    <div style={{ marginTop: 12, padding: '14px', borderRadius: 12, background: 'color-mix(in srgb, #f59e0b 8%, var(--surface-2))', border: '1px solid color-mix(in srgb, #f59e0b 30%, var(--sep))' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: '#f59e0b', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="crown" size={16} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--label)' }}>نشان و بج اختصاصی کاربر</div>
            <div style={{ fontSize: 10.5, color: 'var(--label-2)' }}>نمایش بج افتخاری در هدر امروز کنار نام کاربر</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <div>
          {u.badge ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <UserExclusiveBadge badge={u.badge} size="md" interactive={false} />
              <span style={{ fontSize: 11, color: 'var(--label-2)' }}>{u.badge.description}</span>
            </div>
          ) : (
            <span style={{ fontSize: 11.5, color: 'var(--label-3)' }}>هنوز نشانی به این کاربر اعطا نشده است.</span>
          )}
        </div>

        <button
          type="button"
          className="btn"
          onClick={() => setShowBadgeModal(true)}
          style={{ fontSize: 12, fontWeight: 700, borderColor: '#f59e0b', color: '#f59e0b', padding: '6px 12px' }}
        >
          {u.badge ? 'تغییر یا مدیریت نشان' : 'اعطای نشان افتخاری ✨'}
        </button>
      </div>
    </div>
  )
}