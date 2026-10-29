/**
 * Weekly Diet & Nutrition Regimen Service
 * Logic for managing 7-day meal plans and syncing targets/meals with Calorie Counter.
 */
import { SATURDAY, weekDayOffset, todayISO } from '@shared/lib/i18n/format.js'

export const WEEK_DAYS_FA = [
  { idx: 0, key: 'sat', name: 'شنبه' },
  { idx: 1, key: 'sun', name: 'یکشنبه' },
  { idx: 2, key: 'mon', name: 'دوشنبه' },
  { idx: 3, key: 'tue', name: 'سه‌شنبه' },
  { idx: 4, key: 'wed', name: 'چهارشنبه' },
  { idx: 5, key: 'thu', name: 'پنج‌شنبه' },
  { idx: 6, key: 'fri', name: 'جمعه' },
]

export const DEFAULT_DIET_PLAN = {
  id: 'plan_default',
  title: 'رژیم افزایش حجم عضلانی خالص و هایپرتروفی',
  author: 'مربی (استاد شایان)',
  authorRole: 'coach',
  createdAt: '2026-10-17',
  updatedAt: '2026-10-17',
  notes: 'نوشیدن آب حداقل ۳ لیتر، رعایت فاصله وعده قبل تمرین با شروع جلسه.',
  dietaryRestrictions: ['none'],
  weeklyDays: {
    0: {
      dayName: 'شنبه',
      isRestDay: false,
      targetKcal: 2650,
      proteinGrams: 175,
      carbsGrams: 285,
      fatGrams: 65,
      coachNotes: 'روز پرفشار سینه و جلوبازو؛ کربوهیدرات وعده ناهار کامل مصرف شود.',
      meals: {
        breakfast: [
          { id: 'm1', name: 'جو دوسر پرک با شیر و عسل', amount: '۷۰ گرم', kcal: 320, protein: 12, carbs: 54, fat: 6 },
          { id: 'm2', name: 'تخم‌مرغ آب‌پز کامل', amount: '۳ عدد', kcal: 210, protein: 18, carbs: 2, fat: 14 },
        ],
        lunch: [
          { id: 'm3', name: 'سینه مرغ گریل شده', amount: '۲۰۰ گرم', kcal: 330, protein: 62, carbs: 0, fat: 7 },
          { id: 'm4', name: 'برنج کته قهوه‌ای یا سفید', amount: '۲۰۰ گرم', kcal: 260, protein: 6, carbs: 56, fat: 2 },
        ],
        dinner: [
          { id: 'm5', name: 'فیله قزل‌آلا یا سالمون تنوری', amount: '۱۸۰ گرم', kcal: 340, protein: 38, carbs: 0, fat: 20 },
          { id: 'm6', name: 'سیب‌زمینی پخته با سبزیجات بخارپز', amount: '۲۰۰ گرم', kcal: 190, protein: 4, carbs: 42, fat: 1 },
        ],
        snack: [
          { id: 'm7', name: 'شیک پروتئین وی + سیب قرمز', amount: '۱ اسکوپ', kcal: 220, protein: 25, carbs: 24, fat: 2 },
          { id: 'm8', name: 'مغز بادام درختی خام', amount: '۳۰ گرم', kcal: 170, protein: 6, carbs: 6, fat: 14 },
        ],
      },
    },
    1: {
      dayName: 'یکشنبه',
      isRestDay: false,
      targetKcal: 2600,
      proteinGrams: 170,
      carbsGrams: 280,
      fatGrams: 64,
      coachNotes: 'روز زیربغل و پشت بازو؛ هیدراتاسیون بین وعده‌ها رعایت شود.',
      meals: {
        breakfast: [
          { id: 'm9', name: 'املت اسفناج و سفیده تخم‌مرغ با نان سنگک', amount: '۱ بشقاب', kcal: 340, protein: 24, carbs: 32, fat: 11 },
        ],
        lunch: [
          { id: 'm10', name: 'چلو جوجه‌کباب با فیله مرغ بدون چربی', amount: '۱ سیخ', kcal: 580, protein: 55, carbs: 60, fat: 12 },
        ],
        dinner: [
          { id: 'm11', name: 'خوراک لوبیا چیتی با قارچ و لیموترش', amount: '۱ کاسه', kcal: 350, protein: 20, carbs: 58, fat: 4 },
        ],
        snack: [
          { id: 'm12', name: 'ماست یونانی با توت‌فرنگی یا موز', amount: '۱۵۰ گرم', kcal: 160, protein: 15, carbs: 18, fat: 2 },
        ],
      },
    },
    2: {
      dayName: 'دوشنبه',
      isRestDay: false,
      targetKcal: 2750,
      proteinGrams: 180,
      carbsGrams: 300,
      fatGrams: 68,
      coachNotes: 'روز سنگین پا؛ سوخت‌رسانی کربوهیدرات قبل از تمرین ضروری است.',
      meals: {
        breakfast: [
          { id: 'm13', name: 'پنکیک پروتئینی جو دوسر و موز', amount: '۲ عدد', kcal: 380, protein: 26, carbs: 52, fat: 6 },
        ],
        lunch: [
          { id: 'm14', name: 'استیک فیله گوساله کم‌چرب + برنج', amount: '۲۰۰ گرم', kcal: 620, protein: 58, carbs: 55, fat: 16 },
        ],
        dinner: [
          { id: 'm15', name: 'سینه بوقلمون با پوره سیب‌زمینی', amount: '۱۸۰ گرم', kcal: 390, protein: 44, carbs: 38, fat: 5 },
        ],
        snack: [
          { id: 'm16', name: 'خرما و ارده کنجد + دانه چیا', amount: '۳ عدد', kcal: 230, protein: 5, carbs: 34, fat: 8 },
        ],
      },
    },
    3: {
      dayName: 'سه‌شنبه',
      isRestDay: true,
      targetKcal: 2300,
      proteinGrams: 165,
      carbsGrams: 220,
      fatGrams: 60,
      coachNotes: 'روز استراحت و ریکاوری فعال؛ کاهش مختصر کربوهیدرات.',
      meals: {
        breakfast: [
          { id: 'm17', name: 'نان جو با پنیر کم‌چرب و گردو', amount: '۲ لقمه', kcal: 290, protein: 16, carbs: 28, fat: 13 },
        ],
        lunch: [
          { id: 'm18', name: 'ماهی تیلاپیا یا قزل‌آلا با سالاد سبز کینوا', amount: '۱ بشقاب', kcal: 480, protein: 46, carbs: 40, fat: 12 },
        ],
        dinner: [
          { id: 'm19', name: 'سوپ سبزیجات و مرغ ریش‌شده', amount: '۱ کاسه بزرگ', kcal: 280, protein: 32, carbs: 22, fat: 4 },
        ],
        snack: [
          { id: 'm20', name: 'یک مشت آجیل خام مخلوط', amount: '۳۰ گرم', kcal: 180, protein: 5, carbs: 6, fat: 16 },
        ],
      },
    },
    4: {
      dayName: 'چهارشنبه',
      isRestDay: false,
      targetKcal: 2650,
      proteinGrams: 175,
      carbsGrams: 285,
      fatGrams: 65,
      coachNotes: 'روز سرشانه و میان‌تنه؛ پروتکل پروتئین منظم رعایت شود.',
      meals: {
        breakfast: [
          { id: 'm21', name: 'سفیده تخم‌مرغ و گوجه‌فرنگی با نان تافتون', amount: '۴ عدد', kcal: 310, protein: 22, carbs: 36, fat: 5 },
        ],
        lunch: [
          { id: 'm22', name: 'ماکارونی با گوشت چرخ‌کرده کم‌چرب', amount: '۱ بشقاب', kcal: 640, protein: 42, carbs: 85, fat: 14 },
        ],
        dinner: [
          { id: 'm23', name: 'ساندویچ فیله مرغ نان سبوس‌دار با آووکادو', amount: '۱ عدد', kcal: 420, protein: 40, carbs: 38, fat: 10 },
        ],
        snack: [
          { id: 'm24', name: 'شیک وی با دانه چیا و شیر بادام', amount: '۱ لیوان', kcal: 210, protein: 26, carbs: 12, fat: 4 },
        ],
      },
    },
    5: {
      dayName: 'پنج‌شنبه',
      isRestDay: false,
      targetKcal: 2700,
      proteinGrams: 175,
      carbsGrams: 290,
      fatGrams: 66,
      coachNotes: 'جلسه تمرینی پایانی هفته؛ وعده پاداش سالم پس از تمرین.',
      meals: {
        breakfast: [
          { id: 'm25', name: 'اوتمیل موزی با پودر پروتئین و دارچین', amount: '۱ کاسه', kcal: 360, protein: 28, carbs: 50, fat: 5 },
        ],
        lunch: [
          { id: 'm26', name: 'زرشک‌پلو با مرغ بدون روغن اضافه', amount: '۱ پرس', kcal: 660, protein: 52, carbs: 80, fat: 13 },
        ],
        dinner: [
          { id: 'm27', name: 'برگر خانگی گوشت بوقلمون با نان چاودار', amount: '۱ عدد', kcal: 430, protein: 42, carbs: 35, fat: 12 },
        ],
        snack: [
          { id: 'm28', name: 'سیب و کره بادام‌زمینی طبیعی', amount: '۱ قاشق', kcal: 220, protein: 7, carbs: 26, fat: 10 },
        ],
      },
    },
    6: {
      dayName: 'جمعه',
      isRestDay: true,
      targetKcal: 2350,
      proteinGrams: 160,
      carbsGrams: 230,
      fatGrams: 62,
      coachNotes: 'استراحت کامل؛ ریکاوری ذخایر گلیکوژن و آب کافی.',
      meals: {
        breakfast: [
          { id: 'm29', name: 'صبحانه کامل تخم‌مرغ، قارچ، پنیر و زیتون', amount: '۱ بشقاب', kcal: 390, protein: 24, carbs: 18, fat: 22 },
        ],
        lunch: [
          { id: 'm30', name: 'خورش قورمه‌سبزی با گوشت لخم گوساله و برنج', amount: '۱ پرس', kcal: 610, protein: 38, carbs: 62, fat: 18 },
        ],
        dinner: [
          { id: 'm31', name: 'سالاد سزار خانگی با فیله مرغ گریل', amount: '۱ کاسه بزرگ', kcal: 380, protein: 36, carbs: 16, fat: 14 },
        ],
        snack: [
          { id: 'm32', name: 'میوه فصل و دمنوش زنجبیل و دارچین', amount: '۲ واحد', kcal: 140, protein: 2, carbs: 32, fat: 0 },
        ],
      },
    },
  },
}

