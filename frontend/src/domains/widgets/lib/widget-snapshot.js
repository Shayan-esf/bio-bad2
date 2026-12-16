import { loadOf, loadOfRoutine, loadOfActive, loadOfWorkouts } from '@domains/exercises/lib/muscles.js'
import { parseRoutineTitle } from '@domains/today/features/workout-hero/lib/parse-routine-title.js'
// Pure, deterministic snapshot builder for BioPad's 9 Home Screen Widgets.
// No DOM, React, or Capacitor imports — safe for Node/Vitest unit tests.
import { isoOf, weekStartOf, SATURDAY, SUNDAY } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isWeeklyPlanWorkout } from '@domains/workout/lib/independent-program.js'
import { workoutDay, effectiveRoutineIds } from '@domains/workout/lib/history/history.js'
import { fastingWindow } from '@domains/nutrition/lib/fasting/fasting.js'
import { excusedOn } from '@domains/workout/lib/day-notes.js'

export const WIDGET_IDS = [
  'today',
  'week',
  'stats',
  'heatmap',
  'body',
  'muscles',
  'water',
  'protein',
  'kcal',
  'fasting',
  'meals',
]

export const WIDGET_CATALOG = [
  { id: 'fasting', titleFa: 'فستینگ', titleEn: 'Fasting', subtitleFa: 'وضعیت و زمان پایان فست', subtitleEn: 'Fasting status and end time', glow: '#e0e7ff', accent: '#6366f1', size: '4×2' },
  { id: 'meals', titleFa: 'وعده‌های امروز', titleEn: 'Today’s meals', subtitleFa: 'مرور وعده‌ها و کالری ثبت‌شده', subtitleEn: 'Meals and calories logged today', glow: '#dcfce7', accent: '#16a34a', size: '4×2' },
  { id: 'today', titleFa: 'تمرین امروز', titleEn: "Today's Workout", subtitleFa: 'عنوان جلسه و عضلات هدف', subtitleEn: 'Session and target muscles', glow: '#dcfce7', accent: '#22c55e', size: '2×2' },
  { id: 'week', titleFa: 'نوار هفتگی', titleEn: 'Weekly Strip', subtitleFa: 'روزهای تمرین‌شدهٔ هفته و هدف', subtitleEn: '7-day workout dots & goal', glow: '#dcfce7', accent: '#155dfc', size: '4×2' },
  { id: 'stats', titleFa: 'آمار و استریک', titleEn: 'Stats & Streak', subtitleFa: 'تداوم، جلسات هفته و درصد هدف', subtitleEn: 'Streak, sessions & weekly goal %', glow: '#ffedd5', accent: '#f97316', size: '2×2' },
  { id: 'heatmap', titleFa: 'نقشه فعالیت', titleEn: 'Activity Heatmap', subtitleFa: 'تقویم ۴۰ هفته‌ای استمرار تمرین', subtitleEn: '40-week training consistency grid', glow: '#dcfce7', accent: '#22c55e', size: '4×2' },
  { id: 'body', titleFa: 'نقشه بدن', titleEn: 'Body Map', subtitleFa: 'عضلات درگیر در ۷ روز گذشته', subtitleEn: '7-day trained muscle intensity', glow: '#fce7f3', accent: '#ec4899', size: '4×2' },
  { id: 'muscles', titleFa: 'ریکاوری عضلات', titleEn: 'Muscle Recovery', subtitleFa: 'شدت و وضعیت عضلات کلیدی', subtitleEn: 'Top muscles & recovery status', glow: '#f3e8ff', accent: '#7131f5', size: '4×2' },
  { id: 'water', titleFa: 'آب روزانه', titleEn: 'Water Vessel', subtitleFa: 'لیوان ۲۵۰ یا بطری ۵۰۰ میلی‌لیتری', subtitleEn: '250 ml glass or 500 ml bottle', glow: '#e0f2fe', accent: '#0ea5e9', size: '3×2' },
  { id: 'protein', titleFa: 'پروتئین روزانه', titleEn: 'Protein Shake', subtitleFa: 'ثبت سریع +۲۴ گرم از هوم‌اسکرین', subtitleEn: 'Quick +24 g tap from Home Screen', glow: '#f3e8ff', accent: '#7131f5', size: '2×2' },
  { id: 'kcal', titleFa: 'کالری و ماکروها', titleEn: 'Calories & Macros', subtitleFa: 'کالری مصرفی و نوار پروتئین، کرب و چربی', subtitleEn: 'Daily kcal & P / C / F progress bars', glow: '#ffedd5', accent: '#f97316', size: '4×2' },
]

