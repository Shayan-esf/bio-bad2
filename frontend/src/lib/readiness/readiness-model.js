import { todayISO, isoOf } from '../i18n/format.js'
import {
  sleepOf,
  calculateSleepNeed,
  calculateSleepScore,
  calculateSleepDebtHistory,
  formatDurationFa,
  BASE_SLEEP_NEED_MINUTES,
} from '../sleep/sleep-model.js'
import { dayNoteOf, withDayNote } from '../workout/day-notes.js'
import { workoutVolume, workSetsDone, setsDone } from '../history/history.js'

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
  { val: 5, labelFa: 'عالی و سرشار از انرژی', score: 100, tone: '#10B981' },
  { val: 4, labelFa: 'باانرژی و متمرکز', score: 88, tone: '#0284C7' },
  { val: 3, labelFa: 'انرژی متوسط', score: 70, tone: '#0EA5E9' },
  { val: 2, labelFa: 'کم‌انرژی و خسته', score: 50, tone: '#F59E0B' },
  { val: 1, labelFa: 'بی‌رمق و فرسوده', score: 25, tone: '#EF4444' },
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
  const sleepEntry = sleepOf(S, iso)
  const needInfo = calculateSleepNeed(S, iso)
  const hasSleep = sleepEntry.recorded && sleepEntry.totalMinutes > 0

  if (!hasSleep) {
    return {
      score: 75,
      weight: 0.40,
      recorded: false,
      titleFa: 'خواب و ریتم بیولوژیک',
      statusFa: 'ثبت‌نشده (تخمین پایه)',
      tone: '#9CA3AF',
      actualMinutes: 0,
      needMinutes: needInfo.needMinutes,
      detailsFa: `خواب مورد نیاز تمرین: ${formatDurationFa(needInfo.needMinutes)}. برای سنجش دقیق، زمان خواب را ثبت کنید.`,
    }
  }

  const evalScore = calculateSleepScore(sleepEntry, needInfo.needMinutes)
  return {
    score: evalScore.score,
    weight: 0.40,
    recorded: true,
    titleFa: 'خواب و ریتم بیولوژیک',
    statusFa: evalScore.pillFa,
    tone: evalScore.tone,
    actualMinutes: sleepEntry.totalMinutes,
    needMinutes: needInfo.needMinutes,
    napMinutes: sleepEntry.napMinutes,
    detailsFa: `ثبت ${formatDurationFa(sleepEntry.totalMinutes)} از ${formatDurationFa(needInfo.needMinutes)} نیاز ورزشی (${evalScore.labelFa})`,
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
  let statusFa = 'مطلوب و متعادل'

  if (score >= 88) {
    tone = '#10B981'
    statusFa = 'انرژی و انگیزه بالا'
  } else if (score >= 70) {
    tone = '#0284C7'
    statusFa = 'آرام و متمرکز'
  } else if (score >= 55) {
    tone = '#F59E0B'
    statusFa = 'استرس / خستگی روحی'
  } else {
    tone = '#EF4444'
    statusFa = 'فرسودگی یا کوفتگی شدید'
  }

  return {
    score,
    weight: 0.30,
    recorded: r.recorded,
    stressVal: r.stress,
    moodVal: r.mood,
    energyVal: r.energy,
    sorenessId: r.soreness,
    titleFa: 'استرس، انرژی و مود روانی',
    statusFa,
    tone,
    detailsFa: `${stressMeta.labelFa} · ${energyMeta.labelFa} · ${sorenessMeta.labelFa}`,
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
  let statusFa = 'عضلات آماده و ریکاوری‌شده'

  if (score >= 88) {
    tone = '#10B981'
    statusFa = 'آمادگی عضلانی کامل'
  } else if (score >= 70) {
    tone = '#0284C7'
    statusFa = 'بار تمرینی متعادل'
  } else if (score >= 55) {
    tone = '#F59E0B'
    statusFa = 'خستگی تجمعی عضلانی'
  } else {
    tone = '#EF4444'
    statusFa = 'نیاز به دی‌لود یا استراحت'
  }

  return {
    score,
    weight: 0.30,
    consecutiveDays,
    yesterdayVolume: yVol,
    yesterdaySets: ySets,
    titleFa: 'بار تمرینی و فشار فعالیت',
    statusFa,
    tone,
    detailsFa: consecutiveDays > 1
      ? `${consecutiveDays} روز تمرین پیاپی · حجم دیروز: ${yVol ? yVol.toLocaleString('fa-IR') + ' کیلوگرم' : 'سبک'}`
      : yWorkouts.length > 0
        ? `تمرین دیروز (${ySets} ست) ریکاوری شده است`
        : 'سیستم اسکلتی-عضلانی در استراحت کامل',
  }
}

/**
 * Calculate Biometrics & Autonomic Nervous System Pillar (HRV & Resting Heart Rate)
 */
export function evaluateBiometricsPillar(S, iso = todayISO()) {
  const r = readinessOf(S, iso)
  const healthDaily = S?.healthMetrics?.dailySummaries?.[iso]

  const hrv = r.hrvRmssd ?? healthDaily?.hrvRmssd ?? null
  const rhr = r.restingHeartRate ?? healthDaily?.restingHeartRate ?? null

  if (!hrv && !rhr) {
    return {
      score: 80,
      weight: 0,
      recorded: false,
      titleFa: 'سیستم عصبی و نوسان قلبی (HRV)',
      statusFa: 'دریافت‌نشده از ساعت هوشمند',
      tone: '#9CA3AF',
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
  let statusFa = 'وضعیت ریکاوری بیومتریک نرمال'

  if (score >= 88) {
    tone = '#10B981'
    statusFa = 'ریکاوری عالی سیستم عصبی خودکار (HRV بالا)'
  } else if (score >= 70) {
    tone = '#0284C7'
    statusFa = 'ثبات ضربان استراحت و سیستم پاراسمپاتیک'
  } else if (score >= 50) {
    tone = '#F59E0B'
    statusFa = 'خستگی متوسط سیستم عصبی (افت HRV)'
  } else {
    tone = '#EF4444'
    statusFa = 'فشار شدید سمپاتیک / احتمال بیش‌تمرینی یا کمبود خواب'
  }

  const parts = []
  if (hrv) parts.push(`HRV: ${Math.round(hrv)}ms`)
  if (rhr) parts.push(`ضربان استراحت: ${Math.round(rhr)}bpm`)

  return {
    score,
    weight: 0.25,
    recorded: true,
    titleFa: 'سیستم عصبی و نوسان قلبی (HRV)',
    statusFa,
    tone,
    detailsFa: parts.join(' · ') || statusFa,
    hrv: hrv ? Math.round(hrv) : null,
    rhr: rhr ? Math.round(rhr) : null,
  }
}

/**
 * Master Comprehensive Readiness & Recovery Engine
 */
export function calculateComprehensiveReadiness(S, iso = todayISO()) {
  const workouts = S?.workouts || []
  const doneToday = workouts.find(w => w.d === iso)
  const activeNow = Boolean(S?.active)

  // Immediate workout overrides
  if (doneToday) {
    return {
      score: 100,
      batteryPct: 100,
      batteryState: 'charged',
      labelFa: 'تمرین امروز با موفقیت تکمیل شد',
      pillFa: 'شارژ ریکاوری (۱۰۰٪)',
      descFa: 'عضلات هدف تمرین را انجام دادند؛ باتری عصبی وارد فاز سنتز پروتئین و بازسازی عمیق شد.',
      tone: '#10B981',
      pillBg: 'var(--status-good-bg)',
      pillFg: 'var(--status-good-text)',
      hasSleep: true,
      hasBiometrics: false,
      pillars: {
        sleep: evaluateSleepPillar(S, iso),
        stressMood: evaluateStressMoodPillar(S, iso),
        strain: evaluateActivityStrainPillar(S, iso),
        biometrics: evaluateBiometricsPillar(S, iso),
      },
      recommendation: {
        titleFa: 'تغذیه، هیدراتاسیون و خواب امشب',
        rpeTarget: 'فاز بازسازی',
        volumeAdviceFa: 'حداقل ۳۰ گرم پروتئین خالص مصرف کنید و برای خواب حداقل ۸ ساعته آماده شوید.',
      },
    }
  }

  if (activeNow) {
    return {
      score: 98,
      batteryPct: 98,
      batteryState: 'active',
      labelFa: 'جلسه تمرین در حال اجرا',
      pillFa: 'تخلیه فعال انرژی',
      descFa: 'جلسه تمرینی شما در جریان است؛ تمرکز ذهنی بالا و ریتم تنفس منظم را حفظ کنید.',
      tone: '#0284C7',
      pillBg: 'var(--status-good-bg)',
      pillFg: 'var(--status-good-text)',
      hasSleep: true,
      hasBiometrics: false,
      pillars: {
        sleep: evaluateSleepPillar(S, iso),
        stressMood: evaluateStressMoodPillar(S, iso),
        strain: evaluateActivityStrainPillar(S, iso),
        biometrics: evaluateBiometricsPillar(S, iso),
      },
      recommendation: {
        titleFa: 'حفظ تمرکز و زمان استراحت ست‌ها',
        rpeTarget: 'RPE 8 – 9.5',
        volumeAdviceFa: 'در فواصل استراحت آب بنوشید و تا اتمام ست‌ها انرژی را مدیریت کنید.',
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

  let tone = '#0284C7'
  let labelFa = 'آمادگی مطلوب برای تمرین'
  let pillFa = `شارژ باتری (${overallScore}٪)`
  let descFa = 'تعادل مناسبی میان خواب، استرس و بار عضلانی برقرار است؛ می‌توانید تمرین باکیفیتی داشته باشید.'
  let batteryState = 'optimal'
  let recommendation = {
    titleFa: 'اجرای روتین برنامه‌ریزی‌شده با شدت استاندارد',
    rpeTarget: 'RPE 7.5 – 8.5',
    volumeAdviceFa: 'ست‌های سنگین را با گرم کردن مناسب آغاز کنید و به تکرارهای ذخیره توجه نمایید.',
  }

  if (overallScore >= 88) {
    tone = '#10B981'
    labelFa = 'شارژ کامل و اوج آمادگی عصبی'
    pillFa = `شارژ عالی (${overallScore}٪)`
    descFa = 'همگامی عالی خواب کافی، استرس کم و استراحت عضلانی؛ شرایط برای رکوردزنی و ست‌های پرفشار مهیاست.'
    batteryState = 'peak'
    recommendation = {
      titleFa: 'پتانسیل عالی برای افزایش رکورد و اضافه بار تدریجی',
      rpeTarget: 'RPE 8.5 – 9.5',
      volumeAdviceFa: 'می‌توانید ست‌های پایانی را با تمرکز کامل به نزدیکی ناتوانی عضلانی ببرید.',
    }
  } else if (overallScore >= 72) {
    tone = '#0284C7'
    labelFa = 'آمادگی مطلوب و پایدار'
    pillFa = `شارژ مطلوب (${overallScore}٪)`
    descFa = 'سیستم عصبی و عضلانی در وضعیت پایدار قرار دارند. حفظ ریتم تمرینی توصیه می‌شود.'
    batteryState = 'optimal'
    recommendation = {
      titleFa: 'اجرای روتین استاندارد با تمرکز بر دامنه حرکتی کامل',
      rpeTarget: 'RPE 8',
      volumeAdviceFa: 'حجم تمرینی نرمال برنامه را با زمان‌های استراحت کافی اجرا نمایید.',
    }
  } else if (overallScore >= 55) {
    tone = '#F59E0B'
    labelFa = 'افت شارژ ریکاوری / خستگی متوسط'
    pillFa = `شارژ متوسط (${overallScore}٪)`
    descFa = 'کسری خواب یا فشار روانی و عضلانی انرژی شما را کاهش داده است؛ از ست‌های تا ناتوانی بپرهیزید.'
    batteryState = 'moderate'
    recommendation = {
      titleFa: 'کاهش ۱۰ تا ۲۰ درصدی حجم یا انتخاب وزنه‌های کنترل‌شده',
      rpeTarget: 'RPE 7 – 7.5',
      volumeAdviceFa: 'تعداد ست‌های اصلی را محدود کرده و فواصل استراحت را ۳۰ ثانیه افزایش دهید.',
    }
  } else {
    tone = '#EF4444'
    labelFa = 'تخلیه شدید باتری عصبی / نیاز به ریکاوری'
    pillFa = `شارژ بحرانی (${overallScore}٪)`
    descFa = 'سیستم عصبی مرکزی تحت فشار شدید است. تمرین سنگین امروز ریسک مصدومیت را بالا می‌برد.'
    batteryState = 'low'
    recommendation = {
      titleFa: 'استراحت فعال، موبیلیتی یا جلسه تمرینی بسیار سبک',
      rpeTarget: 'RPE < 6',
      volumeAdviceFa: 'جلسه تمرین را به حرکات کششی، پیاده‌روی سبک و خواب باکیفیت امشب اختصاص دهید.',
    }
  }

  return {
    score: overallScore,
    batteryPct: overallScore,
    batteryState,
    labelFa,
    pillFa,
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
    recommendation,
  }
}

/**
 * Generates 7-day Recovery Battery History
 */
export function calculateWeeklyReadinessHistory(S, targetIso = todayISO(), daysCount = 7) {
  const targetDate = new Date(targetIso + 'T12:00:00')
  const days = []

  for (let i = daysCount - 1; i >= 0; i--) {
    const curDate = new Date(targetDate)
    curDate.setDate(targetDate.getDate() - i)
    const curIso = isoOf(curDate)

    const r = calculateComprehensiveReadiness(S, curIso)
    const dayName = curDate.toLocaleDateString('fa-IR', { weekday: 'short' })

    days.push({
      dateIso: curIso,
      dayName,
      score: r.score,
      tone: r.tone,
      batteryState: r.batteryState,
      hasSleep: r.hasSleep,
    })
  }

  return days
}
