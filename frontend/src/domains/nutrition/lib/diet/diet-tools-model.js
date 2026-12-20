// Pure logic models for the four Diet Plan companion tools:
// 1) Smart Food Swap (FOOD_DATABASE iso-protein / iso-calorie equivalents)
// 2) TDEE & Macro Calculator (Mifflin-St Jeor + goal-based macro split)
// 3) Meal Prep & Timing (schedule defaults + 2-3 day prep list builder)
// 4) Satiety & Digestion Log (1-5 quick check-in + sustainability insight)

import { t } from '@shared/lib/i18n/i18n-core.js'
import { clampCalorieCeiling } from './diet-plan-model.js'
import { WEEK_DAYS_FA, getDayRegimen } from './diet-service.js'

export const MEAL_LABELS_FA = {
  breakfast: 'صبحانه',
  lunch: 'ناهار',
  dinner: 'شام',
  snack: 'میان‌وعده',
}

export const MEAL_LABELS_EN = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}

/* -------------------------------------------------------------------------- */
/* 1. Smart Food Swap                                                         */
/* -------------------------------------------------------------------------- */

export function extractRegimenFoods(dayRegimen) {
  if (!dayRegimen?.meals) return []
  const items = []
  for (const mealKey of ['breakfast', 'lunch', 'dinner', 'snack']) {
    const list = Array.isArray(dayRegimen.meals[mealKey]) ? dayRegimen.meals[mealKey] : []
    for (const item of list) {
      if (!item?.name) continue
      items.push({
        id: item.id || `${mealKey}_${items.length}`,
        mealKey,
        mealLabelFa: MEAL_LABELS_FA[mealKey],
        mealLabelEn: MEAL_LABELS_EN[mealKey],
        name: item.name,
        amount: item.amount || '',
        kcal: Math.max(0, Number(item.kcal) || 0),
        protein: Math.max(0, Number(item.protein) || 0),
        carbs: Math.max(0, Number(item.carbs) || 0),
        fat: Math.max(0, Number(item.fat) || 0),
      })
    }
  }
  return items
}

export function computeFoodNutrition(food, grams = 100) {
  const safeGrams = Math.max(10, Math.min(2000, Number(grams) || 100))
  const ratio = safeGrams / 100
  return {
    id: food.id,
    name: food.nameFa || food.name || food.nameEn || '',
    category: food.category || '',
    grams: Math.round(safeGrams),
    kcal: Math.round((Number(food.kcalPer100g) || 0) * ratio),
    protein: Math.round((Number(food.proteinPer100g) || 0) * ratio * 10) / 10,
    carbs: Math.round((Number(food.carbsPer100g) || 0) * ratio * 10) / 10,
    fat: Math.round((Number(food.fatPer100g) || 0) * ratio * 10) / 10,
  }
}

export function findFoodSwaps(source, database = [], { mode = 'protein', limit = 6 } = {}) {
  if (!source || !Array.isArray(database) || database.length === 0) return []

  const targetKcal = Math.max(0, Number(source.kcal) || 0)
  const targetProtein = Math.max(0, Number(source.protein) || 0)
  const effectiveMode = mode === 'protein' && targetProtein >= 4 ? 'protein' : 'kcal'
  if (effectiveMode === 'kcal' && targetKcal <= 0) return []

  const sourceNameNorm = (source.name || source.nameFa || '').trim().toLowerCase()
  const results = []

  for (const candidate of database) {
    if (!candidate) continue
    if (source.id && candidate.id === source.id) continue
    const candNameNorm = (candidate.nameFa || candidate.name || '').trim().toLowerCase()
    if (sourceNameNorm && candNameNorm && candNameNorm === sourceNameNorm) continue

    const kcal100 = Number(candidate.kcalPer100g) || 0
    const prot100 = Number(candidate.proteinPer100g) || 0
    const carbs100 = Number(candidate.carbsPer100g) || 0
    const fat100 = Number(candidate.fatPer100g) || 0
    if (kcal100 <= 0) continue

    let equivGrams = 0
    if (effectiveMode === 'protein') {
      if (prot100 < 4) continue
      equivGrams = Math.round((targetProtein / prot100) * 100)
    } else {
      equivGrams = Math.round((targetKcal / kcal100) * 100)
    }

    // Keep portions realistic for real meals
    if (equivGrams < 20 || equivGrams > 600) continue

    const ratio = equivGrams / 100
    const kcal = Math.round(kcal100 * ratio)
    const protein = Math.round(prot100 * ratio * 10) / 10
    const carbs = Math.round(carbs100 * ratio * 10) / 10
    const fat = Math.round(fat100 * ratio * 10) / 10

    const kcalDiff = Math.abs(kcal - targetKcal)
    const proteinDiff = Math.abs(protein - targetProtein)
    const sameCategoryBonus = source.category && candidate.category === source.category ? -40 : 0

    const score = effectiveMode === 'protein'
      ? kcalDiff + Math.abs(equivGrams - 150) * 0.25 + sameCategoryBonus
      : proteinDiff * 8 + Math.abs(equivGrams - 150) * 0.15 + sameCategoryBonus

    results.push({
      id: candidate.id,
      nameFa: candidate.nameFa || candidate.name || '',
      nameEn: candidate.nameEn || '',
      category: candidate.category || '',
      categoryFa: candidate.categoryFa || '',
      equivGrams,
      kcal,
      protein,
      carbs,
      fat,
      kcalDelta: kcal - targetKcal,
      proteinDelta: Math.round((protein - targetProtein) * 10) / 10,
      mode: effectiveMode,
      score,
    })
  }

  return results
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
}

