// Pure business logic and helpers for sports nutrition tracking
// (Protein, Creatine, Essential Micronutrients & Presets)

import { lastBW } from '../../../workout/lib/history/history.js'

export const DEFAULT_NUTRITION_TARGETS = {
  mode: 'smart', // 'smart' | 'manual'
  proteinPerKg: 2.0, // g per kg of bodyweight in smart mode
  manualProtein: 160, // fallback or manual target
  creatineTarget: 5, // daily creatine target in grams
  activeVitamins: ['vit_d3', 'zinc', 'omega3', 'multivitamin'],
  activeMedicalSupplements: [], // medical/health supplements added by athlete
  showVitaminsInTodayCard: false,
  showMedicalInTodayCard: false,
}

export const VITAMIN_CATALOG = [
  { id: 'vit_d3', title: 'ویتامین D3', enTitle: 'Vitamin D3', dose: '5000 IU', icon: 'sun', tone: 'amber' },
  { id: 'zinc', title: 'زینک (روی)', enTitle: 'Zinc Gluconate', dose: '30 mg', icon: 'shield', tone: 'blue' },
  { id: 'omega3', title: 'امگا ۳', enTitle: 'Omega 3 Fish Oil', dose: '1000 mg', icon: 'heart', tone: 'pink' },
  { id: 'multivitamin', title: 'مولتی‌ویتامین ورزشی', enTitle: 'Sport Multivitamin', dose: '۱ کپسول', icon: 'sparkles', tone: 'purple' },
  { id: 'magnesium', title: 'منیزیم', enTitle: 'Magnesium', dose: '400 mg', icon: 'moon', tone: 'indigo' },
  { id: 'b_complex', title: 'ویتامین‌های گروه B', enTitle: 'B-Complex', dose: '۱ قرص', icon: 'bolt', tone: 'mint' },
]

export const MEDICAL_SUPPLEMENTS_CATALOG = [
  {
    id: 'ashwagandha',
    title: 'اشواگاندا (KSM-66)',
    enTitle: 'Ashwagandha KSM-66',
    dose: '۶۰۰ میلی‌گرم',
    category: 'recovery',
    timing: 'شب یا بعد از تمرین',
    desc: 'کاهش هورمون کورتیزول، تعدیل استرس و ریکاوری سیستم عصبی CNS',
    icon: 'moon',
    tone: 'purple',
  },
  {
    id: 'magnesium_bisglycinate',
    title: 'منیزیم بیزگلیسینات',
    enTitle: 'Magnesium Bisglycinate',
    dose: '۳۰۰ میلی‌گرم',
    category: 'sleep',
    timing: '۳۰ دقیقه قبل خواب',
    desc: 'ریلکسیشن عضلات، رفع گرفتگی شبانه و بهبود عمق خواب عمیق REM',
    icon: 'moon',
    tone: 'indigo',
  },
  {
    id: 'melatonin',
    title: 'ملاتونین',
    enTitle: 'Melatonin',
    dose: '۳ میلی‌گرم',
    category: 'sleep',
    timing: 'پیش از خواب',
    desc: 'تنظیم ریتم شبانه‌روزی خواب و افزایش ترشح هورمون رشد شبانه',
    icon: 'moon',
    tone: 'blue',
  },
  {
    id: 'coq10',
    title: 'کوآنزیم کیوتن (CoQ10)',
    enTitle: 'CoQ10 (Ubiquinol)',
    dose: '۱۰۰ میلی‌گرم',
    category: 'cardio',
    timing: 'همراه با صبحانه',
    desc: 'بهینه‌سازی تنفس سلولی میتوکندری، سلامت قلب و توان هوازی',
    icon: 'heart',
    tone: 'pink',
  },
  {
    id: 'glucosamine_chondroitin',
    title: 'گلوکزامین و کندروئیتین',
    enTitle: 'Glucosamine & Chondroitin',
    dose: '۱۵۰۰ میلی‌گرم',
    category: 'joints',
    timing: 'همراه با غذا',
    desc: 'ترمیم مایع مفصلی سینوویال و محافظت از غضروف‌ها در بارهای سنگین',
    icon: 'shield',
    tone: 'cyan',
  },
  {
    id: 'collagen_peptides',
    title: 'پپتید کلاژن هیدرولیزه',
    enTitle: 'Collagen Peptides',
    dose: '۱۰ گرم',
    category: 'joints',
    timing: 'صبح ناشتا یا قبل تمرین',
    desc: 'افزایش الاستیسیته و استحکام تاندون‌ها، رباط‌ها و بافت همبند',
    icon: 'sparkles',
    tone: 'peach',
  },
  {
    id: 'vit_c_bioflavonoids',
    title: 'ویتامین C با بیوفلاونوئید',
    enTitle: 'Vitamin C + Bioflavonoids',
    dose: '۱۰۰۰ میلی‌گرم',
    category: 'immune',
    timing: 'صبح',
    desc: 'سنتز کلاژن، خنثی‌سازی رادیکال‌های آزاد و تقویت سیستم ایمنی',
    icon: 'sun',
    tone: 'amber',
  },
  {
    id: 'l_citrulline',
    title: 'ال-سیترولین مالات',
    enTitle: 'L-Citrulline Malate 2:1',
    dose: '۶۰۰۰ میلی‌گرم',
    category: 'performance',
    timing: '۳۰ دقیقه پیش از تمرین',
    desc: 'افزایش اکسید نیتریک (NO)، اتساع عروقی، پمپ عضلانی و دفع آمونیاک',
    icon: 'bolt',
    tone: 'mint',
  },
]

