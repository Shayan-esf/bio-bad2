import { todayISO, isoOf, fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { workoutVolume, setsDone, workSetsDone } from '../../../workout/lib/history/history.js'

/**
 * BioPad Sleep & Circadian Recovery Model
 * Scientific self-reported sleep engine with strain-adaptive sleep need,
 * cumulative sleep debt tracking, bedtime/wake regularity, and deep
 * bi-directional synchronization with the Today Readiness Engine.
 */

export const BASE_SLEEP_NEED_MINUTES = 450 // 7.5 hours baseline for active adults

export const NAP_PRESETS = [
  { minutes: 15, labelFa: 'چرت سریع (۱۵ دقیقه)', labelEn: 'Power Nap (15m)', descFa: 'تجدید هوشیاری بدون ورود به خواب سنگین', icon: 'bolt' },
  { minutes: 25, labelFa: 'چرت بازیابی هوشیاری (۲۵ دقیقه)', labelEn: 'Alertness Reset (25m)', descFa: 'بهینه‌سازی تمرکز و پاکسازی آدنوزین مغز', icon: 'sparkles' },
  { minutes: 45, labelFa: 'چرت ریکاوری عضلانی (۴۵ دقیقه)', labelEn: 'Muscle Recovery (45m)', descFa: 'ترشح هورمون رشد و ترمیم فیبرهای آسیب‌دیده', icon: 'dumbbell' },
  { minutes: 90, labelFa: 'چرخه کامل خواب (۹۰ دقیقه)', labelEn: 'Full Sleep Cycle (90m)', descFa: 'یک سیکل کامل NREM و REM برای بازسازی عصب و عضله', icon: 'moon' },
]

export const SLEEP_QUALITY_OPTIONS = [
  { id: 'excellent', score: 100, labelFa: 'عالی و عمیق', labelEn: 'Deep & Restorative', icon: 'sparkles', tone: '#10B981', stars: 5 },
  { id: 'good', score: 85, labelFa: 'خوب و پیوسته', labelEn: 'Solid & Rested', icon: 'check', tone: '#0284C7', stars: 4 },
  { id: 'fair', score: 70, labelFa: 'معمولی با وقفه', labelEn: 'Fair / Fragmented', icon: 'clock', tone: '#F59E0B', stars: 3 },
  { id: 'poor', score: 50, labelFa: 'ناآرام و سطحی', labelEn: 'Light / Restless', icon: 'cloud', tone: '#FB923C', stars: 2 },
  { id: 'terrible', score: 30, labelFa: 'بی‌خوابی و فرسوده', labelEn: 'Very Poor / Drained', icon: 'warning', tone: '#EF4444', stars: 1 },
]

export const SLEEP_FACTORS = [
  { id: 'dark_room', labelFa: 'اتاق خنک و تاریک', labelEn: 'Dark & Cool Room', positive: true, icon: 'moon' },
  { id: 'no_screens', labelFa: 'قطع اسکرین قبل خواب', labelEn: 'No Screens 1h Prior', positive: true, icon: 'sparkles' },
  { id: 'magnesium', labelFa: 'مصرف منیزیم / جوشان', labelEn: 'Magnesium Supplement', positive: true, icon: 'pill' },
  { id: 'hot_shower', labelFa: 'دوش آب گرم قبل خواب', labelEn: 'Warm Shower / Sauna', positive: true, icon: 'drop' },
  { id: 'late_caffeine', labelFa: 'کافئین در ساعات پایانی', labelEn: 'Late Caffeine', positive: false, icon: 'coffee' },
  { id: 'heavy_meal', labelFa: 'غذای سنگین شبانه', labelEn: 'Late Heavy Meal', positive: false, icon: 'utensils' },
  { id: 'mental_stress', labelFa: 'مشغله ذهنی یا استرس', labelEn: 'Mental Stress / Work', positive: false, icon: 'warning' },
  { id: 'late_screen', labelFa: 'کار با گوشی در رختخواب', labelEn: 'Screen in Bed', positive: false, icon: 'phone' },
]

/**
 * Converts "HH:mm" 24h string into minutes from midnight (0 - 1439).
 */
export function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return 0
  const parts = timeStr.split(':').map(Number)
  const h = Number.isFinite(parts[0]) ? Math.max(0, Math.min(23, parts[0])) : 0
  const m = Number.isFinite(parts[1]) ? Math.max(0, Math.min(59, parts[1])) : 0
  return h * 60 + m
}

