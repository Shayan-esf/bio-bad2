// The four pillars of the readiness score.
//
// Each takes the day's inputs and returns `{ score, detail }` for one axis: sleep, the
// subjective stress/mood/energy/soreness block, activity strain, and the HRV/RHR biometrics.
// calculateComprehensiveReadiness() weighs them together; nothing here reads the store directly
// beyond the snapshot it is handed.

import { ENERGY_RATINGS, MOOD_LEVELS, SORENESS_LEVELS, STRESS_LEVELS, readinessOf } from './readiness-inputs.js'
import { baseLang, getLang, t } from '@shared/lib/i18n/i18n.js'
import { calculateSleepNeed, calculateSleepScore, formatDuration, formatDurationFa, sleepOf } from '../sleep/sleep-model.js'
import { fmtNum, fmtVol, isoOf, todayISO } from '@shared/lib/i18n/format.js'
import { setsDone, workSetsDone, workoutVolume } from '../../../workout/lib/history/history.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/**
 * Calculate Sleep Pillar (Weight: 40%)
 */
export function evaluateSleepPillar(S, iso = todayISO()) {
  const isFa = baseLang(getLang()) === 'fa'
  const sleepEntry = sleepOf(S, iso)
  const needInfo = calculateSleepNeed(S, iso)
  const hasSleep = sleepEntry.recorded && sleepEntry.totalMinutes > 0

  if (!hasSleep) {
    const title = t('Sleep & Biological Rhythm')
    const status = t('Unrecorded (baseline estimate)')
    const details = t('Target training sleep: {0}. Log sleep for accurate tracking.', formatDuration(needInfo.needMinutes))
    const detailsFa = `خواب مورد نیاز تمرین: ${formatDurationFa(needInfo.needMinutes)}. برای سنجش دقیق، زمان خواب را ثبت کنید.`

    return {
      score: 75,
      weight: 0.40,
      recorded: false,
      title: isFa ? 'خواب و ریتم بیولوژیک' : title,
      titleFa: 'خواب و ریتم بیولوژیک',
      status: isFa ? 'ثبت‌نشده (تخمین پایه)' : status,
      statusFa: 'ثبت‌نشده (تخمین پایه)',
      tone: '#9CA3AF',
      actualMinutes: 0,
      needMinutes: needInfo.needMinutes,
      details: isFa ? detailsFa : details,
      detailsFa,
    }
  }

  const evalScore = calculateSleepScore(sleepEntry, needInfo.needMinutes)
  const title = t('Sleep & Biological Rhythm')
  const status = isFa ? evalScore.pillFa : (evalScore.pill || evalScore.pillFa)
  const details = t('Logged {0} of {1} need ({2})', formatDuration(sleepEntry.totalMinutes), formatDuration(needInfo.needMinutes), evalScore.label || evalScore.labelFa)
  const detailsFa = `ثبت ${formatDurationFa(sleepEntry.totalMinutes)} از ${formatDurationFa(needInfo.needMinutes)} نیاز ورزشی (${evalScore.labelFa})`

  return {
    score: evalScore.score,
    weight: 0.40,
    recorded: true,
    title: isFa ? 'خواب و ریتم بیولوژیک' : title,
    titleFa: 'خواب و ریتم بیولوژیک',
    status,
    statusFa: evalScore.pillFa,
    tone: evalScore.tone,
    actualMinutes: sleepEntry.totalMinutes,
    needMinutes: needInfo.needMinutes,
    napMinutes: sleepEntry.napMinutes,
    details: isFa ? detailsFa : details,
    detailsFa,
  }
}

/**
 * Calculate Mental Recovery, Mood & Stress Pillar (Weight: 30%)
 */
