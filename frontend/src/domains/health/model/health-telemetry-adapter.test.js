import { describe, expect, it } from 'vitest'
import {
  calculateBmi,
  calculateSleepScore,
  calculateHrvRecovery,
  classifyBloodPressure,
  classifySpO2,
  calculateCyclePhase,
  resolveHealthTelemetry,
} from './health-telemetry-adapter.js'
import { healthRecordDate } from './provider-records.js'

describe('health-telemetry-adapter', () => {
  describe('physiological calculations', () => {
    it('calculates BMI correctly', () => {
      expect(calculateBmi(80, 180)).toBe(24.7)
      expect(calculateBmi(65, 170)).toBe(22.5)
      expect(calculateBmi(null, 180)).toBe(23.2) // fallback
      expect(calculateBmi(80, 0)).toBe(23.2) // zero height fallback
    })

    it('calculates sleep quality score based on duration and stages', () => {
      // 8h duration (480 min), 120 deep, 100 rem -> near 100
      const score = calculateSleepScore(480, 120, 100)
      expect(score).toBeGreaterThanOrEqual(90)
      expect(score).toBeLessThanOrEqual(100)

      // Short sleep (300 min), low deep
      const lowScore = calculateSleepScore(300, 30, 40)
      expect(lowScore).toBeLessThan(75)

      // Fallback
      expect(calculateSleepScore(0, 0, 0)).toBe(75)
    })

    it('calculates HRV recovery score and classification', () => {
      // High RMSSD vs baseline -> optimal
      const opt = calculateHrvRecovery(75, 60)
      expect(opt.status).toBe('optimal')
      expect(opt.score).toBe(100)

      // Moderate deficit -> recovering
      const rec = calculateHrvRecovery(50, 60)
      expect(rec.status).toBe('recovering')

      // Severe deficit -> fatigued
      const fat = calculateHrvRecovery(35, 60)
      expect(fat.status).toBe('fatigued')
      expect(fat.score).toBeLessThan(50)
    })

    it('classifies blood pressure correctly', () => {
      expect(classifyBloodPressure(118, 78)).toBe('optimal')
      expect(classifyBloodPressure(125, 75)).toBe('elevated')
      expect(classifyBloodPressure(142, 92)).toBe('high')
      expect(classifyBloodPressure(85, 55)).toBe('low')
    })

    it('classifies blood oxygen saturation correctly', () => {
      expect(classifySpO2(99)).toBe('optimal')
      expect(classifySpO2(95)).toBe('optimal')
      expect(classifySpO2(92)).toBe('acceptable')
      expect(classifySpO2(87)).toBe('low')
    })

    it('determines menstrual cycle phase by day and duration', () => {
      expect(calculateCyclePhase(3, 28)).toBe('menstrual')
      expect(calculateCyclePhase(8, 28)).toBe('follicular')
      expect(calculateCyclePhase(14, 28)).toBe('ovulation')
      expect(calculateCyclePhase(22, 28)).toBe('luteal')
    })
  })

  describe('resolveHealthTelemetry master resolver', () => {
    it('ignores synced readings and logged weight in device-only mode', () => {
      const telemetry = resolveHealthTelemetry({
        deviceOnly: true,
        isConnected: true,
        backendData: { latestVitals: { steps: 4200, oxygenSaturation: 98, weightKg: 82 } },
        S: { bodyweight: [{ w: 80, fat: 15 }] },
      })
      expect(telemetry.steps.steps).toBeNull()
      expect(telemetry.bloodOxygen.spo2).toBeNull()
      expect(telemetry.bodyComposition.weightKg).toBeNull()
      expect(telemetry.bodyComposition.bodyFatPercent).toBeNull()
    })
    it('returns sanitized default fallback props when telemetry is empty or disconnected', () => {
      const telemetry = resolveHealthTelemetry()

      expect(telemetry.syncStatus.isConnected).toBe(false)
      expect(telemetry.syncStatus.activeSensors).toBe(0)
      expect(telemetry.steps.steps).toBeNull()
      expect(telemetry.steps.hasData).toBe(false)
      expect(telemetry.steps.goal).toBe(10000)
      expect(telemetry.heartRate.restingBpm).toBeNull()
      expect(telemetry.heartRate.hasData).toBe(false)
      expect(telemetry.hrv.hrvMs).toBeNull()
      expect(telemetry.hrv.hasData).toBe(false)
      expect(telemetry.sleep.durationMinutes).toBeNull()
      expect(telemetry.sleep.hasData).toBe(false)
      expect(telemetry.calories.activeCalories).toBeNull()
      expect(telemetry.calories.hasData).toBe(false)
      expect(telemetry.bloodOxygen.spo2).toBeNull()
      expect(telemetry.bloodOxygen.hasData).toBe(false)
      expect(telemetry.bloodPressure.systolic).toBeNull()
      expect(telemetry.bloodPressure.hasData).toBe(false)
      expect(telemetry.bodyComposition.weightKg).toBeNull()
      expect(telemetry.bodyComposition.hasData).toBe(false)
      expect(telemetry.skinTemperature.deltaCelsius).toBeNull()
      expect(telemetry.skinTemperature.hasData).toBe(false)
      expect(telemetry.menstrualCycle.currentDay).toBeNull()
      expect(telemetry.menstrualCycle.hasData).toBe(false)
    })

    it('correctly maps live Health Connect aggregates and vitals payload', () => {
      const livePayload = {
        isConnected: true,
        syncing: false,
        statusInfo: { status: 'available', granted: true },
        healthConfig: { on: true, at: 1700000000000 },
        aggregates: {
          steps: 9250,
          activeCalories: 740,
          distanceMeters: 6700,
          activeMinutes: 65,
        },
        vitals: {
          restingHeartRate: [{ bpm: 54 }],
          heartRate: [{ bpm: 52 }, { bpm: 78 }, { bpm: 155 }, { bpm: 82 }],
          hrv: [{ rmssd: 72 }],
          oxygenSaturation: [
            { time: 1700028900000, percentage: 98 },
            { time: 1700006000000, percentage: 94 },
            { time: 1699999900000, percentage: 91 },
          ],
          bloodPressure: [{ systolic: 115, diastolic: 74, pulse: 62 }],
          sleep: [
            {
              start: 1700000000000,
              end: 1700028800000, // 480 mins
              stages: [
                { stage: 'deep', start: 1700000000000, end: 1700006000000 }, // 100m
                { stage: 'rem', start: 1700006000000, end: 1700012000000 }, // 100m
                { stage: 'light', start: 1700012000000, end: 1700027600000 }, // 260m
                { stage: 'awake', start: 1700027600000, end: 1700028800000 }, // 20m
              ],
            },
          ],
          weightKg: 82.5,
          bodyFatPercent: 13.9,
          skinTemperature: { delta: 0.4 },
        },
        S: {
          profile: { height: 185, bmr: 1850 },
          goals: { steps: 12000, activeCalories: 900 },
          unit: 'kg',
          womenHealth: { currentDay: 12, cycleLength: 30, phase: 'follicular' },
        },
      }

      const telemetry = resolveHealthTelemetry(livePayload)

      // Verified mapped live values
      expect(telemetry.syncStatus.isConnected).toBe(true)
      expect(telemetry.syncStatus.activeSensors).toBe(6)
      expect(telemetry.steps.steps).toBe(9250)
      expect(telemetry.steps.goal).toBe(12000)
      expect(telemetry.steps.distanceMeters).toBe(6700)
      expect(telemetry.heartRate.restingBpm).toBe(54)
      expect(telemetry.heartRate.currentBpm).toBe(82)
      expect(telemetry.heartRate.minBpm).toBe(52)
      expect(telemetry.heartRate.maxBpm).toBe(155)
      expect(telemetry.hrv.hrvMs).toBe(72)
      expect(telemetry.sleep.durationMinutes).toBe(460)
      expect(telemetry.sleep.deepMinutes).toBe(100)
      expect(telemetry.sleep.remMinutes).toBe(100)
      expect(telemetry.calories.activeCalories).toBe(740)
      expect(telemetry.calories.basalCalories).toBe(1850)
      expect(telemetry.bloodOxygen.spo2).toBe(98)
      expect(telemetry.bloodOxygen.samples.at(-1).value).toBe(98)
      expect(telemetry.bloodOxygen.minNightSpo2).toBe(94)
      expect(telemetry.bloodPressure.systolic).toBe(115)
      expect(telemetry.bloodPressure.diastolic).toBe(74)
      expect(telemetry.bloodPressure.pulse).toBe(62)
      expect(telemetry.bodyComposition.weightKg).toBe(82.5)
      expect(telemetry.bodyComposition.bodyFatPercent).toBe(13.9)
      expect(telemetry.bodyComposition.bmi).toBe(24.1)
      expect(telemetry.skinTemperature.deltaCelsius).toBe(0.4)
      expect(telemetry.skinTemperature.status).toBe('stable')
      expect(telemetry.menstrualCycle.currentDay).toBe(12)
      expect(telemetry.menstrualCycle.phase).toBe('follicular')
    })

    it('correctly maps persisted backendData telemetry when disconnected from device plugin', () => {
      const backendPayload = {
        isConnected: false,
        backendData: {
          hasData: true,
          lastSyncAt: 1773970000000,
          latestVitals: {
            steps: 8800,
            activeCalories: 620,
            restingHeartRate: 58,
            hrvRmssd: 65,
            sleepMinutes: 450,
            sleepScore: 88,
            deepSleepMinutes: 110,
            remSleepMinutes: 95,
            lightSleepMinutes: 220,
            awakeMinutes: 25,
            sleepEfficiency: 94,
            weightKg: 81.2,
            bodyFatPercent: 14.1,
            bloodPressureSystolic: 120,
            bloodPressureDiastolic: 78,
            oxygenSaturation: 97,
            skinTemperature: 0.2,
          },
        },
        S: {
          profile: { height: 180, bmr: 1750 },
          goals: { steps: 10000, activeCalories: 800 },
          unit: 'kg',
        },
      }

      const telemetry = resolveHealthTelemetry(backendPayload)

      expect(telemetry.syncStatus.isConnected).toBe(true)
      expect(telemetry.steps.steps).toBe(8800)
      expect(telemetry.steps.hasData).toBe(true)
      expect(telemetry.heartRate.restingBpm).toBe(58)
      expect(telemetry.heartRate.hasData).toBe(true)
      expect(telemetry.hrv.hrvMs).toBe(65)
      expect(telemetry.hrv.hasData).toBe(true)
      expect(telemetry.sleep.durationMinutes).toBe(450)
      expect(telemetry.sleep.score).toBe(88)
      expect(telemetry.sleep.deepMinutes).toBe(110)
      expect(telemetry.sleep.remMinutes).toBe(95)
      expect(telemetry.sleep.lightMinutes).toBe(220)
      expect(telemetry.sleep.awakeMinutes).toBe(25)
      expect(telemetry.sleep.efficiency).toBe(94)
      expect(telemetry.sleep.hasData).toBe(true)
      expect(telemetry.calories.activeCalories).toBe(620)
      expect(telemetry.bloodOxygen.spo2).toBe(97)
      expect(telemetry.bloodPressure.systolic).toBe(120)
      expect(telemetry.bloodPressure.diastolic).toBe(78)
      expect(telemetry.bodyComposition.weightKg).toBe(81.2)
      expect(telemetry.bodyComposition.bodyFatPercent).toBe(14.1)
      expect(telemetry.bodyComposition.bmi).toBe(25.1)
      expect(telemetry.skinTemperature.deltaCelsius).toBe(0.2)
    })

    it('correctly maps live Apple Health payload into biometric cards', () => {
      const applePayload = {
        isConnected: true,
        syncing: false,
        statusInfo: { provider: 'healthkit', status: 'available', granted: true },
        healthConfig: { on: true, at: Date.now() },
        aggregates: {
          steps: 10450,
          activeCalories: 680,
          totalCalories: 2200,
          distanceMeters: 7800,
        },
        vitals: {
          restingHeartRate: [56],
          hrv: [68],
          oxygenSaturation: [99],
          weightKg: 79.5,
          bodyFatPercent: 14.5,
          bloodPressure: [{ systolic: 118, diastolic: 76 }]
        },
        S: {
          profile: { height: 182, bmr: 1800 },
          goals: { steps: 10000, activeCalories: 700 },
          unit: 'kg'
        }
      }

      const telemetry = resolveHealthTelemetry(applePayload)
      expect(telemetry.syncStatus.isConnected).toBe(true)
      expect(telemetry.steps.steps).toBe(10450)
      expect(telemetry.steps.distanceMeters).toBe(7800)
      expect(telemetry.calories.activeCalories).toBe(680)
      expect(telemetry.heartRate.restingBpm).toBe(56)
      expect(telemetry.hrv.hrvMs).toBe(68)
      expect(telemetry.bloodOxygen.spo2).toBe(99)
      expect(telemetry.bloodPressure.systolic).toBe(118)
      expect(telemetry.bloodPressure.diastolic).toBe(76)
      expect(telemetry.bodyComposition.weightKg).toBe(79.5)
      expect(telemetry.bodyComposition.bmi).toBe(24.0)
    })

    it('resolves phoneActivity steps and estimates distance/activeMinutes when Health Connect is disconnected', () => {
      const telemetry = resolveHealthTelemetry({
        isConnected: false,
        phoneActivity: { available: true, steps: 5000, source: 'phone_sensor' },
        S: { profile: { height: 180, weight: 80 }, goals: { activity: { steps: 8000 } } },
      })
      expect(telemetry.steps.hasData).toBe(true)
      expect(telemetry.steps.steps).toBe(5000)
      expect(telemetry.steps.goal).toBe(8000)
      expect(telemetry.steps.source).toBe('phone_sensor')
      expect(telemetry.steps.distanceMeters).toBeGreaterThan(3000)
      expect(telemetry.steps.activeMinutes).toBe(50)
    })

    it('ignores stale records older than today when todayOnly is true and flags noTodayData', () => {
      const now = Date.now()
      const fiveDaysAgo = now - 5 * 86400000
      const oldDate = healthRecordDate(fiveDaysAgo)
      const telemetry = resolveHealthTelemetry({
        deviceOnly: true,
        todayOnly: true,
        isConnected: true,
        vitals: {
          heartRate: [{ time: fiveDaysAgo, bpm: 78 }],
          restingHeartRate: [{ time: fiveDaysAgo, bpm: 58 }],
          hrv: [{ time: fiveDaysAgo, rmssd: 64 }],
          oxygenSaturation: [{ time: fiveDaysAgo, percentage: 97 }],
          bloodPressure: [{ time: fiveDaysAgo, systolic: 118, diastolic: 76 }],
          weight: [{ time: fiveDaysAgo, kg: 78.5 }],
          bodyFat: [{ time: fiveDaysAgo, percentage: 15.2 }],
          skinTemperature: [{ time: fiveDaysAgo, delta: 0.3, baselineCelsius: 36.6 }],
          sleep: [{ start: fiveDaysAgo - 7 * 3600000, end: fiveDaysAgo, stages: [] }],
        },
      })

      expect(telemetry.heartRate.hasData).toBe(false)
      expect(telemetry.heartRate.currentBpm).toBeNull()
      expect(telemetry.heartRate.restingBpm).toBeNull()
      expect(telemetry.heartRate.noTodayData).toBe(true)
      expect(telemetry.heartRate.staleDate).toBe(oldDate)

      expect(telemetry.hrv.hasData).toBe(false)
      expect(telemetry.hrv.hrvMs).toBeNull()
      expect(telemetry.hrv.noTodayData).toBe(true)

      expect(telemetry.sleep.hasData).toBe(false)
      expect(telemetry.sleep.durationMinutes).toBeNull()
      expect(telemetry.sleep.noTodayData).toBe(true)

      expect(telemetry.bloodOxygen.hasData).toBe(false)
      expect(telemetry.bloodOxygen.spo2).toBeNull()
      expect(telemetry.bloodOxygen.noTodayData).toBe(true)

      expect(telemetry.bloodPressure.hasData).toBe(false)
      expect(telemetry.bloodPressure.systolic).toBeNull()
      expect(telemetry.bloodPressure.noTodayData).toBe(true)

      expect(telemetry.bodyComposition.hasData).toBe(false)
      expect(telemetry.bodyComposition.weightKg).toBeNull()
      expect(telemetry.bodyComposition.noTodayData).toBe(true)

      expect(telemetry.skinTemperature.hasData).toBe(false)
      expect(telemetry.skinTemperature.deltaCelsius).toBeNull()
      expect(telemetry.skinTemperature.noTodayData).toBe(true)
    })

    it('keeps today records when todayOnly is true', () => {
      const now = Date.now()
      const telemetry = resolveHealthTelemetry({
        deviceOnly: true,
        todayOnly: true,
        isConnected: true,
        vitals: {
          heartRate: [{ time: now - 3600000, bpm: 71 }],
          oxygenSaturation: [{ time: now - 1800000, percentage: 98 }],
          sleep: [{ start: now - 8 * 3600000, end: now - 1800000, stages: [] }],
        },
      })

      expect(telemetry.heartRate.hasData).toBe(true)
      expect(telemetry.heartRate.currentBpm).toBe(71)
      expect(telemetry.heartRate.noTodayData).toBe(false)
      expect(telemetry.bloodOxygen.hasData).toBe(true)
      expect(telemetry.bloodOxygen.spo2).toBe(98)
      expect(telemetry.bloodOxygen.noTodayData).toBe(false)
      expect(telemetry.sleep.hasData).toBe(true)
      expect(telemetry.sleep.noTodayData).toBe(false)
    })
  })
})
