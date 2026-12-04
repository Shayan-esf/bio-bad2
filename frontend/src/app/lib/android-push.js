import { Capacitor, registerPlugin } from '@capacitor/core'
import { api } from '@shared/api/api.js'
import { localTZ } from '@shared/lib/i18n/format.js'
import { clearWorkoutSnooze } from './mobile.js'
import { deviceId } from './push.js'

export const isAndroidPush = () => Capacitor.getPlatform() === 'android'
export const AndroidPush = registerPlugin('BioPadPush')
export const pushDefaults = {
  enabled: false, service: true, announcements: true, offers: false, return: false,
  quiet: true, from: '22:00', to: '07:00',
}

const deviceSetting = account => 'biopad_android_push_' + account
export function androidPushEnabled(account) {
  try { return Boolean(account) && localStorage.getItem(deviceSetting(account)) === 'on' }
  catch { return false }
}
export function setAndroidPushEnabled(account, enabled) {
  if (!account) return
  localStorage.setItem(deviceSetting(account), enabled ? 'on' : 'off')
}

const request = body => api('/api/push/android', {
  method: 'POST', timeout: 8000, body: JSON.stringify({ deviceId: deviceId(), ...body }),
})
let revision = 0
let queue = Promise.resolve()
let status = 'checking'
const listeners = new Set()
export const getAndroidPushStatus = () => status
export function subscribeAndroidPush(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function publish(value, current) {
  if (current !== revision || value === status) return
  status = value
  listeners.forEach(listener => listener())
}

export function syncAndroidPush(account, preferences, fa) {
  if (!isAndroidPush()) return Promise.resolve()
  const current = ++revision
  const prefs = { ...pushDefaults, ...preferences, enabled: androidPushEnabled(account), tz: localTZ(), fa }
  const run = async () => {
    if (current !== revision) return
    try {
      const { configured, allowed, medicationReminders } = await AndroidPush.status()
      if (current !== revision) return
      const enabled = !!(account && prefs.enabled && configured && allowed)
      const devicePrefs = { ...prefs, medication: medicationReminders === true }
      await AndroidPush.configure({ account: enabled ? String(account) : '', prefs: devicePrefs })
      if (!enabled) {
        publish(!configured ? 'unconfigured' : !account ? 'signed-out' : prefs.enabled && !allowed ? 'permission' : 'off', current)
        if (configured && account) await request({ enabled: false }).catch(() => {})
        return
      }
      const { token } = await AndroidPush.token()
      if (current !== revision) return
      await request({ enabled: true, token, prefs: devicePrefs })
      publish('connected', current)
    } catch (error) {
      publish(error?.code === 'push-unconfigured' || error?.status === 404 || error?.status === 503 ? 'unconfigured' : 'error', current)
    }
  }
  queue = queue.then(run)
  return queue
}

export async function disconnectAndroidPush(account) {
  if (!isAndroidPush()) return
  ++revision
  clearWorkoutSnooze()
  // Disable on the phone first, including offline sign-out.
  try { await AndroidPush.configure({ account: '' }) } catch { /* older native build */ }
  if (!androidPushEnabled(account)) return
  await queue
  await request({ enabled: false }).catch(() => {})
}

export const testAndroidPush = () => api('/api/push/test', {
  method: 'POST', timeout: 22000, body: JSON.stringify({ android: true, deviceId: deviceId() }),
})

const routes = new Set(['/home', '/plan', '/notifications', '/coach', '/membership', '/fasting', '/solar', '/glp1', '/nutrition?tab=medications', '/nutrition?section=medications'])
export const notificationRoute = value => routes.has(value) ? value : null

export const reportAndroidPush = events => request({ events }).catch(() => null)

export async function uploadPushReceipts(account) {
  try {
    const { events } = await AndroidPush.receipts({ account: String(account) })
    if (!events?.length) return
    if (await reportAndroidPush(events)) await AndroidPush.clearReceipts({ account: String(account), events })
  } catch { /* Older APK or offline. Unacknowledged receipts stay on the phone. */ }
}