export const BIOPAD_WIDGET_PALETTE = {
  light: {
    canvas: '#f5f7fb',
    card: '#ffffff',
    subcard: '#f9fafb',
    ink: '#0a090a',
    secondary: '#6b7280',
    muted: '#9ca3af',
    hairline: 'rgba(10, 9, 10, 0.06)',
    brand: '#155dfc',
    water: '#0ea5e9',
    protein: '#7131f5',
    kcal: '#f97316',
    activity: '#22c55e',
    cycle: '#ec4899',
    heat: ['#edf1f7', '#bfdbfe', '#60a5fa', '#2563eb', '#155dfc'],
  },
  dark: {
    canvas: '#0c0e12',
    card: '#141821',
    subcard: '#1d2230',
    ink: '#f8fafc',
    secondary: '#94a3b8',
    muted: '#64748b',
    hairline: 'rgba(255, 255, 255, 0.08)',
    brand: '#3b82f6',
    water: '#38bdf8',
    protein: '#a78bfa',
    kcal: '#fb923c',
    activity: '#4ade80',
    cycle: '#f472b6',
    heat: ['#1e2533', '#1e3a5f', '#1d4ed8', '#2563eb', '#60a5fa'],
  },
}

const MUSCLE_LABELS_FA = {
  chest: 'سینه',
  back: 'پشت',
  shoulders: 'سرشانه',
  biceps: 'جلو بازو',
  triceps: 'پشت بازو',
  quads: 'چهارسر',
  hamstrings: 'همسترینگ',
  glutes: 'باسن',
  calves: 'ساق پا',
  abdomen: 'شکم',
  core: 'میان‌تنه',
}

const MUSCLE_LABELS_EN = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  abdomen: 'Abs',
  core: 'Core',
}

export function fmtWidgetNum(n, isFa = true) {
  const num = Number.isFinite(Number(n)) ? Math.round(Number(n)) : 0
  const grouped = num.toLocaleString('en-US')
  if (!isFa) return grouped
  return toPersianDigits(grouped.replace(/,/g, '٬'))
}

export function fmtWidgetDecimal(n, isFa = true, digits = 1) {
  const num = Number.isFinite(Number(n)) ? Number(n).toFixed(digits) : '0.0'
  if (!isFa) return num
  return toPersianDigits(num.replace('.', '٫'))
}

function addDays(base, delta) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 12)
  d.setDate(d.getDate() + delta)
  return d
}

function computeStreak(completedDates, now) {
  let streak = 0
  for (let i = 0; i < 365; i++) {
    const iso = isoOf(addDays(now, -i))
    if (completedDates.has(iso)) {
      streak++
    } else if (i === 0) {
      // Today hasn't finished yet; continue checking from yesterday
      continue
    } else {
      break
    }
  }
  return streak
}

function weekStartOffset(now, startDay) {
  const dow = now.getDay() // 0=Sun..6=Sat
  const anchor = startDay === SATURDAY ? 6 : startDay === SUNDAY ? 0 : 1
  return (dow - anchor + 7) % 7
}

