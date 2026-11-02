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
  backendData = null,
  S = null,
  isConnected = false,
  syncing = false,
  statusInfo = null,
  healthConfig = null,
} = {}) {
  const aggs = aggregates || vitals?.aggs || {}
  const vit = vitals?.vit || vitals || {}
  const bLatest = backendData?.latestVitals || {}

  // 1. Steps & Mobility
  const rawSteps = (isConnected && aggs.steps != null) ? aggs.steps : (bLatest.steps ?? null)
  const hasSteps = rawSteps != null
  const steps = hasSteps ? Math.round(Number(rawSteps)) : null
  const stepsGoal = Number(S?.goals?.steps) || 10000
  const distanceMeters = hasSteps && aggs.distanceMeters != null
    ? Math.round(Number(aggs.distanceMeters))
    : (hasSteps ? Math.round(steps * 0.72) : null)
  const activeMinutes = hasSteps && aggs.activeMinutes != null
    ? Math.round(Number(aggs.activeMinutes))
    : (hasSteps ? Math.round(steps / 150) : null)

  // 2. Heart Rate
  let restingBpm = null
  let hasResting = false
  if (isConnected) {
    if (vit.restingHeartRate != null) {
      hasResting = true
      if (Array.isArray(vit.restingHeartRate) && vit.restingHeartRate.length > 0) {
        restingBpm = Math.round(Number(vit.restingHeartRate[0].bpm || vit.restingHeartRate[0]))
      } else if (typeof vit.restingHeartRate === 'number') {
        restingBpm = Math.round(vit.restingHeartRate)
      }
    } else if (aggs.restingHeartRate != null) {
      hasResting = true
      restingBpm = Math.round(Number(aggs.restingHeartRate))
    }
  }
  if (restingBpm == null && bLatest.restingHeartRate != null) {
    hasResting = true
    restingBpm = Math.round(Number(bLatest.restingHeartRate))
  }

  let currentBpm = null
  let minBpm = null
  let maxBpm = null
  if (isConnected && Array.isArray(vit.heartRate) && vit.heartRate.length > 0) {
    const validSamples = vit.heartRate.map(s => (typeof s === 'number' ? s : s?.bpm)).filter(Boolean)
    if (validSamples.length > 0) {
      currentBpm = Math.round(validSamples[validSamples.length - 1])
      minBpm = Math.min(...validSamples)
      maxBpm = Math.max(...validSamples)
    }
  }

  const hasHeartRate = hasResting || currentBpm != null
  const heartStatus = restingBpm != null
    ? (restingBpm <= 65 ? 'optimal' : restingBpm <= 80 ? 'resting' : 'elevated')
    : 'resting'

  // 3. HRV Recovery
  let hrvMs = null
  let hasHrv = false
  if (isConnected) {
    if (vit.hrv != null) {
      hasHrv = true
      if (Array.isArray(vit.hrv) && vit.hrv.length > 0) {
        hrvMs = Math.round(Number(vit.hrv[0].rmssd || vit.hrv[0]))
      } else if (typeof vit.hrv === 'number') {
        hrvMs = Math.round(vit.hrv)
      }
    } else if (aggs.hrvRmssd != null) {
      hasHrv = true
      hrvMs = Math.round(Number(aggs.hrvRmssd))
    }
  }
  if (hrvMs == null && bLatest.hrvRmssd != null) {
    hasHrv = true
    hrvMs = Math.round(Number(bLatest.hrvRmssd))
  }
  const hrvBaselineMs = Number(S?.healthBaselines?.hrv) || 58
  const { score: hrvRecoveryScore, status: hrvStatus } = hrvMs != null
    ? calculateHrvRecovery(hrvMs, hrvBaselineMs)
    : { score: null, status: 'optimal' }

  // 4. Sleep Telemetry
  let sleepDurationMinutes = null
  let deepMinutes = null
  let remMinutes = null
  let lightMinutes = null
  let awakeMinutes = null
  let hasSleep = false

  if (isConnected) {
    if (Array.isArray(vit.sleep) && vit.sleep.length > 0) {
      hasSleep = true
      const session = vit.sleep[0]
      if (session.start && session.end) {
        const diffMs = Number(session.end) - Number(session.start)
        sleepDurationMinutes = Math.max(0, Math.round(diffMs / 60000))
      }
      if (Array.isArray(session.stages) && session.stages.length > 0) {
        deepMinutes = 0
        remMinutes = 0
        lightMinutes = 0
        awakeMinutes = 0
        for (const st of session.stages) {
          const mins = Math.max(0, Math.round(((st.end || 0) - (st.start || 0)) / 60000))
          if (st.stage === 'deep') deepMinutes += mins
          else if (st.stage === 'rem') remMinutes += mins
          else if (st.stage === 'awake') awakeMinutes += mins
          else lightMinutes += mins
        }
      }
    } else if (aggs.sleepMinutes != null) {
      hasSleep = true
      sleepDurationMinutes = Math.round(Number(aggs.sleepMinutes))
    }
  }
  if (sleepDurationMinutes == null && bLatest.sleepMinutes != null) {
    hasSleep = true
    sleepDurationMinutes = Math.round(Number(bLatest.sleepMinutes))
  } else if (sleepDurationMinutes == null && backendData?.latestSleep?.durationMinutes != null) {
    hasSleep = true
    sleepDurationMinutes = Math.round(Number(backendData.latestSleep.durationMinutes))
  }
  if (deepMinutes == null) {
    if (bLatest.deepSleepMinutes != null) {
      deepMinutes = Math.round(Number(bLatest.deepSleepMinutes))
    } else if (backendData?.latestSleep?.deepMinutes != null) {
      deepMinutes = Math.round(Number(backendData.latestSleep.deepMinutes))
    }
  }
  if (remMinutes == null) {
    if (bLatest.remSleepMinutes != null) {
      remMinutes = Math.round(Number(bLatest.remSleepMinutes))
    } else if (backendData?.latestSleep?.remMinutes != null) {
      remMinutes = Math.round(Number(backendData.latestSleep.remMinutes))
    }
  }
  if (lightMinutes == null) {
    if (bLatest.lightSleepMinutes != null) {
      lightMinutes = Math.round(Number(bLatest.lightSleepMinutes))
    } else if (backendData?.latestSleep?.lightMinutes != null) {
      lightMinutes = Math.round(Number(backendData.latestSleep.lightMinutes))
    }
  }
  if (awakeMinutes == null) {
    if (bLatest.awakeMinutes != null) {
      awakeMinutes = Math.round(Number(bLatest.awakeMinutes))
    } else if (backendData?.latestSleep?.awakeMinutes != null) {
      awakeMinutes = Math.round(Number(backendData.latestSleep.awakeMinutes))
    }
  }

  // Fallback: calculate from backendData.latestSleep.stages if present
  if ((deepMinutes == null || remMinutes == null) && Array.isArray(backendData?.latestSleep?.stages) && backendData.latestSleep.stages.length > 0) {
    deepMinutes = 0
    remMinutes = 0
    lightMinutes = 0
    awakeMinutes = 0
    for (const st of backendData.latestSleep.stages) {
      const sStart = Number(st.start || st.startTime || 0)
      const sEnd = Number(st.end || st.endTime || 0)
      const mins = st.durationMinutes != null
        ? Math.max(0, Math.round(Number(st.durationMinutes)))
        : (sEnd > sStart ? Math.max(0, Math.round((sEnd - sStart) / 60000)) : 0)
      const stageType = String(st.stage || st.type || '').toLowerCase()
      if (stageType.includes('deep')) deepMinutes += mins
      else if (stageType.includes('rem')) remMinutes += mins
      else if (stageType.includes('awake') || stageType.includes('out_of_bed')) awakeMinutes += mins
      else lightMinutes += mins
    }
  }

  const sleepEfficiency = bLatest.sleepEfficiency != null
    ? Math.round(Number(bLatest.sleepEfficiency))
    : (backendData?.latestSleep?.sleepEfficiency != null
      ? Math.round(Number(backendData.latestSleep.sleepEfficiency))
      : (sleepDurationMinutes && ((deepMinutes || 0) + (remMinutes || 0) + (lightMinutes || 0) > 0)
        ? Math.min(100, Math.round((((deepMinutes || 0) + (remMinutes || 0) + (lightMinutes || 0)) / Math.max(1, sleepDurationMinutes)) * 100))
        : null))

  const sleepScore = sleepDurationMinutes != null
    ? (bLatest.sleepScore != null ? Number(bLatest.sleepScore) : calculateSleepScore(sleepDurationMinutes, deepMinutes || 0, remMinutes || 0))
    : null

  // 5. Active & Basal Calories
  const rawCalories = (isConnected && aggs.activeCalories != null) ? aggs.activeCalories : (bLatest.activeCalories ?? null)
  const hasCalories = rawCalories != null
  const activeCalories = hasCalories ? Math.round(Number(rawCalories)) : null
  const basalCalories = Number(S?.profile?.bmr) || 1750
  const calorieGoal = Number(S?.goals?.activeCalories) || 800

  // 6. Blood Oxygen
  let spo2 = null
  let minNightSpo2 = null
  let hasOxygen = false
  if (isConnected) {
    if (Array.isArray(vit.oxygenSaturation) && vit.oxygenSaturation.length > 0) {
      const samples = vit.oxygenSaturation.map(s => (typeof s === 'number' ? s : s?.percentage)).filter(Boolean)
      if (samples.length > 0) {
        hasOxygen = true
        spo2 = Math.round(samples[samples.length - 1])
        minNightSpo2 = Math.round(Math.min(...samples))
      }
    } else if (aggs.spo2 != null) {
      hasOxygen = true
      spo2 = Math.round(Number(aggs.spo2))
      minNightSpo2 = Math.max(88, spo2 - 3)
    }
  }
  if (spo2 == null && bLatest.oxygenSaturation != null) {
    hasOxygen = true
    spo2 = Math.round(Number(bLatest.oxygenSaturation))
    minNightSpo2 = Math.max(88, spo2 - 3)
  }
  const spo2Status = spo2 != null ? classifySpO2(spo2) : 'optimal'

  // 7. Blood Pressure
  let systolic = null
  let diastolic = null
  let bpPulse = currentBpm || null
  let hasBP = false
  if (isConnected && Array.isArray(vit.bloodPressure) && vit.bloodPressure.length > 0) {
    const bp = vit.bloodPressure[0]
    if (bp.systolic) systolic = Math.round(Number(bp.systolic))
    if (bp.diastolic) diastolic = Math.round(Number(bp.diastolic))
    if (bp.pulse) bpPulse = Math.round(Number(bp.pulse))
    hasBP = systolic != null
  }
  if (systolic == null && bLatest.bloodPressureSystolic != null) {
    systolic = Math.round(Number(bLatest.bloodPressureSystolic))
    diastolic = bLatest.bloodPressureDiastolic != null ? Math.round(Number(bLatest.bloodPressureDiastolic)) : 78
    hasBP = true
  }
  const bpStatus = systolic != null ? classifyBloodPressure(systolic, diastolic || 78) : 'optimal'

  // 8. Body Composition
  const lastWeightEntry = Array.isArray(S?.bodyweight) && S.bodyweight.length > 0
    ? S.bodyweight[S.bodyweight.length - 1]
    : null
  const rawWeight = vit.weightKg != null
    ? Number(vit.weightKg)
    : (bLatest.weightKg != null ? Number(bLatest.weightKg) : (lastWeightEntry?.w != null ? Number(lastWeightEntry.w) : null))
  const weightKg = rawWeight != null ? rawWeight : null
  const bodyFatPercent = vit.bodyFatPercent != null
    ? Number(vit.bodyFatPercent)
    : (bLatest.bodyFatPercent != null ? Number(bLatest.bodyFatPercent) : (lastWeightEntry?.fat != null ? Number(lastWeightEntry.fat) : null))
  const heightCm = Number(S?.profile?.height) || 180
  const bmi = weightKg != null ? calculateBmi(weightKg, heightCm) : null
  const weightUnit = S?.unit || 'kg'
  const hasBodyComp = weightKg != null

  // 9. Skin Temperature
  let deltaCelsius = null
  let baselineCelsius = 36.6
  let hasSkinTemp = false
  if (isConnected && vit.skinTemperature) {
    if (typeof vit.skinTemperature === 'object' && vit.skinTemperature.delta != null) {
      hasSkinTemp = true
      deltaCelsius = Number(Number(vit.skinTemperature.delta).toFixed(1))
    }
  }
  if (deltaCelsius == null && bLatest.skinTemperature != null) {
    hasSkinTemp = true
    deltaCelsius = Number(Number(bLatest.skinTemperature).toFixed(1))
  }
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
    },
    steps: {
      steps,
      goal: stepsGoal,
      distanceMeters,
      activeMinutes,
      hasData: hasSteps,
    },
    heartRate: {
      currentBpm,
      restingBpm,
      minBpm,
      maxBpm,
      status: heartStatus,
      hasData: hasHeartRate,
      samples: (Array.isArray(vit.heartRate) && vit.heartRate.length > 0)
        ? vit.heartRate
        : (Array.isArray(backendData?.samples?.heartRate) ? backendData.samples.heartRate : null),
    },
    hrv: {
      hrvMs,
      baselineMs: hrvBaselineMs,
      score: hrvRecoveryScore,
      status: hrvStatus,
      hasData: hasHrv,
    },
    sleep: {
      durationMinutes: sleepDurationMinutes,
      score: sleepScore,
      deepMinutes,
      remMinutes,
      lightMinutes,
      awakeMinutes,
      efficiency: sleepEfficiency,
      hasData: hasSleep,
    },
    calories: {
      activeCalories,
      basalCalories,
      goal: calorieGoal,
      hasData: hasCalories,
    },
    bloodOxygen: {
      spo2,
      minNightSpo2,
      status: spo2Status,
      hasData: hasOxygen,
    },
    bloodPressure: {
      systolic,
      diastolic,
      pulse: bpPulse,
      status: bpStatus,
      hasData: hasBP,
    },
    bodyComposition: {
      weightKg,
      bodyFatPercent,
      bmi,
      unit: weightUnit,
      hasData: hasBodyComp,
    },
    skinTemperature: {
      deltaCelsius,
      baselineCelsius,
      status: skinStatus,
      hasData: hasSkinTemp,
    },
    menstrualCycle: {
      currentDay,
      cycleLength,
      phase: cyclePhase,
      hasData: hasCycle,
    },
  }
}