/* -------------------------------------------------------------------------- */
/* 2. TDEE & Macro Calculator                                                 */
/* -------------------------------------------------------------------------- */

export const ACTIVITY_LEVELS = [
  { id: 'sedentary', mult: 1.2, labelFa: 'کم‌تحرک', descFa: 'پشت‌میزنشین، بدون تمرین منظم', labelEn: 'Sedentary' },
  { id: 'light', mult: 1.375, labelFa: 'سبک', descFa: '۱ تا ۳ جلسه تمرین در هفته', labelEn: 'Light (1-3d)' },
  { id: 'moderate', mult: 1.55, labelFa: 'متوسط', descFa: '۳ تا ۵ جلسه تمرین در هفته', labelEn: 'Moderate (3-5d)' },
  { id: 'heavy', mult: 1.725, labelFa: 'زیاد', descFa: '۶ تا ۷ جلسه تمرین پرفشار', labelEn: 'Active (6-7d)' },
  { id: 'extreme', mult: 1.9, labelFa: 'حرفه‌ای', descFa: 'تمرین دو نوبته یا کار فیزیکی سنگین', labelEn: 'Very active' },
]

export const DIET_GOAL_PRESETS = [
  { id: 'cut', deltaPct: -0.18, proteinPerKg: 2.0, fatShare: 0.25, labelFa: 'کاهش چربی (کات)', labelEn: 'Fat loss (Cut)' },
  { id: 'recomp', deltaPct: -0.05, proteinPerKg: 2.0, fatShare: 0.27, labelFa: 'تثبیت و فرم‌دهی', labelEn: 'Recomp' },
  { id: 'maintain', deltaPct: 0, proteinPerKg: 1.8, fatShare: 0.28, labelFa: 'نگهداری وزن', labelEn: 'Maintain' },
  { id: 'bulk', deltaPct: 0.12, proteinPerKg: 1.8, fatShare: 0.25, labelFa: 'افزایش حجم (بالک)', labelEn: 'Muscle gain (Bulk)' },
]

export function deriveAgeFromBirthDate(birthDate, nowYear = new Date().getFullYear()) {
  if (!birthDate || typeof birthDate !== 'string') return 28
  const match = birthDate.trim().match(/^(\d{4})/)
  if (!match) return 28
  const year = Number(match[1])
  if (!Number.isFinite(year)) return 28
  // Jalali year heuristic (1300-1410)
  const age = year < 1600 ? (nowYear - 621) - year : nowYear - year
  if (age < 14 || age > 90) return 28
  return age
}