function inferMuscleKey(name = '') {
  const s = String(name).toLowerCase()
  if (/bench|chest|pec|fly|push.?up|سینه|پرس سینه/.test(s)) return 'chest'
  if (/row|pull|lat|deadlift|back|پشت|زیربغل|بارفیکس|ددلیفت/.test(s)) return 'back'
  if (/shoulder|overhead|lateral|delt|سرشانه|نشر/.test(s)) return 'shoulders'
  if (/curl|bicep|جلو بازو/.test(s)) return 'biceps'
  if (/tricep|dip|pushdown|پشت بازو/.test(s)) return 'triceps'
  if (/squat|leg press|quad|lunge|اسکات|چهارسر|جلو پا/.test(s)) return 'quads'
  if (/hamstring|rdl|leg curl|پشت پا|همسترینگ/.test(s)) return 'hamstrings'
  if (/glute|hip thrust|باسن/.test(s)) return 'glutes'
  if (/calf|calves|ساق/.test(s)) return 'calves'
  if (/ab|crunch|plank|core|شکم|پلانک/.test(s)) return 'abdomen'
  return null
}

function computeMuscleIntensity(workouts, now) {
  const cutoff = addDays(now, -7).getTime()
  const counts = {}
  for (const w of workouts) {
    if (!w?.d) continue
    const ts = Number.isFinite(w.start) ? w.start : new Date(w.d + 'T12:00:00').getTime()
    if (ts < cutoff) continue
    const exList = Array.isArray(w.ex) ? w.ex : Array.isArray(w.exercises) ? w.exercises : []
    for (const ex of exList) {
      const sets = Array.isArray(ex?.sets) ? ex.sets.filter(s => s && !s.wup).length : 3
      const m = ex?.muscle || inferMuscleKey(ex?.name || ex?.id || '')
      if (!m) continue
      counts[m] = (counts[m] || 0) + Math.max(1, sets)
    }
  }
  const intensity = {}
  for (const [k, v] of Object.entries(counts)) {
    intensity[k] = Math.min(1, Math.round((v / 12) * 100) / 100)
  }
  return intensity
}

function computeNutrition(S, today) {
  const cal = S?.calories || {}
  const goals = cal.goals || {}
  const daySlots = cal.days?.[today] || {}
  let kcal = 0
  let proteinFromMeals = 0
  let carbs = 0
  let fat = 0

  for (const items of Object.values(daySlots)) {
    if (!Array.isArray(items)) continue
    for (const item of items) {
      kcal += Number(item?.kcal) || 0
      proteinFromMeals += Number(item?.protein) || 0
      carbs += Number(item?.carbs) || 0
      fat += Number(item?.fat) || 0
    }
  }

  const nutriLog = S?.nutrition?.logs?.[today]
  const suppProtein = Number(nutriLog?.protein) || 0
  const totalProtein = Math.round(proteinFromMeals + suppProtein)

  const glasses = Number(cal.waterGlassesByDate?.[today]) || 0
  const waterMl = Math.round(glasses * 250)
  const waterGoalMl = Math.max(1000, Number(S?.hydrationGoalMl) || 2500)

  const proteinGoal = Math.max(
    40,
    Number(S?.nutrition?.targets?.manualProtein) || Number(goals.proteinGrams) || 140,
  )
  const kcalGoal = Math.max(1200, Number(goals.targetKcal) || 2200)
  const carbsGoal = Math.max(50, Number(goals.carbsGrams) || 250)
  const fatGoal = Math.max(20, Number(goals.fatGrams) || 70)

  return {
    water: { valueMl: waterMl, goalMl: waterGoalMl, stepMl: 250, glasses },
    protein: { valueG: totalProtein, goalG: proteinGoal, stepG: 24 },
    kcal: {
      value: Math.round(kcal),
      goal: Math.round(kcalGoal),
      protein: totalProtein,
      proteinGoal: Math.round(proteinGoal),
      carbs: Math.round(carbs),
      carbsGoal: Math.round(carbsGoal),
      fat: Math.round(fat),
      fatGoal: Math.round(fatGoal),
    },
  }
}

