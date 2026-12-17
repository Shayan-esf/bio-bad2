/**
 * Cross-module nutrition aggregator, guardrails, and analytics for Calorie Counter.
 * Reads from Diet Restrictions, Supplements/Medications, Caffeine, Hydration,
 * Fasting, and GLP-1 slices without mutating source pages.
 */
import { DIETARY_RESTRICTIONS } from '@domains/coaching/features/nutrition-prescriptions/constants/dietary-restrictions.js'
import { getCaffeineDayLog, DEFAULT_CAFFEINE_DRINKS } from '@domains/nutrition/lib/caffeine/caffeine.js'
import { localIntake, localReminders } from '@domains/nutrition/lib/medication/local-routine.js'
import { resolveDoseNutrients } from '@domains/nutrition/lib/medication/inventory.js'
import { normalizeFasting, fastingWindow, fastingEnabled } from '@domains/nutrition/lib/fasting/fasting.js'
import { calculateDayTotals } from './calorie-model.js'

export const DEFAULT_SYNC_PREFS = {
  supplements: true,
  caffeine: true,
  restrictions: true,
  fasting: true,
  glp1: true,
  hydration: true,
}

export const MEAL_CONTEXT_TAGS = [
  { id: 'home', labelFa: 'خانگی', icon: 'home', tone: 'emerald' },
  { id: 'post_workout', labelFa: 'بعد تمرین', icon: 'dumbbell', tone: 'sky' },
  { id: 'party', labelFa: 'مهمانی', icon: 'sparkles', tone: 'purple' },
  { id: 'restaurant', labelFa: 'رستوران', icon: 'utensils', tone: 'amber' },
  { id: 'stress', labelFa: 'استرس', icon: 'bolt', tone: 'rose' },
  { id: 'quick', labelFa: 'سریع', icon: 'clock', tone: 'slate' },
]

// Default nutrition estimates for caloric caffeine drinks when the entry doesn't carry explicit macros
export const CAFFEINE_DRINK_NUTRITION = {
  latte: { kcal: 120, protein: 6, carbs: 10, fat: 6, sugar: 9, labelFa: 'لاته / کاپوچینو (شیر استاندارد)' },
  energy: { kcal: 112, protein: 0, carbs: 27, fat: 0, sugar: 27, labelFa: 'نوشیدنی انرژی‌زا' },
  cola: { kcal: 139, protein: 0, carbs: 35, fat: 0, sugar: 35, labelFa: 'نوشابه کولا' },
  dark_chocolate: { kcal: 170, protein: 2.2, carbs: 13, fat: 12, sugar: 7, fiber: 3.1, labelFa: 'شکلات تلخ (۳۰ گرم)' },
  pre_workout: { kcal: 15, protein: 0, carbs: 3, fat: 0, sugar: 0, labelFa: 'مکمل قبل تمرین' },
}

const ALLERGY_TO_RESTRICTION_MAP = {
  dairy: { id: 'lactose', label: 'حساسیت به لبنیات/لاکتوز', avoidKeywords: ['شیر', 'ماست', 'پنیر', 'دوغ', 'خامه', 'کره', 'کشک', 'بستنی'] },
  gluten: { id: 'celiac', label: 'حساسیت به گلوتن', avoidKeywords: ['نان', 'گندم', 'جو', 'ماکارونی', 'پاستا', 'آرد', 'بیسکویت', 'کیک', 'سنگک', 'بربری', 'لواش'] },
  nuts: { id: 'nuts', label: 'حساسیت به مغزها', avoidKeywords: ['بادام', 'گردو', 'پسته', 'فندق', 'بادام‌زمینی', 'بادام زمینی', 'کره بادام', 'ارده'] },
  seafood: { id: 'seafood', label: 'حساسیت به غذاهای دریایی', avoidKeywords: ['ماهی', 'میگو', 'تن ماهی', 'سالمون', 'قزل‌آلا', 'قزل آلا', 'لابستر'] },
  egg: { id: 'egg', label: 'حساسیت به تخم‌مرغ', avoidKeywords: ['تخم‌مرغ', 'تخم مرغ', 'نیمرو', 'املت', 'سفیده', 'زرده'] },
  soy: { id: 'soy', label: 'حساسیت به سویا', avoidKeywords: ['سویا', 'توفو', 'شیر سویا'] },
}

