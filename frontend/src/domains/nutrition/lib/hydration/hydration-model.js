import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const DEFAULT_WATER_GOAL_ML = 3000

export const QUICK_WATER_SIZES = [
  { id: 'glass', ml: 250, labelFa: 'لیوان', labelEn: 'Glass', icon: 'cup' },
  { id: 'bottle_sm', ml: 500, labelFa: 'ماگ / بطری کوچک', labelEn: 'Bottle', icon: 'drop' },
  { id: 'shaker', ml: 750, labelFa: 'شیکر ورزشی', labelEn: 'Shaker', icon: 'dumbbell' },
  { id: 'bottle_lg', ml: 1000, labelFa: 'بطری بزرگ', labelEn: 'Large Bottle', icon: 'bolt' },
]

export const SMART_SUPPLEMENTS = [
  {
    id: 'electrolytes',
    nameFa: 'پودر الکترولیت ورزشی',
    nameEn: 'Sports Electrolytes (Na/K/Mg)',
    tagFa: 'ضروری در تمرین پرتعریق',
    tagEn: 'Heavy Sweat Days',
    timingFa: 'حین یا بلافاصله پس از تمرین',
    descFa: 'جبران سدیم، پتاسیم و منیزیم از دست رفته و رفع فوری سرگیجه و ضعف عضلانی.',
    icon: 'bolt',
    tone: 'blue',
  },
  {
    id: 'magnesium',
    nameFa: 'قرص جوشان منیزیم + B6',
    nameEn: 'Magnesium + B6 Effervescent',
    tagFa: 'ضد گرفتگی و ریکاوری خواب',
    tagEn: 'Anti-Cramp & Deep Sleep',
    timingFa: 'شب قبل از خواب یا عصر بعد از تمرین پا',
    descFa: 'کاهش تحریک‌پذیری عصبی، رفع اسپاسم و کرامپ شبانه و ریلکسیشن فیبرهای عضلانی.',
    icon: 'moon',
    tone: 'purple',
  },
  {
    id: 'vitamin_c',
    nameFa: 'قرص جوشان ویتامین C (۱۰۰۰ میلی‌گرم)',
    nameEn: 'Vitamin C 1000mg Effervescent',
    tagFa: 'آنتی‌اکسیدان و جذب املاح',
    tagEn: 'Antioxidant & Recovery',
    timingFa: 'صبح همراه با آب ولرم یا پس از تمرین سنگین',
    descFa: 'کاهش آسیب اکسیداتیو فیبرها، کمک به سنتز کلاژن مفصلی و بهبود راندمان ایمنی.',
    icon: 'sparkles',
    tone: 'orange',
  },
  {
    id: 'himalayan_lemon',
    nameFa: 'الکسیر هیمالیا (آب + لیمو + نمک صورتی)',
    nameEn: 'Himalayan Pink Salt & Lemon',
    tagFa: 'الکترولیت طبیعی و دست‌ساز',
    tagEn: 'Natural Organic Electrolyte',
    timingFa: 'پیش از شروع جلسه تمرین',
    descFa: 'بیش از ۸۰ ماده معدنی کمیاب، افزایش حجم پمپ عضلانی و بهبود آبرسانی مویرگی.',
    icon: 'flame',
    tone: 'gold',
  },
  {
    id: 'bcaa_eaa',
    nameFa: 'آمینو BCAA / EAA در آب خنک',
    nameEn: 'Intra-Workout Amino Hydration',
    tagFa: 'حفظ عضلات در تمرین طولانی',
    tagEn: 'Anti-Catabolic Intra-Workout',
    timingFa: 'جرعه‌جرعه در طول تمرین پرفشار',
    descFa: 'جلوگیری از تخریب بافت عضلانی در کات و تحریک سنتز پروتئین همراه با آب‌رسانی.',
    icon: 'dumbbell',
    tone: 'emerald',
  },
]

export const HYDRATION_ACTIVITY_RATIOS = [
  { id: 'light', ratio: 35, labelFa: 'سبک / استراحت (۳۵ml/kg)', labelEn: 'Light / Rest (35ml/kg)', descFa: 'فعالیت سبک یا روزهای ریکاوری بدون تعریق زیاد' },
  { id: 'active', ratio: 40, labelFa: 'استاندارد ورزشکار (۴۰ml/kg)', labelEn: 'Active Athlete (40ml/kg)', descFa: 'تمرین با وزنه متداول و فعالیت روزانه منظم' },
  { id: 'intense', ratio: 45, labelFa: 'پرتعریق / سنگین (۴۵ml/kg)', labelEn: 'Heavy Sweat / Hardcore (45ml/kg)', descFa: 'تمرینات سنگین، فصول گرم، یا حجم تعریق بسیار بالا' },
]

