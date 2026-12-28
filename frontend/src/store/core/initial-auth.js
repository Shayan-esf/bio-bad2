// Initial user & ban-info hydration helpers extracted from useStore.js.
import { MOBILE } from '@app/lib/mobile.js'

export function readInitialUser() {
  try {
    const stored = JSON.parse(localStorage.getItem('gym_user'))
    if (stored) return stored
    // Auto default admin on localhost dev (never on Capacitor mobile builds or automated Vitest runs)
    const isTest = import.meta.env?.MODE === 'test' || Boolean(import.meta.env?.VITEST)
    const isLocal = import.meta.env?.DEV === true && !MOBILE && !isTest && typeof window !== 'undefined' && (
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname.endsWith('.local') ||
      window.location.hostname === ''
    )
    if (isLocal) {
      const defaultAdmin = {
        id: 'usr_admin',
        name: 'شایان',
        admin: true,
        isLocalAdmin: true,
        email: 'admin@biopod.local',
        badge: {
          id: 'admin_badge',
          title: 'مدیر کل',
          icon: 'crown',
          color: '#f59e0b',
          styleType: 'gold',
          effect: 'shimmer',
          description: 'مدیریت و راهبری سامانه بیو پاد',
        },
      }
      localStorage.setItem('gym_user', JSON.stringify(defaultAdmin))
      localStorage.setItem('gym_owner', defaultAdmin.id)
      localStorage.removeItem('gym_guest')
      return defaultAdmin
    }
    return null
  } catch { return null }
}

export function readInitialBanInfo() {
  try {
    const stored = sessionStorage.getItem('gym_ban_info')
    return stored ? JSON.parse(stored) : null
  } catch { return null }
}

export function persistBanInfo(info) {
  try {
    if (info) sessionStorage.setItem('gym_ban_info', JSON.stringify(info))
    else sessionStorage.removeItem('gym_ban_info')
  } catch {}
}