/**
 * Returns index (0 to 6) where 0 = Saturday, 6 = Friday.
 */
export function getPersianDayIndex(dateInput = new Date()) {
  const d = typeof dateInput === 'string' ? new Date(dateInput + 'T12:00:00') : dateInput
  const jsDay = d.getDay() // 0 = Sun, 1 = Mon ... 6 = Sat
  // weekDayOffset(jsDay, SATURDAY):
  return weekDayOffset(jsDay, SATURDAY)
}

/**
 * Get the active diet plan from store or default fallback.
 * @param {object} S Store state
 * @param {boolean} fallback If false, returns null when no plan is present
 */
export function getActiveDietPlan(S, fallback = true) {
  // 1. Direct plan object with weeklyDays (e.g. from dedicated coach prescription)
  if (S?.dietPlan?.weeklyDays && !Array.isArray(S?.dietPlan?.plans)) {
    return S.dietPlan
  }
  // 2. Multi-plan structure with plans array
  if (S?.dietPlan?.plans?.length) {
    const activeId = S.dietPlan.activePlanId
    return S.dietPlan.plans.find(p => p.id === activeId) || S.dietPlan.plans[0]
  }
  // If plans array is explicitly empty, user cleared plans
  if (S?.dietPlan && Array.isArray(S.dietPlan.plans) && S.dietPlan.plans.length === 0) {
    return null
  }
  return fallback ? DEFAULT_DIET_PLAN : null
}

