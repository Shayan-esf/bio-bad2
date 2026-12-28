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

const positiveOrNull = value => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

const firstPositive = (...values) => {
  for (const v of values) {
    const n = positiveOrNull(v)
    if (n != null) return n
  }
  return null
}

const finiteOrNull = value => {
  if (value == null || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

const noSleepRecord = {
  hours: null,
  mins: null,
  score: null,
  deepMins: null,
  remMins: null,
  source: 'خوابی برای این شاگرد ثبت نشده است',
  isLive: false,
}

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

  // 1. Sleep Metrics (Health Connect -> sleepOf -> profile circadian rhythm -> trainee baseline)
  const sleepData = useMemo(() => {
    if (telemetry.sleep?.hasData && telemetry.sleep.durationMinutes > 0) {
      const mins = telemetry.sleep.durationMinutes
      const hours = Number((mins / 60).toFixed(1))
      const raw = telemetry.sleep.score
      const score = raw && typeof raw === 'object' ? finiteOrNull(raw.score) : finiteOrNull(raw)
      return {
        hours,
        mins,
        score,
        deepMins: finiteOrNull(telemetry.sleep.deepMinutes),
        remMins: finiteOrNull(telemetry.sleep.remMinutes),
        source: 'Health Connect (سنسور ساعت)',
        isLive: true,
      }
    }

    if (sleepLog.recorded && sleepLog.totalMinutes > 0) {
      const mins = sleepLog.totalMinutes
      const hours = Number((mins / 60).toFixed(1))
      const res = calculateSleepScore({ totalMinutes: mins, mainMinutes: sleepLog.mainMinutes })
      const score = typeof res === 'object' ? finiteOrNull(res.score) : finiteOrNull(res)
      return {
        hours,
        mins,
        score,
        deepMins: null,
        remMins: null,
        source: 'ثبت هوشمند خواب BioPad',
        isLive: false,
      }
    }

    if (profile.sleepTime && profile.wakeTime) {
      const mins = calcSleepDurationMinutes(profile.sleepTime, profile.wakeTime)
      if (mins > 0) {
        const hours = Number((mins / 60).toFixed(1))
        const res = calculateSleepScore({ totalMinutes: mins, mainMinutes: mins })
        const score = typeof res === 'object' ? finiteOrNull(res.score) : finiteOrNull(res)
        return {
          hours,
          mins,
          score,
          deepMins: null,
          remMins: null,
          source: 'ریتم زیستی پروفایل (خوداظهاری)',
          isLive: false,
        }
      }
    }

    const baselineHours = positiveOrNull(selectedTrainee?.biopadSync?.sleepAvgHours)
    if (baselineHours != null) {
      const baselineMins = Math.round(baselineHours * 60)
      return {
        hours: baselineHours,
        mins: baselineMins,
        score: null,
        deepMins: null,
        remMins: null,
        source: 'میانگین همگام‌شده بیوپاد',
        isLive: false,
      }
    }

    return noSleepRecord
  }, [telemetry.sleep, sleepLog, profile, selectedTrainee])

  // 2. Hydration Metrics
  const hydrationData = useMemo(() => {
    const todayMl = S?.calories?.water?.totalMl || S?.nutrition?.logs?.[todayISO()]?.waterMl || 0
    const prescribedTarget = positiveOrNull(selectedTrainee?.nutrition?.waterTargetLiters)
    const weightBasedTarget = positiveOrNull(profile.weightKg)
      ? Number((Number(profile.weightKg) * 0.04).toFixed(1))
      : null
    const targetLiters = prescribedTarget ?? weightBasedTarget

    let consumedLiters = todayMl > 0 ? Number((todayMl / 1000).toFixed(1)) : null
    if (consumedLiters == null) consumedLiters = positiveOrNull(selectedTrainee?.biopadSync?.waterAvgLiters)

    const pct = consumedLiters != null && targetLiters != null
      ? Math.min(100, Math.round((consumedLiters / Math.max(1, targetLiters)) * 100))
      : null
    const glasses = consumedLiters != null ? Math.round(consumedLiters * 4) : null

    return {
      consumedLiters,
      targetLiters,
      pct,
      glasses,
      hasRecord: consumedLiters != null,
      source: todayMl > 0
        ? 'لاگ روزانه هیدراسیون'
        : consumedLiters != null
        ? 'میانگین همگام‌شده بیوپاد'
        : targetLiters != null
        ? 'هدف فیزیولوژیک آب (بدون لاگ مصرف)'
        : 'مصرف آبی ثبت نشده است',
    }
  }, [S?.calories?.water, S?.nutrition?.logs, selectedTrainee, profile])

  // 3. Recovery Battery & Autonomic Nervous System (HRV)
  const recoveryData = useMemo(() => {
    if (telemetry.hrv?.hasData && telemetry.hrv.score != null) {
      const s = telemetry.hrv.score
      return {
        score: s,
        hrvMs: finiteOrNull(telemetry.hrv.hrvMs),
        status: s >= 80 ? 'ریکاوری عالی' : s >= 65 ? 'آمادگی بهینه' : 'نیاز به استراحت',
        source: 'Health Connect (HRV RMSSD)',
        isLive: true,
      }
    }

    if (readiness?.batteryPct != null) {
      const s = readiness.batteryPct
      return {
        score: s,
        hrvMs: finiteOrNull(readiness.pillars?.biometrics?.hrv),
        status: s >= 80 ? 'ریکاوری عالی' : s >= 65 ? 'آمادگی بهینه' : 'نیاز به استراحت',
        source: 'موتور ارزیابی ریکاوری و استرین',
        isLive: false,
      }
    }

    const syncedScore = finiteOrNull(selectedTrainee?.biopadSync?.recoveryBattery)
    if (syncedScore != null) {
      return {
        score: syncedScore,
        hrvMs: finiteOrNull(selectedTrainee?.biopadSync?.hrvMs),
        status: syncedScore >= 75 ? 'ریکاوری عالی' : 'متعادل',
        source: 'میانگین همگام‌شده بیوپاد',
        isLive: false,
      }
    }

    return {
      score: null,
      hrvMs: null,
      status: 'ثبت نشده',
      source: 'ریکاوری‌ای برای این شاگرد ثبت نشده است',
      isLive: false,
    }
  }, [telemetry.hrv, readiness, selectedTrainee])

  // 4. Body Composition (Weight, Height, Fat, BMI)
  const bodyCompData = useMemo(() => {
    const lastWeightEntry = Array.isArray(S?.bodyweight) && S.bodyweight.length > 0
      ? S.bodyweight[S.bodyweight.length - 1]
      : null

    const w = firstPositive(
      telemetry.bodyComposition?.weightKg, lastWeightEntry?.w, profile.weightKg, selectedTrainee?.biometrics?.weightKg
    )
    const h = firstPositive(profile.heightCm, selectedTrainee?.biometrics?.heightCm)
    const fat = firstPositive(
      telemetry.bodyComposition?.bodyFatPercent, lastWeightEntry?.fat, selectedTrainee?.biometrics?.bodyFatPct
    )
    const bmiResult = w != null && h != null ? calculateBMI(h, w) : null

    return {
      weightKg: w,
      heightCm: h,
      bodyFatPct: fat,
      bmi: bmiResult ? finiteOrNull(bmiResult.bmi) : null,
      bmiLabel: bmiResult?.labelFa ?? null,
      bmiColor: bmiResult?.color ?? null,
      source: telemetry.bodyComposition?.hasData
        ? 'Health Connect (ترازوی هوشمند)'
        : w != null || h != null || fat != null
        ? 'پرونده سلامت شاگرد'
        : 'ترکیب بدنی این شاگرد ثبت نشده است',
    }
  }, [telemetry.bodyComposition, S?.bodyweight, profile, selectedTrainee])

  // 5. Resting Heart Rate & Cardiovascular Strain
  const heartRateData = useMemo(() => {
    const resting = finiteOrNull(
      firstPositive(telemetry.heartRate?.restingBpm, readiness?.pillars?.biometrics?.rhr, selectedTrainee?.biometrics?.restingHeartRate)
    )
    const hasLiveHeartData = Boolean(telemetry.heartRate?.hasData) && resting != null
    const current = finiteOrNull(telemetry.heartRate?.currentBpm)
    const status = resting == null
      ? 'ثبت نشده'
      : resting <= 65 ? 'بهینه' : resting <= 80 ? 'نرمال' : 'بالا'
    return {
      rhr: resting,
      current,
      status,
      source: hasLiveHeartData
        ? 'Health Connect (سنسور ساعت)'
        : resting != null
        ? 'ضربان استراحت ثبت‌شده در پرونده'
        : 'ضربان استراحت این شاگرد ثبت نشده است',
    }
  }, [telemetry.heartRate, readiness, selectedTrainee])

  // 6. Steps & Activity Calories
  const stepsData = useMemo(() => {
    const steps = telemetry.steps?.hasData && telemetry.steps.steps
      ? Number(telemetry.steps.steps)
      : null
    const goal = finiteOrNull(telemetry.steps?.goal)
    const distanceKm = steps != null && telemetry.steps?.distanceMeters
      ? Number((telemetry.steps.distanceMeters / 1000).toFixed(1))
      : null
    const activeCalories = finiteOrNull(telemetry.calories?.activeCalories)
    const pct = steps != null && goal != null ? Math.min(100, Math.round((steps / goal) * 100)) : null

    return {
      steps,
      goal,
      distanceKm,
      activeCalories,
      pct,
      source: telemetry.steps?.hasData ? 'Health Connect (گام‌شمار)' : 'گامی برای این شاگرد همگام نشده است',
    }
  }, [telemetry.steps, telemetry.calories])

  // 7. Caffeine Window & Circadian Rhythm
  const caffeineData = useMemo(() => {
    const sensitivity = profile.caffeineSensitivity || 'normal'
    const sensitivityLabel =
      sensitivity === 'sensitive' ? 'حساس' :
      sensitivity === 'tolerant' ? 'مقاوم' : 'عادی'
    const cutoffHours = sensitivity === 'sensitive' ? 10 : sensitivity === 'tolerant' ? 6 : 8
    const sleepHourStr = profile.sleepTime || null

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