export function calculateTdeeAndMacros({
  weightKg = 75,
  heightCm = 175,
  age = 28,
  gender = 'male',
  activity = 'moderate',
  goal = 'maintain',
} = {}) {
  const safeWeight = Math.max(35, Math.min(250, Number(weightKg) || 75))
  const safeHeight = Math.max(120, Math.min(230, Number(heightCm) || 175))
  const safeAge = Math.max(14, Math.min(90, Number(age) || 28))

  const genderOffset = gender === 'female' ? -161 : gender === 'male' ? 5 : -78
  const bmr = Math.round(10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + genderOffset)

  const actObj = ACTIVITY_LEVELS.find(a => a.id === activity) || ACTIVITY_LEVELS[2]
  const goalObj = DIET_GOAL_PRESETS.find(g => g.id === goal) || DIET_GOAL_PRESETS[2]

  const tdee = Math.round(bmr * actObj.mult)
  const targetKcal = clampCalorieCeiling(Math.round(tdee * (1 + goalObj.deltaPct)))

  const rawProtein = Math.round(safeWeight * goalObj.proteinPerKg)
  const maxProteinByKcal = Math.floor((targetKcal * 0.45) / 4)
  const proteinGrams = Math.max(50, Math.min(rawProtein, maxProteinByKcal))

  const fatGrams = Math.max(35, Math.round((targetKcal * goalObj.fatShare) / 9))
  const remainingKcal = targetKcal - proteinGrams * 4 - fatGrams * 9
  const carbsGrams = Math.max(40, Math.round(remainingKcal / 4))

  return {
    bmr,
    tdee,
    targetKcal,
    proteinGrams,
    carbsGrams,
    fatGrams,
    activity: actObj.id,
    goal: goalObj.id,
  }
}

/* -------------------------------------------------------------------------- */
/* 3. Meal Prep & Timing                                                      */
/* -------------------------------------------------------------------------- */

export const DEFAULT_MEAL_TIMING = {
  breakfast: '08:00',
  lunch: '13:30',
  preWorkout: '17:00',
  postWorkout: '19:30',
  dinner: '20:30',
  snack: '16:00',
}

export const MEAL_TIMING_SLOTS = [
  { key: 'breakfast', labelFa: 'صبحانه', labelEn: 'Breakfast', accent: false },
  { key: 'lunch', labelFa: 'ناهار', labelEn: 'Lunch', accent: false },
  { key: 'preWorkout', labelFa: 'پیش از تمرین', labelEn: 'Pre-workout', accent: true },
  { key: 'postWorkout', labelFa: 'پس از تمرین', labelEn: 'Post-workout', accent: true },
  { key: 'dinner', labelFa: 'شام', labelEn: 'Dinner', accent: false },
  { key: 'snack', labelFa: 'میان‌وعده', labelEn: 'Snack', accent: false },
]

export const DEFAULT_PREP_CHECKLIST = [
  { id: 'prep_protein', text: 'پخت و تقسیم منبع پروتئین ۲ روز آینده', done: false },
  { id: 'prep_carbs', text: 'آماده‌سازی کربوهیدرات پایه (برنج / سیب‌زمینی / جو)', done: false },
  { id: 'prep_veggies', text: 'شست‌وشو و خرد کردن سبزیجات و سالاد', done: false },
  { id: 'prep_snacks', text: 'بسته‌بندی میان‌وعده‌ها و مغزیجات', done: false },
]

export function buildPrepTasksFromPlan(plan, startDayIdx = 0, daysCount = 3) {
  if (!plan?.weeklyDays) return []
  const seen = new Set()
  const tasks = []

  for (let offset = 0; offset < daysCount; offset++) {
    const dayIdx = (startDayIdx + offset) % 7
    const day = getDayRegimen(plan, dayIdx)
    const foods = extractRegimenFoods(day)
    for (const food of foods) {
      const key = food.name.trim().toLowerCase()
      if (!key || seen.has(key)) continue
      seen.add(key)
      tasks.push({
        id: `prep_plan_${tasks.length}_${Date.now()}`,
        text: food.amount ? `${food.name} (${food.amount})` : food.name,
        done: false,
      })
      if (tasks.length >= 8) return tasks
    }
  }
  return tasks
}

/* -------------------------------------------------------------------------- */
/* 4. Satiety & Digestion Log                                                 */
/* -------------------------------------------------------------------------- */