/**
 * Ensures weeklyDays is a robust 0-6 dictionary with complete meal slots
 */
export function normalizeWeeklyDays(weeklyDays) {
  const normalized = {}
  for (let i = 0; i < 7; i++) {
    const fallbackDay = DEFAULT_DIET_PLAN.weeklyDays[i] || {}
    const current = weeklyDays?.[i] || fallbackDay
    normalized[i] = {
      dayName: WEEK_DAYS_FA[i].name,
      isRestDay: Boolean(current.isRestDay),
      targetKcal: Number(current.targetKcal) || 2400,
      proteinGrams: Number(current.proteinGrams) || 160,
      carbsGrams: Number(current.carbsGrams) || 260,
      fatGrams: Number(current.fatGrams) || 65,
      coachNotes: current.coachNotes || '',
      mealNotes: {
        breakfast: current.mealNotes?.breakfast || '',
        lunch: current.mealNotes?.lunch || '',
        dinner: current.mealNotes?.dinner || '',
        snack: current.mealNotes?.snack || '',
      },
      meals: {
        breakfast: Array.isArray(current.meals?.breakfast) ? [...current.meals.breakfast] : [],
        lunch: Array.isArray(current.meals?.lunch) ? [...current.meals.lunch] : [],
        dinner: Array.isArray(current.meals?.dinner) ? [...current.meals.dinner] : [],
        snack: Array.isArray(current.meals?.snack) ? [...current.meals.snack] : [],
      },
    }
  }
  return normalized
}