const normalizeFa = value => String(value || '')
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[\u200c\u200dـ]+/g, ' ')
  .trim()

/**
 * Resolve active dietary restrictions & allergies from Diet Plan, Companion Profile, and User Profile.
 */
export function resolveActiveDietaryRestrictions(S = {}) {
  const resultMap = new Map()
  const addById = (rawId) => {
    const id = String(rawId || '').trim().toLowerCase()
    if (!id || id === 'none') return
    const fromCatalog = DIETARY_RESTRICTIONS.find(r => r.id === id)
    if (fromCatalog) {
      resultMap.set(fromCatalog.id, {
        id: fromCatalog.id,
        label: fromCatalog.label,
        icon: fromCatalog.icon || '⚠️',
        avoidKeywords: fromCatalog.avoidKeywords || [],
        source: 'diet',
      })
      return
    }
    const fromAllergy = ALLERGY_TO_RESTRICTION_MAP[id]
    if (fromAllergy && !resultMap.has(fromAllergy.id)) {
      resultMap.set(fromAllergy.id, {
        id: fromAllergy.id,
        label: fromAllergy.label,
        icon: '🚫',
        avoidKeywords: fromAllergy.avoidKeywords,
        source: 'allergy',
      })
    }
  }

  // 1. Active Diet Plan restrictions
  const activePlanId = S?.dietPlan?.activePlanId
  const plans = Array.isArray(S?.dietPlan?.plans) ? S.dietPlan.plans : []
  const activePlan = plans.find(p => p.id === activePlanId) || plans[0]
  const planRestrictions = [
    ...(Array.isArray(activePlan?.restrictions) ? activePlan.restrictions : []),
    ...(Array.isArray(activePlan?.dietaryRestrictions) ? activePlan.dietaryRestrictions : []),
    ...(activePlan?.dietStyle ? [activePlan.dietStyle] : []),
  ]
  for (const r of planRestrictions) addById(r)

  // 2. Companion / profile allergies & diet style
  const companion = S?.companion || S?.onboarding || {}
  const profileAllergies = [
    ...(Array.isArray(companion?.allergies) ? companion.allergies : []),
    ...(Array.isArray(companion?.foodAllergies) ? companion.foodAllergies : []),
    ...(Array.isArray(S?.profile?.allergies) ? S.profile.allergies : []),
    ...(Array.isArray(S?.calories?.profile?.allergies) ? S.calories.profile.allergies : []),
  ]
  for (const a of profileAllergies) addById(a)

  if (companion?.dietStyle) addById(companion.dietStyle)
  if (S?.calories?.goals?.macroSplit === 'keto') addById('keto')
  if (S?.calories?.goals?.macroSplit === 'lowCarb') addById('low_carb')

  return [...resultMap.values()]
}

/**
 * Checks if a food item name conflicts with any active dietary restriction.
 */
export function checkFoodConflicts(foodOrName, restrictions = []) {
  if (!Array.isArray(restrictions) || restrictions.length === 0) return []
  const rawName = typeof foodOrName === 'string'
    ? foodOrName
    : `${foodOrName?.nameFa || ''} ${foodOrName?.name || ''} ${foodOrName?.categoryFa || ''}`
  const norm = normalizeFa(rawName)
  if (!norm) return []

  const conflicts = []
  for (const r of restrictions) {
    const keywords = Array.isArray(r.avoidKeywords) ? r.avoidKeywords : []
    const matchedKeyword = keywords.find(kw => norm.includes(normalizeFa(kw)))
    if (matchedKeyword) {
      conflicts.push({
        restrictionId: r.id,
        label: r.label,
        matchedKeyword,
      })
    }
  }
  return conflicts
}

