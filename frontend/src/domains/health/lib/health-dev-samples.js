/**
 * Health Telemetry Sample Data & Development Helpers
 * Provides deterministic, physiologically sound mock biometrics
 * for all 11 health cards across live, sample, empty, and disconnected states.
 */

export const HEALTH_SAMPLE_TELEMETRY = {
  syncStatus: {
    statusInfo: { status: 'available', granted: true, provider: 'health_connect' },
    healthConfig: { on: true, written: {}, at: Date.now() - 1000 * 60 * 18 },
    isConnected: true,
    syncing: false,
    activeSensors: 6,
    hasData: true,
  },
  steps: {
    steps: 8420,
    goal: 10000,
    distanceMeters: 6240,
    activeMinutes: 52,
    hasData: true,
  },
  heartRate: {
    currentBpm: 74,
    samples: [65, 61, 57, 51, 58, 66, 84, 79, 90, 106, 93, 85, 76, 81, 89, 83, 88, 113, 142, 118, 111, 96, 82, 75, 79, 71, 68, 74],
    restingBpm: 58,
    minBpm: 51,
    maxBpm: 142,
    status: 'resting',
    hasData: true,
  },
  hrv: {
    hrvMs: 68,
    baselineMs: 58,
    score: 86,
    status: 'optimal',
    hasData: true,
  },
  sleep: {
    durationMinutes: 465, // 7h 45m
    score: 88,
    deepMinutes: 110,
    remMinutes: 95,
    lightMinutes: 240,
    awakeMinutes: 20,
    efficiency: 94,
    hasData: true,
  },
  calories: {
    activeCalories: 640,
    basalCalories: 1750,
    goal: 800,
    hasData: true,
  },
  bloodOxygen: {
    spo2: 98,
    samples: [97, 96, 95, 97, 98, 99, 98, 96, 97, 96, 98, 99, 97, 98, 99, 100, 98, 97, 99, 98],
    minNightSpo2: 95,
    status: 'optimal',
    hasData: true,
  },
  bloodPressure: {
    systolic: 118,
    diastolic: 76,
    pulse: 64,
    status: 'optimal',
    hasData: true,
  },
  bodyComposition: {
    weightKg: 78.4,
    bodyFatPercent: 14.8,
    bmi: 23.2,
    unit: 'kg',
    hasData: true,
  },
  skinTemperature: {
    deltaCelsius: 0.2,
    baselineCelsius: 36.6,
    status: 'stable',
    hasData: true,
  },
  menstrualCycle: {
    currentDay: 14,
    cycleLength: 28,
    phase: 'ovulation',
    hasData: true,
  },
}

export const HEALTH_EMPTY_TELEMETRY = {
  syncStatus: {
    statusInfo: { status: 'available', granted: true, provider: 'health_connect' },
    healthConfig: { on: true, written: {}, at: null },
    isConnected: true,
    syncing: false,
    activeSensors: 0,
    hasData: false,
  },
  steps: {
    steps: null,
    goal: 10000,
    distanceMeters: null,
    activeMinutes: null,
    hasData: false,
  },
  heartRate: {
    currentBpm: null,
    restingBpm: null,
    minBpm: null,
    maxBpm: null,
    status: 'resting',
    hasData: false,
  },
  hrv: {
    hrvMs: null,
    baselineMs: 58,
    score: null,
    status: 'optimal',
    hasData: false,
  },
  sleep: {
    durationMinutes: null,
    score: null,
    deepMinutes: null,
    remMinutes: null,
    lightMinutes: null,
    awakeMinutes: null,
    efficiency: null,
    hasData: false,
  },
  calories: {
    activeCalories: null,
    basalCalories: 1750,
    goal: 800,
    hasData: false,
  },
  bloodOxygen: {
    spo2: null,
    minNightSpo2: null,
    status: 'optimal',
    hasData: false,
  },
  bloodPressure: {
    systolic: null,
    diastolic: null,
    pulse: null,
    status: 'optimal',
    hasData: false,
  },
  bodyComposition: {
    weightKg: null,
    bodyFatPercent: null,
    bmi: null,
    unit: 'kg',
    hasData: false,
  },
  skinTemperature: {
    deltaCelsius: null,
    baselineCelsius: 36.6,
    status: 'stable',
    hasData: false,
  },
  menstrualCycle: {
    currentDay: null,
    cycleLength: 28,
    phase: 'ovulation',
    hasData: false,
  },
}

