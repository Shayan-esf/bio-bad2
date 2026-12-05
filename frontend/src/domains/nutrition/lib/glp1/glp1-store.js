import { calculateDayTotals } from '../../features/calories/calorie-model.js'
import { getNutritionDayLog } from '../nutrition/nutrition.js'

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
      customDrugName: '',
      courseTitle: '',
      courseStartDate: null,
      startWeightKg: null,
      targetWeightKg: null,
      prescriberNote: '',
      currentDoseMg: 0.5,
      targetDoseMg: null,
      courseWeeks: null,
      penDosesTotal: null,
      penDosesRemaining: null,
      titrationPlan: [],
      dailyFiberGoalG: 25,
      weeklyStrengthGoal: 3,
      scheduleDayOfWeek: 5,
      reminderTime: '10:00',
      reminderEnabled: true,
      lastSite: null,
      preferredSites: ['abdomen_right', 'abdomen_left', 'thigh_right', 'thigh_left'],
    },
    injections: [],
    mealLogs: [],
    symptoms: [],
    archivedCourses: [],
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
    ...(injection.plannedFor ? { plannedFor: injection.plannedFor } : {}),
  }

  const existingInjections = Array.isArray(state?.injections) ? state.injections : []
  if (existingInjections.some(shot => (!injection.id || shot.id !== injection.id)
    && (!shot.drugId || shot.drugId === newInj.drugId)
    && ((injection.plannedFor && shot.plannedFor === injection.plannedFor)
      || Math.floor(Date.parse(shot.date) / 60000) === Math.floor(Date.parse(newInj.date) / 60000)))) return state
  const isEdit = Boolean(injection.id && existingInjections.some(shot => shot.id === injection.id))
  const others = existingInjections.filter(shot => !injection.id || shot.id !== injection.id)
  const isMostRecent = !others.some(shot => new Date(shot.date) > new Date(newInj.date))
  const prevRemaining = state?.protocol?.penDosesRemaining
  const nextRemaining = !isEdit && Number.isFinite(Number(prevRemaining)) && Number(prevRemaining) > 0
    ? Math.max(0, Number(prevRemaining) - 1)
    : prevRemaining

  return {
    ...state,
    protocol: {
      ...(state.protocol || {}),
      ...(nextRemaining !== undefined ? { penDosesRemaining: nextRemaining } : {}),
      ...(isMostRecent ? {
        lastSite: newInj.site,
        ...(!state.protocol?.scheduleStart && { currentDoseMg: newInj.doseMg, drugId: newInj.drugId }),
      } : {}),
    },
    injections: [newInj, ...others],
  }
}

export function archiveGlp1Course(state = initialGlp1State(), summary = {}) {
  const prevProtocol = state?.protocol || initialGlp1State().protocol
  const prevInjections = Array.isArray(state?.injections) ? state.injections : []
  const archivedEntry = {
    id: `course_${Date.now()}`,
    archivedAt: new Date().toISOString(),
    courseTitle: prevProtocol.courseTitle || summary.courseTitle || 'دوره تکمیل‌شده',
    drugId: prevProtocol.drugId || 'semaglutide',
    drugName: prevProtocol.customDrugName || summary.displayDrugName || prevProtocol.brandName || 'GLP-1',
    courseWeeks: prevProtocol.courseWeeks || null,
    startDate: prevProtocol.courseStartDate || prevInjections.at(-1)?.date || null,
    totalShots: prevInjections.length,
    lastDoseMg: prevProtocol.currentDoseMg || null,
    weightDelta: summary.weightDelta ?? null,
    injections: prevInjections,
  }
  const existingArchived = Array.isArray(state?.archivedCourses) ? state.archivedCourses : []

  return {
    ...state,
    protocol: {
      ...initialGlp1State().protocol,
      drugId: prevProtocol.drugId || 'semaglutide',
      brandName: prevProtocol.brandName || 'Ozempic',
      preferredSites: prevProtocol.preferredSites || initialGlp1State().protocol.preferredSites,
      dailyFiberGoalG: prevProtocol.dailyFiberGoalG ?? 25,
      weeklyStrengthGoal: prevProtocol.weeklyStrengthGoal ?? 3,
      scheduleStart: null,
      reminderEnabled: false,
    },
    injections: [],
    archivedCourses: [archivedEntry, ...existingArchived],
  }
}

export function addGlp1MealLog(state = initialGlp1State(), mealLog) {
  if (!mealLog) return state
  const newLog = {
    id: mealLog.id || `meal_${Date.now()}`,
    date: mealLog.date || new Date().toISOString().split('T')[0],
    description: mealLog.description || '',
    portion: mealLog.portion || 'medium',
    proteinEstimateGrams: mealLog.proteinEstimateGrams == null ? null : Number(mealLog.proteinEstimateGrams) || 0,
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

  const entry = { date: targetDate, updatedAt: new Date().toISOString() }
  for (const key of ['nausea', 'acidReflux', 'constipation', 'fatigue', 'foodNoiseScore', 'appetite', 'energy']) {
    if (symptoms[key] != null && Number.isFinite(Number(symptoms[key]))) entry[key] = Number(symptoms[key])
  }

  if (typeof symptoms.note === 'string') entry.note = symptoms.note.trim().slice(0, 500)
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
  const { food, supplements, legacy } = getGlp1ProteinSources(S, dateISO)
  return Math.round(food + supplements + legacy)
}

export function getGlp1ProteinSources(
  S, dateISO,
  food = calculateDayTotals(S?.calories?.days?.[dateISO]).protein,
  supplementProtein = getNutritionDayLog(S, dateISO).protein,
) {
  const legacy = (S?.glp1?.mealLogs || []).reduce((total, meal) => (
    meal?.date === dateISO ? total + (Number(meal.proteinEstimateGrams ?? meal.protein) || 0) : total
  ), 0)
  const day = S?.nutrition?.logs?.[dateISO]
  const supplements = Array.isArray(day)
    ? day.reduce((total, item) => total + (Number(item?.protein) || 0), 0)
    : supplementProtein
  return { food, supplements, legacy }
}
