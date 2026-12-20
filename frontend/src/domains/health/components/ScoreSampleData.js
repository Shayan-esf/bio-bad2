import { HEALTH_SAMPLE_TELEMETRY, HEALTH_SAMPLE_STEPS_DETAIL } from '../lib/health-dev-samples.js'
import { dateBefore } from '../lib/readiness/readiness-pillars.js'

/**
 * Generates dated sample telemetry & workout history for preview/sample mode only.
 * Runs through the exact same scoring functions as live mode (never hardcoded scores).
 */
export function buildScoreSampleState(iso) {
  const t = HEALTH_SAMPLE_TELEMETRY
  const dailySummaries = {}
  const readiness = {}
  const workouts = []

  for (let i = 0; i < 21; i++) {
    const day = dateBefore(iso, i)
    dailySummaries[day] = {
      sleepMinutes: [t.sleep.durationMinutes, 410, 390, 455, 420, 435, 375][i % 7],
      steps: i ? HEALTH_SAMPLE_STEPS_DETAIL.weekBars[(7 - (i % 7)) % 7].steps : t.steps.steps,
      restingHeartRate: t.heartRate.restingBpm,
      hrvRmssd: i ? t.hrv.baselineMs + [2, -3, 5, 0, -2, 4, 1][i % 7] : t.hrv.hrvMs,
      activeCalories: [520, 440, 610, 310, 560, 490, 380][i % 7],
      deepSleepMinutes: [105, 88, 92, 110, 96, 102, 82][i % 7],
      remSleepMinutes: [115, 98, 104, 122, 108, 112, 95][i % 7],
      awakeMinutes: [18, 28, 24, 15, 22, 19, 32][i % 7],
    }
    readiness[day] = { stress: 2, mood: 4, energy: 4, soreness: 'mild' }
    if (i % 2 === 0) {
      workouts.push({
        id: `sample_w_${i}`,
        d: day,
        title: i % 4 === 0 ? 'دویدن صبحگاهی' : 'تمرین قدرتی',
        durationMin: i % 4 === 0 ? 45 : 55,
        calories: i % 4 === 0 ? 380 : 420,
        rpe: i % 4 === 0 ? 7 : 8,
        entries: [{ sets: [{ done: true, rir: 2 }, { done: true, rir: 1 }, { done: true, rir: 2 }] }],
      })
    }
  }

  Object.assign(dailySummaries[iso], {
    heartRate: t.heartRate.currentBpm,
    oxygenSaturation: t.bloodOxygen.spo2,
    bodyFatPercent: t.bodyComposition.bodyFatPercent,
    weightKg: t.bodyComposition.weightKg,
    bloodPressureSystolic: t.bloodPressure.systolic,
    bloodPressureDiastolic: t.bloodPressure.diastolic,
    skinTemperature: t.skinTemperature.deltaCelsius,
    activeCalories: t.calories.activeCalories,
  })

  return {
    healthMetrics: { dailySummaries },
    readiness,
    workouts,
    profile: { age: 30, sex: 'male' },
    goals: { steps: t.steps.goal, activity: { steps: t.steps.goal, calories: 550 } },
  }
}