/**
 * Converts minutes from midnight into "HH:mm" formatted 24h string.
 */
export function formatMinutesToTime(totalMins) {
  const normalized = ((Math.round(totalMins) % 1440) + 1440) % 1440
  const h = Math.floor(normalized / 60)
  const m = normalized % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/**
 * Calculates net elapsed sleep duration between bedTime and wakeTime.
 * Handles crossing midnight cleanly (e.g. 23:30 to 07:15 = 465 mins / 7h 45m).
 */
export function calcSleepDurationMinutes(bedTimeStr, wakeTimeStr) {
  if (!bedTimeStr || !wakeTimeStr) return 0
  const bedM = parseTimeToMinutes(bedTimeStr)
  const wakeM = parseTimeToMinutes(wakeTimeStr)

  if (wakeM >= bedM) {
    return wakeM - bedM
  }
  // Crossed midnight
  return (1440 - bedM) + wakeM
}

/**
 * Formats duration in minutes to natural localized string (e.g. «۷ ساعت و ۳۰ دقیقه»).
 */
export function formatDurationFa(minutes) {
  const m = Math.max(0, Math.round(minutes || 0))
  const hrs = Math.floor(m / 60)
  const mins = m % 60
  if (hrs > 0 && mins > 0) {
    return `${toPersianDigits(hrs)} ساعت و ${toPersianDigits(mins)} دقیقه`
  }
  if (hrs > 0) {
    return `${toPersianDigits(hrs)} ساعت`
  }
  return `${toPersianDigits(mins)} دقیقه`
}

/**
 * Localized format duration in hours and minutes
 */
export function formatDuration(minutes) {
  if (baseLang(getLang()) === 'fa') return formatDurationFa(minutes)
  const m = Math.max(0, Math.round(minutes || 0))
  const hrs = Math.floor(m / 60)
  const mins = m % 60
  if (hrs > 0 && mins > 0) {
    return t('{0}h {1}m', fmtNum(hrs), fmtNum(mins))
  }
  if (hrs > 0) {
    return t('{0}h', fmtNum(hrs))
  }
  return t('{0}m', fmtNum(mins))
}

/**
 * Formats duration in minutes to compact string (e.g. «۷:۳۰ س»).
 */
export function formatDurationCompactFa(minutes) {
  const m = Math.max(0, Math.round(minutes || 0))
  const hrs = Math.floor(m / 60)
  const mins = m % 60
  return `${toPersianDigits(hrs)}:${String(mins).padStart(2, '0')} س`
}

/**
 * Retrieves the sleep record for a given ISO date from S.sleep.
 */
export function sleepOf(S, isoDate = todayISO()) {
  const entry = S?.sleep?.[isoDate]
  if (!entry) {
    return {
      recorded: false,
      bedTime: '23:30',
      wakeTime: '07:30',
      mainMinutes: 0,
      napMinutes: 0,
      totalMinutes: 0,
      quality: 'good',
      factors: [],
      notes: '',
    }
  }

  const main = entry.mainMinutes || calcSleepDurationMinutes(entry.bedTime, entry.wakeTime)
  const nap = entry.napMinutes || 0
  const total = entry.totalMinutes || (main + nap)

  return {
    recorded: true,
    bedTime: entry.bedTime || '23:30',
    wakeTime: entry.wakeTime || '07:30',
    mainMinutes: main,
    napMinutes: nap,
    totalMinutes: total,
    quality: entry.quality || 'good',
    factors: Array.isArray(entry.factors) ? entry.factors : [],
    notes: entry.notes || '',
    _ts: entry._ts,
  }
}

/**
 * Calculates adaptive sleep need in minutes based on athlete strain:
 * 1. Physiological Baseline: 450m (7.5 hours)
 * 2. Training Muscular Strain (Tonnage volume + working sets from prior day's workout)
 * 3. Central Nervous System Strain (Heavy RPE sessions >= 8.5)
 * 4. Cumulative Sleep Debt buffer (20% of prior debt up to 30 mins)
 */
export function calculateSleepNeed(S, isoDate = todayISO()) {
  const customTarget = S?.goals?.recovery?.targetSleepMinutes ? Number(S.goals.recovery.targetSleepMinutes) : null
  const baseNeed = customTarget || BASE_SLEEP_NEED_MINUTES
  let need = baseNeed
  const reasons = [
    {
      labelFa: customTarget ? 'هدف خواب تعیین‌شده در اهداف بیوپاد' : 'نیاز پایه فیزیولوژیک ورزشکار',
      extraMins: baseNeed,
    }
  ]

  // Find workout done on previous day (which last night's sleep restored)
  const targetDate = new Date(isoDate + 'T12:00:00')
  const prevDate = new Date(targetDate)
  prevDate.setDate(targetDate.getDate() - 1)
  const prevIso = isoOf(prevDate)

  const relevantWorkouts = (S?.workouts || []).filter(w => w.d === prevIso || w.d === isoDate)
  const priorWorkout = relevantWorkouts.find(w => w.d === prevIso) || relevantWorkouts[0]

  if (priorWorkout) {
    const vol = Number.isFinite(priorWorkout.vol) ? priorWorkout.vol : workoutVolume(priorWorkout)
    const sets = workSetsDone(priorWorkout) || setsDone(priorWorkout) || 0

    // Volume & Muscular Strain
    if (vol >= 15000 || sets >= 18) {
      need += 45
      reasons.push({
        labelFa: 'ریکاوری تمرین سنگین و هایپرتروفی (حجم بالا)',
        extraMins: 45
      })
    } else if (vol >= 6000 || sets >= 10) {
      need += 30
      reasons.push({
        labelFa: 'بازسازی گلیکوژن و بافت عضلانی تمرین',
        extraMins: 30
      })
    } else if (vol > 0 || sets > 0) {
      need += 15
      reasons.push({
        labelFa: 'ریکاوری جلسه تمرینی سبک',
        extraMins: 15
      })
    }

    // High CNS / RPE Strain Check
    const hasHighRpe = (priorWorkout.ex || []).some(ex =>
      (ex.sets || []).some(s => Number(s.rpe) >= 8.5)
    )
    if (hasHighRpe) {
      need += 15
      reasons.push({
        labelFa: 'بازسازی سیستم عصبی مرکزی (ست‌های RPE بالا)',
        extraMins: 15
      })
    }
  }

  // Previous days cumulative debt surcharge
  const debtData = calculateQuickDebtEstimate(S, isoDate)
  if (debtData.debtMinutes > 30) {
    const debtSurcharge = Math.min(30, Math.round(debtData.debtMinutes * 0.2))
    if (debtSurcharge > 0) {
      need += debtSurcharge
      reasons.push({
        labelFa: 'جبران بدهی خواب انباشته روزهای قبل',
        extraMins: debtSurcharge
      })
    }
  }

  // Clamp need to healthy boundaries: 7.0h to 9.5h
  const finalNeed = Math.max(420, Math.min(570, need))

  return {
    needMinutes: finalNeed,
    baselineMinutes: BASE_SLEEP_NEED_MINUTES,
    reasons,
  }
}

/**
 * Calculates a quick sleep debt estimate for the 3 days preceding target date.
 */
function calculateQuickDebtEstimate(S, isoDate) {
  const targetDate = new Date(isoDate + 'T12:00:00')
  const customTarget = S?.goals?.recovery?.targetSleepMinutes ? Number(S.goals.recovery.targetSleepMinutes) : null
  const baseTarget = customTarget || BASE_SLEEP_NEED_MINUTES
  let totalDebt = 0

  for (let i = 1; i <= 3; i++) {
    const d = new Date(targetDate)
    d.setDate(targetDate.getDate() - i)
    const dIso = isoOf(d)
    const rec = S?.sleep?.[dIso]
    if (rec && (rec.totalMinutes || rec.mainMinutes)) {
      const dur = rec.totalMinutes || (rec.mainMinutes + (rec.napMinutes || 0))
      const diff = baseTarget - dur
      if (diff > 0) totalDebt += diff
    }
  }

  return { debtMinutes: totalDebt }
}

/**
 * Evaluates Sleep Score (0 - 100) based on:
 * - Sleep Duration vs. Adaptive Sleep Need (70% weight)
 * - Subjective Sleep Quality (20% weight)
 * - Nap & Circadian Bonus (10% weight)
 */
export function calculateSleepScore(entry, neededMinutes = BASE_SLEEP_NEED_MINUTES) {
  if (!entry || (!entry.totalMinutes && !entry.mainMinutes)) {
    return {
      score: 0,
      ratio: 0,
      labelFa: 'ثبت نشده',
      tone: '#9CA3AF',
      pillFa: 'بدون داده',
      category: 'unrecorded',
    }
  }

  const total = entry.totalMinutes || ((entry.mainMinutes || 0) + (entry.napMinutes || 0))
  const ratio = neededMinutes > 0 ? total / neededMinutes : 1.0

  // 1. Duration Score (0 - 70)
  let durScore = 0
  if (ratio >= 1.0) {
    durScore = 70
  } else if (ratio >= 0.9) {
    durScore = 60 + ((ratio - 0.9) / 0.1) * 10
  } else if (ratio >= 0.8) {
    durScore = 48 + ((ratio - 0.8) / 0.1) * 12
  } else if (ratio >= 0.65) {
    durScore = 30 + ((ratio - 0.65) / 0.15) * 18
  } else {
    durScore = Math.max(0, (ratio / 0.65) * 30)
  }

  // 2. Subjective Quality Score (0 - 20)
  const qualityMeta = SLEEP_QUALITY_OPTIONS.find(q => q.id === entry.quality) || SLEEP_QUALITY_OPTIONS[1]
  const qualScore = (qualityMeta.score / 100) * 20

  // 3. Nap & Timing Bonus (0 - 10)
  let bonusScore = 0
  if (entry.napMinutes >= 15 && entry.napMinutes <= 45) {
    bonusScore = 10 // Optimal recovery nap
  } else if (ratio >= 0.95) {
    bonusScore = 10
  } else if (entry.napMinutes > 0) {
    bonusScore = 6
  }

  const finalScore = Math.max(10, Math.min(100, Math.round(durScore + qualScore + bonusScore)))

  let labelFa = 'مطلوب و مناسب'
  let pillFa = 'خواب استاندارد'
  let tone = '#0284C7'
  let category = 'good'

  if (finalScore >= 90) {
    labelFa = 'عالی و بهینه‌ساز ریکاوری'
    pillFa = 'ریکاوری بیشینه'
    tone = '#10B981'
    category = 'excellent'
  } else if (finalScore >= 75) {
    labelFa = 'خوب و بازسازی‌کننده'
    pillFa = 'پایداری مطلوب'
    tone = '#0284C7'
    category = 'good'
  } else if (finalScore >= 60) {
    labelFa = 'کسری متوسط خواب'
    pillFa = 'کسری خفیف'
    tone = '#F59E0B'
    category = 'fair'
  } else {
    labelFa = 'بدهی خواب و خستگی عصبی'
    pillFa = 'هشدار کم‌خوابی'
    tone = '#EF4444'
    category = 'poor'
  }

  return {
    score: finalScore,
    ratio: Math.round(ratio * 100),
    labelFa,
    pillFa,
    tone,
    category,
  }
}

/**
 * Calculates 7-day Sleep Debt analysis:
 * Generates day-by-day comparison between need and actual,
 * calculating total cumulative debt and debt severity.
 */
export function calculateSleepDebtHistory(S, targetIso = todayISO(), daysCount = 7) {
  const targetDate = new Date(targetIso + 'T12:00:00')
  const days = []
  let cumulativeDebtMinutes = 0
  let totalRecordedDays = 0

  for (let i = daysCount - 1; i >= 0; i--) {
    const curDate = new Date(targetDate)
    curDate.setDate(targetDate.getDate() - i)
    const curIso = isoOf(curDate)

    const sleepEntry = sleepOf(S, curIso)
    const needInfo = calculateSleepNeed(S, curIso)

    const actual = sleepEntry.totalMinutes
    const needed = needInfo.needMinutes
    const hasData = sleepEntry.recorded && actual > 0

    let delta = 0
    if (hasData) {
      totalRecordedDays++
      delta = actual - needed // positive = surplus, negative = debt
      if (delta < 0) {
        cumulativeDebtMinutes += Math.abs(delta)
      } else {
        // surplus pays off a portion of previous debt
        cumulativeDebtMinutes = Math.max(0, cumulativeDebtMinutes - delta * 0.5)
      }
    }

    const dayName = curDate.toLocaleDateString('fa-IR', { weekday: 'short' })

    days.push({
      dateIso: curIso,
      dayName,
      hasData,
      actualMinutes: actual,
      neededMinutes: needed,
      deltaMinutes: delta,
      score: hasData ? calculateSleepScore(sleepEntry, needed).score : null,
      bedTime: sleepEntry.bedTime,
      wakeTime: sleepEntry.wakeTime,
    })
  }

  const roundedDebt = Math.round(cumulativeDebtMinutes)

  let severity = 'optimal'
  let severityLabelFa = 'تراز بهینه و بدون بدهی'
  let severityTone = '#10B981'
  let recommendationFa = 'روند خواب شما عالی است؛ ریتم کنونی را حفظ کنید.'

  if (roundedDebt > 180) {
    severity = 'severe'
    severityLabelFa = 'بدهی بحرانی خواب (> ۳ ساعت)'
    severityTone = '#EF4444'
    recommendationFa = 'کاهش شدید تمرکز و ریکاوری؛ امشب ۱ ساعت زودتر بخوابید و یک چرت ۲۵ دقیقه‌ای داشته باشید.'
  } else if (roundedDebt > 90) {
    severity = 'moderate'
    severityLabelFa = 'بدهی متوسط خواب'
    severityTone = '#F59E0B'
    recommendationFa = 'برای جبران بدهی، امشب ۴۵ دقیقه زودتر به رختخواب بروید.'
  } else if (roundedDebt > 30) {
    severity = 'mild'
    severityLabelFa = 'کسری خفیف خواب'
    severityTone = '#0284C7'
    recommendationFa = 'افزودن یک چرت ۲۰ دقیقه‌ای امروز تعادل سیستم عصبی را بازمی‌گرداند.'
  }

  return {
    days,
    totalRecordedDays,
    cumulativeDebtMinutes: roundedDebt,
    severity,
    severityLabelFa,
    severityTone,
    recommendationFa,
  }
}

/**
 * Calculates Bedtime and Wake Time range patterns and consistency index.
 */
export function calculateSleepConsistency(S, targetIso = todayISO(), daysCount = 7) {
  const history = calculateSleepDebtHistory(S, targetIso, daysCount)
  const recorded = history.days.filter(d => d.hasData)

  if (recorded.length < 2) {
    return {
      hasSufficientData: false,
      consistencyPct: 85,
      avgBedTimeStr: '۲۳:۳۰',
      avgWakeTimeStr: '۰۷:۳۰',
      bedVariabilityMins: 0,
      wakeVariabilityMins: 0,
      labelFa: 'نیازمند ثبت روزهای بیشتر برای تحلیل نظم',
    }
  }

  // Bedtimes in normalized minutes from noon
  const bedOffsets = recorded.map(r => {
    const mins = parseTimeToMinutes(r.bedTime)
    // Normalize around midnight: times before 12:00 (e.g. 01:00) become 1440 + mins
    return mins < 720 ? mins + 1440 : mins
  })

  const wakeOffsets = recorded.map(r => parseTimeToMinutes(r.wakeTime))

  const avgBedOffset = bedOffsets.reduce((a, b) => a + b, 0) / bedOffsets.length
  const avgWakeOffset = wakeOffsets.reduce((a, b) => a + b, 0) / wakeOffsets.length

  // Calculate standard deviation / variability
  const bedVar = Math.round(
    Math.sqrt(bedOffsets.reduce((acc, v) => acc + Math.pow(v - avgBedOffset, 2), 0) / bedOffsets.length)
  )
  const wakeVar = Math.round(
    Math.sqrt(wakeOffsets.reduce((acc, v) => acc + Math.pow(v - avgWakeOffset, 2), 0) / wakeOffsets.length)
  )

  const avgBedMins = Math.round(avgBedOffset) % 1440
  const avgWakeMins = Math.round(avgWakeOffset) % 1440

  // Consistency score: 100 minus penalty for variability
  const penalty = Math.min(50, Math.round((bedVar + wakeVar) * 0.4))
  const consistencyPct = Math.max(40, 100 - penalty)

  let labelFa = 'ریتم شبانه‌روزی کاملاً منظم'
  if (consistencyPct < 65) {
    labelFa = 'نوسان زیاد در ساعت خواب (جت‌لگ اجتماعی)'
  } else if (consistencyPct < 80) {
    labelFa = 'نظم متوسط؛ تثبیت ساعت بیداری پیشنهاد می‌شود'
  }

  return {
    hasSufficientData: true,
    consistencyPct,
    avgBedTimeStr: formatMinutesToTime(avgBedMins),
    avgWakeTimeStr: formatMinutesToTime(avgWakeMins),
    bedVariabilityMins: bedVar,
    wakeVariabilityMins: wakeVar,
    labelFa,
    recordedDays: recorded,
  }
}

/**
 * Deep Synchronization with the Readiness Hero Card:
 * Re-evaluates readiness score (0 - 100) by blending training history (35%),
 * sleep duration & quality score (50%), and subjective energy level (15%).
 */
export function calculateReadinessWithSleep(S, today = todayISO()) {
  const sleepEntry = sleepOf(S, today)
  const needInfo = calculateSleepNeed(S, today)
  const hasSleep = sleepEntry.recorded && sleepEntry.totalMinutes > 0

  // Base training recovery state
  const workouts = S?.workouts || []
  const doneToday = workouts.find(w => w.d === today)
  const activeNow = Boolean(S?.active)

  if (doneToday) {
    return {
      score: 100,
      label: 'تمرین امروز تکمیل شد',
      pill: 'ریکاوری فعال',
      desc: 'عضلات هدف تمرین را انجام دادند؛ اکنون زمان استراحت، تغذیه و بازسازی است.',
      tone: '#10B981',
      pillBg: 'var(--status-good-bg)',
      pillFg: 'var(--status-good-text)',
      hasSleep,
    }
  }

  if (activeNow) {
    return {
      score: 98,
      label: 'جلسه تمرین در حال اجرا',
      pill: 'تمرکز بالا',
      desc: 'جلسه تمرینی شما در جریان است؛ فواصل استراحت و تنفس عمیق را رعایت کنید.',
      tone: '#0284C7',
      pillBg: 'var(--status-good-bg)',
      pillFg: 'var(--status-good-text)',
      hasSleep,
    }
  }

  // Calculate training load from prior days
  const todayDate = new Date(today + 'T12:00:00')
  const yDate = new Date(todayDate)
  yDate.setDate(todayDate.getDate() - 1)
  const yIso = isoOf(yDate)

  const byDate = new Date(todayDate)
  byDate.setDate(todayDate.getDate() - 2)
  const byIso = isoOf(byDate)

  const didYesterday = workouts.some(w => w.d === yIso)
  const didBefore = workouts.some(w => w.d === byIso)

  let baseTrainingScore = 95
  if (didYesterday && didBefore) {
    baseTrainingScore = 80 // consecutive days fatigue
  } else if (didYesterday) {
    baseTrainingScore = 88
  }

  // If sleep is recorded, sleep has 50% dominant influence!
  if (hasSleep) {
    const sleepEval = calculateSleepScore(sleepEntry, needInfo.needMinutes)
    const sleepScore = sleepEval.score

    // Blended recovery: 50% sleep, 40% muscular, 10% base
    const blendedScore = Math.round((sleepScore * 0.50) + (baseTrainingScore * 0.40) + 10)

    if (sleepScore >= 88 && blendedScore >= 88) {
      return {
        score: blendedScore,
        label: 'آمادگی بالا و ریکاوری عصبی کامل',
        pill: 'آماده هایپرتروفی',
        desc: `خواب کافی دیشب (${formatDurationFa(sleepEntry.totalMinutes)}) سیستم عصبی را بازسازی کرده و آمادگی کامل دارید.`,
        tone: '#10B981',
        pillBg: 'var(--status-good-bg)',
        pillFg: 'var(--status-good-text)',
        hasSleep: true,
        sleepScore,
      }
    }

    if (sleepScore < 65 || blendedScore < 72) {
      const deficitMins = Math.max(0, needInfo.needMinutes - sleepEntry.totalMinutes)
      return {
        score: Math.min(68, blendedScore),
        label: 'خستگی عصبی / نیاز به ریکاوری',
        pill: 'مدیریت خستگی و بار',
        desc: `کسری ${formatDurationFa(deficitMins)} خواب دیشب ریکاوری CNS را کاهش داده؛ وزنه‌های امروز را سبک‌تر انتخاب کنید.`,
        tone: '#EF4444',
        pillBg: 'var(--status-high-bg)',
        pillFg: 'var(--status-high-text)',
        hasSleep: true,
        sleepScore,
      }
    }

    return {
      score: blendedScore,
      label: 'آمادگی متعادل برای تمرین',
      pill: 'آمادگی متوسط',
      desc: `خواب دیشب با نمره ${toPersianDigits(sleepScore)}٪ ثبت شده است. تمرکز بر گرم کردن صحیح عضلات توصیه می‌شود.`,
      tone: '#F59E0B',
      pillBg: 'var(--status-medium-bg)',
      pillFg: 'var(--status-medium-text)',
      hasSleep: true,
      sleepScore,
    }
  }

  // Sleep not recorded yet: return default with callout to log sleep
  return {
    score: baseTrainingScore,
    label: baseTrainingScore >= 90 ? 'آمادگی بالا برای تمرین' : 'مدیریت خستگی و ریکاوری',
    pill: 'نیاز به ثبت خواب',
    desc: 'خواب دیشب را در کارت خواب ثبت کنید تا شاخص دقیق آمادگی عصبی کالیبره شود.',
    tone: baseTrainingScore >= 90 ? '#10B981' : '#F59E0B',
    pillBg: 'var(--status-neutral-bg)',
    pillFg: 'var(--status-neutral-text)',
    hasSleep: false,
    sleepScore: null,
  }
}

/**
 * Immutable update helper to log or edit sleep record for a given ISO date.
 */
export function withSleepLogged(S, isoDate, entry) {
  const current = S?.sleep || {}
  const main = entry.mainMinutes || calcSleepDurationMinutes(entry.bedTime, entry.wakeTime)
  const nap = entry.napMinutes || 0
  const total = entry.totalMinutes || (main + nap)

  const updatedEntry = {
    bedTime: entry.bedTime || '23:30',
    wakeTime: entry.wakeTime || '07:30',
    mainMinutes: main,
    napMinutes: nap,
    totalMinutes: total,
    quality: entry.quality || 'good',
    factors: Array.isArray(entry.factors) ? entry.factors : [],
    notes: entry.notes || '',
    _ts: Date.now(),
  }

  return {
    ...S,
    sleep: {
      ...current,
      [isoDate]: updatedEntry,
    },
  }
}

/**
 * Immutable helper to quickly log a nap to today's record.
 */
export function withNapAdded(S, isoDate, napMins) {
  const current = sleepOf(S, isoDate)
  const newNap = (current.napMinutes || 0) + Number(napMins)
  const main = current.recorded ? (current.mainMinutes || 0) : 0
  return withSleepLogged(S, isoDate, {
    ...current,
    mainMinutes: main,
    napMinutes: newNap,
    totalMinutes: main + newNap,
  })
}

/**
 * Immutable helper to clear sleep record for an ISO date.
 */
export function withSleepDeleted(S, isoDate) {
  const current = { ...(S?.sleep || {}) }
  delete current[isoDate]
  return {
    ...S,
    sleep: current,
  }
}