function estimateSupplementMacros(name, doseNutrients) {
  const norm = normalizeFa(name)
  const isGainer = /(?:گینر|gainer|مس)/u.test(norm)
  const isOmega = /(?:امگا|omega|روغن ماهی|fish oil)/u.test(norm)
  const isBcaa = /(?:bcaa|eaa|آمینو|amino)/u.test(norm)
  const isCasein = /(?:کازئین|کازین|casein)/u.test(norm)
  const isIsolate = /(?:ایزوله|isolate)/u.test(norm)

  if (isGainer) {
    const protein = doseNutrients?.proteinGrams || 25
    const carbs = 75
    const fat = 4
    return {
      kcal: Math.round(protein * 4 + carbs * 4 + fat * 9),
      protein,
      carbs,
      fat,
      creatine: doseNutrients?.creatineGrams || 0,
    }
  }
  if (doseNutrients?.proteinGrams > 0) {
    const protein = doseNutrients.proteinGrams
    const carbs = isIsolate ? 1 : isCasein ? 4 : 3
    const fat = isIsolate ? 0.5 : 2
    return {
      kcal: Math.round(protein * 4 + carbs * 4 + fat * 9),
      protein,
      carbs,
      fat,
      creatine: doseNutrients.creatineGrams || 0,
    }
  }
  if (isOmega) {
    return { kcal: 15, protein: 0, carbs: 0, fat: 1.5, creatine: 0 }
  }
  if (isBcaa) {
    return { kcal: 25, protein: 6, carbs: 0, fat: 0, creatine: 0 }
  }
  if (doseNutrients?.creatineGrams > 0) {
    return { kcal: 0, protein: 0, carbs: 0, fat: 0, creatine: doseNutrients.creatineGrams }
  }
  return null
}

/**
 * Extracts nutrition inputs from Medication/Supplement daily intake for `selectedDate`,
 * deduplicating against already-logged meals on that date.
 */
export function extractSupplementNutritionInputs(selectedDate, S = {}, currentDayLogs = {}, customIntakeRows = null) {
  const intakeRows = Array.isArray(customIntakeRows) ? customIntakeRows : localIntake(selectedDate)
  const existingNames = new Set()
  for (const slot of ['breakfast', 'lunch', 'dinner', 'snack']) {
    for (const item of currentDayLogs?.[slot] || []) {
      const n = normalizeFa(item?.nameFa || item?.name)
      if (n) existingNames.add(n)
    }
  }

  const items = []
  let totalCreatineGrams = 0

  for (const row of intakeRows) {
    if (!row?.name) continue
    const resolved = resolveDoseNutrients(row)
    const macros = estimateSupplementMacros(row.name, resolved)
    if (!macros) continue

    if (macros.creatine > 0) totalCreatineGrams += macros.creatine
    if (macros.kcal <= 0 && macros.protein <= 0) continue

    const normName = normalizeFa(row.name)
    const isDuplicate = [...existingNames].some(
      ex => ex.includes(normName) || normName.includes(ex)
    )

    items.push({
      syncId: `supp_${selectedDate}_${row.id || normName}`,
      source: 'supplement',
      sourceLabelFa: 'مکمل',
      nameFa: row.name,
      kcal: macros.kcal,
      protein: macros.protein,
      carbs: macros.carbs,
      fat: macros.fat,
      fiber: 0,
      sugar: 0,
      sodium: 0,
      isDuplicate,
    })
  }

  return { items, totalCreatineGrams }
}

/**
 * Extracts medication meal-timing reminders from active local reminders.
 */
export function extractMedicationMealHints(customReminders = null) {
  const reminders = Array.isArray(customReminders) ? customReminders : localReminders()
  const hints = []
  for (const row of reminders) {
    if (!row || row.active === false) continue
    const norm = normalizeFa(row.name)
    if (/(?:ویتامین d|vitamin d|امگا|omega|ویتامین e|ویتامین k|ویتامین a|کوکیوتن|coq10)/u.test(norm)) {
      hints.push({
        id: row.id,
        name: row.name,
        slotHint: 'lunch',
        textFa: `«${row.name}» محلول در چربی است؛ همراه با وعده اصلی مصرف شود.`,
      })
    } else if (/(?:لووتیروکسین|levothyroxine|آهن|iron|زینک|zinc)/u.test(norm)) {
      hints.push({
        id: row.id,
        name: row.name,
        slotHint: 'breakfast',
        textFa: `«${row.name}» جذب بهتری با فاصله از چای، قهوه و لبنیات دارد (و آهن با ویتامین C بهتر جذب می‌شود).`,
      })
    } else if (/(?:کلسیم|calcium)/u.test(norm)) {
      hints.push({
        id: row.id,
        name: row.name,
        slotHint: 'dinner',
        textFa: `«${row.name}» را با فاصله از مکمل آهن یا زینک و همراه غذا مصرف کنید.`,
      })
    } else if (/(?:منیزیم|magnesium)/u.test(norm)) {
      hints.push({
        id: row.id,
        name: row.name,
        slotHint: 'dinner',
        textFa: `«${row.name}» در وعدهٔ عصر یا شب به ریکاوری و کیفیت خواب کمک می‌کند.`,
      })
    } else if (/(?:کراتین|creatine)/u.test(norm)) {
      hints.push({
        id: row.id,
        name: row.name,
        slotHint: 'lunch',
        textFa: `«${row.name}» همراه وعدهٔ غذایی و با آب کافی جذب و تحمل بهتری دارد.`,
      })
    }
  }
  return hints.slice(0, 3)
}