/**
 * Calculates daily water target in ml based on athlete bodyweight and training status,
 * or manual override according to S.hydrationGoalMode ('smart' | 'manual').
 */
export function calculateDailyWaterGoal(S, isoDate = todayISO()) {
  const mode = S?.hydrationGoalMode || (S?.hydrationGoal ? 'manual' : 'smart')

  // If user explicitly chose manual mode and provided target
  if (mode === 'manual' && S?.hydrationGoal && Number(S.hydrationGoal) >= 1000) {
    return Number(S.hydrationGoal)
  }

  // Smart calculation based on weight, activity ratio, and training days
  const bwList = S?.bodyweight || []
  const lastBw = bwList.length > 0 ? bwList[bwList.length - 1]?.w : null
  const weightKg = Number(S?.hydrationCustomWeight || lastBw) > 30
    ? Number(S?.hydrationCustomWeight || lastBw)
    : 75

  const ratio = Number(S?.hydrationRatio) || 35
  let target = Math.round((weightKg * ratio) / 100) * 100 // rounded to nearest 100ml

  // Check if athlete has workouts on this day -> add 500ml unless disabled
  const addWorkoutBonus = S?.hydrationWorkoutAdd !== false
  const hasWorkout = (S?.workouts || []).some(w => w?.d === isoDate)
  if (addWorkoutBonus && hasWorkout) {
    target += 500
  }

  // Check creatine intake bonus -> add 400ml for intracellular hydration
  const addCreatineBonus =
    S?.hydrationCreatineAdd === true ||
    (S?.hydrationCreatineAdd !== false &&
      (Number(S?.nutrition?.targets?.creatineTarget) > 0 ||
        (S?.nutrition?.logs?.[isoDate]?.creatine || 0) > 0))
  if (addCreatineBonus) {
    target += 400
  }

  // Hot weather / high sweat climate bonus -> add 350ml
  if (S?.hydrationHotWeather) {
    target += 350
  }

  return Math.max(1500, target)
}

/**
 * Extracts hydration entry for a given day or returns sensible zero state.
 */
export function hydrationOf(S, isoDate = todayISO()) {
  const dayEntry = S?.hydration?.[isoDate] || null
  const target = dayEntry?.target || calculateDailyWaterGoal(S, isoDate)
  const legacyTotal = (Number(S?.calories?.waterGlassesByDate?.[isoDate]) || 0) * QUICK_WATER_SIZES[0].ml
  const total = Math.max(0, Number(dayEntry?.total ?? legacyTotal) || 0)
  const logs = Array.isArray(dayEntry?.logs) ? dayEntry.logs : []
  const electrolytes = Array.isArray(dayEntry?.electrolytes) ? dayEntry.electrolytes : []

  const pct = target > 0 ? Math.min(150, Math.round((total / target) * 100)) : 0
  const isMet = total >= target
  const deficitMl = Math.max(0, target - total)
  // Flagged as deficit if evening or substantial gap (>30% missing)
  const isDeficit = !isMet && total < target * 0.7

  return {
    date: isoDate,
    total,
    target,
    pct,
    logs,
    electrolytes,
    isMet,
    deficitMl,
    isDeficit,
    hasWorkout: (S?.workouts || []).some(w => w?.d === isoDate),
  }
}

/**
 * Immutably logs water intake.
 */
