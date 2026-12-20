/**
 * Frontend Client for Backend Health Telemetry Endpoints (/api/health-metrics/*)
 */

import { api } from '@shared/api/api.js'

/**
 * Uploads a batch of health metrics (daily summaries, sleep sessions, HR samples) to the backend.
 */
export async function syncHealthTelemetry(batch) {
  if (!batch || typeof batch !== 'object') return { ok: false, error: 'invalid batch' }
  try {
    return await api('/api/health-metrics/sync', {
      method: 'POST',
      body: JSON.stringify(batch)
    })
  } catch (err) {
    console.warn('[health-api] sync failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Retrieves aggregate health statistics and daily summaries for a given date range.
 */
export async function fetchHealthSummary({ fromDate, toDate, limit = 30 } = {}) {
  try {
    const params = new URLSearchParams()
    if (fromDate) params.set('fromDate', fromDate)
    if (toDate) params.set('toDate', toDate)
    if (limit) params.set('limit', String(limit))

    const query = params.toString() ? `?${params.toString()}` : ''
    return await api(`/api/health-metrics/summary${query}`, { method: 'GET' })
  } catch (err) {
    console.warn('[health-api] fetch summary failed:', err.message)
    return { ok: false, error: err.message, summaries: [], stats: null }
  }
}

/**
 * Retrieves specific timeseries records (e.g. sleep sessions, heartRate).
 */
export async function fetchHealthRecords({ type = 'daily', fromTime, toTime, limit = 100, timeout = 3000 } = {}) {
  try {
    const params = new URLSearchParams()
    if (type) params.set('type', type)
    if (fromTime) params.set('fromTime', String(fromTime))
    if (toTime) params.set('toTime', String(toTime))
    if (limit) params.set('limit', String(limit))

    return await api(`/api/health-metrics/records?${params.toString()}`, { method: 'GET', timeout })
  } catch (err) {
    console.warn('[health-api] fetch records failed:', err.message)
    return { ok: false, error: err.message, records: [], stats: null }
  }
}

/**
 * Retrieves fat burn metabolic analysis and substrate oxidation partition.
 */
export async function fetchFatBurnSummary({ date, fromTime, toTime } = {}) {
  try {
    const params = new URLSearchParams()
    if (date) params.set('date', date)
    if (fromTime) params.set('fromTime', String(fromTime))
    if (toTime) params.set('toTime', String(toTime))

    return await api(`/api/health-metrics/fat-burn?${params.toString()}`, { method: 'GET' })
  } catch (err) {
    console.warn('[health-api] fetch fat-burn failed:', err.message)
    return { ok: false, error: err.message, analysis: null }
  }
}

/**
 * Retrieves card detail timeseries and clinical analytics for any metric
 * (steps, heart_rate, resting_heart_rate, hrv, sleep, calories, blood_oxygen,
 * blood_pressure, body_composition, skin_temperature, menstrual_cycle, vo2_max, blood_glucose).
 */
export async function fetchMetricDetail(metricType, { fromTime, toTime, limit = 100 } = {}) {
  return await fetchHealthRecords({ type: metricType, fromTime, toTime, limit })
}

/**
 * Checks server health telemetry status.
 */
export async function fetchHealthStatus() {
  try {
    return await api('/api/health-metrics/status', { method: 'GET' })
  } catch (err) {
    return { ok: false, error: err.message }
  }
}

/**
 * Retrieves the latest consolidated health telemetry snapshot for dashboard cards.
 */
export async function fetchHealthLatest({ timeout = 3000 } = {}) {
  try {
    return await api('/api/health-metrics/latest', { method: 'GET', timeout })
  } catch (err) {
    console.warn('[health-api] fetch latest failed:', err.message)
    return { ok: false, error: err.message, hasData: false, latestVitals: null }
  }
}

/**
 * Retrieves recent health sync events history from the backend.
 */
export async function fetchHealthSyncHistory({ limit = 20 } = {}) {
  try {
    return await api(`/api/health-metrics/history?limit=${limit}`, { method: 'GET' })
  } catch (err) {
    console.warn('[health-api] fetch sync history failed:', err.message)
    return { ok: false, error: err.message, history: [] }
  }
}

/**
 * Retrieves chronological health and activity events for a given local date.
 */
export async function fetchHealthTimeline({ date, limit = 30, timeout = 3000 } = {}) {
  try {
    const params = new URLSearchParams()
    if (date) params.set('date', date)
    if (limit) params.set('limit', String(limit))
    const query = params.toString() ? `?${params.toString()}` : ''
    return await api(`/api/health-metrics/timeline${query}`, { method: 'GET', timeout })
  } catch (err) {
    console.warn('[health-api] fetch timeline failed:', err.message)
    return { ok: false, error: err.message, events: [] }
  }
}

/**
 * Retrieves deterministic rule-based health status brief (no AI).
 */
export async function fetchHealthBrief({ date, period = 'daily', timeout = 3000 } = {}) {
  try {
    const params = new URLSearchParams()
    if (date) params.set('date', date)
    if (period) params.set('period', period)
    const query = params.toString() ? `?${params.toString()}` : ''
    return await api(`/api/health-metrics/brief${query}`, { method: 'GET', timeout })
  } catch (err) {
    console.warn('[health-api] fetch brief failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Retrieves backend stamina, movement load (ACWR), calorie burn & VO2max band report.
 */
export async function fetchHealthStamina({ date, timeout = 4000 } = {}) {
  try {
    const params = new URLSearchParams()
    if (date) params.set('date', date)
    const query = params.toString() ? `?${params.toString()}` : ''
    return await api(`/api/health-metrics/stamina${query}`, { method: 'GET', timeout })
  } catch (err) {
    console.warn('[health-api] fetch stamina failed:', err.message)
    return { ok: false, error: err.message }
  }
}

/**
 * Permanently removes user's health telemetry on server.
 */
export async function deleteHealthTelemetry() {
  try {
    return await api('/api/health-metrics', { method: 'DELETE' })
  } catch (err) {
    return { ok: false, error: err.message }
  }
}