/**
 * Extracts hidden calories & macros from Caffeine logs for `selectedDate`.
 */
export function extractCaffeineNutritionInputs(S = {}, selectedDate) {
  const dayLog = getCaffeineDayLog(S, selectedDate)
  const entries = Array.isArray(dayLog?.entries) ? dayLog.entries : []
  const items = []
  let totalCaffeineMg = 0

  for (const entry of entries) {
    const mg = Number(entry?.mg || 0)
    totalCaffeineMg += mg

    // Explicit macros on entry take priority, otherwise lookup by drinkId/kind
    const preset = CAFFEINE_DRINK_NUTRITION[entry?.drinkId]
      || (entry?.kind === 'energy' ? CAFFEINE_DRINK_NUTRITION.energy : null)
      || (entry?.kind === 'soda' ? CAFFEINE_DRINK_NUTRITION.cola : null)
      || (entry?.kind === 'pre_workout' ? CAFFEINE_DRINK_NUTRITION.pre_workout : null)

    const kcal = entry?.kcal != null ? Number(entry.kcal) : (preset?.kcal || 0)
    const protein = entry?.protein != null ? Number(entry.protein) : (preset?.protein || 0)
    const carbs = entry?.carbs != null ? Number(entry.carbs) : (preset?.carbs || 0)
    const fat = entry?.fat != null ? Number(entry.fat) : (preset?.fat || 0)
    const sugar = entry?.sugar != null ? Number(entry.sugar) : (preset?.sugar || 0)
    const fiber = entry?.fiber != null ? Number(entry.fiber) : (preset?.fiber || 0)

    if (kcal <= 0 && protein <= 0 && carbs <= 0) continue

    const drinkMeta = DEFAULT_CAFFEINE_DRINKS.find(d => d.id === entry?.drinkId)
    items.push({
      syncId: `caff_${selectedDate}_${entry.id || entry.time || items.length}`,
      source: 'caffeine',
      sourceLabelFa: 'کافئین',
      nameFa: entry?.name || drinkMeta?.name || preset?.labelFa || 'نوشیدنی کافئینی',
      kcal: Math.round(kcal),
      protein: Number(protein.toFixed(1)),
      carbs: Number(carbs.toFixed(1)),
      fat: Number(fat.toFixed(1)),
      fiber: Number(fiber.toFixed(1)),
      sugar: Number(sugar.toFixed(1)),
      sodium: 0,
      isDuplicate: false,
    })
  }

  return { items, totalCaffeineMg }
}

/**
 * Extracts hydration smart-supplement inputs and computes reverse hydration recommendation.
 */
