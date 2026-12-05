import { useState, useMemo, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { calculateDayTotals, calculateRealStreak } from '@domains/nutrition/features/calories/calorie-model.js'
import {
  getTodayRegimen,
  syncRegimenToGoals,
  populateDayWithRegimen,
} from '@domains/nutrition/index.js'
import { createCalorieHandlers } from './calorie-handlers.js'

export function useCalorieCounter({}) {
  const nav = useNavigate()
  const { state } = useLocation()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  // Coming Soon modal state for Food Scan with AI
  const [showScanComingSoon, setShowScanComingSoon] = useState(false)

  // Current selected date (YYYY-MM-DD)
  const [selectedDate, setSelectedDate] = useState(todayISO)

  // Sheet & Dialog states
  const [activeFlow, setActiveFlow] = useState(() => state?.openFoodEntry === true ? 'manual' : null)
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

  const dayTotals = useMemo(
    () => calculateDayTotals(currentDayLogs),
    [currentDayLogs]
  )

  const realStreak = useMemo(
    () => calculateRealStreak(days, goals.targetKcal || 2000),
    [days, goals.targetKcal]
  )

  const fiberGrams = useMemo(() => {
    return dayTotals.carbs > 0 ? Math.round(dayTotals.carbs * 0.1) : 0
  }, [dayTotals.carbs])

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

  // Workout burn & Training Day Calorie Cycling for selectedDate
  const dayWorkouts = useMemo(
    () => (S?.workouts || []).filter(w => (w?.d || w?.date) === selectedDate),
    [S?.workouts, selectedDate]
  )
  const hasWorkoutToday = dayWorkouts.length > 0
  const workoutBurnKcal = useMemo(() => {
    return dayWorkouts.reduce((sum, w) => {
      if (Number(w?.kcal) > 0) return sum + Number(w.kcal)
      if (Number(w?.calories) > 0) return sum + Number(w.calories)
      const dur = Number(w?.durationMin || w?.duration || 45)
      return sum + Math.round(dur * 6.5)
    }, 0)
  }, [dayWorkouts])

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
    handleSaveGoals,
    handleRepeatYesterday,
    handleQuickAddFrequentFood,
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
    handleSaveGoals,
    handleRepeatYesterday,
    handleQuickAddFrequentFood,
    scanFeatures,
  }
}
