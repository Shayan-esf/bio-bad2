import { todayISO, isoOf, fmtNum } from '@shared/lib/i18n/format.js'
import { getLang, baseLang, dateLocale } from '@shared/lib/i18n/i18n.js'
import { dayNoteOf, withDayNote } from '../../../workout/lib/day-notes.js'
import { muscleRecoveryForecast } from '../../../workout/lib/progression/recovery.js'
import { bodyweightKgOf } from '../../../workout/lib/progression/structuralBalance.js'
import { toneForScore, clampScore, evaluateActivityStrainPillar, evaluateBiometricsPillar, evaluateSleepPillar, evaluateStressMoodPillar } from './readiness-pillars.js'
import { ENERGY_RATINGS, MOOD_LEVELS, SORENESS_LEVELS, STRESS_LEVELS, readinessOf } from './readiness-inputs.js'

/**
 * Update readiness subjective fields immutably and sync with dayNotes
 */
export function withReadinessLogged(S, iso = todayISO(), { stress, mood, energy, soreness, hrvRmssd, restingHeartRate, source }, now = Date.now()) {
  const previous = S?.readiness?.[iso] || {}
  const fields = { stress, mood, energy, soreness }
  const supplied = Object.keys(fields).filter(key => fields[key] != null)
  const loggedFields = [...new Set([...(previous.loggedFields || Object.keys(fields).filter(key => previous[key] != null)), ...supplied])]
  const updatedEntry = {
    ...previous,
    ...Object.fromEntries(supplied.map(key => [key, fields[key]])),
    ...(hrvRmssd !== undefined ? { hrvRmssd } : {}),
    ...(restingHeartRate !== undefined ? { restingHeartRate } : {}),
    ...(source ? { source } : {}),
    loggedFields, recorded: true, _ts: now,
  }
  const existingNote = dayNoteOf(S, iso) || {}
  const nextNote = { ...existingNote }
  if (energy != null) nextNote.energy = energy
  if (mood != null) nextNote.mood = mood
  if (soreness != null) nextNote.sorenessLevel = soreness
  if (stress != null) {
    const tags = new Set(existingNote.contextTags || [])
    if (stress >= 4) tags.add('high_stress')
    else tags.delete('high_stress')
    nextNote.contextTags = Array.from(tags)
  }
  const updatedDayNotes = supplied.length ? withDayNote(S.dayNotes, iso, nextNote, now) : S.dayNotes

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
export function calculateComprehensiveReadiness(S, iso = todayISO(), now = Date.now()) {
  const isFa = baseLang(getLang()) === 'fa'
  const pillars = {
    sleep: evaluateSleepPillar(S, iso),
    stressMood: evaluateStressMoodPillar(S, iso),
    strain: evaluateActivityStrainPillar(S, iso, now),
    biometrics: evaluateBiometricsPillar(S, iso),
  }
  const available = Object.values(pillars).filter(p => p.score != null)
  const weights = available.map(p => p.weight * (p.coverage ?? 1))
  const coverage = weights.reduce((sum, w) => sum + w, 0)
  const active = Boolean(S?.active) && iso === isoOf(new Date(now))
  // Do not turn one signal into an overall readiness score. No imputed averages.
  const score = available.length >= 2 && coverage >= 0.44
    ? clampScore(available.reduce((sum, p, i) => sum + p.score * weights[i], 0) / coverage)
    : null
  const batteryState = active ? 'active' : score == null ? 'baseline' : score >= 80 ? 'optimal' : score >= 60 ? 'moderate' : 'low'
  const tone = toneForScore(score)
  const labelFa = active ? 'تمرین در حال انجام' : score == null ? 'داده کافی برای ریکاوری نیست' : score >= 80 ? 'ریکاوری تخمینی مطلوب' : score >= 60 ? 'ریکاوری متوسط' : 'ریکاوری نیازمند توجه'
  const labelEn = active ? 'Workout in progress' : score == null ? 'Insufficient recovery data' : score >= 80 ? 'Favorable estimated recovery' : score >= 60 ? 'Moderate estimated recovery' : 'Recovery needs attention'
  const descFa = 'شاخص تخمینی از خواب، احساس، خستگی عضلانی و علائم حیاتی شخصی؛ نه اندازه‌گیری مستقیم دستگاه عصبی.'
  const descEn = 'Estimated index from sleep, self-report, muscle fatigue and personal vital trends; not a direct nervous-system measurement.'
  const caution = pillars.stressMood.sorenessId === 'severe' || (pillars.strain.maxFatigue ?? 0) > 0.5
  const titleFa = active ? 'پس از پایان تمرین دوباره بررسی کنید' : score == null ? 'خواب و احساس امروز را ثبت کنید' : caution || score < 60 ? 'شدت تمرین را با احساس و علائم بدن تطبیق دهید' : 'برنامه را با توجه به وضعیت عضلات ارزیابی کنید'
  const titleEn = active ? 'Review again after your session' : score == null ? 'Log sleep and how you feel' : caution || score < 60 ? 'Adjust training with symptoms and perceived effort' : 'Review your plan against muscle status'
  const volumeAdviceFa = 'امتیاز بالا به معنی مجوز تمرین سنگین یا نبود آسیب نیست.'
  const volumeAdviceEn = 'A high score is not clearance for heavy exercise or evidence of no injury.'
  const pillFa = score == null ? 'داده ناکافی' : fmtNum(score) + ' از ۱۰۰'
  const pillEn = score == null ? 'Insufficient data' : fmtNum(score) + ' / 100'
  return {
    score, batteryPct: score, batteryState, recorded: score != null, isEstimated: true,
    coverage: Math.round(coverage * 100), availablePillars: available.length, tone, caution,
    labelFa, label: isFa ? labelFa : labelEn, descFa, desc: isFa ? descFa : descEn,
    pillFa, pill: isFa ? pillFa : pillEn, pillBg: tone + '15', pillFg: tone,
    hasSleep: pillars.sleep.recorded, hasMood: pillars.stressMood.recorded, hasBiometrics: pillars.biometrics.hasData,
    pillars, recommendation: { titleFa, title: isFa ? titleFa : titleEn, rpeTarget: '–', volumeAdviceFa, volumeAdvice: isFa ? volumeAdviceFa : volumeAdviceEn },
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
 * Estimated time until recorded muscular training fatigue reaches the low-fatigue
 * band. This is not a physiological measurement or medical clearance. HRV/RHR
 * inform general readiness separately, not the local muscle decay equation.
 */
export function calculateRecoveryTimeState(S, now = Date.now()) {
  const muscles = muscleRecoveryForecast(S?.workouts || [], now, {
    unit: S?.unit,
    bodyweightKg: bodyweightKgOf(S || {}),
  })
  const tracked = muscles.filter(m => m.hasStimulus)
  const limiting = tracked.reduce((max, m) => !max || m.hoursRemaining > max.hoursRemaining ? m : max, null)
  const exactHours = limiting?.hoursRemaining ?? 0
  const readiness = readinessOf(S, isoOf(new Date(now)))
  const biometrics = evaluateBiometricsPillar(S || {}, isoOf(new Date(now)))
  const hasData = tracked.length > 0
  const status = S?.active ? 'active' : !hasData ? 'unknown' : exactHours > 0 ? 'recovering' : 'low_fatigue'

  return {
    status,
    hasData,
    // Coarse display interval, not a statistical confidence interval.
    hoursRemaining: hasData ? Math.ceil(exactHours) : null,
    rangeMinHours: hasData ? Math.floor(exactHours / 6) * 6 : null,
    rangeMaxHours: hasData ? Math.ceil(exactHours / 6) * 6 : null,
    limitingMuscle: exactHours > 0 ? limiting.slug : null,
    muscles,
    maxFatigue: Math.max(0, ...muscles.map(m => m.fatigue)),
    hasBiometrics: biometrics.hasData,
    hasSoreness: ['moderate', 'severe'].includes(readiness.soreness),
    isEstimated: true,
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