export function extractHydrationSync(
  S = {},
  selectedDate,
  dayTotals = {},
  { totalCreatineGrams = 0, totalCaffeineMg = 0, workoutBurnSummary = null } = {}
) {
  const hydrationDay = S?.hydration?.[selectedDate] || {}
  const loggedSupps = Array.isArray(hydrationDay?.supplements) ? hydrationDay.supplements : []
  const items = []

  if (loggedSupps.includes('bcaa_eaa')) {
    items.push({
      syncId: `hyd_${selectedDate}_bcaa_eaa`,
      source: 'hydration',
      sourceLabelFa: 'آبرسانی',
      nameFa: 'آمینو BCAA / EAA حین تمرین',
      kcal: 25,
      protein: 6,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
      sodium: 0,
      isDuplicate: false,
    })
  }

  // Reverse hydration feedback based on today's nutrition & METs workout burn
  let extraWaterMl = 0
  let workoutExtraWaterMl = 0
  const reasons = []

  const netActiveKcal = Number(workoutBurnSummary?.netActiveKcal) || 0
  const avgMet = Number(workoutBurnSummary?.effectiveAvgMet) || 0
  if (netActiveKcal > 0) {
    const intensityFactor = avgMet >= 5.0 ? 1.15 : avgMet >= 4.0 ? 1.05 : 1.0
    const rawMl = netActiveKcal * 1.6 * intensityFactor
    workoutExtraWaterMl = Math.min(1500, Math.max(250, Math.round(rawMl / 50) * 50))
    extraWaterMl += workoutExtraWaterMl
    reasons.push(avgMet >= 4.5 ? 'تمرین سنگین امروز (METs)' : 'تمرین فعال امروز (METs)')
  }

  if ((dayTotals?.protein || 0) >= 140) {
    extraWaterMl += 300
    reasons.push('پروتئین بالا')
  }
  if (totalCreatineGrams >= 3) {
    extraWaterMl += 400
    reasons.push('مصرف کراتین')
  }
  if ((dayTotals?.sodium || 0) >= 2300) {
    extraWaterMl += 300
    reasons.push('سدیم بالا')
  }
  if (totalCaffeineMg >= 250) {
    extraWaterMl += 250
    reasons.push('کافئین بالا')
  }

  return {
    items,
    extraWaterMl,
    workoutExtraWaterMl,
    reasons,
  }
}

/**
 * Resolves GLP-1 protocol guardrails (protein floor & minimum safe kcal warning).
 */
export function resolveGlp1Guardrails(S = {}, dayTotals = {}, profile = {}) {
  const protocol = S?.glp1?.protocol
  const active = Boolean(protocol?.enabled || protocol?.drugId)
  if (!active) return null

  const weightKg = Number(profile?.weightKg || S?.bodyweight?.at(-1)?.w || 75)
  const proteinFloorG = Number(protocol?.dailyProteinGoalG) || Math.round(weightKg * 1.4)
  const minSafeKcal = profile?.sex === 'female' ? 1100 : 1300
  const isUnderEating = (dayTotals?.kcal || 0) > 0 && (dayTotals?.kcal || 0) < minSafeKcal
  const proteinGapG = Math.max(0, Math.round(proteinFloorG - (dayTotals?.protein || 0)))

  return {
    active: true,
    proteinFloorG,
    minSafeKcal,
    isUnderEating,
    proteinGapG,
  }
}

/**
 * Resolves current Fasting window status for Calorie Counter banner & fast-break guard.
 */
export function resolveFastingStatus(S = {}, user = null, now = Date.now()) {
  if (!fastingEnabled(S, user)) return null
  const state = normalizeFasting(S?.fasting)
  const win = fastingWindow(state, now)
  const isFasting = Boolean(win?.startMs && state.isFasting)
  const remainingMs = isFasting ? Math.max(0, (win.targetEndMs || 0) - now) : 0
  const elapsedMs = isFasting ? Math.max(0, now - (win.startMs || now)) : 0
  return {
    enabled: true,
    protocol: state.protocol,
    isFasting,
    remainingMs,
    elapsedMs,
    remainingHours: Math.floor(remainingMs / 3600000),
    remainingMins: Math.floor((remainingMs % 3600000) / 60000),
  }
}

/**
 * Weekly Calorie Banking: 7-day cumulative target vs consumed budget & soft daily adjustment.
 */