export const DEFAULT_NUTRITION_PRESETS = [
  {
    id: 'whey',
    title: 'اسکوپ پروتئین وی',
    type: 'protein',
    amount: 30,
    unit: 'گرم',
    proteinGrams: 24,
    creatineGrams: 0,
    icon: 'cup',
    tone: 'blue',
  },
  {
    id: 'chicken',
    title: 'سینه مرغ (۱۵۰ گرم)',
    type: 'protein',
    amount: 150,
    unit: 'گرم',
    proteinGrams: 46,
    creatineGrams: 0,
    icon: 'flame',
    tone: 'amber',
  },
  {
    id: 'eggs',
    title: 'تخم مرغ آب‌پز (۳ عدد)',
    type: 'protein',
    amount: 3,
    unit: 'عدد',
    proteinGrams: 18,
    creatineGrams: 0,
    icon: 'sparkles',
    tone: 'mint',
  },
  {
    id: 'beef',
    title: 'گوشت راسته گوساله (۱۵۰ گرم)',
    type: 'protein',
    amount: 150,
    unit: 'گرم',
    proteinGrams: 39,
    creatineGrams: 0.7,
    icon: 'flame',
    tone: 'pink',
  },
  {
    id: 'creatine',
    title: 'یک پیمانه کراتین مونوهیدرات',
    type: 'creatine',
    amount: 5,
    unit: 'گرم',
    proteinGrams: 0,
    creatineGrams: 5,
    icon: 'bolt',
    tone: 'emerald',
  },
  {
    id: 'tuna',
    title: 'کنسرو تن ماهی (۱ قوطی)',
    type: 'protein',
    amount: 180,
    unit: 'گرم',
    proteinGrams: 42,
    creatineGrams: 0,
    icon: 'heart',
    tone: 'cyan',
  },
]

/**
 * Calculates daily protein target (in grams).
 * In smart mode: last bodyweight (kg) * proteinPerKg.
 * In manual mode: manualProtein value.
 */
export function calcDailyProteinTarget(S) {
  const targets = S?.nutrition?.targets || DEFAULT_NUTRITION_TARGETS
  if (targets.mode === 'manual' && Number.isFinite(targets.manualProtein) && targets.manualProtein > 0) {
    return Math.round(targets.manualProtein)
  }

  const bw = S?.bodyweight?.length ? lastBW(S) : null
  const ratio = Number.isFinite(targets.proteinPerKg) && targets.proteinPerKg > 0 ? targets.proteinPerKg : 2.0
  if (bw && Number.isFinite(bw.w) && bw.w > 0) {
    return Math.round(bw.w * ratio)
  }

  return Math.round(targets.manualProtein || 160)
}

// Nutrient content per catalog serving. Protein values are estimates.
const ROUTINE_NUTRIENTS = new Map([
  ['whey_protein', { proteinGrams: 24 }],
  ['casein_protein', { proteinGrams: 24 }],
  ['whey_isolate', { proteinGrams: 27 }],
  ['creatine_monohydrate', { creatineGrams: 5 }],
])

/**
 * Combines manually logged intake with servings checked off in the routine.
 */
