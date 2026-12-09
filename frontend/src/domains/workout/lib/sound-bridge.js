// Capacitor bridge to Android SoundBridgePlugin (system notification sounds, custom alarm file picker, exact alarm permission).
import { MOBILE, isAndroid } from '@app/lib/mobile.js'

let soundPluginP = null
const getSoundPlugin = () => soundPluginP || (soundPluginP = (async () => {
  if (!(await isAndroid())) return null
  const { registerPlugin } = await import('@capacitor/core')
  return { SoundBridge: registerPlugin('SoundBridge') }
})().catch(() => null))

export async function listNotificationSounds() {
  if (!MOBILE) return []
  const p = await getSoundPlugin()
  if (!p) return []
  try {
    const res = await p.SoundBridge.list()
    return Array.isArray(res?.sounds) ? res.sounds : []
  } catch {
    return []
  }
}

export async function previewSystemSound(uri = '') {
  if (!MOBILE) return false
  const p = await getSoundPlugin()
  if (!p) return false
  try {
    await p.SoundBridge.play({ uri: uri || '' })
    return true
  } catch {
    return false
  }
}

export async function stopSystemSoundPreview() {
  if (!MOBILE) return
  const p = await getSoundPlugin()
  if (!p) return
  await p.SoundBridge.stop().catch(() => {})
}

export async function pickCustomAlarmSound() {
  if (!MOBILE) return null
  const p = await getSoundPlugin()
  if (!p) return null
  try {
    const res = await p.SoundBridge.pickCustomAlarm()
    if (!res?.uri) return null
    return { uri: res.uri, name: res.name || 'Custom alarm' }
  } catch {
    return null
  }
}

export async function canScheduleExactAlarms() {
  if (!MOBILE) return true
  const p = await getSoundPlugin()
  if (!p) return true
  try {
    const res = await p.SoundBridge.canScheduleExactAlarms()
    return res?.allowed !== false
  } catch {
    return true
  }
}

export async function openExactAlarmSettings() {
  if (!MOBILE) return false
  const p = await getSoundPlugin()
  if (!p) return false
  try {
    await p.SoundBridge.openExactAlarmSettings()
    return true
  } catch {
    return false
  }
}
