import { todayISO, isoOf, fmtNum, fmtVol } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, getLang, baseLang, dateLocale } from '@shared/lib/i18n/i18n.js'
import {
  sleepOf,
  calculateSleepNeed,
  calculateSleepScore,
  formatDuration,
  formatDurationFa,
  BASE_SLEEP_NEED_MINUTES,
} from '../sleep/sleep-model.js'
import { dayNoteOf, withDayNote } from '../../../workout/lib/day-notes.js'
import { workoutVolume, workSetsDone, setsDone } from '../../../workout/lib/history/history.js'
import { fatigueOf } from '../../../workout/lib/progression/recovery.js'

/**
 * Stress levels (1 to 5)
 */
export const STRESS_LEVELS = [
  { val: 1, key: 'very_low', labelFa: 'خیلی آرام و ریلکس', enLabel: 'Very Low', score: 100, tone: '#10B981', icon: 'sparkles' },
  { val: 2, key: 'low', labelFa: 'آرام و کنترل‌شده', enLabel: 'Low', score: 90, tone: '#0284C7', icon: 'check' },
  { val: 3, key: 'moderate', labelFa: 'استرس متوسط / روزمره', enLabel: 'Moderate', score: 72, tone: '#F59E0B', icon: 'cloud' },
  { val: 4, key: 'high', labelFa: 'پرفشار و خسته‌کننده', enLabel: 'High', score: 48, tone: '#F97316', icon: 'flame' },
  { val: 5, key: 'extreme', labelFa: 'استرس شدید و فرساینده', enLabel: 'Extreme', score: 25, tone: '#EF4444', icon: 'warning' },
]

/**
 * Mood ratings (1 to 5)
 */
export const MOOD_LEVELS = [
  { val: 5, key: 'pumped', labelFa: 'باانگیزه و مشتاق', enLabel: 'Motivated', score: 100, icon: 'bolt' },
  { val: 4, key: 'good', labelFa: 'خوب و مثبت', enLabel: 'Good', score: 88, icon: 'check' },
  { val: 3, key: 'neutral', labelFa: 'عادی و بی‌تفاوت', enLabel: 'Neutral', score: 70, icon: 'sparkles' },
  { val: 2, key: 'unmotivated', labelFa: 'بی‌حوصله', enLabel: 'Low', score: 50, icon: 'cloud' },
  { val: 1, key: 'frustrated', labelFa: 'کلافه و خسته', enLabel: 'Frustrated', score: 30, icon: 'warning' },
]

/**
 * Soreness / DOMS options
 */
export const SORENESS_LEVELS = [
  { id: 'none', labelFa: 'بدون کوفتگی خاص', enLabel: 'None', score: 100, tone: '#10B981' },
  { id: 'mild', labelFa: 'کوفتگی خفیف و لذت‌بخش', enLabel: 'Mild', score: 85, tone: '#0284C7' },
  { id: 'moderate', labelFa: 'کوفتگی متوسط عضلات', enLabel: 'Moderate', score: 65, tone: '#F59E0B' },
  { id: 'severe', labelFa: 'درد و کوفتگی شدید (افت دامنه حرکتی)', enLabel: 'Severe', score: 40, tone: '#EF4444' },
]

/**
 * Energy levels (1 to 5)
 */
export const ENERGY_RATINGS = [
  { val: 5, labelFa: 'عالی و سرشار از انرژی', enLabel: 'High Energy', score: 100, tone: '#10B981' },
  { val: 4, labelFa: 'باانرژی و متمرکز', enLabel: 'Energized & Focused', score: 88, tone: '#0284C7' },
  { val: 3, labelFa: 'انرژی متوسط', enLabel: 'Moderate Energy', score: 70, tone: '#0EA5E9' },
  { val: 2, labelFa: 'کم‌انرژی و خسته', enLabel: 'Low Energy', score: 50, tone: '#F59E0B' },
  { val: 1, labelFa: 'بی‌رمق و فرسوده', enLabel: 'Exhausted', score: 25, tone: '#EF4444' },
]

