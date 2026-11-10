import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { NAV_GROUPS, PRIMARY_PAGES } from './coach-nav.js'

// The bar stays four slots wide; challenge studio lives in the full sidebar list only.
const ITEMS = NAV_GROUPS[0].items.filter(item => PRIMARY_PAGES.includes(item.page))

function badgeText(value) {
  if (typeof value !== 'number' || value <= 0) return null
  return toPersianDigits(value)
}

export default function CoachBottomNav({ page, onSelect, badges = {} }) {
  return (
    <nav className="coach-bottom-nav" aria-label="ناوبری اصلی پنل مربی">
      {ITEMS.map(item => {
        const active = page === item.page
        const badge = badgeText(badges[item.page])
        return (
          <button
            key={item.page}
            type="button"
            onClick={() => onSelect(item.page)}
            className={`coach-bottom-item${active ? ' is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            <span className="coach-bottom-icon">
              <Icon name={item.icon} size={22} />
              {active && <span className="coach-bottom-dot" />}
              {badge && <span className="coach-bottom-badge">{badge}</span>}
            </span>
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