export const HEALTH_DISCONNECTED_TELEMETRY = {
  ...HEALTH_EMPTY_TELEMETRY,
  syncStatus: {
    statusInfo: { status: 'unsupported', granted: false, provider: 'health_connect' },
    healthConfig: { on: false, written: {}, at: 0 },
    isConnected: false,
    syncing: false,
    activeSensors: 0,
    hasData: false,
  },
}

export const HEALTH_CHECKING_TELEMETRY = {
  ...HEALTH_EMPTY_TELEMETRY,
  syncStatus: {
    statusInfo: { status: 'checking', granted: false, provider: 'health_connect' },
    healthConfig: { on: false, written: {}, at: 0 },
    isConnected: false,
    syncing: true,
    activeSensors: 0,
    hasData: false,
  },
}

/**
 * Resolves active telemetry based on developer preview mode.
 * @param {string} mode - 'live' | 'sample' | 'empty' | 'disconnected' | 'checking'
 * @param {object} liveTelemetry - live telemetry from device/server adapter
 * @returns {object} resolved telemetry object
 */
export function resolveDevHealthTelemetry(mode, liveTelemetry) {
  switch (mode) {
    case 'sample':
      return HEALTH_SAMPLE_TELEMETRY
    case 'empty':
      return HEALTH_EMPTY_TELEMETRY
    case 'disconnected':
      return HEALTH_DISCONNECTED_TELEMETRY
    case 'checking':
      return HEALTH_CHECKING_TELEMETRY
    case 'live':
    default:
      return liveTelemetry
  }
}

/**
 * Detailed Mock Datasets for Card Detail Views (Heart, Oxygen, Temperature, Sleep)
 */
export const HEALTH_SAMPLE_HEART_DETAIL = {
  hasData: true,
  currentBpm: 74,
  restingBpm: 58,
  minBpm: 51,
  maxBpm: 142,
  avgBpm: 76,
  hrvMs: 68,
  baselineHrv: 58,
  telemetrySamples: [
    { hour: 0.1, minBpm: 58, maxBpm: 66, averageBpm: 61 },
    { hour: 0.4, minBpm: 55, maxBpm: 64, averageBpm: 59 },
    { hour: 0.7, minBpm: 52, maxBpm: 62, averageBpm: 56 },
    { hour: 1.0, minBpm: 51, maxBpm: 60, averageBpm: 55 },
    { hour: 1.3, minBpm: 54, maxBpm: 65, averageBpm: 58 },
    { hour: 1.6, minBpm: 59, maxBpm: 74, averageBpm: 65 },
    { hour: 1.9, minBpm: 64, maxBpm: 88, averageBpm: 72 },
    { hour: 2.2, minBpm: 68, maxBpm: 92, averageBpm: 78 },
    { hour: 2.5, minBpm: 70, maxBpm: 95, averageBpm: 80 },
    { hour: 2.8, minBpm: 66, maxBpm: 89, averageBpm: 75 },
    { hour: 3.1, minBpm: 68, maxBpm: 94, averageBpm: 77 },
    { hour: 3.4, minBpm: 72, maxBpm: 102, averageBpm: 82 },
    { hour: 3.7, minBpm: 70, maxBpm: 96, averageBpm: 79 },
    { hour: 4.0, minBpm: 75, maxBpm: 115, averageBpm: 88 },
    { hour: 4.3, minBpm: 95, maxBpm: 142, averageBpm: 124 },
    { hour: 4.6, minBpm: 88, maxBpm: 130, averageBpm: 104 },
    { hour: 5.0, minBpm: 72, maxBpm: 98, averageBpm: 82 },
    { hour: 5.3, minBpm: 68, maxBpm: 86, averageBpm: 74 },
    { hour: 5.6, minBpm: 64, maxBpm: 78, averageBpm: 70 },
    { hour: 5.9, minBpm: 60, maxBpm: 72, averageBpm: 64 },
  ],
  rhrRecords: [
    { id: 'sample-rhr-1', date: '2026-10-25', bpm: 59 },
    { id: 'sample-rhr-2', date: '2026-10-26', bpm: 58 },
    { id: 'sample-rhr-3', date: '2026-10-27', bpm: 57 },
    { id: 'sample-rhr-4', date: '2026-10-28', bpm: 60 },
    { id: 'sample-rhr-5', date: '2026-10-29', bpm: 58 },
    { id: 'sample-rhr-6', date: '2026-10-30', bpm: 57 },
    { id: 'sample-rhr-7', date: '2026-10-31', bpm: 58 },
  ],
  hrvRecords: [
    { id: 'sample-hrv-1', date: '2026-10-25', rmssd: 64, value: 64 },
    { id: 'sample-hrv-2', date: '2026-10-26', rmssd: 68, value: 68 },
    { id: 'sample-hrv-3', date: '2026-10-27', rmssd: 65, value: 65 },
    { id: 'sample-hrv-4', date: '2026-10-28', rmssd: 72, value: 72 },
    { id: 'sample-hrv-5', date: '2026-10-29', rmssd: 66, value: 66 },
    { id: 'sample-hrv-6', date: '2026-10-30', rmssd: 70, value: 70 },
    { id: 'sample-hrv-7', date: '2026-10-31', rmssd: 68, value: 68 },
  ],
}