/**
 * Read readiness subjective entry for a given day
 */
export function readinessOf(S, iso = todayISO()) {
  const custom = S?.readiness?.[iso] || {}
  const note = dayNoteOf(S, iso)

  // Merge readiness-specific fields with any pre-existing dayNotes
  const stress = Number.isInteger(custom.stress) && custom.stress >= 1 && custom.stress <= 5
    ? custom.stress
    : (note?.contextTags?.includes('high_stress') ? 4 : (custom.stress || 2))

  const mood = Number.isInteger(custom.mood) && custom.mood >= 1 && custom.mood <= 5
    ? custom.mood
    : (Number.isInteger(note?.mood) ? note.mood : (custom.mood || 4))

  const energy = Number.isInteger(custom.energy) && custom.energy >= 1 && custom.energy <= 5
    ? custom.energy
    : (Number.isInteger(note?.energy) ? note.energy : (custom.energy || 4))

  const soreness = custom.soreness || note?.sorenessLevel || (note?.soreness?.length > 0 ? 'moderate' : 'none')

  const hrvRmssd = Number(custom.hrvRmssd) || Number(custom.hrv) || null
  const restingHeartRate = Number(custom.restingHeartRate) || Number(custom.rhr) || null
  const source = custom.source || (hrvRmssd || restingHeartRate ? 'health_connect' : 'manual')

  const recorded = Boolean(custom.recorded || custom._ts || note?.energy || note?.mood || custom.stress || hrvRmssd || restingHeartRate)

  return {
    stress,
    mood,
    energy,
    soreness,
    hrvRmssd,
    restingHeartRate,
    source,
    recorded,
    _ts: custom._ts || null,
  }
}

/**
 * Update readiness subjective fields immutably and sync with dayNotes
 */
export function withReadinessLogged(S, iso = todayISO(), { stress, mood, energy, soreness, hrvRmssd, restingHeartRate, source }, now = Date.now()) {
  const current = readinessOf(S, iso)
  const updatedEntry = {
    stress: stress ?? current.stress,
    mood: mood ?? current.mood,
    energy: energy ?? current.energy,
    soreness: soreness ?? current.soreness,
    hrvRmssd: hrvRmssd !== undefined ? hrvRmssd : current.hrvRmssd,
    restingHeartRate: restingHeartRate !== undefined ? restingHeartRate : current.restingHeartRate,
    source: source ?? current.source,
    recorded: true,
    _ts: now,
  }

  // Also sync energy, mood, and soreness to dayNotes so other views stay aligned
  let updatedDayNotes = S.dayNotes
  const existingNote = dayNoteOf(S, iso) || {}
  const nextNote = {
    ...existingNote,
    energy: updatedEntry.energy,
    mood: updatedEntry.mood,
    sorenessLevel: updatedEntry.soreness,
  }
  if (updatedEntry.stress >= 4) {
    const tags = new Set(existingNote.contextTags || [])
    tags.add('high_stress')
    nextNote.contextTags = Array.from(tags)
  }
  updatedDayNotes = withDayNote(S.dayNotes, iso, nextNote, now)

  return {
    ...S,
    readiness: {
      ...(S.readiness || {}),
      [iso]: updatedEntry,
    },
    dayNotes: updatedDayNotes,
  }
}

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

/**
 * Master Comprehensive Readiness & Recovery Engine
 */
