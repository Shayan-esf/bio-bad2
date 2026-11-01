import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import UserExclusiveBadge from '@shared/ui/UserExclusiveBadge.jsx'
import { adminRoleLabel } from './userFilters.js'

export default function UserBadges({ user: u }) {
  return (
    <div className="tt" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      {u.live && <span className="adm-pulse-dot" style={{ marginInlineEnd: 2 }} />}
      <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--label)' }}>
        {u.name}
      </span>
      {u.admin && (
        <span
          className="adm-pill"
          style={{
            background: u.adminRole === 'super_admin' || !u.adminRole ? 'rgba(239,68,68,0.15)' : 'rgba(2,132,199,0.15)',
            color: u.adminRole === 'super_admin' || !u.adminRole ? '#ef4444' : '#0284c7',
            fontWeight: 800,
          }}
        >
          {adminRoleLabel(u.adminRole)}
        </span>
      )}
      {u.badge && (
        <UserExclusiveBadge badge={u.badge} size="sm" interactive={false} />
      )}
      {u.tier === 'pro' && (
        <span className="adm-pill" style={{ background: 'rgba(2,132,199,0.15)', color: '#0284c7' }}>
          Pro {u.daysLeft ? `(${toPersianDigits(u.daysLeft)} روز)` : ''}
        </span>
      )}
      {u.tier === 'coach' && (
        <span className="adm-pill" style={{ background: 'rgba(139,92,246,0.15)', color: '#8b5cf6' }}>
          Coach {u.daysLeft ? `(${toPersianDigits(u.daysLeft)} روز)` : ''}
        </span>
      )}
      {(!u.tier || u.tier === 'free') && <span className="adm-pill">رایگان</span>}
      {u.disabled && (
        <span
          className="adm-pill bad"
          title={u.banReason ? `دلیل مسدودی: ${u.banReason}` : 'حساب مسدود است'}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
        >
          <Icon name="lock" size={11} />
          <span>مسدود</span>
          {u.banReason && <span style={{ opacity: 0.85, fontSize: 10 }}>({u.banReason.slice(0, 18)}{u.banReason.length > 18 ? '…' : ''})</span>}
        </span>
      )}
    </div>
  )
}
