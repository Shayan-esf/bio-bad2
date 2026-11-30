/**
 * GLP-1 Store Reducers & State Normalization
 *
 * Manages the S.glp1 slice:
 * - Injection logs & site rotation history
 * - Quick meal logs & nutritionist feedback
 * - Daily digestive symptom telemetry
 * - Cross-module protein aggregation (calories + supplements + glp1)
 */

export function initialGlp1State() {
  return {
    protocol: {
      drugId: 'semaglutide',
      brandName: 'Ozempic',
      currentDoseMg: 0.5,
      scheduleDayOfWeek: 5,
      reminderTime: '10:00',
      reminderEnabled: true,
      lastSite: null,
      preferredSites: ['abdomen_right', 'abdomen_left', 'thigh_right', 'thigh_left'],
    },
    injections: [],
    mealLogs: [],
    symptoms: [],
  }
}

export function addGlp1Injection(state = initialGlp1State(), injection) {
  if (!injection) return state
  const newInj = {
    id: injection.id || `inj_${Date.now()}`,
    date: injection.date || new Date().toISOString(),
    doseMg: Number(injection.doseMg) || 0.5,
    drugId: injection.drugId || state.protocol?.drugId || 'semaglutide',
    site: injection.site || 'abdomen_right',
    note: injection.note || '',
  }

  const existingInjections = Array.isArray(state?.injections) ? state.injections : []

  return {
    ...state,
    protocol: {
      ...(state.protocol || {}),
      lastSite: newInj.site,
      currentDoseMg: newInj.doseMg,
      drugId: newInj.drugId,
    },
    injections: [newInj, ...existingInjections],
  }
}

export function addGlp1MealLog(state = initialGlp1State(), mealLog) {
  if (!mealLog) return state
  const newLog = {
    id: mealLog.id || `meal_${Date.now()}`,
    date: mealLog.date || new Date().toISOString().split('T')[0],
    description: mealLog.description || '',
    portion: mealLog.portion || 'medium',
    proteinEstimateGrams: Number(mealLog.proteinEstimateGrams) || 0,
    digestionFeeling: mealLog.digestionFeeling || 'comfortable',
    feedback: mealLog.feedback || '',
    createdAt: new Date().toISOString(),
  }

  const existingLogs = Array.isArray(state?.mealLogs) ? state.mealLogs : []

  return {
    ...state,
    mealLogs: [newLog, ...existingLogs],
  }
}

export function logGlp1Symptoms(state = initialGlp1State(), date, symptoms = {}) {
  const targetDate = date || new Date().toISOString().split('T')[0]
  const existing = Array.isArray(state?.symptoms) ? [...state.symptoms] : []
  const index = existing.findIndex(s => s.date === targetDate)

  const entry = {
    date: targetDate,
    nausea: Number(symptoms.nausea) || 0,
    acidReflux: Number(symptoms.acidReflux) || 0,
    constipation: Number(symptoms.constipation) || 0,
    fatigue: Number(symptoms.fatigue) || 0,
    foodNoiseScore: Number(symptoms.foodNoiseScore) || 2,
    updatedAt: new Date().toISOString(),
  }

  if (index >= 0) {
    existing[index] = { ...existing[index], ...entry }
  } else {
    existing.unshift(entry)
  }

  return {
    ...state,
    symptoms: existing,
  }
}

/**
 * Aggregate all recorded protein for a given date across:
 * 1. S.glp1.mealLogs
 * 2. S.calories.days[date] meal slots
 * 3. S.nutrition.logs[date] sports supplements
 */
export function getAggregatedProteinToday(S, dateISO) {
  if (!S || !dateISO) return 0
  let total = 0

  // 1. GLP-1 meal logs
  const glp1Meals = S?.glp1?.mealLogs || []
  for (const meal of glp1Meals) {
    if (meal?.date === dateISO) {
      total += Number(meal.proteinEstimateGrams || meal.protein) || 0
    }
  }

  // 2. Calorie counter slots
  const dayCal = S?.calories?.days?.[dateISO]
  if (dayCal && typeof dayCal === 'object') {
    for (const slot of Object.values(dayCal)) {
      if (Array.isArray(slot)) {
        for (const item of slot) {
          total += Number(item?.protein) || 0
        }
      }
    }
  }

  // 3. Nutrition supplements
  const nutLog = S?.nutrition?.logs?.[dateISO]
  if (nutLog) {
    if (typeof nutLog === 'object' && !Array.isArray(nutLog)) {
      total += Number(nutLog.protein) || 0
    } else if (Array.isArray(nutLog)) {
      for (const item of nutLog) {
        total += Number(item?.protein) || 0
      }
    }
  }

  return Math.round(total)
}