export function calculateComprehensiveReadiness(S, iso = todayISO()) {
  const isFa = baseLang(getLang()) === 'fa'
  const workouts = S?.workouts || []
  const doneToday = workouts.find(w => w.d === iso)
  const activeNow = Boolean(S?.active)

  // Immediate workout overrides
  if (doneToday) {
    const label = t('Today workout completed successfully')
    const labelFa = 'تمرین امروز با موفقیت تکمیل شد'
    const pill = t('Recovery Charging ({0}%)', fmtNum(100))
    const pillFa = 'شارژ ریکاوری (۱۰۰٪)'
    const desc = t('Target muscles completed training; nervous system shifted to recovery and protein synthesis phase.')
    const descFa = 'عضلات هدف تمرین را انجام دادند؛ باتری عصبی وارد فاز سنتز پروتئین و بازسازی عمیق شد.'
    const recTitle = t('Tonight nutrition, hydration and sleep')
    const titleFa = 'تغذیه، هیدراتاسیون و خواب امشب'
    const rpeTarget = t('Recovery Phase')
    const recVolume = t('Consume at least 30g protein and prepare for 8+ hours of quality sleep.')
    const volumeAdviceFa = 'حداقل ۳۰ گرم پروتئین خالص مصرف کنید و برای خواب حداقل ۸ ساعته آماده شوید.'

    return {
      score: 100,
      batteryPct: 100,
      batteryState: 'charged',
      isEstimated: false,
      label: isFa ? labelFa : label,
      labelFa,
      pill: isFa ? pillFa : pill,
      pillFa,
      desc: isFa ? descFa : desc,
      descFa,
      tone: '#10B981',
      pillBg: 'var(--status-good-bg)',
      pillFg: 'var(--status-good-text)',
      hasSleep: true,
      hasMood: true,
      hasBiometrics: false,
      pillars: {
        sleep: evaluateSleepPillar(S, iso),
        stressMood: evaluateStressMoodPillar(S, iso),
        strain: evaluateActivityStrainPillar(S, iso),
        biometrics: evaluateBiometricsPillar(S, iso),
      },
      recommendation: {
        title: isFa ? titleFa : recTitle,
        titleFa,
        rpeTarget,
        volumeAdvice: isFa ? volumeAdviceFa : recVolume,
        volumeAdviceFa,
      },
    }
  }

  if (activeNow) {
    const label = t('Workout session in progress')
    const labelFa = 'جلسه تمرین در حال اجرا'
    const pill = t('Active Energy Depletion')
    const pillFa = 'تخلیه فعال انرژی'
    const desc = t('Your workout session is active; maintain focus and controlled breathing rhythm.')
    const descFa = 'جلسه تمرینی شما در جریان است؛ تمرکز ذهنی بالا و ریتم تنفس منظم را حفظ کنید.'
    const recTitle = t('Pace energy and respect set rest intervals')
    const titleFa = 'حفظ تمرکز و زمان استراحت ست‌ها'
    const rpeTarget = 'RPE 8 – 9.5'
    const recVolume = t('Hydrate during rest intervals and manage stamina until final sets.')
    const volumeAdviceFa = 'در فواصل استراحت آب بنوشید و تا اتمام ست‌ها انرژی را مدیریت کنید.'

    return {
      score: 98,
      batteryPct: 98,
      batteryState: 'active',
      isEstimated: false,
      label: isFa ? labelFa : label,
      labelFa,
      pill: isFa ? pillFa : pill,
      pillFa,
      desc: isFa ? descFa : desc,
      descFa,
      tone: '#0284C7',
      pillBg: 'var(--status-good-bg)',
      pillFg: 'var(--status-good-text)',
      hasSleep: true,
      hasMood: true,
      hasBiometrics: false,
      pillars: {
        sleep: evaluateSleepPillar(S, iso),
        stressMood: evaluateStressMoodPillar(S, iso),
        strain: evaluateActivityStrainPillar(S, iso),
        biometrics: evaluateBiometricsPillar(S, iso),
      },
      recommendation: {
        title: isFa ? titleFa : recTitle,
        titleFa,
        rpeTarget,
        volumeAdvice: isFa ? volumeAdviceFa : recVolume,
        volumeAdviceFa,
      },
    }
  }

  const sleepPillar = evaluateSleepPillar(S, iso)
  const stressMoodPillar = evaluateStressMoodPillar(S, iso)
  const strainPillar = evaluateActivityStrainPillar(S, iso)
  const biometricsPillar = evaluateBiometricsPillar(S, iso)

  let rawScore
  if (biometricsPillar.recorded) {
    // 4-pillar model when wearable data is connected:
    // Sleep: 35%, Biometrics/HRV: 25%, Stress/Mood: 20%, Strain: 20%
    sleepPillar.weight = 0.35
    biometricsPillar.weight = 0.25
    stressMoodPillar.weight = 0.20
    strainPillar.weight = 0.20
    rawScore = Math.round(
      (sleepPillar.score * 0.35) +
      (biometricsPillar.score * 0.25) +
      (stressMoodPillar.score * 0.20) +
      (strainPillar.score * 0.20)
    )
  } else {
    // Standard 3-pillar model:
    // Sleep: 40%, Stress/Mood: 30%, Strain: 30%
    rawScore = Math.round(
      (sleepPillar.score * sleepPillar.weight) +
      (stressMoodPillar.score * stressMoodPillar.weight) +
      (strainPillar.score * strainPillar.weight)
    )
  }

  const overallScore = Math.max(10, Math.min(100, rawScore))
  const hasRecordedData = Boolean(sleepPillar.recorded || stressMoodPillar.recorded || biometricsPillar.recorded)

  // When no subjective or biometric inputs are logged, show honest baseline calibration state
  if (!hasRecordedData) {
    const baselineScore = 70
    const tone = '#64748B'
    const label = t('Baseline Readiness (Awaiting Log)')
    const labelFa = 'آمادگی پایه (در انتظار ثبت داده)'
    const pill = t('Baseline ({0}%)', fmtNum(baselineScore))
    const pillFa = `آمادگی پایه (${toPersianDigits(baselineScore)}٪)`
    const desc = t('No sleep or mood logged for today yet. Showing baseline estimation. Record your sleep and mood to personalize your recovery score.')
    const descFa = 'خواب یا وضعیت روز هنوز ثبت نشده است. برای کالیبراسیون و محاسبه دقیق شارژ باتری، خواب و مود امروز را ثبت کنید.'
    const recTitle = t('Log today’s sleep and mood to calibrate')
    const titleFa = 'ثبت خواب و وضعیت روز برای کالیبراسیون'
    const recVolume = t('Record your sleep duration and mental recovery to get an adaptive training prescription.')
    const volumeAdviceFa = 'با ثبت مدت خواب و سطح استرس، شدت تمرین به صورت هوشمند برای شما تنظیم می‌شود.'

    return {
      score: baselineScore,
      batteryPct: baselineScore,
      batteryState: 'baseline',
      isEstimated: true,
      tone,
      label: isFa ? labelFa : label,
      labelFa,
      pill: isFa ? pillFa : pill,
      pillFa,
      desc: isFa ? descFa : desc,
      descFa,
      pillBg: 'rgba(100, 116, 139, 0.12)',
      pillFg: tone,
      hasSleep: false,
      hasMood: false,
      hasBiometrics: false,
      pillars: {
        sleep: sleepPillar,
        stressMood: stressMoodPillar,
        strain: strainPillar,
        biometrics: biometricsPillar,
      },
      recommendation: {
        title: isFa ? titleFa : recTitle,
        titleFa,
        rpeTarget: 'RPE 7.5 – 8.5',
        volumeAdvice: isFa ? volumeAdviceFa : recVolume,
        volumeAdviceFa,
      },
    }
  }

  let tone = '#0284C7'
  let label = t('Optimal Readiness for Training')
  let labelFa = 'آمادگی مطلوب برای تمرین'
  let pill = t('Optimal Battery ({0}%)', fmtNum(overallScore))
  let pillFa = `شارژ باتری (${toPersianDigits(overallScore)}٪)`
  let desc = t('Healthy balance of sleep, stress and muscle recovery. Ready for a productive workout.')
  let descFa = 'تعادل مناسبی میان خواب، استرس و بار عضلانی برقرار است؛ می‌توانید تمرین باکیفیتی داشته باشید.'
  let batteryState = 'optimal'
  let recommendation = {
    title: t('Execute planned routine with standard intensity'),
    titleFa: 'اجرای روتین برنامه‌ریزی‌شده با شدت استاندارد',
    rpeTarget: 'RPE 7.5 – 8.5',
    volumeAdvice: t('Begin heavy sets with adequate warmup and pay attention to reps in reserve.'),
    volumeAdviceFa: 'ست‌های سنگین را با گرم کردن مناسب آغاز کنید و به تکرارهای ذخیره توجه نمایید.',
  }

  if (overallScore >= 88) {
    tone = '#10B981'
    label = t('Full Battery & Peak Readiness')
    labelFa = 'شارژ کامل و اوج آمادگی عصبی'
    pill = t('Peak Charge ({0}%)', fmtNum(overallScore))
    pillFa = `شارژ عالی (${toPersianDigits(overallScore)}٪)`
    desc = t('Synchronized sleep, low stress and recovered muscles. Primed for PRs and high-intensity sets.')
    descFa = 'همگامی عالی خواب کافی، استرس کم و استراحت عضلانی؛ شرایط برای رکوردزنی و ست‌های پرفشار مهیاست.'
    batteryState = 'peak'
    recommendation = {
      title: t('High potential for PRs and progressive overload'),
      titleFa: 'پتانسیل عالی برای افزایش رکورد و اضافه بار تدریجی',
      rpeTarget: 'RPE 8.5 – 9.5',
      volumeAdvice: t('Push concluding sets with maximum focus close to muscular failure.'),
      volumeAdviceFa: 'می‌توانید ست‌های پایانی را با تمرکز کامل به نزدیکی ناتوانی عضلانی ببرید.',
    }
  } else if (overallScore >= 72) {
    tone = '#0284C7'
    label = t('Optimal & Sustained Readiness')
    labelFa = 'آمادگی مطلوب و پایدار'
    pill = t('Sustained Charge ({0}%)', fmtNum(overallScore))
    pillFa = `شارژ مطلوب (${toPersianDigits(overallScore)}٪)`
    desc = t('Nervous and muscular systems are in a stable state. Sustaining workout rhythm is recommended.')
    descFa = 'سیستم عصبی و عضلانی در وضعیت پایدار قرار دارند. حفظ ریتم تمرینی توصیه می‌شود.'
    batteryState = 'optimal'
    recommendation = {
      title: t('Execute standard routine focusing on full range of motion'),
      titleFa: 'اجرای روتین استاندارد با تمرکز بر دامنه حرکتی کامل',
      rpeTarget: 'RPE 8',
      volumeAdvice: t('Execute programmed working sets with adequate inter-set rest intervals.'),
      volumeAdviceFa: 'حجم تمرینی نرمال برنامه را با زمان‌های استراحت کافی اجرا نمایید.',
    }
  } else if (overallScore >= 55) {
    tone = '#F59E0B'
    label = t('Reduced Recovery Charge / Moderate Fatigue')
    labelFa = 'افت شارژ ریکاوری / خستگی متوسط'
    pill = t('Moderate Charge ({0}%)', fmtNum(overallScore))
    pillFa = `شارژ متوسط (${toPersianDigits(overallScore)}٪)`
    desc = t('Sleep deficit or elevated stress has lowered your recovery battery. Avoid failure sets today.')
    descFa = 'کسری خواب یا فشار روانی و عضلانی انرژی شما را کاهش داده است؛ از ست‌های تا ناتوانی بپرهیزید.'
    batteryState = 'moderate'
    recommendation = {
      title: t('Reduce volume 10-20% or select controlled submaximal weights'),
      titleFa: 'کاهش ۱۰ تا ۲۰ درصدی حجم یا انتخاب وزنه‌های کنترل‌شده',
      rpeTarget: 'RPE 7 – 7.5',
      volumeAdvice: t('Cap main work sets and extend rest intervals by 30 seconds.'),
      volumeAdviceFa: 'تعداد ست‌های اصلی را محدود کرده و فواصل استراحت را ۳۰ ثانیه افزایش دهید.',
    }
  } else {
    tone = '#EF4444'
    label = t('Depleted Recovery Battery / Rest Required')
    labelFa = 'تخلیه شدید باتری عصبی / نیاز به ریکاوری'
    pill = t('Critical Battery ({0}%)', fmtNum(overallScore))
    pillFa = `شارژ بحرانی (${toPersianDigits(overallScore)}٪)`
    desc = t('Central nervous system is under severe strain. Heavy lifting today increases injury risk.')
    descFa = 'سیستم عصبی مرکزی تحت فشار شدید است. تمرین سنگین امروز ریسک مصدومیت را بالا می‌برد.'
    batteryState = 'low'
    recommendation = {
      title: t('Active recovery, mobility work, or very light session'),
      titleFa: 'استراحت فعال، موبیلیتی یا جلسه تمرینی بسیار سبک',
      rpeTarget: 'RPE < 6',
      volumeAdvice: t('Dedicate today to stretching, light walking, and early restorative sleep.'),
      volumeAdviceFa: 'جلسه تمرین را به حرکات کششی، پیاده‌روی سبک و خواب باکیفیت امشب اختصاص دهید.',
    }
  }

  return {
    score: overallScore,
    batteryPct: overallScore,
    batteryState,
    isEstimated: false,
    label: isFa ? labelFa : label,
    labelFa,
    pill: isFa ? pillFa : pill,
    pillFa,
    desc: isFa ? descFa : desc,
    descFa,
    tone,
    pillBg: `${tone}15`,
    pillFg: tone,
    hasSleep: sleepPillar.recorded,
    hasMood: stressMoodPillar.recorded,
    hasBiometrics: biometricsPillar.recorded,
    pillars: {
      sleep: sleepPillar,
      stressMood: stressMoodPillar,
      strain: strainPillar,
      biometrics: biometricsPillar,
    },
    recommendation: {
      ...recommendation,
      title: isFa ? recommendation.titleFa : recommendation.title,
      volumeAdvice: isFa ? recommendation.volumeAdviceFa : recommendation.volumeAdvice,
    },
  }
}