/**
 * Get specific day regimen from active plan.
 */
export function getDayRegimen(plan, dayIndex) {
  if (!plan) return null
  const safeIdx = Math.max(0, Math.min(6, dayIndex))
  const day = plan?.weeklyDays?.[safeIdx] || DEFAULT_DIET_PLAN.weeklyDays[safeIdx]
  return day
}

/**
 * Get today's regimen based on current date.
 */
export function getTodayRegimen(S, dateStr = todayISO(), fallback = true) {
  const plan = getActiveDietPlan(S, fallback)
  const dayIdx = getPersianDayIndex(dateStr)
  if (!plan) {
    return {
      dayIdx,
      dayName: WEEK_DAYS_FA[dayIdx]?.name || 'امروز',
      regimen: null,
      planTitle: null,
      author: null,
      isCoachPrescribed: false,
      coachName: null,
      coachId: null,
      prescribedAt: null,
      generalNotes: '',
      hasPlan: false,
    }
  }
  return {
    dayIdx,
    dayName: WEEK_DAYS_FA[dayIdx]?.name || 'امروز',
    regimen: getDayRegimen(plan, dayIdx),
    planTitle: plan.title,
    author: plan.author,
    isCoachPrescribed: Boolean(plan.isCoachPrescribed || plan.authorRole === 'coach'),
    coachName: plan.coachName || (plan.authorRole === 'coach' ? plan.author : null),
    coachId: plan.coachId || null,
    prescribedAt: plan.prescribedAt || plan.updatedAt || plan.createdAt,
    generalNotes: plan.notes || plan.generalNotes || '',
    hasPlan: true,
  }
}

/**
 * Calculate total nutrients planned for a day
 */
export function calculateRegimenDayTotals(dayRegimen) {
  if (!dayRegimen?.meals) {
    return {
      kcal: dayRegimen?.targetKcal || 0,
      protein: dayRegimen?.proteinGrams || 0,
      carbs: dayRegimen?.carbsGrams || 0,
      fat: dayRegimen?.fatGrams || 0,
      mealCounts: { breakfast: 0, lunch: 0, dinner: 0, snack: 0, total: 0 },
    }
  }

  const slots = ['breakfast', 'lunch', 'dinner', 'snack']
  let totalKcal = 0
  let totalProtein = 0
  let totalCarbs = 0
  let totalFat = 0
  const mealCounts = { total: 0 }

  for (const slot of slots) {
    const items = dayRegimen.meals[slot] || []
    mealCounts[slot] = items.length
    mealCounts.total += items.length
    for (const it of items) {
      totalKcal += it.kcal || 0
      totalProtein += it.protein || 0
      totalCarbs += it.carbs || 0
      totalFat += it.fat || 0
    }
  }

  return {
    kcal: Math.round(totalKcal),
    protein: Math.round(totalProtein),
    carbs: Math.round(totalCarbs),
    fat: Math.round(totalFat),
    mealCounts,
  }
}

/**
 * Sync regimen goals to S.calories.goals
 */
export function syncRegimenToGoals(S, dayRegimen) {
  if (!dayRegimen) return S?.calories?.goals || {}

  return {
    ...(S?.calories?.goals || {}),
    targetKcal: dayRegimen.targetKcal || 2000,
    proteinGrams: dayRegimen.proteinGrams || 100,
    carbsGrams: dayRegimen.carbsGrams || 250,
    fatGrams: dayRegimen.fatGrams || 67,
    source: 'diet_regimen',
    lastSyncedAt: Date.now(),
  }
}

/**
 * Convert regimen meal items into standard calorie food entries
 * and append/merge them into S.calories.days[dateStr]
 */
export function logRegimenMealsToCalories(currentDayLogs = {}, dayRegimen, selectedSlots = ['breakfast', 'lunch', 'dinner', 'snack']) {
  const result = {
    breakfast: [...(currentDayLogs.breakfast || [])],
    lunch: [...(currentDayLogs.lunch || [])],
    dinner: [...(currentDayLogs.dinner || [])],
    snack: [...(currentDayLogs.snack || [])],
  }

  let loggedCount = 0
  for (const slot of selectedSlots) {
    const plannedItems = dayRegimen?.meals?.[slot] || []
    for (const item of plannedItems) {
      const foodEntry = {
        id: 'diet_' + item.id + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
        name: item.name,
        amount: 1,
        unit: item.amount || '۱ وعده',
        kcal: item.kcal || 0,
        protein: item.protein || 0,
        carbs: item.carbs || 0,
        fat: item.fat || 0,
        fromRegimen: true,
      }
      result[slot].push(foodEntry)
      loggedCount++
    }
  }

  return { updatedLogs: result, loggedCount }
}

