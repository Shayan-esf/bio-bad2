import { useState, useMemo, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { workoutDay } from '@domains/workout/lib/history/history.js'
import { buildDailyWorkoutBurnMap, estimateWorkoutBurnLocal } from '@domains/workout/lib/mets-burn.js'
import { calculateDayTotals, calculateRealStreak } from '@domains/nutrition/features/calories/calorie-model.js'
import {
  DEFAULT_SYNC_PREFS,
  resolveActiveDietaryRestrictions,
  extractSupplementNutritionInputs,
  extractMedicationMealHints,
  extractCaffeineNutritionInputs,
  extractHydrationSync,
  resolveGlp1Guardrails,
  resolveFastingStatus,
  calculateWeeklyBanking,
  calculateProteinPacing,
} from '@domains/nutrition/features/calories/calorie-cross-sync.js'
import {
  getTodayRegimen,
  syncRegimenToGoals,
  populateDayWithRegimen,
} from '@domains/nutrition/index.js'
import { createCalorieHandlers } from './calorie-handlers.js'

export function useCalorieCounter({}) {
  const nav = useNavigate()
  const { state, key } = useLocation()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  // Coming Soon modal state for Food Scan with AI
  const [showScanComingSoon, setShowScanComingSoon] = useState(false)

  // Current selected date (YYYY-MM-DD)
  const [selectedDate, setSelectedDate] = useState(todayISO)

  // Sheet & Dialog states
  const [activeFlow, setActiveFlow] = useState(() => state?.openFoodEntry === true ? 'manual' : null)
  useEffect(() => {
    if (state?.openFoodEntry) {
      setSelectedDate(todayISO())
      setActiveFlow('manual')
    }
  }, [key, state])
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const [targetSlot, setTargetSlot] = useState('lunch')
  const [selectedFoodForPortion, setSelectedFoodForPortion] = useState(null)
  const [editingItemInfo, setEditingItemInfo] = useState(null) // { slotKey, item }

  // Slice state
  const caloriesState = S.calories || {}
  const days = caloriesState.days || {}
  const goals = caloriesState.goals || {
    bmr: 1680,
    tdee: 2350,
    targetKcal: 2000,
    proteinGrams: 100,
    carbsGrams: 250,
    fatGrams: 67,
    goalType: 'loseSlow',
    macroSplit: 'balanced',
  }
  const profile = caloriesState.profile || {
    sex: 'male',
    age: 27,
    heightCm: 178,
    weightKg: 78,
    activityLevel: 'moderate',
  }

  const currentDayLogs = days[selectedDate] || {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
  }

  const baseDayTotals = useMemo(
    () => calculateDayTotals(currentDayLogs),
    [currentDayLogs]
  )

  const syncPrefs = useMemo(
    () => ({ ...DEFAULT_SYNC_PREFS, ...(caloriesState.syncPrefs || {}) }),
    [caloriesState.syncPrefs]
  )
  const excludedSyncedIds = useMemo(
    () => new Set(caloriesState.excludedSyncedByDate?.[selectedDate] || []),
    [caloriesState.excludedSyncedByDate, selectedDate]
  )

  // Workout burn (Compendium 2024 METs net active kcal) for selectedDate
  const dayWorkouts = useMemo(
    () => (S?.workouts || []).filter(w => workoutDay(w) === selectedDate),
    [S?.workouts, selectedDate]
  )
  const hasWorkoutToday = dayWorkouts.length > 0
  const workoutBurnSummary = useMemo(() => {
    if (!dayWorkouts.length) {
      return {
        netActiveKcal: 0,
        grossKcal: 0,
        durationMin: 0,
        activeWorkMin: 0,
        effectiveAvgMet: 0,
        sessions: [],
      }
    }
    let netActiveKcal = 0
    let grossKcal = 0
    let durationMin = 0
    let activeWorkMin = 0
    let weightedMet = 0
    const sessions = []

    for (const w of dayWorkouts) {
      const burn = estimateWorkoutBurnLocal(w, S)
      if (!burn) continue
      netActiveKcal += burn.netActiveKcal
      grossKcal += burn.grossKcal
      durationMin += burn.durationMin
      activeWorkMin += burn.activeWorkMin
      weightedMet += burn.effectiveAvgMet * burn.durationMin
      sessions.push({
        id: w.id,
        name: w.name,
        netActiveKcal: burn.netActiveKcal,
        grossKcal: burn.grossKcal,
        durationMin: Math.round(burn.durationMin),
        effectiveAvgMet: burn.effectiveAvgMet,
      })
    }

    return {
      netActiveKcal: Math.round(netActiveKcal),
      grossKcal: Math.round(grossKcal),
      durationMin: Math.round(durationMin),
      activeWorkMin: Math.round(activeWorkMin),
      effectiveAvgMet: durationMin > 0 ? Number((weightedMet / durationMin).toFixed(2)) : 0,
      sessions,
    }
  }, [dayWorkouts, S])
  const workoutBurnKcal = workoutBurnSummary.netActiveKcal

  // Cross-module synced inputs (Supplements, Caffeine, Hydration + METs Workout Sweat Bonus)
  const supplementSync = useMemo(
    () => (syncPrefs.supplements ? extractSupplementNutritionInputs(selectedDate, S, currentDayLogs) : { items: [], totalCreatineGrams: 0 }),
    [syncPrefs.supplements, selectedDate, S, currentDayLogs]
  )
  const caffeineSync = useMemo(
    () => (syncPrefs.caffeine ? extractCaffeineNutritionInputs(S, selectedDate) : { items: [], totalCaffeineMg: 0 }),
    [syncPrefs.caffeine, S, selectedDate]
  )
  const hydrationSync = useMemo(
    () => (syncPrefs.hydration
      ? extractHydrationSync(S, selectedDate, baseDayTotals, {
          totalCreatineGrams: supplementSync.totalCreatineGrams,
          totalCaffeineMg: caffeineSync.totalCaffeineMg,
          workoutBurnSummary,
        })
      : { items: [], extraWaterMl: 0, workoutExtraWaterMl: 0, reasons: [] }),
    [syncPrefs.hydration, S, selectedDate, baseDayTotals, supplementSync.totalCreatineGrams, caffeineSync.totalCaffeineMg, workoutBurnSummary]
  )

  const syncedInputs = useMemo(() => {
    const all = [
      ...supplementSync.items,
      ...caffeineSync.items,
      ...hydrationSync.items,
    ]
    return all.map(item => ({
      ...item,
      excluded: item.isDuplicate || excludedSyncedIds.has(item.syncId),
    }))
  }, [supplementSync.items, caffeineSync.items, hydrationSync.items, excludedSyncedIds])

  const dayTotals = useMemo(() => {
    const activeSynced = syncedInputs.filter(i => !i.excluded)
    if (activeSynced.length === 0) return baseDayTotals
    const extra = activeSynced.reduce(
      (acc, i) => ({
        kcal: acc.kcal + (i.kcal || 0),
        protein: acc.protein + (i.protein || 0),
        carbs: acc.carbs + (i.carbs || 0),
        fat: acc.fat + (i.fat || 0),
        fiber: acc.fiber + (i.fiber || 0),
        sugar: acc.sugar + (i.sugar || 0),
        sodium: acc.sodium + (i.sodium || 0),
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0 }
    )
    return {
      ...baseDayTotals,
      kcal: Math.round(baseDayTotals.kcal + extra.kcal),
      protein: Math.round(baseDayTotals.protein + extra.protein),
      carbs: Math.round(baseDayTotals.carbs + extra.carbs),
      fat: Math.round(baseDayTotals.fat + extra.fat),
      fiber: Math.round((baseDayTotals.fiber + extra.fiber) * 10) / 10,
      sugar: Math.round((baseDayTotals.sugar + extra.sugar) * 10) / 10,
      sodium: Math.round(baseDayTotals.sodium + extra.sodium),
      syncedExtra: extra,
    }
  }, [baseDayTotals, syncedInputs])

  const activeRestrictions = useMemo(
    () => (syncPrefs.restrictions ? resolveActiveDietaryRestrictions(S) : []),
    [syncPrefs.restrictions, S]
  )
  const medicationHints = useMemo(
    () => (syncPrefs.glp1 ? extractMedicationMealHints() : []),
    [syncPrefs.glp1]
  )
  const glp1Guardrails = useMemo(
    () => (syncPrefs.glp1 ? resolveGlp1Guardrails(S, dayTotals, profile) : null),
    [syncPrefs.glp1, S, dayTotals, profile]
  )
  const fastingStatus = useMemo(
    () => (syncPrefs.fasting ? resolveFastingStatus(S, user) : null),
    [syncPrefs.fasting, S, user]
  )
  const proteinPacing = useMemo(
    () => calculateProteinPacing(dayTotals.bySlot, dayTotals.protein),
    [dayTotals.bySlot, dayTotals.protein]
  )

  const realStreak = useMemo(
    () => calculateRealStreak(days, goals.targetKcal || 2000),
    [days, goals.targetKcal]
  )

  const waterGlasses = S?.hydration?.[selectedDate]?.total != null
    ? Math.round(S.hydration[selectedDate].total / 250)
    : (caloriesState.waterGlassesByDate?.[selectedDate] ?? 0)

  // Total items logged today
  const totalItemCount = useMemo(() => {
    return Object.values(currentDayLogs).reduce((acc, list) => acc + (list?.length || 0), 0)
  }, [currentDayLogs])

  // Regimen sync state & today's regimen
  const syncWithRegimen = caloriesState.syncWithRegimen ?? true
  const dietPlan = S?.dietPlan
  const todayRegimenData = useMemo(() => {
    return getTodayRegimen({ dietPlan }, selectedDate)
  }, [dietPlan, selectedDate])

  // Auto-populate meals & sync goals when syncWithRegimen is enabled
  useEffect(() => {
    if (!syncWithRegimen) return
    const regimen = todayRegimenData?.regimen
    if (!regimen) return

    const curLogs = caloriesState.days?.[selectedDate] || {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: [],
    }

    const populated = populateDayWithRegimen(curLogs, regimen)

    // Only write to store if new items were added
    const slots = ['breakfast', 'lunch', 'dinner', 'snack']
    let mealsNeedSync = false
    for (const slot of slots) {
      if ((curLogs[slot]?.length || 0) !== (populated[slot]?.length || 0)) {
        mealsNeedSync = true
        break
      }
    }

    // Check if daily macro & calorie targets need sync
    const goalsNeedSync =
      caloriesState.goals?.targetKcal !== regimen.targetKcal ||
      caloriesState.goals?.source !== 'diet_regimen' ||
      caloriesState.goals?.proteinGrams !== regimen.proteinGrams ||
      caloriesState.goals?.carbsGrams !== regimen.carbsGrams ||
      caloriesState.goals?.fatGrams !== regimen.fatGrams

    // Guard against re-render loop: only update when store actually needs changes
    if (!mealsNeedSync && !goalsNeedSync) return

    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.days) draft.calories.days = {}

      if (mealsNeedSync) {
        const draftLogs = draft.calories.days[selectedDate] || {
          breakfast: [],
          lunch: [],
          dinner: [],
          snack: [],
        }
        draft.calories.days[selectedDate] = populateDayWithRegimen(draftLogs, regimen)
      }

      if (goalsNeedSync) {
        draft.calories.goals = syncRegimenToGoals(draft, regimen)
      }
    })
  }, [selectedDate, syncWithRegimen, todayRegimenData, caloriesState.days, caloriesState.goals, update])

  // Training Day Calorie Cycling for selectedDate
  const effectiveGoals = useMemo(() => {
    const bonus = hasWorkoutToday && goals?.trainingDayCycling && Number(goals?.trainingDayBonusKcal) > 0
      ? Math.round(Number(goals.trainingDayBonusKcal))
      : 0
    if (!bonus) return goals
    return {
      ...goals,
      baseTargetKcal: goals.targetKcal,
      targetKcal: (goals.targetKcal || 2000) + bonus,
      carbsGrams: (goals.carbsGrams || 250) + Math.round(bonus / 4),
      appliedTrainingBonusKcal: bonus,
    }
  }, [goals, hasWorkoutToday])

  const workoutBurnByDate = useMemo(
    () => buildDailyWorkoutBurnMap(S?.workouts, S),
    [S]
  )

  const weeklyBanking = useMemo(
    () => calculateWeeklyBanking(days, effectiveGoals.targetKcal || 2000, selectedDate, workoutBurnByDate),
    [days, effectiveGoals.targetKcal, selectedDate, workoutBurnByDate]
  )

  // Yesterday's ISO date & logs for 1-tap repeat
  const yesterdayIso = useMemo(() => {
    const d = new Date(selectedDate + 'T12:00:00')
    d.setDate(d.getDate() - 1)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }, [selectedDate])
  const yesterdayLogs = days[yesterdayIso] || null

  const {
    handleToggleSyncRegimen,
    handleToggleConsumed,
    handleOpenScan,
    handleOpenManual,
    handleOpenSuggest,
    handleSelectItemForPortion,
    handleEditItem,
    handleDeleteItem,
    handleSavePortion,
    handleConfirmScanItems,
    handleApplySuggestion,
    handleUpdateWater,
    handleLogWaterMl,
    handleSaveGoals,
    handleRepeatYesterday,
    handleQuickAddFrequentFood,
    handleQuickAddMacros,
    handleToggleSyncPref,
    handleToggleExcludeSyncedItem,
  } = createCalorieHandlers({
    update,
    toast,
    selectedDate,
    syncWithRegimen,
    todayRegimenData,
    setTargetSlot,
    setSelectedFoodForPortion,
    setEditingItemInfo,
    setActiveFlow,
    setShowScanComingSoon,
  })

  const scanFeatures = [
    {
      icon: 'sparkles',
      title: 'اسکن هوشمند تصویر و بارکد غذا با هوش مصنوعی',
      desc: 'تشخیص خودکار غذا، تفکیک اجزا و محاسبه بلادرنگ کالری و درشت‌مغذی‌ها.',
    },
    {
      icon: 'camera',
      title: 'تفکیک اجزای چندگانه بشقاب',
      desc: 'شناسایی مجزای برنج، خورش، پروتئین، سالاد و نوشیدنی با یک عکس.',
    },
    {
      icon: 'bolt',
      title: 'تخمین وزن و حجم به گرم با هوش بصری',
      desc: 'محاسبه سهم غذایی بدون نیاز به ترازوی آشپزخانه.',
    },
    {
      icon: 'utensils',
      title: 'ثبت خودکار در وعده و کسر از هدف روزانه',
      desc: 'افزودن بلادرنگ به وعده منتخب و همگام‌سازی با متابولیسم پایه.',
    },
  ]

  return {
    nav,
    S,
    toast,
    showScanComingSoon,
    setShowScanComingSoon,
    selectedDate,
    setSelectedDate,
    activeFlow,
    setActiveFlow,
    showShareDialog,
    setShowShareDialog,
    showInfoDialog,
    setShowInfoDialog,
    targetSlot,
    selectedFoodForPortion,
    setSelectedFoodForPortion,
    editingItemInfo,
    setEditingItemInfo,
    days,
    goals: effectiveGoals,
    baseGoals: goals,
    profile,
    currentDayLogs,
    dayTotals,
    hasWorkoutToday,
    workoutBurnKcal,
    workoutBurnSummary,
    yesterdayLogs,
    realStreak,
    waterGlasses,
    totalItemCount,
    syncWithRegimen,
    todayRegimenData,
    handleToggleSyncRegimen,
    handleToggleConsumed,
    handleOpenScan,
    handleOpenManual,
    handleOpenSuggest,
    handleSelectItemForPortion,
    handleEditItem,
    handleDeleteItem,
    handleSavePortion,
    handleConfirmScanItems,
    handleApplySuggestion,
    handleUpdateWater,
    handleLogWaterMl,
    handleSaveGoals,
    handleRepeatYesterday,
    handleQuickAddFrequentFood,
    handleQuickAddMacros,
    handleToggleSyncPref,
    handleToggleExcludeSyncedItem,
    syncPrefs,
    syncedInputs,
    activeRestrictions,
    medicationHints,
    glp1Guardrails,
    fastingStatus,
    hydrationSync,
    weeklyBanking,
    proteinPacing,
    scanFeatures,
  }
}