export function getNutritionDayLog(S, iso) {
  const day = S?.nutrition?.logs?.[iso]
  if (!day || typeof day !== 'object') {
    return {
      protein: 0,
      creatine: 0,
      vitamins: [],
      medicalSupplements: [],
      entries: [],
    }
  }

  const medicalSupplements = Array.isArray(day.medicalSupplements) ? day.medicalSupplements : []
  let protein = Number.isFinite(day.protein) ? Math.max(0, day.protein) : 0
  let creatine = Number.isFinite(day.creatine) ? Math.max(0, day.creatine) : 0
  for (const id of new Set(medicalSupplements)) {
    const serving = ROUTINE_NUTRIENTS.get(id)
    protein += serving?.proteinGrams || 0
    creatine += serving?.creatineGrams || 0
  }

  return {
    protein: Math.round(protein * 10) / 10,
    creatine: Math.round(creatine * 10) / 10,
    vitamins: Array.isArray(day.vitamins) ? day.vitamins : [],
    medicalSupplements,
    entries: Array.isArray(day.entries) ? day.entries : [],
    _ts: day._ts || undefined,
  }
}

/**
 * Adds an intake entry to the specified day log.
 */
export function addNutritionEntry(nutritionState, iso, entry) {
  const next = { ...(nutritionState || {}) }
  const nextLogs = { ...(next.logs || {}) }
  const currentDay = nextLogs[iso] || { protein: 0, creatine: 0, vitamins: [], entries: [] }

  const entryId = entry.id || `ent-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  const p = Number.isFinite(entry.proteinGrams) ? entry.proteinGrams : 0
  const c = Number.isFinite(entry.creatineGrams) ? entry.creatineGrams : 0

  const now = new Date()
  const timeStr = entry.time || `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  const fullEntry = {
    ...entry,
    id: entryId,
    proteinGrams: p,
    creatineGrams: c,
    time: timeStr,
  }

  const nextEntries = [...(currentDay.entries || []), fullEntry]
  const nextProtein = nextEntries.reduce((sum, e) => sum + (e.proteinGrams || 0), 0)
  const nextCreatine = nextEntries.reduce((sum, e) => sum + (e.creatineGrams || 0), 0)

  nextLogs[iso] = {
    ...currentDay,
    protein: Math.round(nextProtein * 10) / 10,
    creatine: Math.round(nextCreatine * 10) / 10,
    entries: nextEntries,
    _ts: Date.now(),
  }

  return {
    ...next,
    logs: nextLogs,
  }
}

/**
 * Removes an entry by ID from the specified day log.
 */
export function removeNutritionEntry(nutritionState, iso, entryId) {
  const next = { ...(nutritionState || {}) }
  const nextLogs = { ...(next.logs || {}) }
  const currentDay = nextLogs[iso]
  if (!currentDay || !Array.isArray(currentDay.entries)) return next

  const nextEntries = currentDay.entries.filter(e => e.id !== entryId)
  const nextProtein = nextEntries.reduce((sum, e) => sum + (e.proteinGrams || 0), 0)
  const nextCreatine = nextEntries.reduce((sum, e) => sum + (e.creatineGrams || 0), 0)

  nextLogs[iso] = {
    ...currentDay,
    protein: Math.round(nextProtein * 10) / 10,
    creatine: Math.round(nextCreatine * 10) / 10,
    entries: nextEntries,
    _ts: Date.now(),
  }

  return {
    ...next,
    logs: nextLogs,
  }
}

export function updateNutritionEntry(nutritionState, iso, entryId, changes) {
  const next = { ...(nutritionState || {}) }
  const nextLogs = { ...(next.logs || {}) }
  const currentDay = nextLogs[iso]
  if (!currentDay || !Array.isArray(currentDay.entries)) return next

  const entries = currentDay.entries.map(entry => entry.id === entryId
    ? { ...entry, ...changes, id: entry.id }
    : entry)
  nextLogs[iso] = {
    ...currentDay,
    entries,
    protein: Math.round(entries.reduce((sum, entry) => sum + (entry.proteinGrams || 0), 0) * 10) / 10,
    creatine: Math.round(entries.reduce((sum, entry) => sum + (entry.creatineGrams || 0), 0) * 10) / 10,
    _ts: Date.now(),
  }
  return { ...next, logs: nextLogs }
}

/**
 * Toggles a vitamin in the day's vitamin list.
 */
