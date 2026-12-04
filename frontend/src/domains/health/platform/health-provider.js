/**
 * Multi-Platform Health Provider Layer
 * Unified facade abstracting platform-specific health APIs:
 * - Google Health Connect (Android)
 * - Apple HealthKit (iOS)
 * - Mock / No-op (Web, Desktop, Emulators)
 */

import { MOBILE, isAndroid, isIOS } from '@app/lib/mobile.js'
import * as HealthSync from './health-sync.js'
import * as HealthKit from './healthkit.js'

export const HEALTH_PROVIDERS = {
  HEALTH_CONNECT: 'health-connect',
  HEALTHKIT: 'healthkit',
  NONE: 'none'
}

/**
 * Detects the active health provider platform.
 */
export function canReadHealthProvider(status) {
  return status?.status === 'available' && (status.readGranted ?? status.granted)
}

export async function getProviderType() {
  if (!MOBILE) return HEALTH_PROVIDERS.NONE
  if (await isAndroid()) return HEALTH_PROVIDERS.HEALTH_CONNECT
  if (await isIOS()) return HEALTH_PROVIDERS.HEALTHKIT
  return HEALTH_PROVIDERS.NONE
}

/**
 * Returns overall provider readiness and granted permissions status.
 * @returns {Promise<{ provider: string, status: string, granted: boolean }>}
 */
export async function getProviderStatus() {
  const type = await getProviderType()

  if (type === HEALTH_PROVIDERS.HEALTH_CONNECT) {
    const s = await HealthSync.healthStatus()
    return {
      provider: HEALTH_PROVIDERS.HEALTH_CONNECT,
      status: s.status,
      granted: !!s.granted,
      ...(Array.isArray(s.grantedPermissions) ? { grantedPermissions: s.grantedPermissions } : {}),
      ...(typeof s.skinTemperatureSupported === 'boolean' ? { skinTemperatureSupported: s.skinTemperatureSupported } : {}),
      ...(s.readGranted != null ? { readGranted: s.readGranted } : {})
    }
  }

  if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    const s = await HealthKit.healthKitStatus()
    return {
      provider: HEALTH_PROVIDERS.HEALTHKIT,
      ...s
    }
  }

  return {
    provider: HEALTH_PROVIDERS.NONE,
    status: 'unsupported',
    granted: false
  }
}

/**
 * Requests required health permissions.
 */
export async function requestHealthPermissions() {
  const type = await getProviderType()

  if (type === HEALTH_PROVIDERS.HEALTH_CONNECT) {
    return await HealthSync.enableHealth()
  }

  if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    return await HealthKit.requestHealthKitPermissions()
  }

  return { granted: false }
}

/**
 * Enables health integration and requests permissions.
 */
export async function enableHealthProvider(S = null) {
  const type = await getProviderType()
  if (type === HEALTH_PROVIDERS.HEALTH_CONNECT) {
    return await HealthSync.enableHealth(S)
  }
  if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    const res = await HealthKit.requestHealthKitPermissions()
    if (res.granted && S) {
      await HealthKit.syncHealthKit(S).catch(() => {})
    }
    const h = await HealthKit.loadHealthKit()
    return { ok: res.granted, health: h }
  }
  return { ok: false, reason: 'unsupported_platform' }
}

/**
 * Disables health integration.
 */
export async function disableHealthProvider(opts = {}) {
  const type = await getProviderType()
  if (type === HEALTH_PROVIDERS.HEALTH_CONNECT) {
    return await HealthSync.disableHealth(opts)
  }
  if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    const h = await HealthKit.loadHealthKit()
    const next = { ...h, on: false }
    await HealthKit.saveHealthKit(next)
    return next
  }
  return { on: false }
}

/**
 * Loads current health configuration for active provider.
 */
export async function loadHealthConfig() {
  const type = await getProviderType()
  if (type === HEALTH_PROVIDERS.HEALTH_CONNECT) {
    return await HealthSync.loadHealth()
  }
  if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    return await HealthKit.loadHealthKit()
  }
  return { on: false, written: {}, at: 0 }
}

/**
 * Opens platform health management settings.
 */
export async function openHealthSettings() {
  const type = await getProviderType()

  if (type === HEALTH_PROVIDERS.HEALTH_CONNECT) {
    await HealthSync.openHealthConnect()
  } else if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    await HealthKit.openHealthKitSettings()
  }
}

/**
 * Performs delta or full synchronization of vitals, sleep, and workouts.
 */
export async function syncProviderWorkouts(state) {
  if (!MOBILE) return
  if (await isIOS()) return HealthKit.syncHealthKit(state)
  return HealthSync.syncHealth(state)
}

export async function syncHealth(S = null, options = { delta: true }) {
  const type = await getProviderType()

  if (type === HEALTH_PROVIDERS.HEALTH_CONNECT) {
    if (S) {
      await HealthSync.syncHealth(S)
    }
    if (options.delta) {
      return await HealthSync.syncHealthDelta()
    }
    return await HealthSync.syncHealthVitalsToBackend()
  }

  if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    if (S) {
      await HealthKit.syncHealthKit(S)
    }
    return await HealthKit.syncHealthKitVitalsToBackend()
  }

  return { ok: false, reason: 'unsupported_platform' }
}

/**
 * Reads daily aggregates from the active health provider.
 */
export async function readProviderAggregates(opts = {}) {
  const type = await getProviderType()
  if (type === HEALTH_PROVIDERS.HEALTH_CONNECT) {
    return await HealthSync.readHealthAggregates(opts)
  }
  if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    return await HealthKit.readHealthKitAggregates(opts)
  }
  return {}
}

/**
 * Reads vitals (heart rate, HRV, SpO2, blood pressure) from the active health provider.
 */
export async function readProviderVitals(opts = {}) {
  const type = await getProviderType()
  if (type === HEALTH_PROVIDERS.HEALTH_CONNECT) {
    return await HealthSync.readHealthVitals(opts)
  }
  if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    return await HealthKit.readHealthKitVitals(opts)
  }
  return {}
}

/**
 * Synchronizes biometric vitals to backend from active health provider.
 */
export async function syncProviderVitalsToBackend(opts = {}) {
  const type = await getProviderType()
  if (type === HEALTH_PROVIDERS.HEALTH_CONNECT) {
    return await HealthSync.syncHealthVitalsToBackend(opts)
  }
  if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    return await HealthKit.syncHealthKitVitalsToBackend(opts)
  }
  return { ok: false, reason: 'unsupported_platform' }
}

/**
 * Reads demographic and body profile data (age, birthDate, biologicalSex, heightCm, weightKg)
 * from platform health provider (e.g. Apple HealthKit on iOS).
 */
export async function readHealthProfile() {
  const type = await getProviderType()
  if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    return await HealthKit.readHealthKitProfile()
  }
  return null
}

/**
 * Reads past workout frequency and experience metrics from active health provider.
 */
export async function readWorkoutHistory() {
  const type = await getProviderType()
  if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    return await HealthKit.readHealthKitWorkoutHistory()
  }
  return null
}

/**
 * Reads immediate cached morning vitals if available.
 */
export async function getMorningVitals() {
  const type = await getProviderType()

  if (type === HEALTH_PROVIDERS.HEALTH_CONNECT) {
    return await HealthSync.getCachedMorningVitals()
  }

  return null
}
