/**
 * Health Connect & Biometric Telemetry Types & Schema Definitions
 */

export const HEALTH_RECORD_TYPES = {
  SLEEP_SESSION: 'sleep_session',
  HEART_RATE: 'heart_rate',
  RESTING_HEART_RATE: 'resting_heart_rate',
  HEART_RATE_VARIABILITY: 'heart_rate_variability',
  STEPS: 'steps',
  ACTIVE_CALORIES: 'active_calories',
  TOTAL_CALORIES: 'total_calories',
  DISTANCE: 'distance',
  WEIGHT: 'weight',
  BODY_FAT: 'body_fat',
  SPO2: 'spo2',
  BLOOD_PRESSURE: 'blood_pressure',
  HYDRATION: 'hydration',
  VO2_MAX: 'vo2_max',
}

export const SLEEP_STAGES = {
  UNKNOWN: 0,
  AWAKE: 1,
  SLEEPING: 2,
  OUT_OF_BED: 3,
  LIGHT: 4,
  DEEP: 5,
  REM: 6,
}

/**
 * Normalizes daily summary before sending to backend or storing locally
 */
export function normalizeDailySummary(raw = {}) {
  if (!raw || !raw.date) return null
  const date = String(raw.date).slice(0, 10)
  return {
    date,
    steps: raw.steps != null ? Math.max(0, Math.round(Number(raw.steps) || 0)) : undefined,
    activeCalories: raw.activeCalories != null ? Math.max(0, Math.round(Number(raw.activeCalories) || 0)) : undefined,
    totalCalories: raw.totalCalories != null ? Math.max(0, Math.round(Number(raw.totalCalories) || 0)) : undefined,
    distanceMeters: raw.distanceMeters != null ? Math.max(0, Math.round(Number(raw.distanceMeters) || 0)) : undefined,
    sleepMinutes: raw.sleepMinutes != null ? Math.max(0, Math.round(Number(raw.sleepMinutes) || 0)) : undefined,
    sleepScore: raw.sleepScore != null ? Math.min(100, Math.max(0, Math.round(Number(raw.sleepScore) || 0))) : undefined,
    restingHeartRate: raw.restingHeartRate != null ? Math.round(Number(raw.restingHeartRate) || 0) : undefined,
    hrvRmssd: raw.hrvRmssd != null ? Math.round(Number(raw.hrvRmssd) || 0) : undefined,
    weightKg: raw.weightKg != null ? Number(Number(raw.weightKg).toFixed(2)) : undefined,
    bodyFatPercent: raw.bodyFatPercent != null ? Number(Number(raw.bodyFatPercent).toFixed(1)) : undefined,
    spo2: raw.spo2 != null ? Math.round(Number(raw.spo2) || 0) : undefined,
    syncedAt: Date.now()
  }
}

/**
 * Normalizes sleep session from Health Connect
 */
export function normalizeSleepSession(raw = {}) {
  if (!raw || !raw.start || !raw.end) return null
  const start = Number(raw.start)
  const end = Number(raw.end)
  const durationMinutes = Math.max(0, Math.round((end - start) / 60000))

  return {
    id: raw.id || `sleep_${start}_${end}`,
    start,
    end,
    durationMinutes: raw.durationMinutes || durationMinutes,
    title: raw.title || 'Sleep Session',
    stages: Array.isArray(raw.stages) ? raw.stages : [],
    notes: raw.notes || ''
  }
}
