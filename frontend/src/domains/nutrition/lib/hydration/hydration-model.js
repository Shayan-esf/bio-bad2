import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { workoutDay } from '@domains/workout/lib/history/history.js'
import { estimateWorkoutBurnLocal } from '@domains/workout/lib/mets-burn.js'

export const DEFAULT_WATER_GOAL_ML = 3000

export const QUICK_WATER_SIZES = [
  { id: 'glass', ml: 250, labelFa: 'لیوان', labelEn: 'Glass', icon: 'cup' },
  { id: 'bottle_sm', ml: 500, labelFa: 'ماگ / بطری کوچک', labelEn: 'Bottle', icon: 'drop' },
  { id: 'shaker', ml: 750, labelFa: 'شیکر ورزشی', labelEn: 'Shaker', icon: 'dumbbell' },
  { id: 'bottle_lg', ml: 1000, labelFa: 'بطری بزرگ', labelEn: 'Large Bottle', icon: 'bolt' },
]

export const HYDRATION_BEVERAGES = [
  { id: 'water', factor: 1.0, labelFa: 'آب خالص', labelEn: 'Water', icon: 'drop' },
  { id: 'electrolyte_drink', factor: 1.15, labelFa: 'نوشیدنی الکترولیت', labelEn: 'Electrolyte', icon: 'bolt' },
  { id: 'tea', factor: 0.95, labelFa: 'چای / دمنوش', labelEn: 'Tea / Herbal', icon: 'cup' },
  { id: 'milk_doogh', factor: 1.1, labelFa: 'شیر / دوغ', labelEn: 'Milk / Doogh', icon: 'sparkles' },
  { id: 'juice', factor: 0.9, labelFa: 'آبمیوه طبیعی', labelEn: 'Juice', icon: 'apple' },
  { id: 'coffee_bev', factor: 0.8, labelFa: 'قهوه', labelEn: 'Coffee', icon: 'coffee' },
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
 * Computes sweat-replacement water bonus (ml) for a given day's workouts using METs net active burn
 * and active workout duration. Falls back to +500ml for quick-logged workouts without detailed entries.
 */
export function calculateWorkoutHydrationBonus(S, isoDate = todayISO()) {
  const dayWorkouts = (S?.workouts || []).filter(w => w && (workoutDay(w) === isoDate || w.d === isoDate))
  if (!dayWorkouts.length) {
    return {
      bonusMl: 0,
      netActiveKcal: 0,
      activeWorkMin: 0,
      effectiveAvgMet: 0,
      sessions: 0,
      hasDetailedWorkout: false,
    }
  }

  let hasDetailedWorkout = false
  let netActiveKcal = 0
  let activeWorkMin = 0
  let totalMin = 0
  let weightedMet = 0

  for (const w of dayWorkouts) {
    const detailed = Boolean(
      (Array.isArray(w.entries) && w.entries.length > 0) ||
      (Number(w.end) > Number(w.start)) ||
      Number(w.durationMin) > 0 ||
      Number(w.duration) > 0
    )
    if (detailed) hasDetailedWorkout = true

    const burn = estimateWorkoutBurnLocal(w, S)
    if (!burn) continue
    netActiveKcal += burn.netActiveKcal
    activeWorkMin += burn.activeWorkMin
    totalMin += burn.durationMin
    weightedMet += burn.effectiveAvgMet * burn.durationMin
  }

  const effectiveAvgMet = totalMin > 0 ? Number((weightedMet / totalMin).toFixed(2)) : 0

  if (!hasDetailedWorkout) {
    return {
      bonusMl: 500,
      netActiveKcal: Math.round(netActiveKcal),
      activeWorkMin: Math.round(activeWorkMin),
      effectiveAvgMet,
      sessions: dayWorkouts.length,
      hasDetailedWorkout: false,
    }
  }

  // ~160ml per 100 net active kcal (aligned with 150-250ml per 100 active kcal / 15m high-MET work),
  // scaled slightly upward for high-sweat vigorous sessions (MET >= 5.0).
  const intensityFactor = effectiveAvgMet >= 5.0 ? 1.15 : effectiveAvgMet >= 4.0 ? 1.05 : 1.0
  const rawMl = netActiveKcal * 1.6 * intensityFactor
  const roundedMl = Math.round(rawMl / 50) * 50
  const bonusMl = Math.min(1500, Math.max(250, roundedMl))

  return {
    bonusMl,
    netActiveKcal: Math.round(netActiveKcal),
    activeWorkMin: Math.round(activeWorkMin),
    effectiveAvgMet,
    sessions: dayWorkouts.length,
    hasDetailedWorkout: true,
  }
}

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

  // Smart calculation based on weight, activity ratio, and METs workout intensity
  const bwList = S?.bodyweight || []
  const lastBw = bwList.length > 0 ? bwList[bwList.length - 1]?.w : null
  const weightKg = Number(S?.hydrationCustomWeight || lastBw) > 30
    ? Number(S?.hydrationCustomWeight || lastBw)
    : 75

  const ratio = Number(S?.hydrationRatio) || 35
  let target = Math.round((weightKg * ratio) / 100) * 100 // rounded to nearest 100ml

  // Check if athlete has workouts on this day -> dynamic METs sweat-replacement bonus unless disabled
  const addWorkoutBonus = S?.hydrationWorkoutAdd !== false
  if (addWorkoutBonus) {
    const workoutBonus = calculateWorkoutHydrationBonus(S, isoDate)
    if (workoutBonus.bonusMl > 0) {
      target += workoutBonus.bonusMl
    }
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

  const workoutBonus = S?.hydrationWorkoutAdd !== false
    ? calculateWorkoutHydrationBonus(S, isoDate)
    : { bonusMl: 0, netActiveKcal: 0, activeWorkMin: 0, effectiveAvgMet: 0, sessions: 0, hasDetailedWorkout: false }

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
    hasWorkout: workoutBonus.sessions > 0,
    workoutBonus,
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
 * Removes a specific logged water entry by id for the date.
 */
export function withWaterEntryRemoved(S, isoDate, logId) {
  const next = { ...(S || {}) }
  if (!next.hydration?.[isoDate]) return next
  const current = next.hydration[isoDate]
  const logs = Array.isArray(current.logs) ? current.logs : []
  const targetLog = logs.find(l => l.id === logId)
  if (!targetLog) return next

  const nextLogs = logs.filter(l => l.id !== logId)
  const nextTotal = Math.max(0, (Number(current.total) || 0) - (Number(targetLog.amount) || 0))

  next.hydration[isoDate] = {
    ...current,
    total: nextTotal,
    logs: nextLogs,
    _ts: Date.now(),
  }

  if (next.calories?.waterGlassesByDate) {
    next.calories.waterGlassesByDate[isoDate] = Math.round(nextTotal / 250)
  }

  return next
}

/**
 * Computes consecutive days meeting daily hydration target ending at upToIso
 * (if today isn't met yet, counts streak up to yesterday).
 */
export function calculateHydrationStreak(S, upToIso = todayISO()) {
  const baseDate = new Date(`${upToIso}T12:00:00`)
  if (Number.isNaN(baseDate.getTime())) return 0

  let streak = 0
  for (let i = 0; i < 60; i++) {
    const d = new Date(baseDate)
    d.setDate(d.getDate() - i)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const entry = hydrationOf(S, iso)
    if (entry.isMet) {
      streak++
    } else if (i === 0) {
      // Today is still in progress; allow streak from yesterday
      continue
    } else {
      break
    }
  }
  return streak
}

/**
 * Computes a 7-day hydration trend ending on anchorIso.
 */
export function calculateWeeklyHydrationTrend(S, anchorIso = todayISO(), numDays = 7) {
  const anchor = new Date(`${anchorIso}T12:00:00`)
  const days = []
  let totalWeekMl = 0
  let loggedDaysCount = 0
  let metDaysCount = 0
  let maxMl = 0

  for (let i = numDays - 1; i >= 0; i--) {
    const d = new Date(anchor)
    d.setDate(d.getDate() - i)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const entry = hydrationOf(S, iso)
    if (entry.total > 0) {
      loggedDaysCount++
      totalWeekMl += entry.total
      if (entry.total > maxMl) maxMl = entry.total
      if (entry.isMet) metDaysCount++
    }
    days.push({
      date: iso,
      dayNum: d.getDate(),
      total: entry.total,
      target: entry.target,
      pct: entry.pct,
      isMet: entry.isMet,
      isDeficit: entry.isDeficit,
      hasWorkout: entry.hasWorkout,
      electrolytesCount: entry.electrolytes.length,
    })
  }

  const avgDailyMl = loggedDaysCount > 0 ? Math.round(totalWeekMl / loggedDaysCount) : 0
  const adherencePct = Math.round((metDaysCount / numDays) * 100)

  return {
    days,
    totalWeekMl,
    loggedDaysCount,
    metDaysCount,
    avgDailyMl,
    maxMl,
    adherencePct,
  }
}

/**
 * Evaluates time-of-day hydration pacing (07:00 - 22:00 waking window).
 */
export function calculateHydrationPacing(hyd, now = new Date()) {
  const hour = now.getHours() + now.getMinutes() / 60
  const startHour = 7
  const endHour = 22
  const fraction = Math.max(0, Math.min(1, (hour - startHour) / (endHour - startHour)))
  const expectedMl = Math.round((hyd.target * fraction) / 50) * 50
  const diffMl = hyd.total - expectedMl
  const glassesLeft = Math.ceil(hyd.deficitMl / 250)

  let status = 'on_track'
  if (hyd.isMet) status = 'completed'
  else if (diffMl >= 200) status = 'ahead'
  else if (diffMl <= -300 && hour >= 10) status = 'behind'

  return {
    expectedMl,
    diffMl,
    glassesLeft,
    status, // 'completed' | 'ahead' | 'on_track' | 'behind'
  }
}

/**
 * Analyzes time-of-day distribution of logged water over the past N days.
 * Buckets: morning (05-12), midday (12-17), evening (17-21), night (21-05).
 */
export function calculateHydrationTimeOfDay(S, anchorIso = todayISO(), numDays = 7) {
  const anchor = new Date(`${anchorIso}T12:00:00`)
  const buckets = {
    morning: { id: 'morning', labelFa: 'صبح', labelEn: 'Morning', rangeFa: '۵ تا ۱۲', ml: 0, count: 0 },
    midday: { id: 'midday', labelFa: 'ظهر', labelEn: 'Midday', rangeFa: '۱۲ تا ۱۷', ml: 0, count: 0 },
    evening: { id: 'evening', labelFa: 'عصر', labelEn: 'Evening', rangeFa: '۱۷ تا ۲۱', ml: 0, count: 0 },
    night: { id: 'night', labelFa: 'شب', labelEn: 'Night', rangeFa: '۲۱ تا ۵', ml: 0, count: 0 },
  }

  let totalMl = 0
  for (let i = 0; i < numDays; i++) {
    const d = new Date(anchor)
    d.setDate(d.getDate() - i)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const logs = S?.hydration?.[iso]?.logs || []
    for (const log of logs) {
      const amt = Number(log?.amount) || 0
      if (amt <= 0 || !log?.t) continue
      const h = new Date(log.t).getHours()
      const key = h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 17 ? 'midday' : h >= 17 && h < 21 ? 'evening' : 'night'
      buckets[key].ml += amt
      buckets[key].count += 1
      totalMl += amt
    }
  }

  const list = Object.values(buckets).map(b => ({
    ...b,
    pct: totalMl > 0 ? Math.round((b.ml / totalMl) * 100) : 0,
  }))
  const sortedByMl = [...list].sort((a, b) => b.ml - a.ml)
  const peak = totalMl > 0 ? sortedByMl[0] : null
  const weakestDaytime = totalMl > 0
    ? [buckets.morning, buckets.midday, buckets.evening].sort((a, b) => a.ml - b.ml)[0]
    : null

  return {
    buckets: list,
    totalMl,
    peak,
    weakestDaytime,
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
