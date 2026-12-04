// Pure derivations for the admin users tab: relative time, filter predicates, chip counts
// and the admin-role label table. No React, no data fetching.
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const WEEK_MS = 7 * 86400000

export const rel = ts => {
  if (!ts) return 'هرگز'
  const s = Math.max(0, (Date.now() - ts) / 1000)
  if (s < 60) return 'هم‌اکنون'
  if (s < 3600) return `${toPersianDigits(Math.floor(s / 60))} دقیقه پیش`
  if (s < 86400) return `${toPersianDigits(Math.floor(s / 3600))} ساعت پیش`
  return `${toPersianDigits(Math.floor(s / 86400))} روز پیش`
}

export const adminRoleLabel = role => {
  return role === 'content_manager'
    ? 'مدیر محتوا'
    : role === 'community_manager'
    ? 'مدیر اعضا'
    : role === 'marketing_manager'
    ? 'مدیر مارکتینگ'
    : role === 'support_auditor'
    ? 'ناظر سیستم'
    : role === 'custom'
    ? 'ادمین سفارشی'
    : 'مدیر کل'
}

export const isCoachAccount = u => u.tier === 'coach' || u.role === 'coach' || u.role === 'trainer'

// all | live | active | pro | coach | admin | disabled
export const matchesUserFilter = (u, filter, isUserActive) => {
  if (filter === 'live' && !u.live) return false
  if (filter === 'active') {
    if (typeof isUserActive === 'function') {
      if (!isUserActive(u)) return false
    } else {
      const now = Date.now()
      const isActive = (u.lastSeen && now - u.lastSeen < WEEK_MS) ||
        (u.lastSync && now - u.lastSync < WEEK_MS) ||
        (u.live) ||
        (u.created && now - new Date(u.created).getTime() < WEEK_MS) ||
        (u.lastWorkout && now - new Date(u.lastWorkout).getTime() < WEEK_MS)
      if (!isActive) return false
    }
  }
  if (filter === 'disabled' && !u.disabled) return false
  if (filter === 'admin' && !u.admin) return false
  if (filter === 'pro' && u.tier !== 'pro') return false
  if (filter === 'coach' && !isCoachAccount(u)) return false
  return true
}

export const matchesUserQuery = (u, search) => {
  if (!search.trim()) return true
  const q = search.toLowerCase()
  return Boolean(
    (u.name && u.name.toLowerCase().includes(q)) ||
    (u.email && u.email.toLowerCase().includes(q)) ||
    (u.id && u.id.toLowerCase().includes(q))
  )
}

export const filterUsers = (users, filter, search, isUserActive) => {
  return (users || []).filter(
    u => matchesUserFilter(u, filter, isUserActive) && matchesUserQuery(u, search)
  )
}

// Counts behind the filter chips. The "active" chip intentionally keeps its own, lighter
// lastSync-only heuristic (it is not the same predicate as the `active` filter).
export const userFilterCounts = (users = [], isUserActive) => {
  return {
    all: users.length,
    live: users.filter(u => u.live).length,
    active: users.filter(u => typeof isUserActive === 'function' ? isUserActive(u) : (u.lastSync && Date.now() - u.lastSync < WEEK_MS)).length,
    pro: users.filter(u => u.tier === 'pro').length,
    coach: users.filter(isCoachAccount).length,
    admin: users.filter(u => u.admin).length,
    disabled: users.filter(u => u.disabled).length,
  }
}
