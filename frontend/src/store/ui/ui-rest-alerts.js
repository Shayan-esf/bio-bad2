// Rest-timer push booking, local browser notifications, and page-visibility tracking for useUI.
import { api } from '@shared/api/api.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { deviceId } from '@app/lib/push.js'
import { MOBILE } from '@app/lib/mobile.js'
import { accentValue } from '@app/lib/accent.js'
import { restSoundOf } from '@domains/workout/lib/rest-sounds.js'
import { armRestAlert } from '@domains/workout/lib/rest-alert.js'
import { useStore } from '../core/useStore.js'

let pageHiddenAt = null
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pageHiddenAt = Date.now()
  })
}

export function getPageHiddenAt() {
  return pageHiddenAt
}

export function setPageHiddenAt(ts) {
  pageHiddenAt = ts
}

export function resetPageHiddenAt(now = Date.now()) {
  pageHiddenAt = typeof document !== 'undefined' && document.hidden ? now : null
}

// Fire-and-forget: lets the server push a "rest over" alert if this tab gets suspended
// before the local timer completes. No-ops for guests / offline.
export const pushRestTimer = sec => {
  if (useStore.getState().user) {
    api('/api/push/rest-timer', {
      method: 'POST',
      body: JSON.stringify({ seconds: sec, deviceId: deviceId() }),
    }).catch(() => {})
  }
}

export const cancelPushRestTimer = () => {
  if (useStore.getState().user) {
    api('/api/push/rest-timer/cancel', {
      method: 'POST',
      body: JSON.stringify({ deviceId: deviceId() }),
    }).catch(() => {})
  }
}

export function bookRestEnd(endsAt, totalSec, kind, getTimer) {
  const switching = kind === 'switch'
  if (!MOBILE) {
    if (!switching) pushRestTimer(Math.max(1, Math.round((endsAt - Date.now()) / 1000)))
    return
  }
  const { S } = useStore.getState()
  const style = S.alarmStyle || 'loud'
  armRestAlert(endsAt, {
    title: switching ? t('Switch sides') : t('Rest’s over. Next set!'),
    countdownTitle: switching ? t('Switch sides') : t('Rest'),
    totalSec,
    accent: !S.accent || S.accent === 'lime' ? '#155dfc' : accentValue(S),
    sound: !!S.sound && style !== 'vibrate',
    classic: restSoundOf(S) === 'classic',
    tone: restSoundOf(S),
    vibrate: S.vibrate !== false,
    alarmBuzz: S.vibrate !== false && !!S.vibrateOnSilent,
    alarmStyle: style,
    customSoundUri: S.alarmSoundUri || null,
  }).then(ok => {
    const tm = getTimer()
    if (!ok && !switching && tm && !tm.paused && !tm.ready && tm.endsAt === endsAt) {
      pushRestTimer(Math.max(1, Math.round((endsAt - Date.now()) / 1000)))
    }
  })
}

const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window

const restAlertsOn = async reg => {
  if (Notification.permission !== 'granted') return false
  try { return !!(await reg?.pushManager?.getSubscription?.()) } catch { return false }
}

export async function maybeRestNotification() {
  if (!notificationsSupported()) return
  if (!document.hidden && document.visibilityState !== 'hidden') return
  try {
    const reg = await navigator.serviceWorker?.getRegistration?.()
    if (!(await restAlertsOn(reg))) return
    const opts = { tag: 'rest-timer', icon: 'icon-512.png' }
    if (reg?.showNotification) { reg.showNotification(t('Rest’s over. Next set!'), opts); return }
    new Notification(t('Rest’s over. Next set!'), opts)
  } catch {
    // Intentionally ignore: notification APIs vary by browser and policy in edge cases.
  }
}