export function toggleVitaminLog(nutritionState, iso, vitaminId) {
  const next = { ...(nutritionState || {}) }
  const nextLogs = { ...(next.logs || {}) }
  const currentDay = nextLogs[iso] || { protein: 0, creatine: 0, vitamins: [], entries: [] }
  const list = Array.isArray(currentDay.vitamins) ? [...currentDay.vitamins] : []

  const idx = list.indexOf(vitaminId)
  if (idx >= 0) {
    list.splice(idx, 1)
  } else {
    list.push(vitaminId)
  }

  nextLogs[iso] = {
    ...currentDay,
    vitamins: list,
    _ts: Date.now(),
  }

  return {
    ...next,
    logs: nextLogs,
  }
}

/**
 * Toggles a medical/health supplement intake in the day's medicalSupplements list.
 */
export function toggleMedicalSupplementLog(nutritionState, iso, supplementId) {
  const next = { ...(nutritionState || {}) }
  const nextLogs = { ...(next.logs || {}) }
  const currentDay = nextLogs[iso] || { protein: 0, creatine: 0, vitamins: [], medicalSupplements: [], entries: [] }
  const list = Array.isArray(currentDay.medicalSupplements) ? [...currentDay.medicalSupplements] : []

  const idx = list.indexOf(supplementId)
  if (idx >= 0) {
    list.splice(idx, 1)
  } else {
    list.push(supplementId)
  }

  nextLogs[iso] = {
    ...currentDay,
    medicalSupplements: list,
    _ts: Date.now(),
  }

  return {
    ...next,
    logs: nextLogs,
  }
}

/**
 * Adds or removes a medical supplement from the user's active targets list.
 */
export function toggleActiveMedicalSupplement(nutritionState, supplementId) {
  const next = { ...(nutritionState || {}) }
  const targets = { ...(next.targets || DEFAULT_NUTRITION_TARGETS) }
  const list = Array.isArray(targets.activeMedicalSupplements) ? [...targets.activeMedicalSupplements] : []

  const idx = list.indexOf(supplementId)
  if (idx >= 0) {
    list.splice(idx, 1)
  } else {
    list.push(supplementId)
  }

  return {
    ...next,
    targets: {
      ...targets,
      activeMedicalSupplements: list,
    },
  }
}

/**
 * Calculates analytics across the given range of days ending at endIso.
 */
export function calcNutritionStats(nutritionState, targetProtein, endIso, rangeDays = 30) {
  const state = { nutrition: nutritionState }
  const target = targetProtein || 160
  const endDate = new Date(endIso + 'T12:00:00')

  const days = []
  let totalProtein = 0
  let successfulProteinDays = 0
  let trackedDaysCount = 0
  let creatineDays = 0

  for (let i = rangeDays - 1; i >= 0; i--) {
    const d = new Date(endDate)
    d.setDate(endDate.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    const entry = getNutritionDayLog(state, iso)

    const p = entry.protein || 0
    const c = entry.creatine || 0
    const hitTarget = p >= target
    const rawLog = nutritionState?.logs?.[iso]
    const tracked = Boolean(rawLog && (
      p > 0 ||
      c > 0 ||
      entry.entries.length > 0 ||
      entry.vitamins.length > 0 ||
      entry.medicalSupplements.length > 0
    ))

    if (tracked) trackedDaysCount++
    if (tracked && hitTarget) successfulProteinDays++
    if (c >= 3) creatineDays++
    totalProtein += p

    days.push({
      iso,
      protein: p,
      creatine: c,
      vitaminsCount: (entry.vitamins || []).length,
      supplementsCount: entry.medicalSupplements.length,
      hitTarget,
      tracked,
    })
  }

  // Calculate creatine consecutive streak going backwards from endIso
  let creatineStreak = 0
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].creatine >= 3) {
      creatineStreak++
    } else {
      break
    }
  }

  const avgProtein = trackedDaysCount > 0 ? Math.round(totalProtein / trackedDaysCount) : 0
  const adherencePct = trackedDaysCount > 0 ? Math.round((successfulProteinDays / trackedDaysCount) * 100) : 0

  return {
    daysCount: days.length,
    trackedDaysCount,
    days,
    totalProtein,
    avgProtein,
    successDaysCount: successfulProteinDays,
    adherencePct,
    creatineDaysCount: creatineDays,
    creatineStreak,
  }
}