export const HEALTH_SAMPLE_OXYGEN_DETAIL = {
  hasData: true,
  spo2: 98,
  minNightSpo2: 94,
  minToday: 93,
  maxToday: 99,
  avgToday: 97,
  durationUnder90Minutes: 0,
  dropsCount: 0,
  lastCalculatedTime: '۱۲:۴۵',
}

export const HEALTH_SAMPLE_TEMPERATURE_DETAIL = {
  hasData: true,
  deltaCelsius: 0.2,
  baselineCelsius: 36.6,
  minDelta: -0.3,
  maxDelta: 0.5,
  avgDelta: 0.1,
  status: 'stable',
  lastMeasuredTime: '۰۶:۳۰',
}

export const HEALTH_SAMPLE_SLEEP_DETAIL = {
  hasData: true,
  durationMinutes: 465,
  score: 88,
  efficiency: 92,
  deepMinutes: 110,
  remMinutes: 95,
  lightMinutes: 240,
  awakeMinutes: 20,
  bedTime: '23:30',
  wakeTime: '07:15',
  restingBpm: 56,
  hrvMs: 68,
  spo2: 98,
}

export const HEALTH_SAMPLE_STEPS_DETAIL = {
  hasData: true,
  todaySteps: 6500,
  defaultGoal: 10000,
  todayKilometres: 4.6,
  todayCalories: 268,
  todayActiveMinutes: 52,
  lastWeekSteps: 58200,
  weekBars: [
    { label: 'ش', steps: 10200 },
    { label: 'ی', steps: 9600 },
    { label: 'د', steps: 8100 },
    { label: 'س', steps: 5100 },
    { label: 'چ', steps: 10800 },
    { label: 'پ', steps: 12800 },
    { label: 'ج', steps: 6500 },
  ],
  monthBars: [
    { label: 'هفته ۱', steps: 8600 },
    { label: 'هفته ۲', steps: 9100 },
    { label: 'هفته ۳', steps: 7400 },
    { label: 'هفته ۴', steps: 9400 },
  ],
  sixMonthsBars: [
    { label: 'اسفند', steps: 6800 },
    { label: 'فروردین', steps: 7400 },
    { label: 'اردیبهشت', steps: 8200 },
    { label: 'خرداد', steps: 8800 },
    { label: 'تیر', steps: 9100 },
    { label: 'مرداد', steps: 9400 },
  ],
}



