import { BIOPOD_ADDONS, addonById } from './addons-data.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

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