export function buildWidgetSnapshot(S, now = new Date()) {
  const safeS = S || {}
  const lang = safeS.lang === 'en' ? 'en' : 'fa'
  const isFa = lang === 'fa'
  const today = isoOf(now)
  const workouts = Array.isArray(safeS.workouts) ? safeS.workouts : []
  const routines = Array.isArray(safeS.routines) ? safeS.routines : []

  const setsByDate = new Map()
  const completedDates = new Set()
  for (const w of workouts) {
    if (!w?.d) continue
    completedDates.add(w.d)
    const exList = Array.isArray(w.ex) ? w.ex : Array.isArray(w.exercises) ? w.exercises : []
    const setCount = exList.reduce((acc, ex) => acc + (Array.isArray(ex?.sets) ? ex.sets.length : 0), 0)
    setsByDate.set(w.d, (setsByDate.get(w.d) || 0) + Math.max(1, setCount))
  }

  const streak = computeStreak(completedDates, now)

  // Week strip (7 days)
  const startDay = weekStartOf(safeS)
  const offset = weekStartOffset(now, startDay)
  const weekStart = addDays(now, -offset)
  const dayNamesFa = startDay === SATURDAY
    ? ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
    : startDay === SUNDAY
      ? ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش']
      : ['د', 'س', 'چ', 'پ', 'ج', 'ش', 'ی']
  const dayNamesEn = startDay === SATURDAY
    ? ['S', 'S', 'M', 'T', 'W', 'T', 'F']
    : startDay === SUNDAY
      ? ['S', 'M', 'T', 'W', 'T', 'F', 'S']
      : ['M', 'T', 'W', 'T', 'F', 'S', 'S']

  const weekDays = []
  let sessionsThisWeek = 0
  let plannedThisWeek = 0
  for (let i = 0; i < 7; i++) {
    const d = addDays(weekStart, i)
    const iso = isoOf(d)
    const done = completedDates.has(iso)
    const planned = effectiveRoutineIds(
      { ...safeS, routines, week: safeS.week || {}, dayPlan: safeS.dayPlan || {} },
      iso,
      iso,
    ).length > 0
    if (done) sessionsThisWeek++
    if (planned) plannedThisWeek++
    weekDays.push({
      iso,
      label: (isFa ? dayNamesFa : dayNamesEn)[i],
      done,
      planned,
      isToday: iso === today,
    })
  }
  const weeklyGoal = Math.max(1, plannedThisWeek || 4)
  const goalPct = Math.min(100, Math.round((sessionsThisWeek / weeklyGoal) * 100))

  // 28-week compact heatmap (7 × 28 = 196 cells — crisp on 4×2 Home Screen widget)
  const heatWeeks = 28
  const heatLevels = []
  const heatStart = addDays(now, -(heatWeeks * 7 - 1))
  for (let i = 0; i < heatWeeks * 7; i++) {
    const iso = isoOf(addDays(heatStart, i))
    const sets = setsByDate.get(iso) || 0
    const level = sets === 0 ? 0 : sets < 8 ? 1 : sets < 15 ? 2 : sets < 22 ? 3 : 4
    heatLevels.push(level)
  }

  // Body & Muscles
  const intensity = computeMuscleIntensity(workouts, now)
  const topMuscles = Object.entries(intensity)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([id, value]) => ({
      id,
      label: (isFa ? MUSCLE_LABELS_FA : MUSCLE_LABELS_EN)[id] || id,
      intensity: value,
      recoveryPct: Math.max(15, Math.min(100, Math.round((1 - value * 0.7) * 100))),
    }))

  const glass = safeS.widgetGlass !== false
  const opacity = Math.min(1, Math.max(0.65, Number(safeS.widgetOpacity ?? 0.75)))

  return {
    day: today,
    lang,
    isFa,
    appearance: {
      style: safeS.widgetStyle === 'pixel' ? 'pixel' : 'classic',
      glass,
      opacity,
      cardLight: glass ? `rgba(255,255,255,${opacity.toFixed(2)})` : '#ffffff',
      cardDark: glass ? `rgba(20,24,33,${opacity.toFixed(2)})` : '#141821',
    },
    week: {
      days: weekDays,
      sessions: sessionsThisWeek,
      goal: weeklyGoal,
    },
    stats: {
      streak,
      sessionsThisWeek,
      weeklyGoal,
      goalPct,
    },
    heatmap: {
      weeks: heatWeeks,
      levels: heatLevels,
      streak,
      totalWorkouts: workouts.length,
    },
    body: {
      intensity,
      days: 7,
      gender: safeS.body === 'female' ? 'female' : 'male',
    },
    muscles: {
      items: topMuscles,
    },
    ...dailyData(safeS, now, streak),
  }
}

