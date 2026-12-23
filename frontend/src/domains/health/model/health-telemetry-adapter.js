import { byMeasurementTime, healthRecordDate, recordTime, sleepDays } from './provider-records.js'
import { evaluateBiometricsPillar } from '../lib/readiness/readiness-pillars.js'
import { mergeHealthScoreData } from '../lib/readiness/health-overview.js'
import { estimateMobilityFromSteps } from '../platform/phone-activity.js'

/**
 * Health Telemetry Adapter
 * Maps raw Health Connect records, device aggregates, and OpenGym store
 * into standardized, sanitized props for all 11 biometric cards with physiological fallbacks.
 */

/**
 * Calculates Body Mass Index (BMI).
 * @param {number} weightKg
 * @param {number} heightCm
 * @returns {number} BMI rounded to 1 decimal place
 */
export function calculateBmi(weightKg, heightCm) {
  if (!weightKg || !heightCm || heightCm <= 0) return 23.2
  const heightM = heightCm / 100
  const bmi = weightKg / (heightM * heightM)
  return Number(bmi.toFixed(1))
}

/**
 * Derives Sleep Score (0-100) from total duration and stage distribution.
 */
export function calculateSleepScore(durationMinutes = 465, deepMinutes = 110, remMinutes = 95) {
  if (!durationMinutes || durationMinutes <= 0) return 75
  // Optimal: 7-9 hours (420-540 mins)
  const durationRatio = Math.min(1, durationMinutes / 480)
  const durationScore = durationRatio * 50

  // Deep sleep ratio: 15-25% is optimal
  const deepRatio = deepMinutes / Math.max(1, durationMinutes)
  const deepScore = Math.min(25, (deepRatio / 0.2) * 25)

  // REM sleep ratio: 20-25% is optimal
  const remRatio = remMinutes / Math.max(1, durationMinutes)
  const remScore = Math.min(25, (remRatio / 0.2) * 25)

  return Math.min(100, Math.max(30, Math.round(durationScore + deepScore + remScore)))
}

/**
 * Computes HRV autonomic recovery status and score (0-100).
 */
export function calculateHrvRecovery(rmssd = 64, baseline = 58) {
  const safeRmssd = Number(rmssd) || 64
  const safeBaseline = Number(baseline) || 58
  const ratio = safeRmssd / Math.max(1, safeBaseline)
  const score = Math.min(100, Math.max(20, Math.round(ratio * 80)))

  let status = 'optimal'
  if (ratio < 0.75) status = 'fatigued'
  else if (ratio < 0.9) status = 'recovering'

  return { score, status }
}

/**
 * Classifies arterial blood pressure.
 */
export function classifyBloodPressure(systolic = 118, diastolic = 78) {
  if (systolic >= 140 || diastolic >= 90) return 'high'
  if (systolic >= 130 || diastolic >= 80) return 'high'
  if (systolic >= 120 && diastolic < 80) return 'elevated'
  if (systolic < 90 || diastolic < 60) return 'low'
  return 'optimal'
}

/**
 * Classifies SpO2 oxygen saturation.
 */
export function classifySpO2(spo2 = 98) {
  if (spo2 >= 95) return 'optimal'
  if (spo2 >= 90) return 'acceptable'
  return 'low'
}

/**
 * Derives menstrual cycle phase from day and total cycle length.
 */
export function calculateCyclePhase(day = 14, totalDays = 28) {
  const safeDay = Math.max(1, Math.min(totalDays, Number(day) || 14))
  if (safeDay <= 5) return 'menstrual'
  if (safeDay <= 11) return 'follicular'
  if (safeDay <= 16) return 'ovulation'
  return 'luteal'
}

/**
 * Master resolver function for Health View.
 * Ingests live telemetry sources and outputs safe props for all 11 cards.
 */
