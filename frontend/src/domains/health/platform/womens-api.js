/**
 * Frontend Client for Backend Women's Health & Cycle Telemetry (/api/health-metrics/womens/*)
 */

import { api } from '@shared/api/api.js'

/**
 * Loads complete women's physiological cycle profile.
 */
export async function fetchWomensData() {
  try {
    return await api('/api/health-metrics/womens', { method: 'GET' })
  } catch (err) {
    console.warn('[womens-api] fetch failed:', err.message)
    return { ok: false, error: err.message, data: null }
  }
}

/**
 * Updates cycle parameters, pregnancy settings, todayLog, or modulesConfig.
 */
export async function updateWomensData(patch) {
  if (!patch || typeof patch !== 'object') return { ok: false, error: 'invalid patch' }
  try {
    return await api('/api/health-metrics/womens', {
      method: 'POST',
      body: JSON.stringify(patch)
    })
  } catch (err) {
    console.warn('[womens-api] update failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Creates or updates a self-report symptom/bleeding log entry.
 */
export async function saveWomensLog(logEntry) {
  if (!logEntry || typeof logEntry !== 'object') return { ok: false, error: 'invalid log entry' }
  try {
    return await api('/api/health-metrics/womens/log', {
      method: 'POST',
      body: JSON.stringify(logEntry)
    })
  } catch (err) {
    console.warn('[womens-api] save log failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Deletes a self-report symptom log entry.
 */
export async function deleteWomensLog(logId) {
  if (!logId) return { ok: false, error: 'logId required' }
  try {
    return await api(`/api/health-metrics/womens/log?id=${encodeURIComponent(logId)}`, {
      method: 'DELETE'
    })
  } catch (err) {
    console.warn('[womens-api] delete log failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Starts period today: resets cycle day to 1 and re-dates cycle.
 */
export async function startPeriodTodayApi() {
  try {
    return await api('/api/health-metrics/womens/start-period', { method: 'POST' })
  } catch (err) {
    console.warn('[womens-api] start period failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Updates companions list, scopes, or adds/removes companion.
 */
export async function updateWomensCompanions(payload) {
  try {
    return await api('/api/health-metrics/womens/companions', {
      method: 'POST',
      body: JSON.stringify(payload || {})
    })
  } catch (err) {
    console.warn('[womens-api] update companions failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Sends a supportive nudge/note to companion or friend.
 */
export async function sendWomensNudge(payload) {
  try {
    return await api('/api/health-metrics/womens/nudge', {
      method: 'POST',
      body: JSON.stringify(payload || {})
    })
  } catch (err) {
    console.warn('[womens-api] send nudge failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Resets user's women's health document to defaults.
 */
export async function resetWomensData() {
  try {
    return await api('/api/health-metrics/womens/reset', { method: 'POST' })
  } catch (err) {
    console.warn('[womens-api] reset failed:', err.message)
    return { ok: false, error: err.message }
  }
}