export function evaluateStressMoodPillar(S, iso = todayISO()) {
  const r = readinessOf(S, iso)

  const stressMeta = STRESS_LEVELS.find(s => s.val === r.stress) || STRESS_LEVELS[1]
  const moodMeta = MOOD_LEVELS.find(m => m.val === r.mood) || MOOD_LEVELS[1]
  const energyMeta = ENERGY_RATINGS.find(e => e.val === r.energy) || ENERGY_RATINGS[1]
  const sorenessMeta = SORENESS_LEVELS.find(s => s.id === r.soreness) || SORENESS_LEVELS[0]

  // Blended mental recovery: Stress (35%), Energy (35%), Mood (15%), Soreness (15%)
  const score = Math.round(
    (stressMeta.score * 0.35) +
    (energyMeta.score * 0.35) +
    (moodMeta.score * 0.15) +
    (sorenessMeta.score * 0.15)
  )

  let tone = '#0284C7'
  let status = t('Optimal & Balanced')
  let statusFa = 'مطلوب و متعادل'

  if (score >= 88) {
    tone = '#10B981'
    status = t('High Energy & Motivated')
    statusFa = 'انرژی و انگیزه بالا'
  } else if (score >= 70) {
    tone = '#0284C7'
    status = t('Calm and focused')
    statusFa = 'آرام و متمرکز'
  } else if (score >= 55) {
    tone = '#F59E0B'
    status = t('Mental Stress / Fatigue')
    statusFa = 'استرس / خستگی روحی'
  } else {
    tone = '#EF4444'
    status = t('Burnout or Severe Soreness')
    statusFa = 'فرسودگی یا کوفتگی شدید'
  }

  const isFa = baseLang(getLang()) === 'fa'
  const title = t('Stress, Energy & Mental Mood')
  const details = `${t(stressMeta.enLabel)} · ${t(energyMeta.enLabel)} · ${t(sorenessMeta.enLabel)}`
  const detailsFa = `${stressMeta.labelFa} · ${energyMeta.labelFa} · ${sorenessMeta.labelFa}`

  return {
    score,
    weight: 0.30,
    recorded: r.recorded,
    stressVal: r.stress,
    moodVal: r.mood,
    energyVal: r.energy,
    sorenessId: r.soreness,
    title: isFa ? 'استرس، انرژی و مود روانی' : title,
    titleFa: 'استرس، انرژی و مود روانی',
    status: isFa ? statusFa : status,
    statusFa,
    tone,
    details: isFa ? detailsFa : details,
    detailsFa,
  }
}

/**
 * Calculate Activity Strain & Muscular Fatigue Pillar (Weight: 30%)
 */
export function evaluateActivityStrainPillar(S, iso = todayISO()) {
  const workouts = S?.workouts || []
  const todayDate = new Date(iso + 'T12:00:00')

  const yDate = new Date(todayDate)
  yDate.setDate(todayDate.getDate() - 1)
  const yIso = isoOf(yDate)

  const byDate = new Date(todayDate)
  byDate.setDate(todayDate.getDate() - 2)
  const byIso = isoOf(byDate)

  const bbyDate = new Date(todayDate)
  bbyDate.setDate(todayDate.getDate() - 3)
  const bbyIso = isoOf(bbyDate)

  const yWorkouts = workouts.filter(w => w.d === yIso)
  const byWorkouts = workouts.filter(w => w.d === byIso)
  const bbyWorkouts = workouts.filter(w => w.d === bbyIso)

  const yVol = yWorkouts.reduce((acc, w) => acc + (workoutVolume(w) || 0), 0)
  const ySets = yWorkouts.reduce((acc, w) => acc + (workSetsDone(w) || setsDone(w) || 0), 0)

  // Consecutive workout days counter
  let consecutiveDays = 0
  if (yWorkouts.length > 0) {
    consecutiveDays = 1
    if (byWorkouts.length > 0) {
      consecutiveDays = 2
      if (bbyWorkouts.length > 0) consecutiveDays = 3
    }
  }

  // Base score 100, deducted based on recent volume and consecutive strain
  let strainDeduction = 0

  if (consecutiveDays >= 3) {
    strainDeduction += 22
  } else if (consecutiveDays === 2) {
    strainDeduction += 14
  } else if (consecutiveDays === 1) {
    strainDeduction += 7
  }

  if (yVol > 16000 || ySets >= 18) {
    strainDeduction += 14
  } else if (yVol > 8000 || ySets >= 10) {
    strainDeduction += 8
  }

  const score = Math.max(25, Math.min(100, Math.round(100 - strainDeduction)))

  let tone = '#10B981'
  let status = t('Muscles Ready & Recovered')
  let statusFa = 'عضلات آماده و ریکاوری‌شده'

  if (score >= 88) {
    tone = '#10B981'
    status = t('Full Muscular Readiness')
    statusFa = 'آمادگی عضلانی کامل'
  } else if (score >= 70) {
    tone = '#0284C7'
    status = t('Balanced Training Load')
    statusFa = 'بار تمرینی متعادل'
  } else if (score >= 55) {
    tone = '#F59E0B'
    status = t('Cumulative Muscle Fatigue')
    statusFa = 'خستگی تجمعی عضلانی'
  } else {
    tone = '#EF4444'
    status = t('Deload or Rest Recommended')
    statusFa = 'نیاز به دی‌لود یا استراحت'
  }

  const isFa = baseLang(getLang()) === 'fa'
  const title = t('Training Load & Activity Strain')
  const details = consecutiveDays > 1
    ? t('{0} consecutive training days · Yesterday volume: {1}', fmtNum(consecutiveDays), yVol ? fmtVol(yVol, S?.unit || 'kg') : t('Light'))
    : yWorkouts.length > 0
      ? t('Yesterday workout ({0} sets) recovered', fmtNum(ySets))
      : t('Musculoskeletal system at full rest')

  const detailsFa = consecutiveDays > 1
    ? `${consecutiveDays} روز تمرین پیاپی · حجم دیروز: ${yVol ? yVol.toLocaleString('fa-IR') + ' کیلوگرم' : 'سبک'}`
    : yWorkouts.length > 0
      ? `تمرین دیروز (${ySets} ست) ریکاوری شده است`
      : 'سیستم اسکلتی-عضلانی در استراحت کامل'

  return {
    score,
    weight: 0.30,
    consecutiveDays,
    yesterdayVolume: yVol,
    yesterdaySets: ySets,
    title: isFa ? 'بار تمرینی و فشار فعالیت' : title,
    titleFa: 'بار تمرینی و فشار فعالیت',
    status: isFa ? statusFa : status,
    statusFa,
    tone,
    details: isFa ? detailsFa : details,
    detailsFa,
  }
}