export function calculateWeeklyBanking(days = {}, dailyTargetKcal = 2000, selectedDate, workoutBurnByDate = {}) {
  const target = Math.max(800, Number(dailyTargetKcal) || 2000)
  const baseWeeklyBudget = target * 7
  const base = new Date((selectedDate || new Date().toISOString().slice(0, 10)) + 'T12:00:00')
  // Persian week starts Saturday (getDay() === 6 => index 0)
  const dayIndex = (base.getDay() + 1) % 7
  const daysElapsed = dayIndex + 1
  const daysRemaining = Math.max(0, 7 - daysElapsed)

  let consumedThisWeek = 0
  let burnedThisWeek = 0
  let loggedDays = 0
  for (let i = 0; i <= dayIndex; i++) {
    const d = new Date(base)
    d.setDate(base.getDate() - (dayIndex - i))
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const totals = calculateDayTotals(days?.[iso] || {})
    if (totals.kcal > 0) loggedDays += 1
    consumedThisWeek += totals.kcal
    burnedThisWeek += Math.max(0, Number(workoutBurnByDate?.[iso]?.netActiveKcal) || 0)
  }

  burnedThisWeek = Math.round(burnedThisWeek)
  const weeklyBudget = baseWeeklyBudget + burnedThisWeek
  const expectedSoFar = target * daysElapsed + burnedThisWeek
  const deltaSoFar = Math.round(consumedThisWeek - expectedSoFar) // positive = over, negative = banked
  const remainingWeeklyBudget = Math.max(0, Math.round(weeklyBudget - consumedThisWeek))
  const adjustedDailyTarget = daysRemaining > 0
    ? Math.max(1000, Math.round(remainingWeeklyBudget / daysRemaining))
    : target

  return {
    weeklyBudget,
    baseWeeklyBudget,
    burnedThisWeek,
    consumedThisWeek: Math.round(consumedThisWeek),
    remainingWeeklyBudget,
    deltaSoFar,
    daysElapsed,
    daysRemaining,
    loggedDays,
    adjustedDailyTarget,
  }
}

/**
 * Protein Pacing: evaluates how evenly protein is distributed across meal slots (ideal 20-45g per meal).
 */
export function calculateProteinPacing(bySlot = {}, totalProtein = 0) {
  const slots = ['breakfast', 'lunch', 'dinner', 'snack']
  const distribution = slots.map(slot => ({
    slot,
    grams: Math.round(bySlot?.[slot]?.protein || 0),
  }))

  const activeMeals = distribution.filter(d => d.grams >= 15)
  const optimalMeals = distribution.filter(d => d.grams >= 20 && d.grams <= 45)
  const maxMeal = Math.max(...distribution.map(d => d.grams), 0)

  if (totalProtein < 20) {
    return {
      score: 0,
      status: 'low',
      labelFa: 'هنوز پروتئین کافی ثبت نشده',
      distribution,
      activeMealCount: activeMeals.length,
    }
  }

  let score = Math.min(100, optimalMeals.length * 30 + (activeMeals.length >= 3 ? 15 : 0))
  if (maxMeal > totalProtein * 0.65 && totalProtein >= 60) {
    score = Math.max(25, score - 25)
  }

  const status = score >= 75 ? 'optimal' : score >= 45 ? 'fair' : 'skewed'
  const labelFa = status === 'optimal'
    ? 'توزیع پروتئین عالی برای سنتز عضله'
    : status === 'fair'
      ? 'توزیع متوسط؛ یک وعده پروتئینی دیگر اضافه کنید'
      : 'پروتئین در یک وعده متمرکز شده؛ بین وعده‌ها پخش کنید'

  return {
    score,
    status,
    labelFa,
    distribution,
    activeMealCount: activeMeals.length,
  }
}

/** Combine meal totals with enabled, non-duplicate synced nutrition. */
export function combineCalorieDayTotals(baseDayTotals, syncedInputs) {
  const active = syncedInputs.filter(item => !item.excluded)
  if (!active.length) return baseDayTotals
  const fields = ['kcal', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodium']
  const extra = Object.fromEntries(fields.map(field => [field, active.reduce((sum, item) => sum + (Number(item[field]) || 0), 0)]))
  const result = { ...baseDayTotals, syncedExtra: extra }
  for (const field of fields) {
    const value = (baseDayTotals[field] || 0) + extra[field]
    result[field] = field === 'fiber' || field === 'sugar' ? Math.round(value * 10) / 10 : Math.round(value)
  }
  return result
}

export function calorieGoalsForDay(goals, hasWorkout) {
  const bonus = hasWorkout && goals?.trainingDayCycling && Number(goals?.trainingDayBonusKcal) > 0
    ? Math.round(Number(goals.trainingDayBonusKcal)) : 0
  if (!bonus) return goals
  return { ...goals, baseTargetKcal: goals.targetKcal, targetKcal: (goals.targetKcal || 2000) + bonus,
    carbsGrams: (goals.carbsGrams || 250) + Math.round(bonus / 4), appliedTrainingBonusKcal: bonus }
}
