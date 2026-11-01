import { useMemo } from 'react'
import { todayISO } from '@shared/lib/i18n/format.js'
import { profileOf, calculateBMI, SUPPLEMENT_OPTIONS } from '@shared/lib/profile/profile-model.js'
import {
  sleepOf,
  calcSleepDurationMinutes,
  calculateSleepScore,
} from '../../health/lib/sleep/sleep-model.js'
import { calculateComprehensiveReadiness } from '../../health/lib/readiness/readiness-model.js'
import { resolveHealthTelemetry } from '../../health/model/health-telemetry-adapter.js'

export default function useBiopadMetrics({
  S,
  user,
  selectedTrainee,
  vitals,
  backendData,
  isConnected,
  statusInfo,
  healthConfig,
}) {
  // Adapter-resolved telemetry matching HealthView
  const telemetry = useMemo(() => {
    return resolveHealthTelemetry({
      vitals,
      aggregates: vitals?.aggs,
      backendData,
      S,
      isConnected,
      syncing: false,
      statusInfo,
      healthConfig,
    })
  }, [vitals, backendData, S, isConnected, statusInfo, healthConfig])

  // Athlete profile and readiness engine calculations
  const profile = useMemo(() => profileOf(S, user), [S, user])
  const readiness = useMemo(() => calculateComprehensiveReadiness(S, todayISO()), [S])
  const sleepLog = useMemo(() => sleepOf(S, todayISO()), [S])

  // 1. Sleep Metrics (Health Connect -> sleepOf -> profile circadian rhythm -> baseline)
  const sleepData = useMemo(() => {
    let rawScore = 86
    if (telemetry.sleep?.hasData && telemetry.sleep.durationMinutes > 0) {
      const mins = telemetry.sleep.durationMinutes
      const hours = Number((mins / 60).toFixed(1))
      rawScore = telemetry.sleep.score != null ? telemetry.sleep.score : 88
      const score = typeof rawScore === 'object' ? (rawScore.score || 85) : Number(rawScore || 85)
      return {
        hours,
        mins,
        score,
        deepMins: telemetry.sleep.deepMinutes || Math.round(mins * 0.22),
        remMins: telemetry.sleep.remMinutes || Math.round(mins * 0.20),
        source: 'Health Connect (سنسور ساعت)',
        isLive: true,
      }
    }

    if (sleepLog.recorded && sleepLog.totalMinutes > 0) {
      const mins = sleepLog.totalMinutes
      const hours = Number((mins / 60).toFixed(1))
      const res = calculateSleepScore({ totalMinutes: mins, mainMinutes: sleepLog.mainMinutes })
      const score = typeof res === 'object' ? (res.score || 85) : Number(res || 85)
      return {
        hours,
        mins,
        score,
        deepMins: Math.round(mins * 0.22),
        remMins: Math.round(mins * 0.20),
        source: 'ثبت هوشمند خواب BioPad',
        isLive: false,
      }
    }

    if (profile.sleepTime && profile.wakeTime) {
      const mins = calcSleepDurationMinutes(profile.sleepTime, profile.wakeTime)
      if (mins > 0) {
        const hours = Number((mins / 60).toFixed(1))
        const res = calculateSleepScore({ totalMinutes: mins, mainMinutes: mins })
        const score = typeof res === 'object' ? (res.score || 85) : Number(res || 85)
        return {
          hours,
          mins,
          score,
          deepMins: Math.round(mins * 0.20),
          remMins: Math.round(mins * 0.20),
          source: 'ریتم زیستی پروفایل',
          isLive: false,
        }
      }
    }

    const baselineHours = selectedTrainee?.biopadSync?.sleepAvgHours || 7.5
    const baselineMins = Math.round(baselineHours * 60)
    return {
      hours: baselineHours,
      mins: baselineMins,
      score: 86,
      deepMins: Math.round(baselineMins * 0.22),
      remMins: Math.round(baselineMins * 0.20),
      source: 'پرونده سلامت شاگرد',
      isLive: false,
    }
  }, [telemetry.sleep, sleepLog, profile, selectedTrainee])

  // 2. Hydration Metrics
  const hydrationData = useMemo(() => {
    const todayMl = S?.calories?.water?.totalMl || S?.nutrition?.logs?.[todayISO()]?.waterMl || 0
    const targetLiters = Number(
      selectedTrainee?.nutrition?.waterTargetLiters ||
      (profile.weightKg ? (profile.weightKg * 0.04).toFixed(1) : 3.5)
    )

    let consumedLiters = todayMl > 0 ? Number((todayMl / 1000).toFixed(1)) : 0
    if (consumedLiters === 0 && selectedTrainee?.biopadSync?.waterAvgLiters) {
      consumedLiters = Number(selectedTrainee.biopadSync.waterAvgLiters)
    } else if (consumedLiters === 0) {
      consumedLiters = Number((targetLiters * 0.85).toFixed(1))
    }

    const pct = Math.min(100, Math.round((consumedLiters / Math.max(1, targetLiters)) * 100))
    const glasses = Math.round(consumedLiters * 4)

    return {
      consumedLiters,
      targetLiters,
      pct,
      glasses,
      source: todayMl > 0 ? 'لاگ روزانه هیدراسیون' : 'هدف فیزیولوژیک آب',
    }
  }, [S?.calories?.water, S?.nutrition?.logs, selectedTrainee, profile])

  // 3. Recovery Battery & Autonomic Nervous System (HRV)
  const recoveryData = useMemo(() => {
    if (telemetry.hrv?.hasData && telemetry.hrv.score != null) {
      const s = telemetry.hrv.score
      return {
        score: s,
        hrvMs: telemetry.hrv.hrvMs || 68,
        status: s >= 80 ? 'ریکاوری عالی' : s >= 65 ? 'آمادگی بهینه' : 'نیاز به استراحت',
        source: 'Health Connect (HRV RMSSD)',
        isLive: true,
      }
    }

    if (readiness?.batteryPct != null) {
      const s = readiness.batteryPct
      const hrvFromPillar = readiness.pillars?.biometrics?.hrv || 70
      return {
        score: s,
        hrvMs: hrvFromPillar,
        status: s >= 80 ? 'ریکاوری عالی' : s >= 65 ? 'آمادگی بهینه' : 'نیاز به استراحت',
        source: 'موتور ارزیابی ریکاوری و استرین',
        isLive: false,
      }
    }

    const fallbackScore = selectedTrainee?.biopadSync?.recoveryBattery ?? 84
    return {
      score: fallbackScore,
      hrvMs: 65,
      status: fallbackScore >= 75 ? 'ریکاوری عالی' : 'متعادل',
      source: 'پایشگر پایه بیوپاد',
      isLive: false,
    }
  }, [telemetry.hrv, readiness, selectedTrainee])

  // 4. Body Composition (Weight, Height, Fat, BMI)
  const bodyCompData = useMemo(() => {
    const lastWeightEntry = Array.isArray(S?.bodyweight) && S.bodyweight.length > 0
      ? S.bodyweight[S.bodyweight.length - 1]
      : null

    const w = Number(telemetry.bodyComposition?.weightKg || lastWeightEntry?.w || profile.weightKg || selectedTrainee?.biometrics?.weightKg || 78.5)
    const h = Number(profile.heightCm || selectedTrainee?.biometrics?.heightCm || 180)
    const fat = Number(telemetry.bodyComposition?.bodyFatPercent || lastWeightEntry?.fat || selectedTrainee?.biometrics?.bodyFatPct || 14.5)
    const bmiResult = calculateBMI(h, w)

    return {
      weightKg: w,
      heightCm: h,
      bodyFatPct: fat,
      bmi: bmiResult.bmi || 24.2,
      bmiLabel: bmiResult.labelFa || 'نرمال و متناسب',
      bmiColor: bmiResult.color || '#10B981',
      source: telemetry.bodyComposition?.hasData ? 'Health Connect (ترازوی هوشمند)' : 'پرونده سلامت شاگرد',
    }
  }, [telemetry.bodyComposition, S?.bodyweight, profile, selectedTrainee])

  // 5. Resting Heart Rate & Cardiovascular Strain
  const heartRateData = useMemo(() => {
    const resting = telemetry.heartRate?.restingBpm || readiness?.pillars?.biometrics?.rhr || 60
    const current = telemetry.heartRate?.currentBpm || resting
    const status = resting <= 65 ? 'بهینه' : resting <= 80 ? 'نرمال' : 'بالا'
    return {
      rhr: resting,
      current,
      status,
      source: telemetry.heartRate?.hasData ? 'Health Connect (سنسور ساعت)' : 'شاخص ضربان استراحت',
    }
  }, [telemetry.heartRate, readiness])

  // 6. Steps & Activity Calories
  const stepsData = useMemo(() => {
    const steps = telemetry.steps?.hasData && telemetry.steps.steps ? telemetry.steps.steps : 8450
    const goal = telemetry.steps?.goal || 10000
    const distanceKm = telemetry.steps?.distanceMeters
      ? Number((telemetry.steps.distanceMeters / 1000).toFixed(1))
      : Number((steps * 0.00072).toFixed(1))
    const activeCalories = telemetry.calories?.activeCalories || Math.round(steps * 0.04)
    const pct = Math.min(100, Math.round((steps / goal) * 100))

    return {
      steps,
      goal,
      distanceKm,
      activeCalories,
      pct,
      source: telemetry.steps?.hasData ? 'Health Connect (گام‌شمار)' : 'هدف تحرک روزانه',
    }
  }, [telemetry.steps, telemetry.calories])

  // 7. Caffeine Window & Circadian Rhythm
  const caffeineData = useMemo(() => {
    const sensitivity = profile.caffeineSensitivity || 'normal'
    const sensitivityLabel =
      sensitivity === 'sensitive' ? 'حساس' :
      sensitivity === 'tolerant' ? 'مقاوم' : 'عادی'
    const cutoffHours = sensitivity === 'sensitive' ? 10 : sensitivity === 'tolerant' ? 6 : 8
    const sleepHourStr = profile.sleepTime || '۲۳:۳۰'

    return {
      sensitivityLabel,
      cutoffHours,
      sleepHourStr,
    }
  }, [profile])

  // 8. Self-Reported Athlete Supplements
  const supplementsList = useMemo(() => {
    const list = []
    const profileSups = Array.isArray(profile.supplements)
      ? profile.supplements.filter(s => s && s !== 'none')
      : []

    const todayDateISO = todayISO()
    const todayTakenMedical = S?.nutrition?.logs?.[todayDateISO]?.medicalSupplements || []
    const todayTakenStandard = S?.nutrition?.logs?.[todayDateISO]?.supplements || []

    profileSups.forEach(supId => {
      const meta = SUPPLEMENT_OPTIONS.find(opt => opt.id === supId)
      if (meta) {
        const isTaken = todayTakenMedical.includes(supId) || todayTakenStandard.some(s => s.name?.includes(meta.labelFa))
        list.push({
          id: `profile_${supId}`,
          supId,
          nameFa: meta.labelFa,
          nameEn: meta.labelEn,
          icon: meta.icon || 'sparkles',
          source: 'profile',
          sourceLabel: 'خوداظهاری پرونده',
          isTaken,
        })
      }
    })

    const traineePrescriptions = selectedTrainee?.nutrition?.supplements || []
    traineePrescriptions.forEach((pres, idx) => {
      const alreadyInList = list.some(item => item.nameFa.includes(pres.name) || pres.name.includes(item.nameFa))
      if (!alreadyInList) {
        list.push({
          id: `coach_${idx}`,
          supId: pres.name,
          nameFa: pres.name,
          nameEn: pres.timing || '',
          dosage: pres.dosage || '',
          timing: pres.timing || '',
          icon: 'bolt',
          source: 'coach',
          sourceLabel: 'تجویز مربی',
          isTaken: false,
        })
      }
    })

    return list
  }, [profile.supplements, selectedTrainee, S?.nutrition?.logs])

  return {
    telemetry,
    profile,
    readiness,
    sleepLog,
    sleepData,
    hydrationData,
    recoveryData,
    bodyCompData,
    heartRateData,
    stepsData,
    caffeineData,
    supplementsList,
  }
}