/**
 * Calculate Biometrics & Autonomic Nervous System Pillar (HRV & Resting Heart Rate)
 */
export function evaluateBiometricsPillar(S, iso = todayISO()) {
  const isFa = baseLang(getLang()) === 'fa'
  const r = readinessOf(S, iso)
  const healthDaily = S?.healthMetrics?.dailySummaries?.[iso]

  const hrv = r.hrvRmssd ?? healthDaily?.hrvRmssd ?? null
  const rhr = r.restingHeartRate ?? healthDaily?.restingHeartRate ?? null

  const title = t('Autonomic Nervous System & HRV')

  if (!hrv && !rhr) {
    return {
      score: 80,
      weight: 0,
      recorded: false,
      title: isFa ? 'سیستم عصبی و نوسان قلبی (HRV)' : title,
      titleFa: 'سیستم عصبی و نوسان قلبی (HRV)',
      status: isFa ? 'دریافت‌نشده از ساعت هوشمند' : t('Not received from smartwatch'),
      statusFa: 'دریافت‌نشده از ساعت هوشمند',
      tone: '#9CA3AF',
      details: isFa ? 'اتصال به Health Connect برای پایش هوشمند HRV و ضربان استراحت' : t('Connect Health Connect for smart HRV and resting HR monitoring'),
      detailsFa: 'اتصال به Health Connect برای پایش هوشمند HRV و ضربان استراحت',
      hrv: null,
      rhr: null,
    }
  }

  let hrvScore = 80
  let rhrScore = 80

  if (hrv) {
    if (hrv >= 75) hrvScore = 100
    else if (hrv >= 60) hrvScore = 90
    else if (hrv >= 45) hrvScore = 75
    else if (hrv >= 35) hrvScore = 55
    else hrvScore = 35
  }

  if (rhr) {
    if (rhr <= 55) rhrScore = 100
    else if (rhr <= 65) rhrScore = 90
    else if (rhr <= 75) rhrScore = 75
    else if (rhr <= 85) rhrScore = 55
    else rhrScore = 35
  }

  const score = hrv && rhr
    ? Math.round((hrvScore * 0.6) + (rhrScore * 0.4))
    : (hrv ? hrvScore : rhrScore)

  let tone = '#0284C7'
  let status = t('Normal Biometric Recovery')
  let statusFa = 'وضعیت ریکاوری بیومتریک نرمال'

  if (score >= 88) {
    tone = '#10B981'
    status = t('Excellent autonomic nervous recovery (High HRV)')
    statusFa = 'ریکاوری عالی سیستم عصبی خودکار (HRV بالا)'
  } else if (score >= 70) {
    tone = '#0284C7'
    status = t('Resting HR and parasympathetic stability')
    statusFa = 'ثبات ضربان استراحت و سیستم پاراسمپاتیک'
  } else if (score >= 50) {
    tone = '#F59E0B'
    status = t('Moderate nervous fatigue (Lower HRV)')
    statusFa = 'خستگی متوسط سیستم عصبی (افت HRV)'
  } else {
    tone = '#EF4444'
    status = t('High sympathetic strain / potential overreaching or sleep debt')
    statusFa = 'فشار شدید سمپاتیک / احتمال بیش‌تمرینی یا کمبود خواب'
  }

  const parts = []
  if (hrv) parts.push(isFa ? `HRV: ${toPersianDigits(Math.round(hrv))} میلی‌ثانیه` : `HRV: ${fmtNum(Math.round(hrv))}ms`)
  if (rhr) parts.push(isFa ? `ضربان استراحت: ${toPersianDigits(Math.round(rhr))} ضربان` : `${t('Resting HR')}: ${fmtNum(Math.round(rhr))}bpm`)

  return {
    score,
    weight: 0.25,
    recorded: true,
    title: isFa ? 'سیستم عصبی و نوسان قلبی (HRV)' : title,
    titleFa: 'سیستم عصبی و نوسان قلبی (HRV)',
    status: isFa ? statusFa : status,
    statusFa,
    tone,
    details: parts.join(' · ') || (isFa ? statusFa : status),
    detailsFa: parts.join(' · ') || statusFa,
    hrv: hrv ? Math.round(hrv) : null,
    rhr: rhr ? Math.round(rhr) : null,
  }
}
