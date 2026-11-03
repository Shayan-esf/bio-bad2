import { BIOPOD_ADDONS, addonById } from './addons-data.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getActiveModuleTiers } from '@domains/subscription/lib/subscription.js'

/**
 * Addon Lifecycle Statuses:
 * - 'active': Running, its cards appear on dashboard/settings
 * - 'disabled': Switched off by user (cards hidden, data kept intact)
 * - 'removed': Not activated on account (or removed)
 * - 'activating': Spinner transition state during activation
 */

export const ADDON_STATUS = {
  active: 'active',
  disabled: 'disabled',
  removed: 'removed',
  activating: 'activating',
}

/**
 * Check the status of an addon.
 * If not explicitly saved in S.addons, check default `enabled` in BIOPOD_ADDONS.
 */
export function addonStatusOf(S, addonId) {
  if (S?.addons && typeof S.addons[addonId] === 'string') {
    return S.addons[addonId]
  }
  const meta = addonById(addonId)
  if (meta?.enabled) return ADDON_STATUS.active
  return ADDON_STATUS.removed
}

/**
 * Check whether an addon is currently active and should show its cards.
 */
export function isAddonActive(S, addonId) {
  return addonStatusOf(S, addonId) === ADDON_STATUS.active
}

/**
 * Determine allowed subscription tiers for an addon, incorporating admin overrides.
 */
export function getAddonAllowedTiers(addonOrId, S = null) {
  const addonId = typeof addonOrId === 'string' ? addonOrId : addonOrId?.id
  const customMap = getActiveModuleTiers(S)
  if (addonId && customMap && customMap[addonId]) {
    const val = customMap[addonId]
    if (Array.isArray(val)) return val
    if (val === 'free' || val === 'basic') return ['basic', 'plus', 'premium']
    if (val === 'plus') return ['plus', 'premium']
    if (val === 'pro' || val === 'premium') return ['premium']
  }
  const meta = typeof addonOrId === 'object' ? addonOrId : addonById(addonId)
  const access = meta?.access || 'free'
  if (access === 'free') return ['basic', 'plus', 'premium']
  if (access === 'plus') return ['plus', 'premium']
  if (access === 'pro' || access === 'premium') return ['premium']
  return ['basic', 'plus', 'premium']
}

/**
 * Check whether a user's subscription tier has access to an addon.
 */
export function canAccessAddon(subscriptionOrTier, addonOrAccess, S = null) {
  const rawTier = typeof subscriptionOrTier === 'string'
    ? subscriptionOrTier
    : (subscriptionOrTier?.tier || 'basic')
  const tier = (rawTier === 'pro' || rawTier === 'premium')
    ? 'premium'
    : (rawTier === 'free' || rawTier === 'basic')
      ? 'basic'
      : rawTier

  // 1. If addon object or valid addon ID is given, check dynamic allowed tiers
  const addonId = typeof addonOrAccess === 'object'
    ? addonOrAccess?.id
    : (typeof addonOrAccess === 'string' && BIOPOD_ADDONS.some(a => a.id === addonOrAccess) ? addonOrAccess : null)

  if (addonId) {
    const allowed = getAddonAllowedTiers(addonId, S)
    return allowed.includes(tier)
  }

  // 2. Fallback to direct access tag string ('free', 'plus', 'pro', 'premium')
  const access = typeof addonOrAccess === 'string'
    ? addonOrAccess
    : (addonOrAccess?.access || 'free')

  if (access === 'free' || access === 'basic') return true
  if (access === 'plus') return tier === 'plus' || tier === 'premium'
  if (access === 'pro' || access === 'premium') return tier === 'premium'
  return true
}

/**
 * Get the metadata of the required tier for an addon.
 */
export function getRequiredTierForAddon(addonOrAccess, S = null) {
  const addonId = typeof addonOrAccess === 'object'
    ? addonOrAccess?.id
    : (typeof addonOrAccess === 'string' && BIOPOD_ADDONS.some(a => a.id === addonOrAccess) ? addonOrAccess : null)

  if (addonId) {
    const allowed = getAddonAllowedTiers(addonId, S)
    if (allowed.includes('basic')) {
      return {
        tier: 'basic',
        titleFa: 'پایه (رایگان)',
        titleEn: 'Basic',
        color: '#10B981',
      }
    }
    if (allowed.includes('plus')) {
      return {
        tier: 'plus',
        titleFa: 'پلاس',
        titleEn: 'Plus',
        color: '#0284C7',
      }
    }
    return {
      tier: 'premium',
      titleFa: 'پریمیوم',
      titleEn: 'Premium',
      color: '#8B5CF6',
    }
  }

  const access = typeof addonOrAccess === 'string'
    ? addonOrAccess
    : (addonOrAccess?.access || 'free')

  if (access === 'pro' || access === 'premium') {
    return {
      tier: 'premium',
      titleFa: 'پریمیوم',
      titleEn: 'Premium',
      color: '#8B5CF6',
    }
  }
  if (access === 'plus') {
    return {
      tier: 'plus',
      titleFa: 'پلاس',
      titleEn: 'Plus',
      color: '#0284C7',
    }
  }
  return {
    tier: 'basic',
    titleFa: 'پایه (رایگان)',
    titleEn: 'Basic',
    color: '#10B981',
  }
}

/**
 * Check whether an addon is on the account (either active or disabled).
 */
export function isAddonOnAccount(S, addonId) {
  const st = addonStatusOf(S, addonId)
  return st === ADDON_STATUS.active || st === ADDON_STATUS.disabled
}

/**
 * Count total active addons.
 */
export function activeAddonsCount(S) {
  return BIOPOD_ADDONS.filter(a => isAddonActive(S, a.id)).length
}

/**
 * Activate an addon with smooth state transition.
 */
export function activateAddon(update, addonId, toast, isFa) {
  const addon = addonById(addonId)
  const name = addon ? (isFa ? addon.name : addon.englishName) : addonId

  update(draft => {
    if (!draft.addons) draft.addons = {}
    draft.addons[addonId] = ADDON_STATUS.active
  }, false)

  if (toast) {
    toast(isFa ? `افزودنی «${name}» فعال شد` : `Addon "${name}" activated`)
  }
}

/**
 * Toggle enable/disable status.
 */
export function toggleAddon(update, addonId, enabled, toast, isFa) {
  const addon = addonById(addonId)
  const name = addon ? (isFa ? addon.name : addon.englishName) : addonId

  update(draft => {
    if (!draft.addons) draft.addons = {}
    draft.addons[addonId] = enabled ? ADDON_STATUS.active : ADDON_STATUS.disabled
  }, false)

  if (toast) {
    toast(
      enabled
        ? (isFa ? `«${name}» دوباره فعال شد` : `"${name}" reactivated`)
        : (isFa ? `«${name}» غیرفعال شد؛ داده‌هایت محفوظ است` : `"${name}" disabled; data preserved`)
    )
  }
}

/**
 * Remove an addon from account.
 */
export function removeAddon(update, addonId, toast, isFa) {
  const addon = addonById(addonId)
  const name = addon ? (isFa ? addon.name : addon.englishName) : addonId

  update(draft => {
    if (!draft.addons) draft.addons = {}
    draft.addons[addonId] = ADDON_STATUS.removed
  }, false)

  if (toast) {
    toast(
      isFa
        ? `«${name}» از حسابت برداشته شد`
        : `"${name}" removed from your account`
    )
  }
}
