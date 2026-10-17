/**
 * Multi-Platform Health Provider Layer
 * Unified facade abstracting platform-specific health APIs:
 * - Google Health Connect (Android)
 * - Apple HealthKit (iOS - future)
 * - Mock / No-op (Web, Desktop, Emulators)
 */

import { MOBILE, isAndroid, isIOS } from './mobile.js'
import * as HealthSync from './health-sync.js'

export const HEALTH_PROVIDERS = {
  HEALTH_CONNECT: 'health-connect',
  HEALTHKIT: 'healthkit',
  NONE: 'none'
}

/**
 * Detects the active health provider platform.
 */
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
      granted: !!s.granted
    }
  }

  if (type === HEALTH_PROVIDERS.HEALTHKIT) {
    // Scaffolded for iOS HealthKit
    return {
      provider: HEALTH_PROVIDERS.HEALTHKIT,
      status: 'unsupported',
      granted: false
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

  return { granted: false }
}

/**
 * Opens platform health management settings.
 */
export async function openHealthSettings() {
  const type = await getProviderType()

  if (type === HEALTH_PROVIDERS.HEALTH_CONNECT) {
    await HealthSync.openHealthConnect()
  }
}

/**
 * Performs delta or full synchronization of vitals, sleep, and workouts.
 */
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

  return { ok: false, reason: 'unsupported_platform' }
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
