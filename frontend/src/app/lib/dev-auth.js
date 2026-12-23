// Developer Localhost Authentication Bypass
// Allows instant one-click login for local development on localhost

import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'

export const LOCAL_ADMIN_USER = {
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

export function isLocalhost() {
  if (typeof window === 'undefined') return false
  if (window.IS_REACT_ACT_ENVIRONMENT) return false

  // Only in dev mode or strictly local address
  const isDev = import.meta.env?.DEV === true
  const h = window.location.hostname
  const isLocalHostName =
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h === '::1' ||
    h.endsWith('.localhost')

  return isDev && isLocalHostName
}

export async function loginAsLocalAdmin(onSuccess) {
  try {
    localStorage.setItem('gym_user', JSON.stringify(LOCAL_ADMIN_USER))
    localStorage.setItem('gym_owner', LOCAL_ADMIN_USER.id)
    localStorage.removeItem('gym_guest')
  } catch {}

  const st = useStore.getState()
  st.setUser(LOCAL_ADMIN_USER, { adopt: true })
  if (onSuccess) onSuccess()
  try {
    const { askAddDeviceData } = await import('@domains/auth/index.js')
    await st.adoptProfile(askAddDeviceData)
  } catch {}
  useUI.getState().toast('ورود به حساب مدیر لوکال‌هاست با موفقیت انجام شد (شایان - مدیر)')
}
