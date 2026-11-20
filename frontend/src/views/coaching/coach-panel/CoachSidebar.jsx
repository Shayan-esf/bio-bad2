import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import { ACCOUNT_ITEMS, NAV_GROUPS } from './coach-nav.js'
import { filterNavGroupsForCoach } from '@domains/coaching/lib/coach-access.js'

function initialsOf(name) {
  const clean = String(name || '').trim()
  if (!clean) return 'م'
  const parts = clean.split(/\s+/)
  return parts.length > 1 ? parts[0][0] + parts[1][0] : clean.slice(0, 2)
}

function badgeText(value) {
  if (value === null || value === undefined || value === 0 || value === '') return null
  return typeof value === 'number' ? toPersianDigits(value) : String(value)
}

export default function CoachSidebar({
  page,
  onSelect,
  badges = {},
  coach,
  ghostCoach,
  profilePending = false,
  onOpenProfile,
  onExit,
  collapsed = false,
  onToggleCollapse,
}) {
  const [photoBroken, setPhotoBroken] = useState(false)
  const photo = !photoBroken && (coach?.photoUrl || coach?.avatarUrl || (typeof coach?.avatar === 'string' && (coach.avatar.startsWith('data:') || coach.avatar.includes('/') || coach.avatar.startsWith('http')) ? coach.avatar : null))
  const avatarId = coach?.avatarId || (!photo && typeof coach?.avatar === 'string' && !coach.avatar.includes('/') ? coach.avatar : null)

  return (
    <div className={`flex h-full min-h-0 flex-col${collapsed ? ' is-collapsed' : ''}`}>
      <div className="coach-sidebar__identity">
        <div className="coach-avatar overflow-hidden">
          {photo ? (
            <img
              src={photo}
              alt={coach?.name || 'مربی'}
              className="w-full h-full object-cover"
              onError={() => setPhotoBroken(true)}
            />
          ) : avatarId ? (
            <CharacterAvatar id={avatarId} size={40} ring={false} />
          ) : (
            initialsOf(coach?.name)
          )}
        </div>
        <div className="coach-sidebar__identity-text min-w-0 flex-1">
          <div className="truncate text-[13px] font-black text-[var(--label)]">
            {coach?.name || 'پنل مربی'}
          </div>
          <div className="truncate text-[10.5px] font-bold text-[var(--label-3)]">
            {ghostCoach ? `حالت گوست · ${ghostCoach.name}` : coach?.specialty || 'مربی بیوپاد'}
          </div>
        </div>

        {onToggleCollapse && (
          <button
            type="button"
            className="coach-sidebar-toggle-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'گسترش منوی سایدبار' : 'جمع کردن منوی سایدبار'}
            aria-expanded={!collapsed}
            aria-controls="coach-sidebar"
            title={collapsed ? 'گسترش منو' : 'جمع کردن منو'}
          >
            <Icon name={collapsed ? 'chevronLeft' : 'chevronRight'} size={15} />
          </button>
        )}
      </div>

      <nav className="coach-nav-list mt-1" aria-label="ناوبری پنل مربی">
        {filterNavGroupsForCoach(NAV_GROUPS, coach).map(group => (
          <div key={group.caption}>
            <div className="coach-nav-caption">{group.caption}</div>
            <div className="coach-nav-list">
              {group.items.map(item => {
                const active = page === item.page
                const badge = badgeText(badges[item.page])
                return (
                  <button
                    key={item.page}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelect(item.page)}
                    className={`coach-nav-item${active ? ' is-active' : ''}`}
                    title={item.label}
                  >
                    <Icon name={item.icon} size={17} />
                    <span className="coach-nav-item__label">{item.label}</span>
                    {badge && <span className="coach-nav-badge is-hot">{badge}</span>}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="coach-sidebar__footer">
        <div className="coach-nav-caption">حساب</div>
        <div className="coach-nav-list">
          {ACCOUNT_ITEMS.map(item => {
            const isProfile = item.action === 'profile'
            return (
              <button
                key={item.action}
                type="button"
                onClick={isProfile ? onOpenProfile : onExit}
                className="coach-nav-item"
                title={item.label}
              >
                <Icon name={item.icon} size={17} />
                <span className="coach-nav-item__label">{item.label}</span>
                {isProfile && profilePending && <span className="coach-nav-dot" aria-label="در انتظار تایید" />}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