/**
 * Generates 7-day Recovery Battery History
 */
export function calculateWeeklyReadinessHistory(S, targetIso = todayISO(), daysCount = 7) {
  const targetDate = new Date(targetIso + 'T12:00:00')
  const days = []
  const loc = dateLocale()

  for (let i = daysCount - 1; i >= 0; i--) {
    const curDate = new Date(targetDate)
    curDate.setDate(targetDate.getDate() - i)
    const curIso = isoOf(curDate)

    const r = calculateComprehensiveReadiness(S, curIso)
    const dayName = curDate.toLocaleDateString(loc, { weekday: 'short' })

    days.push({
      dateIso: curIso,
      dayName,
      score: r.score,
      tone: r.tone,
      batteryState: r.batteryState,
      hasSleep: r.hasSleep,
      isEstimated: r.isEstimated,
    })
  }

  return days
}

/**
 * Calculates remaining biological recovery time (in hours) and whether it is
 * an algorithmic estimate or backed by connected biometric sensors.
 */
export function calculateRecoveryTimeState(S, now = Date.now()) {
  const isFa = baseLang(getLang()) === 'fa'
  const workouts = S?.workouts || []
  const fatigueMap = fatigueOf(workouts, now)
  const fatigueValues = Object.values(fatigueMap || {})
  const maxFatigue = fatigueValues.length ? Math.max(...fatigueValues) : 0

  // Check if wearable sensor is connected with recent biometrics
  const currentIso = isoOf(new Date(now))
  const todayReadiness = readinessOf(S, currentIso)
  const hasBiometrics = Boolean(
    todayReadiness?.hasBiometrics ||
    (todayReadiness?.hrvRmssd != null && todayReadiness.hrvRmssd > 0) ||
    (todayReadiness?.restingHeartRate != null && todayReadiness.restingHeartRate > 0)
  )

  // Find recent workouts in past 72h
  const seventyTwoHoursAgo = now - 72 * 60 * 60 * 1000
  const recentWorkouts = workouts
    .filter(w => {
      const ts = w?.end || w?.start || (w?.d ? new Date(w.d + 'T12:00:00').getTime() : 0)
      return ts >= seventyTwoHoursAgo
    })
    .sort((a, b) => {
      const tsA = a.end || a.start || new Date(a.d + 'T12:00:00').getTime()
      const tsB = b.end || b.start || new Date(b.d + 'T12:00:00').getTime()
      return tsB - tsA
    })

  const latestWorkout = recentWorkouts[0] || null

  if (!latestWorkout || maxFatigue < 0.08) {
    return {
      hoursRemaining: 0,
      totalWindowHours: 0,
      elapsedHours: 0,
      isFullyRecovered: true,
      maxFatigue: 0,
      hasBiometrics,
      isEstimated: !hasBiometrics,
      statusLabel: isFa ? 'سیستم عصبی و عضلات کاملاً ریکاوری شده' : 'Musculoskeletal & CNS fully recovered',
      statusLabelFa: 'سیستم عصبی و عضلات کاملاً ریکاوری شده',
      pill: isFa ? 'ریکاوری کامل (آماده تمرین)' : 'Fully Recovered (Ready)',
      pillFa: 'ریکاوری کامل (آماده تمرین)',
    }
  }

  // Calculate remaining hours:
  // Compounds/heavy lower body can take 48h, upper 24-36h.
  const latestTs = latestWorkout.end || latestWorkout.start || new Date(latestWorkout.d + 'T12:00:00').getTime()
  const elapsedHours = Math.max(0, (now - latestTs) / (1000 * 60 * 60))

  // Total window: base 24h to 48h depending on fatigue stimulus
  const totalWindowHours = maxFatigue > 0.6 ? 48 : (maxFatigue > 0.35 ? 36 : 24)
  const rawRemaining = totalWindowHours - elapsedHours
  const hoursRemaining = Math.max(0, Math.round(rawRemaining))
  const isFullyRecovered = hoursRemaining <= 0

  return {
    hoursRemaining,
    totalWindowHours,
    elapsedHours: Math.round(elapsedHours),
    isFullyRecovered,
    maxFatigue: Number(maxFatigue.toFixed(2)),
    hasBiometrics,
    isEstimated: !hasBiometrics,
    statusLabel: isFullyRecovered
      ? (isFa ? 'ریکاوری کامل عضلات هدف' : 'Target muscles fully recovered')
      : (isFa ? `${toPersianDigits(hoursRemaining)} ساعت تا ریکاوری کامل` : `${hoursRemaining} hrs to full recovery`),
    statusLabelFa: isFullyRecovered
      ? 'ریکاوری کامل عضلات هدف'
      : `${toPersianDigits(hoursRemaining)} ساعت تا ریکاوری کامل`,
    pill: hasBiometrics
      ? (isFa ? 'دقیق فیزیولوژیک (متصل به پایشگر)' : 'Biometric Precise (Sensor Synced)')
      : (isFa ? 'تخمینی (نیازمند پایشگر)' : 'Estimated (Sensor Required)'),
    pillFa: hasBiometrics
      ? 'دقیق فیزیولوژیک (متصل به پایشگر)'
      : 'تخمینی (نیازمند پایشگر)',
  }
}
