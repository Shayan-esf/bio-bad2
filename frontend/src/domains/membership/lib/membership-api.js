/**
 * Frontend Client for Gym Membership Pass Backend Endpoints (/api/membership)
 */

import { api } from '@shared/api/api.js'

/**
 * Fetches user's current membership pass from server.
 * Returns { ok: true, membership } or { ok: false, error }
 */
export async function fetchMembership() {
  try {
    return await api('/api/membership', { method: 'GET' })
  } catch (err) {
    console.warn('[membership-api] fetchMembership failed:', err.message)
    return { ok: false, error: err.message, membership: null }
  }
}

/**
 * Saves or updates gym membership pass (self-declared or coach-issued).
 */
export async function saveMembership(membershipData) {
  if (!membershipData || typeof membershipData !== 'object') {
    return { ok: false, error: 'invalid membership data' }
  }
  try {
    return await api('/api/membership', {
      method: 'POST',
      body: JSON.stringify(membershipData)
    })
  } catch (err) {
    console.warn('[membership-api] saveMembership failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Deactivates or clears membership pass on server.
 */
export async function deleteMembership() {
  try {
    return await api('/api/membership', { method: 'DELETE' })
  } catch (err) {
    console.warn('[membership-api] deleteMembership failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Sends a push notification alert for membership expiration.
 */
export async function notifyMembershipExpiry(data = {}) {
  try {
    return await api('/api/membership/notify-expiry', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  } catch (err) {
    console.warn('[membership-api] notifyMembershipExpiry failed:', err.message)
    return { ok: false, error: err.message }
  }
}
