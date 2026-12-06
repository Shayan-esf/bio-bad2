import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import UserBadges from './UserBadges.jsx'
import { isCoachAccount, rel } from './userFilters.js'

export default function UserRow({
  user: u,
  openUser,
  onQuickGhost,
  onOpenCoach,
  selectable = false,
  selected = false,
  selectDisabled = false,
  onToggleSelect,
}) {
  return (
    <div
      className="item adm-user-row"
      onClick={() => {
        if (selectable) {
          if (!selectDisabled) onToggleSelect?.(u.id)
          return
        }
        openUser?.(u.id)
      }}
      style={{
        padding: '14px 18px',
        borderBottom: '1px solid var(--sep)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        cursor: selectable && selectDisabled ? 'not-allowed' : 'pointer',
        opacity: u.disabled ? 0.6 : 1,
        background: selectable && selected ? 'color-mix(in srgb, var(--amber, #f59e0b) 10%, transparent)' : 'transparent',
        transition: 'background 0.15s ease',
      }}
    >
      {/* User Info Cell */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
        {selectable && (
          <span
            aria-hidden="true"
            style={{
              width: 22,
              height: 22,
              borderRadius: 7,
              border: `1.5px solid ${selected ? 'var(--amber, #f59e0b)' : 'var(--sep-strong, var(--sep))'}`,
              background: selected ? 'var(--amber, #f59e0b)' : 'var(--surface-2)',
              color: '#20160a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              opacity: selectDisabled ? 0.35 : 1,
            }}
          >
            {selected && <Icon name="check" size={13} />}
          </span>
        )}
        {(() => {
          const photo = u.photoUrl || u.avatarUrl || u.photo || (typeof u.avatar === 'string' && (u.avatar.startsWith('data:') || u.avatar.includes('/') || u.avatar.startsWith('http')) ? u.avatar : null)
          const avatarId = u.avatarId || (!photo && typeof u.avatar === 'string' && !u.avatar.includes('/') ? u.avatar : null)
          return (
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: u.admin ? 'var(--acc-soft)' : 'var(--surface-3)',
                color: u.admin ? 'var(--acc)' : 'var(--label)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 16,
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              {photo ? (
                <img src={photo} alt={u.name || 'User'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : avatarId ? (
                <CharacterAvatar id={avatarId} size={42} ring={false} />
              ) : (
                u.name ? u.name[0] : 'U'
              )}
            </div>
          )
        })()}

        <div className="grow">
          <UserBadges user={u} />

          <div className="ss" style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 2 }}>
            {u.live
              ? `در حال تمرین زنده: ${u.live.name || 'تمرین جاری'}`
              : `${toPersianDigits(u.workouts ?? 0)} تمرین ثبت‌شده ${u.lastWorkout ? `· آخرین در ${fmtDate(u.lastWorkout)}` : ''} · همگام‌سازی: ${rel(u.lastSync)}`}
          </div>

          {u.disabled && u.banReason && (
            <div style={{ fontSize: 11, color: 'var(--red)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Icon name="info" size={12} />
              <span>دلیل مسدودی: {u.banReason}</span>
            </div>
          )}

          {u.email && (
            <div className="ss" title="sign-in e-mail" style={{ fontSize: 11.5, color: 'var(--label-3)', direction: 'ltr', textAlign: 'right' }}>
              {u.email}
            </div>
          )}
        </div>
      </div>

      {/* Right Metadata & Action */}
      <div className="adm-user-row-meta" style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
        {u.hasPush && (
          <div title="ناتیفیکیشن پوش فعال است" style={{ color: '#8b5cf6', display: 'flex', alignItems: 'center' }}>
            <Icon name="bell" size={16} />
          </div>
        )}

        <span
          style={{
            fontSize: 12,
            padding: '4px 10px',
            borderRadius: 8,
            background: 'var(--surface-2)',
            color: 'var(--label-2)',
            fontWeight: 600,
          }}
        >
          شناسه: {u.id.slice(0, 8)}…
        </span>

        {isCoachAccount(u) && (
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              onOpenCoach?.(u)
            }}
            title="مشاهده مستقیم پنل شاگردان و کلاس‌های این مربی"
            style={{
              padding: '4px 10px',
              fontSize: 11,
              fontWeight: 800,
              background: 'rgba(139, 92, 246, 0.15)',
              color: '#7c3aed',
              border: '1px solid rgba(139, 92, 246, 0.35)',
              borderRadius: 8,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Icon name="eye" size={13} />
            <span>پنل مربی</span>
          </button>
        )}

        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            onQuickGhost?.(u)
          }}
          title="ورود به حساب کاربر (Ghost Mode - فقط خواندنی)"
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            border: '1px solid color-mix(in srgb, #8b5cf6 35%, var(--sep))',
            background: 'color-mix(in srgb, #8b5cf6 10%, var(--surface-2))',
            color: '#8b5cf6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <Icon name="ghost" size={16} />
        </button>

        <Icon name="chevronLeft" className="chev" size={17} style={{ color: 'var(--label-3)' }} />
      </div>
    </div>
  )
}