/**
 * Populate default regimen meals for a day into calorie day logs.
 * Items start with consumed: false so athlete can tick them as eaten or scan.
 */
export function populateDayWithRegimen(currentDayLogs = {}, dayRegimen) {
  const result = {
    breakfast: [...(currentDayLogs.breakfast || [])],
    lunch: [...(currentDayLogs.lunch || [])],
    dinner: [...(currentDayLogs.dinner || [])],
    snack: [...(currentDayLogs.snack || [])],
  }

  if (!dayRegimen?.meals) return result

  const slots = ['breakfast', 'lunch', 'dinner', 'snack']
  for (const slot of slots) {
    const plannedItems = dayRegimen.meals[slot] || []
    for (const item of plannedItems) {
      const exists = result[slot].some(
        it => it.regimenMealId === item.id || it.id === `diet_${item.id}`
      )
      if (!exists) {
        result[slot].push({
          id: `diet_${item.id}`,
          regimenMealId: item.id,
          nameFa: item.name,
          name: item.name,
          amount: 1,
          unit: 'portion',
          unitFa: item.amount || 'وعده',
          grams: 100,
          kcal: item.kcal || 0,
          protein: item.protein || 0,
          carbs: item.carbs || 0,
          fat: item.fat || 0,
          icon: item.icon || '🍲',
          fromRegimen: true,
          consumed: false,
        })
      }
    }
  }

  return result
}

/**
 * Duplicate a day's meal plan to another day
 */
export function duplicateDayRegimen(plan, fromIdx, toIdx) {
  const source = plan?.weeklyDays?.[fromIdx]
  if (!source) return plan

  const copy = JSON.parse(JSON.stringify(source))
  copy.dayName = WEEK_DAYS_FA[toIdx]?.name || `روز ${toIdx + 1}`

  return {
    ...plan,
    weeklyDays: {
      ...plan.weeklyDays,
      [toIdx]: copy,
    },
    updatedAt: new Date().toISOString().split('T')[0],
  }
}

/**
 * Calculate athletic nutritional quality metrics (GI, Fiber, Sodium, Protein Energy Density)
 */
export function calculateRegimenQualityMetrics(dayRegimen) {
  const totals = calculateRegimenDayTotals(dayRegimen)
  const meals = dayRegimen?.meals || {}
  const slots = ['breakfast', 'lunch', 'dinner', 'snack']

  let totalFiber = 0
  let totalSodium = 0
  let weightedGiSum = 0
  let totalCarbsForGi = 0

  for (const slot of slots) {
    const items = meals[slot] || []
    for (const it of items) {
      const carbs = Number(it.carbs || 0)
      const fiber = Number(it.fiber || (carbs > 15 ? Math.round(carbs * 0.08 * 10) / 10 : 0))
      const sodium = Number(it.sodium || (it.kcal ? Math.round(it.kcal * 0.45) : 80))
      const gi = Number(it.gi || 52)

      totalFiber += fiber
      totalSodium += sodium

      if (carbs > 0) {
        weightedGiSum += gi * carbs
        totalCarbsForGi += carbs
      }
    }
  }

  const avgGi = totalCarbsForGi > 0 ? Math.round(weightedGiSum / totalCarbsForGi) : 48
  const proteinEnergyRatio = totals.kcal > 0
    ? Math.round(((totals.protein * 4) / totals.kcal) * 100)
    : 0

  return {
    totals,
    avgGi,
    giCategory: avgGi <= 55 ? 'low' : avgGi <= 69 ? 'medium' : 'high',
    giLabelFa: avgGi <= 55 ? 'کم‌گلایسمیک (پایدار)' : avgGi <= 69 ? 'متوسط' : 'بالا (سریع‌جذب)',
    totalFiber: Math.round(totalFiber * 10) / 10,
    fiberScore: totalFiber >= 30 ? 'optimal' : totalFiber >= 20 ? 'moderate' : 'low',
    totalSodium: Math.round(totalSodium),
    sodiumScore: totalSodium <= 2300 ? 'optimal' : totalSodium <= 3200 ? 'elevated' : 'high',
    proteinEnergyRatio,
    proteinRatioScore: proteinEnergyRatio >= 35 ? 'elite' : proteinEnergyRatio >= 25 ? 'athletic' : 'standard',
  }
}

