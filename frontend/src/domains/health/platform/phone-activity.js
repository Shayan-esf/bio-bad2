import { MOBILE, isAndroid } from '@app/lib/mobile.js'

let phonePluginP = null

async function getPhoneActivityPlugin() {
  if (!MOBILE) return null
  if (!phonePluginP) {
    phonePluginP = (async () => {
      if (!(await isAndroid())) return null
      const { registerPlugin } = await import('@capacitor/core')
      return { instance: registerPlugin('PhoneActivity') }
    })().catch(() => null)
  }
  const wrapped = await phonePluginP
  return wrapped?.instance ?? null
}

/**
 * Estimates distance (m), active minutes, and active calories from step count
 * using the athlete's height, weight, and gender when available.
 */
export function estimateMobilityFromSteps(steps, S = null) {
  if (steps == null || !Number.isFinite(Number(steps)) || Number(steps) < 0) {
    return { distanceMeters: null, activeMinutes: null, activeCalories: null }
  }
  const safeSteps = Math.round(Number(steps))
  const rawHeight = Number(S?.profile?.height)
  const heightCm = Number.isFinite(rawHeight) && rawHeight >= 120 && rawHeight <= 230 ? rawHeight : 172

  const lastBw = Array.isArray(S?.bodyweight) && S.bodyweight.length > 0 ? S.bodyweight[S.bodyweight.length - 1] : null
  const rawWeight = Number(S?.profile?.weight ?? lastBw?.w)
  const weightKg = Number.isFinite(rawWeight) && rawWeight >= 30 && rawWeight <= 250 ? rawWeight : 72

  const gender = String(S?.profile?.gender || S?.gender || '').toLowerCase().trim()
  const isFemale = gender === 'female' || gender === 'woman' || gender === 'زن' || gender === 'خانم'
  const strideMeters = (heightCm / 100) * (isFemale ? 0.413 : 0.415)

  const distanceMeters = Math.round(safeSteps * strideMeters)
  const activeMinutes = Math.round(safeSteps / 100)
  const activeCalories = Math.round((distanceMeters / 1000) * weightKg * 0.72)

  return { distanceMeters, activeMinutes, activeCalories }
}

export async function getPhoneActivityStatus() {
  const plugin = await getPhoneActivityPlugin()
  if (!plugin?.getStatus) {
    return {
      supported: false,
      available: false,
      hasStepCounter: false,
      hasStepDetector: false,
      granted: false,
      permissionState: 'unsupported',
    }
  }
  try {
    return await plugin.getStatus()
  } catch {
    return {
      supported: false,
      available: false,
      hasStepCounter: false,
      hasStepDetector: false,
      granted: false,
      permissionState: 'unsupported',
    }
  }
}

export async function requestPhoneActivityPermission() {
  const plugin = await getPhoneActivityPlugin()
  if (!plugin?.requestPermission) {
    return { granted: false, supported: false, permissionState: 'unsupported', reason: 'unsupported' }
  }
  try {
    return await plugin.requestPermission()
  } catch (err) {
    return { granted: false, supported: true, permissionState: 'denied', reason: err?.message || 'permission_error' }
  }
}

export async function readPhoneTodaySteps() {
  const plugin = await getPhoneActivityPlugin()
  if (!plugin?.readTodaySteps) {
    return { available: false, steps: 0, source: 'unsupported' }
  }
  try {
    return await plugin.readTodaySteps()
  } catch {
    return { available: false, steps: 0, source: 'error' }
  }
}

export async function readPhoneStepHistory() {
  const plugin = await getPhoneActivityPlugin()
  if (!plugin?.readHistory) {
    return { available: false, granted: false, history: [], hourlySteps: [] }
  }
  try {
    return await plugin.readHistory()
  } catch {
    return { available: false, granted: false, history: [], hourlySteps: [] }
  }
}

/**
 * Subscribes to live step counter & cadence updates while a view is active.
 * Returns a cleanup function that stops native sensor tracking.
 */
export function subscribePhoneSteps(onUpdate) {
  let cancelled = false
  let listenerHandle = null
  let pluginRef = null

  ;(async () => {
    const plugin = await getPhoneActivityPlugin()
    if (!plugin?.startLiveTracking || !plugin?.addListener || cancelled) return
    pluginRef = plugin
    try {
      listenerHandle = await plugin.addListener('stepUpdate', (payload) => {
        if (!cancelled && typeof onUpdate === 'function') onUpdate(payload)
      })
      const started = await plugin.startLiveTracking()
      if (cancelled || !started?.tracking) {
        if (listenerHandle?.remove) await listenerHandle.remove().catch(() => {})
        listenerHandle = null
      }
    } catch {
      // Non-fatal: live updates unavailable on this device
    }
  })()

  return () => {
    cancelled = true
    if (listenerHandle?.remove) {
      listenerHandle.remove().catch(() => {})
      listenerHandle = null
    }
    if (pluginRef?.stopLiveTracking) {
      pluginRef.stopLiveTracking().catch(() => {})
    }
  }
}