export const SATIETY_CONTEXTS = [
  { id: 'overall', labelFa: 'کل روز', labelEn: 'All day' },
  { id: 'morning', labelFa: 'صبح', labelEn: 'Morning' },
  { id: 'afternoon', labelFa: 'بعدازظهر', labelEn: 'Afternoon' },
  { id: 'evening', labelFa: 'شب', labelEn: 'Evening' },
]

function clampScale(val) {
  return Math.max(1, Math.min(5, Math.round(Number(val) || 3)))
}

export function createSatietyLog({
  date,
  hunger = 3,
  energy = 3,
  digestion = 4,
  context = 'overall',
  note = '',
} = {}) {
  const safeDate = date || new Date().toISOString().split('T')[0]
  return {
    id: `sat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    date: safeDate,
    createdAt: new Date().toISOString(),
    hunger: clampScale(hunger),
    energy: clampScale(energy),
    digestion: clampScale(digestion),
    context: SATIETY_CONTEXTS.some(c => c.id === context) ? context : 'overall',
    note: String(note || '').trim().slice(0, 160),
  }
}

export function computeSatietySummary(logs = [], recentCount = 7) {
  const valid = (Array.isArray(logs) ? logs : []).filter(Boolean).slice(0, recentCount)
  if (valid.length === 0) {
    return {
      count: 0,
      avgHunger: 0,
      avgEnergy: 0,
      avgDigestion: 0,
      status: 'empty',
      insightFa: 'هنوز ثبتی انجام نشده؛ با ثبت روزانه، پایداری رژیم شما تحلیل می‌شود.',
      insightEn: 'No entries yet. Log daily to track how sustainable your diet feels.',
    }
  }

  const avg = key => Math.round((valid.reduce((acc, item) => acc + (Number(item[key]) || 0), 0) / valid.length) * 10) / 10
  const avgHunger = avg('hunger')
  const avgEnergy = avg('energy')
  const avgDigestion = avg('digestion')

  let status = 'great'
  let insightFa = 'روند سیری، انرژی و هضم متعادل است؛ برنامهٔ فعلی پایدار به نظر می‌رسد.'
  let insightEn = 'Hunger, energy, and digestion look balanced—your current plan appears sustainable.'

  if (avgHunger >= 3.8 && avgEnergy <= 2.6) {
    status = 'adjust'
    insightFa = 'گرسنگی بالا همراه با افت انرژی دیده می‌شود؛ بهتر است کسری کالری را ملایم‌تر یا پروتئین و فیبر را بیشتر کنید.'
    insightEn = 'High hunger paired with low energy—consider easing your deficit or increasing protein and fiber.'
  } else if (avgHunger >= 3.8) {
    status = 'watch'
    insightFa = 'سطح گرسنگی بالاست؛ اضافه کردن سبزیجات پرفیبر، آب بیشتر یا تقسیم وعده‌ها می‌تواند کمک کند.'
    insightEn = 'Hunger is elevated—adding high-fiber veggies, hydration, or splitting meals can help.'
  } else if (avgDigestion <= 2.6) {
    status = 'adjust'
    insightFa = 'کیفیت هضم پایین گزارش شده؛ حجم وعده‌ها، سرعت غذا خوردن یا غذاهای نفاخ را با مربی بررسی کنید.'
    insightEn = 'Digestion comfort is low—review meal volume, eating pace, or potential trigger foods.'
  } else if (avgEnergy <= 2.6) {
    status = 'watch'
    insightFa = 'انرژی روزانه پایین است؛ زمان‌بندی کربوهیدرات حول تمرین و کیفیت خواب را بررسی کنید.'
    insightEn = 'Daily energy is low—check pre-workout carbs and sleep quality.'
  }

  return {
    count: valid.length,
    avgHunger,
    avgEnergy,
    avgDigestion,
    status,
    insightFa,
    insightEn,
  }
}

/* -------------------------------------------------------------------------- */
/* 5. Single-Meal Logging & Actual Today Nutrition                            */
/* -------------------------------------------------------------------------- */

export function computeTodayActualNutrition(dayLogs) {
  const totals = { kcal: 0, protein: 0, carbs: 0, fat: 0, itemsCount: 0 }
  if (!dayLogs || typeof dayLogs !== 'object') return totals
  for (const slot of ['breakfast', 'lunch', 'dinner', 'snack']) {
    const list = Array.isArray(dayLogs[slot]) ? dayLogs[slot] : []
    for (const item of list) {
      if (!item || item.consumed === false) continue
      totals.kcal += Number(item.kcal) || 0
      totals.protein += Number(item.protein) || 0
      totals.carbs += Number(item.carbs) || 0
      totals.fat += Number(item.fat) || 0
      totals.itemsCount += 1
    }
  }
  totals.kcal = Math.round(totals.kcal)
  totals.protein = Math.round(totals.protein)
  totals.carbs = Math.round(totals.carbs)
  totals.fat = Math.round(totals.fat)
  return totals
}

export function isMealSlotLogged(dayLogs, slotKey, slotItems = []) {
  if (!Array.isArray(slotItems) || slotItems.length === 0) return false
  const loggedList = Array.isArray(dayLogs?.[slotKey]) ? dayLogs[slotKey].filter(i => i && i.consumed !== false) : []
  if (loggedList.length === 0) return false

  return slotItems.every(item =>
    loggedList.some(
      l =>
        (item.id && l.regimenMealId === item.id) ||
        (item.name && (l.nameFa === item.name || l.name === item.name))
    )
  )
}

export function logSingleMealSlotToCalories(dayLogs, slotKey, slotItems = []) {
  const base = {
    breakfast: [...(dayLogs?.breakfast || [])],
    lunch: [...(dayLogs?.lunch || [])],
    dinner: [...(dayLogs?.dinner || [])],
    snack: [...(dayLogs?.snack || [])],
  }
  if (!base[slotKey] || !Array.isArray(slotItems) || slotItems.length === 0) {
    return { updatedLogs: base, loggedCount: 0 }
  }

  let loggedCount = 0
  for (const item of slotItems) {
    if (!item?.name) continue
    const existingIdx = base[slotKey].findIndex(
      l =>
        (item.id && l.regimenMealId === item.id) ||
        (l.nameFa === item.name || l.name === item.name)
    )
    if (existingIdx >= 0) {
      if (base[slotKey][existingIdx].consumed === false) {
        base[slotKey][existingIdx] = { ...base[slotKey][existingIdx], consumed: true }
        loggedCount += 1
      }
      continue
    }
    base[slotKey].push({
      id: `diet_${item.id || Date.now()}_${loggedCount}`,
      regimenMealId: item.id,
      nameFa: item.name,
      name: item.name,
      amount: 1,
      unit: 'portion',
      unitFa: item.amount || 'وعده',
      grams: 100,
      kcal: Number(item.kcal) || 0,
      protein: Number(item.protein) || 0,
      carbs: Number(item.carbs) || 0,
      fat: Number(item.fat) || 0,
      fromRegimen: true,
      consumed: true,
    })
    loggedCount += 1
  }

  return { updatedLogs: base, loggedCount }
}

/* -------------------------------------------------------------------------- */
/* 6. Smart Grocery List                                                      */
/* -------------------------------------------------------------------------- */

export const GROCERY_CATEGORIES = [
  { id: 'protein', labelFa: 'پروتئین و گوشت', labelEn: 'Protein' },
  { id: 'carbs', labelFa: 'غلات و کربوهیدرات', labelEn: 'Grains & carbs' },
  { id: 'dairy', labelFa: 'لبنیات', labelEn: 'Dairy' },
  { id: 'produce', labelFa: 'سبزیجات و میوه', labelEn: 'Produce' },
  { id: 'other', labelFa: 'مغزیجات و سایر', labelEn: 'Nuts & pantry' },
]

function classifyGroceryItem(name = '') {
  const n = name.toLowerCase()
  if (/مرغ|بوقلمون|ماهی|سالمون|قزل|تن|میگو|گوشت|گوساله|استیک|تخم|سفیده|پروتئین|وی|توفو|سیتان|تمپه|کباب|جوجه/.test(n)) {
    return 'protein'
  }
  if (/شیر|ماست|پنیر|دوغ|کره/.test(n)) {
    return 'dairy'
  }
  if (/برنج|کته|نان|سنگک|تست|جو|اوتمیل|سیب‌زمینی|سیب زمینی|ماکارونی|عدس|لوبیا|نخود|کینوا|پنکیک/.test(n)) {
    return 'carbs'
  }
  if (/سالاد|سبزی|بروکلی|اسفناج|گوجه|خیار|کاهو|کرفس|قارچ|سیب|موز|هندوانه|توت|آووکادو|خرما|لیمو/.test(n)) {
    return 'produce'
  }
  return 'other'
}

export function buildGroceryListFromPlan(plan, { startDayIdx = 0, daysCount = 7 } = {}) {
  if (!plan?.weeklyDays) return []
  const map = new Map()
  const safeDays = Math.max(1, Math.min(7, Number(daysCount) || 7))

  for (let offset = 0; offset < safeDays; offset++) {
    const dayIdx = (startDayIdx + offset) % 7
    const day = getDayRegimen(plan, dayIdx)
    const foods = extractRegimenFoods(day)
    for (const food of foods) {
      const norm = food.name.trim().toLowerCase()
      if (!norm) continue
      const existing = map.get(norm)
      if (existing) {
        existing.count += 1
      } else {
        map.set(norm, {
          id: `groc_${norm.replace(/\s+/g, '_').slice(0, 32)}`,
          name: food.name.trim(),
          amount: food.amount || '',
          count: 1,
          category: classifyGroceryItem(food.name),
        })
      }
    }
  }

  return GROCERY_CATEGORIES.map(cat => ({
    ...cat,
    items: Array.from(map.values()).filter(i => i.category === cat.id),
  })).filter(group => group.items.length > 0)
}

export function formatGroceryListText(groups = [], { isFa = true, checkedIds = [] } = {}) {
  const checkedSet = new Set(checkedIds)
  const lines = [t("Diet plan grocery list:")]
  for (const group of groups) {
    const pending = group.items.filter(i => !checkedSet.has(i.id))
    if (pending.length === 0) continue
    lines.push('')
    lines.push(`${isFa ? group.labelFa : group.labelEn}:`)
    for (const item of pending) {
      const qty = item.count > 1 ? ` ×${item.count}` : ''
      const amt = item.amount ? ` (${item.amount})` : ''
      lines.push(`- ${item.name}${amt}${qty}`)
    }
  }
  return lines.join('\n')
}

/* -------------------------------------------------------------------------- */
/* 7. Weekly Calorie Banking (Event / Refeed Planner)                         */
/* -------------------------------------------------------------------------- */

const BANKING_MIN_KCAL = 1200

export function calculateCalorieBanking(plan, { eventDayIdx = 6, extraKcal = 500 } = {}) {
  const safeEventIdx = Math.max(0, Math.min(6, Number(eventDayIdx) || 0))
  const safeExtra = Math.max(100, Math.min(1500, Math.round(Number(extraKcal) || 500)))

  const currentDays = WEEK_DAYS_FA.map(d => {
    const reg = plan ? getDayRegimen(plan, d.idx) : null
    return {
      idx: d.idx,
      dayName: d.name,
      currentKcal: Math.max(BANKING_MIN_KCAL, Number(reg?.targetKcal) || 2000),
    }
  })

  const otherDays = currentDays.filter(d => d.idx !== safeEventIdx)
  const rawDeduction = Math.round(safeExtra / otherDays.length)

  let totalDeducted = 0
  const adjustedOthers = new Map()
  for (const d of otherDays) {
    const nextKcal = Math.max(BANKING_MIN_KCAL, d.currentKcal - rawDeduction)
    const actualDed = d.currentKcal - nextKcal
    totalDeducted += actualDed
    adjustedOthers.set(d.idx, nextKcal)
  }

  const days = currentDays.map(d => {
    if (d.idx === safeEventIdx) {
      const nextKcal = clampCalorieCeiling(d.currentKcal + totalDeducted)
      return { ...d, nextKcal, delta: nextKcal - d.currentKcal, isEvent: true }
    }
    const nextKcal = adjustedOthers.get(d.idx) ?? d.currentKcal
    return { ...d, nextKcal, delta: nextKcal - d.currentKcal, isEvent: false }
  })

  const weeklyBefore = currentDays.reduce((s, d) => s + d.currentKcal, 0)
  const weeklyAfter = days.reduce((s, d) => s + d.nextKcal, 0)

  return {
    days,
    eventDayIdx: safeEventIdx,
    actualExtra: totalDeducted,
    weeklyBefore,
    weeklyAfter,
  }
}
