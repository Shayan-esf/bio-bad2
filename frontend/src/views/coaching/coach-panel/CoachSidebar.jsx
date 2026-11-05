import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ACCOUNT_ITEMS, NAV_GROUPS } from './coach-nav.js'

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
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="coach-sidebar__identity">
        <div className="coach-avatar">{initialsOf(coach?.name)}</div>
        <div className="min-w-0">
          <div className="truncate text-[13px] font-black text-[var(--label)]">
            {coach?.name || 'پنل مربی'}
          </div>
          <div className="truncate text-[10.5px] font-bold text-[var(--label-3)]">
            {ghostCoach ? `حالت گوست · ${ghostCoach.name}` : coach?.specialty || 'مربی بیوپاد'}
          </div>
        </div>
      </div>

      <nav className="coach-nav-list mt-1" aria-label="ناوبری پنل مربی">
        {NAV_GROUPS.map(group => (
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
