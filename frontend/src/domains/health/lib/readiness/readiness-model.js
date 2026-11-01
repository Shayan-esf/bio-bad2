import { todayISO, isoOf, fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, getLang, baseLang, dateLocale } from '@shared/lib/i18n/i18n.js'
import { dayNoteOf, withDayNote } from '../../../workout/lib/day-notes.js'
import { fatigueOf } from '../../../workout/lib/progression/recovery.js'
import { evaluateActivityStrainPillar, evaluateBiometricsPillar, evaluateSleepPillar, evaluateStressMoodPillar } from './readiness-pillars.js'
import { ENERGY_RATINGS, MOOD_LEVELS, SORENESS_LEVELS, STRESS_LEVELS, readinessOf } from './readiness-inputs.js'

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

export { ENERGY_RATINGS } from './readiness-inputs.js'
export { MOOD_LEVELS } from './readiness-inputs.js'
export { SORENESS_LEVELS } from './readiness-inputs.js'
export { STRESS_LEVELS } from './readiness-inputs.js'
export { readinessOf } from './readiness-inputs.js'

export { evaluateActivityStrainPillar } from './readiness-pillars.js'
export { evaluateBiometricsPillar } from './readiness-pillars.js'
export { evaluateSleepPillar } from './readiness-pillars.js'
export { evaluateStressMoodPillar } from './readiness-pillars.js'