export function resolveHealthTelemetry({
  vitals = null,
  aggregates = null,
  backendData: syncedData = null,
  phoneActivity = null,
  deviceOnly = false,
  todayOnly = false,
  S = null,
  isConnected = false,
  syncing = false,
  statusInfo = null,
  healthConfig = null,
} = {}) {
  const backendData = deviceOnly ? null : syncedData
  const aggs = aggregates || vitals?.aggs || {}
  const vit = vitals?.vit || vitals || {}
  const bLatest = backendData?.latestVitals || {}
  const backendDay = backendData?.dailySummary
  const today = healthRecordDate(Date.now())
  const isTodayDate = (date) => !todayOnly || !date || date === today
  const daily = !backendDay?.date || backendDay.date === today ? backendDay ?? bLatest : {}
  const latest = records => byMeasurementTime(records).at(-1)
  const hrSamples = byMeasurementTime(vit.heartRate).filter(sample => {
    const bpm = Number(sample?.bpm ?? sample)
    return Number.isFinite(bpm) && bpm > 0
  })
  const newestHeart = latest(hrSamples)
  const heartDate = healthRecordDate(recordTime(newestHeart), newestHeart?.zoneOffsetSeconds)
  const heartIsToday = isTodayDate(heartDate)
  const dayHeartSamples = heartIsToday
    ? (heartDate
        ? hrSamples.filter(sample => healthRecordDate(recordTime(sample), sample.zoneOffsetSeconds) === heartDate)
        : hrSamples)
    : []

  // 1. Steps & Mobility
  const hasHcSteps = isConnected && aggs.steps != null
  const hasPhoneSteps = !hasHcSteps && Boolean(phoneActivity?.available && phoneActivity?.steps != null)
  const rawSteps = hasHcSteps
    ? aggs.steps
    : (hasPhoneSteps ? phoneActivity.steps : (daily.steps ?? null))
  const hasSteps = rawSteps != null
  const steps = hasSteps ? Math.round(Number(rawSteps)) : null
  const stepsSource = hasHcSteps
    ? (aggs.stepsSource || 'health_connect')
    : (hasPhoneSteps ? (phoneActivity.source || 'phone_sensor') : null)
  const stepsGoal = Number(S?.goals?.activity?.steps ?? S?.goals?.steps) || 10000
  const estimatedMobility = hasSteps && stepsSource === 'phone_sensor'
    ? estimateMobilityFromSteps(steps, S)
    : null
  const distanceMeters = hasSteps && aggs.distanceMeters != null
    ? Math.round(Number(aggs.distanceMeters))
    : (estimatedMobility?.distanceMeters ?? daily.distanceMeters ?? null)
  const activeMinutes = hasSteps && aggs.activeMinutes != null
    ? Math.round(Number(aggs.activeMinutes))
    : (estimatedMobility?.activeMinutes ?? daily.activeMinutes ?? null)

  // 2. Heart Rate
  const restingRecord = latest(vit.restingHeartRate)
  const restingDate = healthRecordDate(recordTime(restingRecord), restingRecord?.zoneOffsetSeconds)
  const restingIsToday = isTodayDate(restingDate)
  const restingRaw = (isConnected && restingIsToday
    ? restingRecord?.bpm ?? (typeof restingRecord === 'number' ? restingRecord : null)
      ?? (typeof vit.restingHeartRate === 'number' ? vit.restingHeartRate : aggs.restingHeartRate)
    : null)
    ?? bLatest.restingHeartRate
  const restingBpm = restingRaw != null ? Math.round(Number(restingRaw)) : null
  const validBpms = isConnected
    ? dayHeartSamples.map(sample => Number(sample?.bpm ?? sample)).filter(bpm => Number.isFinite(bpm) && bpm > 0)
    : []
  const currentBpm = validBpms.at(-1) ?? backendData?.latestHeartRate?.bpm ?? null
  const minBpm = validBpms.length ? validBpms.reduce((a, b) => Math.min(a, b)) : null
  const maxBpm = validBpms.length ? validBpms.reduce((a, b) => Math.max(a, b)) : null
  const averageBpm = validBpms.length ? Math.round(validBpms.reduce((sum, bpm) => sum + bpm, 0) / validBpms.length) : null
  const hasHeartRate = restingBpm != null || currentBpm != null
  const heartNoTodayData = Boolean(isConnected && todayOnly && !hasHeartRate && (newestHeart != null || restingRecord != null))
  const heartStaleDate = heartNoTodayData ? (heartDate ?? restingDate ?? null) : null
  const heartStatus = restingBpm != null
    ? (restingBpm <= 65 ? 'optimal' : restingBpm <= 80 ? 'resting' : 'elevated')
    : 'resting'

  // 3. HRV Recovery
  const hrvRecord = latest(vit.hrv)
  const hrvRecordDate = healthRecordDate(recordTime(hrvRecord), hrvRecord?.zoneOffsetSeconds)
  const hrvIsToday = isTodayDate(hrvRecordDate)
  const hrvRaw = (isConnected && hrvIsToday
    ? hrvRecord?.rmssd ?? hrvRecord?.sdnn ?? (typeof hrvRecord === 'number' ? hrvRecord : null)
      ?? (typeof vit.hrv === 'number' ? vit.hrv : aggs.hrvRmssd)
    : null) ?? bLatest.hrvRmssd
  const hrvMs = hrvRaw != null ? Math.round(Number(hrvRaw)) : null
  const hrvMethod = isConnected && hrvIsToday && hrvRecord?.sdnn != null ? 'SDNN' : 'RMSSD'
  const hasHrv = hrvMs != null
  const hrvNoTodayData = Boolean(isConnected && todayOnly && !hasHrv && hrvRecord != null)
  const hrvDate = (hrvIsToday ? hrvRecordDate : null) ?? backendDay?.date
  const biometrics = hrvDate ? evaluateBiometricsPillar(
    mergeHealthScoreData(S || {}, backendDay?.date ? [backendDay] : [], isConnected ? { vit, aggs } : null, hrvDate), hrvDate
  ) : null
  const hrvBaselineMs = biometrics?.hrvMethod === hrvMethod ? biometrics.hrvInfo?.baseline ?? null : null
  const hrvRecoveryScore = hrvBaselineMs != null ? biometrics.hrvInfo.score : null
  const hrvStatus = hrvRecoveryScore == null ? 'calibrating' : hrvRecoveryScore >= 80 ? 'optimal' : hrvRecoveryScore >= 60 ? 'balanced' : 'strained'


  // 4. Sleep Telemetry
  const latestDeviceSleep = isConnected ? sleepDays(vit.sleep).at(-1) : null
  const deviceSleepIsToday = latestDeviceSleep ? isTodayDate(latestDeviceSleep.date) : false
  const deviceSleep = deviceSleepIsToday ? latestDeviceSleep : null
  const backendSleep = backendData?.latestSleep
  const sleepDurationMinutes = deviceSleep?.durationMinutes ?? backendSleep?.durationMinutes
    ?? (isConnected ? aggs.sleepMinutes : null) ?? bLatest.sleepMinutes ?? null
  const deepMinutes = deviceSleep ? deviceSleep.deepMinutes : backendSleep?.deepMinutes ?? bLatest.deepSleepMinutes ?? null
  const remMinutes = deviceSleep ? deviceSleep.remMinutes : backendSleep?.remMinutes ?? bLatest.remSleepMinutes ?? null
  const lightMinutes = deviceSleep ? deviceSleep.lightMinutes : backendSleep?.lightMinutes ?? bLatest.lightSleepMinutes ?? null
  const awakeMinutes = deviceSleep ? deviceSleep.awakeMinutes : backendSleep?.awakeMinutes ?? bLatest.awakeMinutes ?? null
  const sleepEfficiency = deviceSleep ? deviceSleep.sleepEfficiency : backendSleep?.sleepEfficiency ?? bLatest.sleepEfficiency ?? null
  const sleepScore = deviceSleep
    ? (deepMinutes != null && remMinutes != null ? calculateSleepScore(sleepDurationMinutes, deepMinutes, remMinutes) : null)
    : backendSleep?.sleepScore ?? bLatest.sleepScore ?? null
  const hasSleep = sleepDurationMinutes != null
  const sleepNoTodayData = Boolean(isConnected && todayOnly && !hasSleep && latestDeviceSleep != null)

  // 5. Active & Basal Calories
  const rawCalories = (isConnected && aggs.activeCalories != null) ? aggs.activeCalories : (daily.activeCalories ?? null)
  const hasCalories = rawCalories != null
  const activeCalories = hasCalories ? Math.round(Number(rawCalories)) : null
  const totalCalories = (isConnected ? aggs.totalCalories : null) ?? daily.totalCalories ?? null
  const basalCalories = deviceOnly ? null : Number(S?.profile?.bmr) || null
  const calorieGoal = Number(S?.goals?.activeCalories) || 800

  // 6. Blood Oxygen
  const oxygen = isConnected ? byMeasurementTime(vit.oxygenSaturation)
    .map(sample => ({ time: recordTime(sample), offset: sample?.zoneOffsetSeconds, value: Number(sample?.percentage ?? sample?.spo2 ?? sample) }))
    .filter(sample => sample.value > 0 && sample.value <= 100) : []
  const oxygenLatest = oxygen.at(-1)
  const oxygenDate = healthRecordDate(oxygenLatest?.time, oxygenLatest?.offset)
  const oxygenIsToday = isTodayDate(oxygenDate)
  const dayOxygenSamples = oxygenIsToday
    ? (oxygenDate
        ? oxygen.filter(sample => healthRecordDate(sample.time, sample.offset) === oxygenDate)
        : oxygen)
    : []
  const oxygenRaw = (oxygenIsToday ? oxygenLatest?.value : null) ?? (isConnected ? aggs.spo2 : null) ?? bLatest.oxygenSaturation
  const spo2 = oxygenRaw != null ? Math.round(Number(oxygenRaw)) : null
  const nightSamples = deviceSleep && oxygenIsToday
    ? oxygen.filter(sample => deviceSleep.sessions.some(part => sample.time >= part.start && sample.time < part.end))
    : []
  const minNightSpo2 = nightSamples.length ? Math.round(nightSamples.reduce((min, sample) => Math.min(min, sample.value), 100)) : null
  const hasOxygen = spo2 != null
  const oxygenNoTodayData = Boolean(isConnected && todayOnly && !hasOxygen && oxygenLatest != null)
  const spo2Status = spo2 != null ? classifySpO2(spo2) : 'optimal'

  // 7. Blood Pressure
  let systolic = null
  let diastolic = null
  let bpPulse = null
  let hasBP = false
  const bp = isConnected ? latest(vit.bloodPressure) : null
  const bpDate = healthRecordDate(recordTime(bp), bp?.zoneOffsetSeconds)
  const bpIsToday = isTodayDate(bpDate)
  if (bp && bpIsToday) {
    if (bp.systolic) systolic = Math.round(Number(bp.systolic))
    if (bp.diastolic) diastolic = Math.round(Number(bp.diastolic))
    if (bp.pulse) bpPulse = Math.round(Number(bp.pulse))
    hasBP = systolic != null
  }
  if (systolic == null && bLatest.bloodPressureSystolic != null) {
    systolic = Math.round(Number(bLatest.bloodPressureSystolic))
    diastolic = bLatest.bloodPressureDiastolic != null ? Math.round(Number(bLatest.bloodPressureDiastolic)) : null
    hasBP = true
  }
  const bpNoTodayData = Boolean(isConnected && todayOnly && !hasBP && bp != null)
  const bpStatus = systolic != null && diastolic != null ? classifyBloodPressure(systolic, diastolic) : 'optimal'

  // 8. Body Composition
  const lastWeightEntry = !deviceOnly && Array.isArray(S?.bodyweight) && S.bodyweight.length > 0
    ? S.bodyweight[S.bodyweight.length - 1]
    : null
  const weightRecord = isConnected ? latest(vit.weight) : null
  const weightDate = healthRecordDate(recordTime(weightRecord), weightRecord?.zoneOffsetSeconds)
  const weightIsToday = isTodayDate(weightDate)
  const measuredWeight = weightIsToday ? (weightRecord?.kg ?? (isConnected ? vit.weightKg : null)) : null
  const weightUnit = S?.unit === 'lb' ? 'lb' : 'kg'
  const loggedWeightKg = lastWeightEntry?.w != null
    ? Number(lastWeightEntry.w) / (weightUnit === 'lb' ? 2.2046226218 : 1)
    : null
  const rawWeight = measuredWeight != null
    ? Number(measuredWeight)
    : (bLatest.weightKg != null ? Number(bLatest.weightKg) : loggedWeightKg)
  const weightKg = rawWeight != null ? rawWeight : null
  const fatRecord = isConnected ? latest(vit.bodyFat) : null
  const fatDate = healthRecordDate(recordTime(fatRecord), fatRecord?.zoneOffsetSeconds)
  const fatIsToday = isTodayDate(fatDate)
  const measuredBodyFat = fatIsToday ? (fatRecord?.percentage ?? (isConnected ? vit.bodyFatPercent : null)) : null
  const bodyFatPercent = measuredBodyFat != null
    ? Number(measuredBodyFat)
    : (bLatest.bodyFatPercent != null ? Number(bLatest.bodyFatPercent) : (lastWeightEntry?.fat != null ? Number(lastWeightEntry.fat) : null))
  const heightCm = Number(S?.profile?.height)
  const bmi = !deviceOnly && weightKg != null && heightCm > 0 ? calculateBmi(weightKg, heightCm) : null
  const hasBodyComp = weightKg != null || bodyFatPercent != null
  const bodyCompNoTodayData = Boolean(isConnected && todayOnly && !hasBodyComp && (weightRecord != null || fatRecord != null))

  // 9. Skin Temperature
  const temperatureRecords = byMeasurementTime(vit.skinTemperature)
  const temperature = isConnected ? temperatureRecords.findLast(record => record.delta != null)
    ?? temperatureRecords.findLast(record => record.baselineCelsius != null || record.celsius != null)
    ?? (Array.isArray(vit.skinTemperature) ? null : vit.skinTemperature) : null
  const tempDate = healthRecordDate(recordTime(temperature), temperature?.zoneOffsetSeconds)
  const tempIsToday = isTodayDate(tempDate)
  const rawDelta = (tempIsToday ? (typeof temperature === 'number' ? temperature : temperature?.delta) : null) ?? bLatest.skinTemperature
  const deltaCelsius = rawDelta != null ? Number(Number(rawDelta).toFixed(1)) : null
  const baselineCelsius = tempIsToday ? (temperature?.baselineCelsius ?? null) : null
  const wristCelsius = tempIsToday ? (temperature?.celsius ?? null) : null
  const hasSkinTemp = deltaCelsius != null || baselineCelsius != null || wristCelsius != null
  const skinTempNoTodayData = Boolean(isConnected && todayOnly && !hasSkinTemp && temperature != null)
  const skinStatus = deltaCelsius != null
    ? (deltaCelsius > 0.5 ? 'elevated' : deltaCelsius < -0.5 ? 'drop' : 'stable')
    : 'stable'

  // 10. Menstrual Cycle
  const hasCycle = Boolean(S?.womenHealth?.currentDay != null)
  const currentDay = hasCycle ? Number(S.womenHealth.currentDay) : null
  const cycleLength = Number(S?.womenHealth?.cycleLength) || 28
  const cyclePhase = S?.womenHealth?.phase || (currentDay ? calculateCyclePhase(currentDay, cycleLength) : 'ovulation')

  // 11. Sync Status
  const isBackendSynced = Boolean(backendData?.hasData || (backendData?.lastSyncAt && backendData.lastSyncAt > 0))
  const effectiveConnected = isConnected || isBackendSynced
  const activeSensors = isConnected ? 6 : (isBackendSynced ? 4 : 0)

  return {
    syncStatus: {
      statusInfo: statusInfo || { status: effectiveConnected ? 'available' : 'unsupported', granted: effectiveConnected },
      healthConfig: healthConfig || { on: effectiveConnected, written: {}, at: backendData?.lastSyncAt || Date.now() },
      isConnected: effectiveConnected,
      syncing,
      activeSensors,
      hasData: hasSteps || hasHeartRate || hasHrv || hasSleep || hasCalories || hasOxygen || hasBP || hasBodyComp || hasSkinTemp,
    },
    steps: {
      steps,
      goal: stepsGoal,
      distanceMeters,
      activeMinutes,
      source: stepsSource,
      hasData: hasSteps,
    },
    heartRate: {
      currentBpm,
      measuredAt: isConnected && heartIsToday && newestHeart ? recordTime(newestHeart) : null,
      restingBpm,
      minBpm,
      maxBpm,
      averageBpm,
      status: heartStatus,
      hasData: hasHeartRate,
      noTodayData: heartNoTodayData,
      staleDate: heartStaleDate,
      date: heartIsToday ? heartDate : null,
      samples: isConnected && dayHeartSamples.length > 0
        ? dayHeartSamples
        : (Array.isArray(backendData?.samples?.heartRate) ? backendData.samples.heartRate : null),
    },
    hrv: {
      hrvMs,
      method: hrvMethod,
      baselineMs: hrvBaselineMs,
      score: hrvRecoveryScore,
      status: hrvStatus,
      hasData: hasHrv,
      noTodayData: hrvNoTodayData,
      staleDate: hrvNoTodayData ? (hrvRecordDate ?? null) : null,
    },
    sleep: {
      durationMinutes: sleepDurationMinutes,
      date: deviceSleep?.date ?? healthRecordDate(backendSleep?.end, backendSleep?.endZoneOffsetSeconds),
      score: sleepScore,
      deepMinutes,
      remMinutes,
      lightMinutes,
      awakeMinutes,
      efficiency: sleepEfficiency,
      hasData: hasSleep,
      noTodayData: sleepNoTodayData,
      staleDate: sleepNoTodayData ? (latestDeviceSleep?.date ?? null) : null,
    },
    calories: {
      activeCalories,
      basalCalories,
      totalCalories,
      goal: calorieGoal,
      hasData: hasCalories,
    },
    bloodOxygen: {
      spo2,
      measuredAt: oxygenIsToday ? oxygenLatest?.time : null,
      date: oxygenIsToday ? oxygenDate : null,
      samples: dayOxygenSamples,
      minNightSpo2,
      status: spo2Status,
      hasData: hasOxygen,
      noTodayData: oxygenNoTodayData,
      staleDate: oxygenNoTodayData ? (oxygenDate ?? null) : null,
    },
    bloodPressure: {
      systolic,
      diastolic,
      date: bpIsToday ? bpDate : null,
      pulse: bpPulse,
      status: bpStatus,
      hasData: hasBP,
      noTodayData: bpNoTodayData,
      staleDate: bpNoTodayData ? (bpDate ?? null) : null,
    },
    bodyComposition: {
      weightKg,
      bodyFatPercent,
      date: healthRecordDate(
        recordTime((weightIsToday ? weightRecord : null) ?? (fatIsToday ? fatRecord : null)),
        ((weightIsToday ? weightRecord : null) ?? (fatIsToday ? fatRecord : null))?.zoneOffsetSeconds,
      ),
      bmi,
      unit: weightUnit,
      hasData: hasBodyComp,
      noTodayData: bodyCompNoTodayData,
      staleDate: bodyCompNoTodayData ? (weightDate ?? fatDate ?? null) : null,
    },
    skinTemperature: {
      deltaCelsius,
      date: tempIsToday ? tempDate : null,
      baselineCelsius,
      wristCelsius,
      status: skinStatus,
      hasData: hasSkinTemp,
      noTodayData: skinTempNoTodayData,
      staleDate: skinTempNoTodayData ? (tempDate ?? null) : null,
    },
    menstrualCycle: {
      currentDay,
      cycleLength,
      phase: cyclePhase,
      hasData: hasCycle,
    },
  }
}