// Only daily data is needed for future dates. Avoid rebuilding the 40-week history.
export function dailyData(safeS, now, streak = 0) {
  const today = isoOf(now)
  const isFa = safeS.lang !== 'en'
  const routines = Array.isArray(safeS.routines) ? safeS.routines : []
  const workouts = Array.isArray(safeS.workouts) ? safeS.workouts : []
  // Today status
  const todayRoutineIds = effectiveRoutineIds(
    { ...safeS, routines, week: safeS.week || {}, dayPlan: safeS.dayPlan || {} },
    today,
    today,
  )
  const todayRoutines = todayRoutineIds.map(id => routines.find(r => r?.id === id)).filter(Boolean)
  const active = isWeeklyPlanWorkout(safeS.active) ? safeS.active : null
  const completed = workouts.filter(w => isWeeklyPlanWorkout(w) && workoutDay(w) === today)
  const doneToday = completed.length > 0
  const excused = excusedOn(safeS, today)
  const plannedToday = todayRoutines.length > 0 && !excused
  const todayTitle = todayRoutines.length
    ? todayRoutines.map(r => r.name).join(' + ')
    : doneToday
      ? (isFa ? 'تمرین امروز انجام شد' : 'Workout completed')
      : (isFa ? 'روز استراحت و ریکاوری' : 'Rest & recovery day')

  const session = active || completed.at(-1)
  const workoutName = session?.name || (excused && !session
    ? (isFa ? 'روز استراحت' : 'Rest day') : todayTitle)
  const workoutHeading = parseRoutineTitle(workoutName, isFa)
  const customExercises = Object.fromEntries((safeS.customEx || []).map(ex => [ex.id, ex]))
  let muscleLoad = active ? loadOfActive(session) : session ? loadOfWorkouts([session]) : {}
  if (session?.entries?.length) {
    const targets = loadOf(session.entries.map(entry => ({
      id: entry.id, ex: entry.exercise || customExercises[entry.id] || entry, sets: entry.sets?.length || 1,
    })))
    muscleLoad = { ...targets, ...muscleLoad }
  }
  if (!Object.keys(muscleLoad).length && plannedToday && (!session?.name || session.name === todayTitle)) {
    for (const routine of todayRoutines) {
      for (const [muscle, count] of Object.entries(loadOfRoutine(routine, customExercises))) {
        muscleLoad[muscle] = (muscleLoad[muscle] || 0) + count
      }
    }
  }
  const nutrition = computeNutrition(safeS, today)
  const fasting = fastingWindow(safeS.fasting, now.getTime())
  const slots = safeS.calories?.days?.[today] || {}
  const meals = ['breakfast', 'lunch', 'dinner', 'snack'].map(id => ({
    id, count: Array.isArray(slots[id]) ? slots[id].length : 0,
    kcal: Math.round((Array.isArray(slots[id]) ? slots[id] : []).reduce((sum, item) => sum + (Number(item?.kcal) || 0), 0)),
  }))
  return {
    today: {
      active: !!active,
      done: doneToday,
      planned: plannedToday,
      rest: !active && !doneToday && !plannedToday,
      title: workoutHeading.title,
      sessionLabel: workoutHeading.sessionLabel,
      muscleLoad,
      body: safeS.body === 'female' ? 'female' : 'male',
      streak,
    },
    fasting: { ...fasting, nowMs: now.getTime() },
    meals,
    water: nutrition.water,
    protein: nutrition.protein,
    kcal: nutrition.kcal,
  }
}