export function withWaterLogged(S, isoDate, amount, type = 'glass') {
  const next = { ...(S || {}) }
  if (!next.hydration) next.hydration = {}
  const current = next.hydration[isoDate] || {}
  const prevTotal = hydrationOf(S, isoDate).total
  const prevLogs = Array.isArray(current.logs) ? current.logs : []

  const logItem = {
    id: `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    t: Date.now(),
    amount: Number(amount),
    type,
  }

  next.hydration[isoDate] = {
    ...current,
    total: Math.max(0, prevTotal + Number(amount)),
    target: current.target || calculateDailyWaterGoal(S, isoDate),
    logs: [logItem, ...prevLogs],
    electrolytes: Array.isArray(current.electrolytes) ? current.electrolytes : [],
    _ts: Date.now(),
  }

  if (next.calories) {
    if (!next.calories.waterGlassesByDate) next.calories.waterGlassesByDate = {}
    next.calories.waterGlassesByDate[isoDate] = Math.round(next.hydration[isoDate].total / 250)
  }

  return next
}

/**
 * Undoes the last logged water item for the date.
 */
export function withWaterUndo(S, isoDate) {
  const next = { ...(S || {}) }
  if (!next.hydration?.[isoDate]) return next
  const current = next.hydration[isoDate]
  const logs = Array.isArray(current.logs) ? [...current.logs] : []
  if (logs.length === 0) return next

  const removed = logs.shift()
  const nextTotal = Math.max(0, (Number(current.total) || 0) - (Number(removed?.amount) || 0))

  next.hydration[isoDate] = {
    ...current,
    total: nextTotal,
    logs,
    _ts: Date.now(),
  }

  if (next.calories?.waterGlassesByDate) {
    next.calories.waterGlassesByDate[isoDate] = Math.round(nextTotal / 250)
  }

  return next
}

/**
 * Calculates total volume of water logged during workouts for the given date.
 */
export function intraWorkoutWaterTotal(S, isoDate = todayISO()) {
  const day = S?.hydration?.[isoDate]
  if (!day?.logs) return 0
  return day.logs
    .filter(l => l.type === 'intra_workout')
    .reduce((acc, l) => acc + (Number(l.amount) || 0), 0)
}

/**
 * Toggles an electrolyte/supplement item for the day.
 */
export function withElectrolyteToggled(S, isoDate, itemKey) {
  const next = { ...(S || {}) }
  if (!next.hydration) next.hydration = {}
  const current = next.hydration[isoDate] || {}
  const currentList = Array.isArray(current.electrolytes) ? current.electrolytes : []

  const has = currentList.includes(itemKey)
  const nextList = has ? currentList.filter(k => k !== itemKey) : [...currentList, itemKey]

  next.hydration[isoDate] = {
    ...current,
    total: hydrationOf(S, isoDate).total,
    target: current.target || calculateDailyWaterGoal(S, isoDate),
    logs: Array.isArray(current.logs) ? current.logs : [],
    electrolytes: nextList,
    _ts: Date.now(),
  }

  return next
}

/**
 * Updates default target goal in ml.
 */
export function withHydrationTarget(S, targetMl) {
  const next = { ...(S || {}) }
  next.hydrationGoal = Math.max(1000, Number(targetMl))
  return next
}

/**
 * Computes calendar history and monthly stats for hydration.
 */
export function calculateMonthlyHydrationCalendar(S, yearMonth) {
  const ym = yearMonth || todayISO().slice(0, 7)
  const [yearStr, monthStr] = ym.split('-')
  const year = parseInt(yearStr, 10)
  const month = parseInt(monthStr, 10) // 1-based

  const daysInMonth = new Date(year, month, 0).getDate()
  const days = []
  let totalVolumeAll = 0
  let loggedDaysCount = 0
  let metDaysCount = 0
  let deficitDaysCount = 0
  let maxVolume = 0

  for (let d = 1; d <= daysInMonth; d++) {
    const dayStr = String(d).padStart(2, '0')
    const iso = `${ym}-${dayStr}`
    const entry = hydrationOf(S, iso)

    if (entry.total > 0) {
      loggedDaysCount++
      totalVolumeAll += entry.total
      if (entry.total > maxVolume) maxVolume = entry.total
      if (entry.isMet) metDaysCount++
      else if (entry.isDeficit) deficitDaysCount++
    }

    days.push({
      date: iso,
      dayNum: d,
      total: entry.total,
      target: entry.target,
      pct: entry.pct,
      status: entry.total === 0 ? 'empty' : entry.isMet ? 'met' : entry.isDeficit ? 'deficit' : 'partial',
      hasElectrolytes: entry.electrolytes.length > 0,
      hasWorkout: entry.hasWorkout,
    })
  }

  const avgDailyMl = loggedDaysCount > 0 ? Math.round(totalVolumeAll / loggedDaysCount) : 0

  return {
    yearMonth: ym,
    days,
    loggedDaysCount,
    metDaysCount,
    deficitDaysCount,
    avgDailyMl,
    maxVolume,
  }
}

/**
 * Formats milliliters into localized readable string (ml / liters).
 */
export function formatWaterVolume(ml, isFa = true) {
  const num = Math.max(0, Number(ml) || 0)
  if (num >= 1000) {
    const liters = (num / 1000).toFixed(1).replace('.0', '')
    return isFa ? `${toPersianDigits(liters).replace('.', '٫')} لیتر` : `${liters} L`
  }
  return isFa ? `${toPersianDigits(num)} میلی‌لیتر` : `${num} ml`
}

/**
 * Smart hydration target: bodyweight × activity ratio (rounded to 100ml block)
 * plus creatine, hot-weather and workout-day bonuses.
 */
export function hydrationSmartTargets({ weight, ratio, creatineAdd, hotWeather, workoutAdd }) {
  const currentWeightNum = Number(weight) > 30 ? Number(weight) : 75
  const baseWeightVol = Math.round((currentWeightNum * ratio) / 100) * 100
  const computedBaseTarget = baseWeightVol + (creatineAdd ? 400 : 0) + (hotWeather ? 350 : 0)
  const computedWorkoutTarget = computedBaseTarget + (workoutAdd ? 500 : 0)
  return { currentWeightNum, baseWeightVol, computedBaseTarget, computedWorkoutTarget }
}
