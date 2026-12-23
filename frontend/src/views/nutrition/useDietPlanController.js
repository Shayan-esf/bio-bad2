import { useState, useMemo, useEffect } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import {
  WEEK_DAYS_FA,
  DEFAULT_DIET_PLAN,
  getActiveDietPlan,
  getDayRegimen,
  getPersianDayIndex,
  getTodayRegimen,
  calculateRegimenDayTotals,
  syncRegimenToGoals,
  logRegimenMealsToCalories,
  duplicateDayRegimen,
} from '@domains/nutrition/lib/diet/diet-service.js'
import {
  dietWeeklyStats,
  ensureActiveDietPlan,
  clampCalorieCeiling,
  buildBlankDietPlan,
  buildUserPresetPlan,
} from '@domains/nutrition/lib/diet/diet-plan-model.js'
import {
  fetchDietPlan,
  saveDietPlan,
  deleteDietPlan,
  fetchDietTemplate,
} from '@domains/nutrition/lib/diet/diet-api.js'
import { getTodayTemptationLogs, calcTodayScore } from '@domains/nutrition/index.js'
import { computeTodayActualNutrition } from '@domains/nutrition/lib/diet/diet-tools-model.js'
import { withProfileUpdated } from '@shared/lib/profile/profile-model.js'
import { useDietToolsActions } from './diet/useDietToolsActions.js'

export function useDietPlanController({ S, update, toast, isFa }) {
  const currentDayIdx = useMemo(() => getPersianDayIndex(new Date()), [])
  const [selectedIso, setSelectedIso] = useState(() => todayISO())
  const selectedDayIdx = useMemo(() => getPersianDayIndex(selectedIso), [selectedIso])
  const [activeTab, setActiveTab] = useState('plan')
  const [editingDayIdx, setEditingDayIdx] = useState(null)
  const [showInfoModal, setShowInfoModal] = useState(false)
  const [showUgcShareModal, setShowUgcShareModal] = useState(false)
  const [isPresetsModalOpen, setIsPresetsModalOpen] = useState(false)
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [isCopyDayOpen, setIsCopyDayOpen] = useState(false)
  const [swapTarget, setSwapTarget] = useState(null)
  const [confirmState, setConfirmState] = useState(null)
  const [isEditingCeiling, setIsEditingCeiling] = useState(false)
  const [tempCeilingInput, setTempCeilingInput] = useState('')
  const [isSyncing, setIsSyncing] = useState(false)
  const [hasLoadedRemote, setHasLoadedRemote] = useState(false)
  const [syncStatus, setSyncStatus] = useState('idle')

  const plan = useMemo(() => getActiveDietPlan(S, false), [S?.dietPlan])
  const activeDayRegimen = useMemo(() => (plan ? getDayRegimen(plan, selectedDayIdx) : null), [plan, selectedDayIdx])
  const activeDayTotals = useMemo(() => calculateRegimenDayTotals(activeDayRegimen), [activeDayRegimen])
  const dietaryStyle = S?.profile?.dietaryStyle || ''

  const handleSelectDietaryStyle = style => {
    update(s => {
      const next = withProfileUpdated(s, { dietaryStyle: style })
      Object.assign(s, next)
    })
    toast(t("Dietary style saved"))
  }

  const todayStr = todayISO()
  const todayRegimenData = useMemo(() => getTodayRegimen(S, todayStr, false), [S, S?.dietPlan, todayStr])
  const todayCalorieLogs = S?.calories?.days?.[todayStr] || null
  const todayActualNutrition = useMemo(() => computeTodayActualNutrition(todayCalorieLogs), [todayCalorieLogs])
  const autoSync = S?.dietPlan?.syncWithCalories ?? true

  useEffect(() => {
    try {
      const search = window.location.search
      if (search && (search.includes('presets=1') || search.includes('presets=true'))) setIsPresetsModalOpen(true)
      if (search && search.includes('tab=tools')) setActiveTab('tools')
    } catch {}
  }, [])

  useEffect(() => {
    let active = true
    const initBackendFetch = async () => {
      setIsSyncing(true)
      const res = await fetchDietPlan()
      if (!active) return
      setIsSyncing(false)
      setHasLoadedRemote(true)
      if (res.ok) {
        setSyncStatus('synced')
        if (res.plan) {
          update(draft => {
            if (!draft.dietPlan) draft.dietPlan = {}
            draft.dietPlan.plans = res.plans || [res.plan]
            draft.dietPlan.activePlanId = res.activePlanId || res.plan.id
          })
        }
      } else {
        setSyncStatus('idle')
      }
    }
    initBackendFetch()
    return () => { active = false }
  }, [update])

  const syncToBackend = async (targetPlan) => {
    setSyncStatus('saving')
    const res = await saveDietPlan(targetPlan)
    if (res.ok) setSyncStatus('synced')
    else {
      setSyncStatus('error')
      console.warn('[DietPlanView] save to backend failed:', res.error)
    }
  }

  const weeklyStats = useMemo(() => dietWeeklyStats(plan), [plan])

  const handleToggleAutoSync = () => {
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      const next = !(draft.dietPlan.syncWithCalories ?? true)
      draft.dietPlan.syncWithCalories = next
      if (next && activeDayRegimen) {
        if (!draft.calories) draft.calories = {}
        draft.calories.goals = syncRegimenToGoals(draft, activeDayRegimen)
      }
    })
    toast(autoSync ? t("Auto sync disabled") : t("Auto sync enabled"))
  }

  const handleSyncSelectedDayGoals = () => {
    if (!activeDayRegimen) return
    update(draft => {
      if (!draft.calories) draft.calories = {}
      draft.calories.goals = syncRegimenToGoals(draft, activeDayRegimen)
    })
    toast(isFa ? `اهداف روز ${WEEK_DAYS_FA[selectedDayIdx].name} در کالری‌شمار اعمال شد` : 'Day targets applied to calorie counter')
  }

  const handleLogSelectedDayMeals = () => {
    if (!activeDayRegimen || selectedDayIdx !== currentDayIdx) return
    const iso = todayISO()
    let count = 0
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.days) draft.calories.days = {}
      const dayLogs = draft.calories.days[iso] || { breakfast: [], lunch: [], dinner: [], snack: [] }
      const { updatedLogs, loggedCount } = logRegimenMealsToCalories(dayLogs, activeDayRegimen)
      draft.calories.days[iso] = updatedLogs
      count = loggedCount
      draft.calories.goals = syncRegimenToGoals(draft, activeDayRegimen)
    })
    toast(isFa ? `${toPersianDigits(count)} وعده در لاگ امروز کالری‌شمار ثبت شد` : `${count} meals logged to today`)
  }

  const handleSaveDay = (dayIdx, newDayData) => {
    let savedTarget = null
    update(draft => {
      const targetPlan = ensureActiveDietPlan(draft)
      if (!targetPlan.weeklyDays) targetPlan.weeklyDays = {}
      targetPlan.weeklyDays[dayIdx] = newDayData
      targetPlan.updatedAt = new Date().toISOString().split('T')[0]
      savedTarget = JSON.parse(JSON.stringify(targetPlan))
      if (dayIdx === currentDayIdx && (draft.dietPlan.syncWithCalories ?? true)) {
        if (!draft.calories) draft.calories = {}
        draft.calories.goals = syncRegimenToGoals(draft, newDayData)
      }
    })
    if (savedTarget) syncToBackend(savedTarget)
    toast(isFa ? `برنامه غذایی ${WEEK_DAYS_FA[dayIdx].name} به‌روز و با سرور همگام شد` : 'Day updated & synced')
  }

  const handleUpdateCalorieCeiling = (newTargetKcal) => {
    const safeKcal = clampCalorieCeiling(newTargetKcal)
    let savedTarget = null
    update(draft => {
      const targetPlan = ensureActiveDietPlan(draft)
      if (!targetPlan.weeklyDays) targetPlan.weeklyDays = {}
      const cur = targetPlan.weeklyDays[selectedDayIdx] || DEFAULT_DIET_PLAN.weeklyDays[selectedDayIdx]
      targetPlan.weeklyDays[selectedDayIdx] = { ...cur, targetKcal: safeKcal }
      targetPlan.updatedAt = new Date().toISOString().split('T')[0]
      savedTarget = JSON.parse(JSON.stringify(targetPlan))
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.goals) draft.calories.goals = {}
      draft.calories.goals.targetKcal = safeKcal
      draft.calories.goals.source = 'diet_regimen'
      draft.calories.goals.lastSyncedAt = Date.now()
    })
    setIsEditingCeiling(false)
    if (savedTarget) syncToBackend(savedTarget)
    toast(isFa ? `سقف کالری (${toPersianDigits(safeKcal)} kcal) تنظیم و در سرور ذخیره شد` : `Calorie ceiling updated to ${safeKcal} kcal`)
  }

  const handleDuplicateToDay = (fromIdx, toIdx) => {
    let savedTarget = null
    update(draft => {
      const targetPlan = ensureActiveDietPlan(draft)
      const updated = duplicateDayRegimen(targetPlan, fromIdx, toIdx)
      targetPlan.weeklyDays = updated.weeklyDays
      targetPlan.updatedAt = updated.updatedAt
      savedTarget = JSON.parse(JSON.stringify(targetPlan))
    })
    if (savedTarget) syncToBackend(savedTarget)
    toast(isFa ? `برنامه به ${WEEK_DAYS_FA[toIdx].name} کپی شد` : 'Copied to target day')
  }

  const uTurnLogs = useMemo(() => {
    const topLogs = Array.isArray(S?.dietPlan?.uTurnLogs) ? S.dietPlan.uTurnLogs : []
    const planLogs = Array.isArray(plan?.uTurnLogs) ? plan.uTurnLogs : []
    if (!planLogs.length) return topLogs
    if (!topLogs.length) return planLogs
    const seen = new Set(topLogs.map(item => item?.id))
    return [...topLogs, ...planLogs.filter(item => item && !seen.has(item.id))]
  }, [S?.dietPlan?.uTurnLogs, plan?.uTurnLogs])

  const todayTemptationScore = useMemo(() => {
    return calcTodayScore(getTodayTemptationLogs(S?.temptations?.logs, todayISO()))
  }, [S?.temptations?.logs])

  const handleAddUserUTurnLog = newLog => {
    let savedTarget = null
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      if (!Array.isArray(draft.dietPlan.uTurnLogs)) draft.dietPlan.uTurnLogs = []
      draft.dietPlan.uTurnLogs.unshift(newLog)
      const activePlan = getActiveDietPlan(draft, false)
      if (activePlan) {
        if (!Array.isArray(activePlan.uTurnLogs)) activePlan.uTurnLogs = []
        activePlan.uTurnLogs.unshift(newLog)
        savedTarget = JSON.parse(JSON.stringify(activePlan))
      }
    })
    if (savedTarget) syncToBackend(savedTarget)
    toast(t("Diet U-Turn logged"))
  }

  const handleDeleteUserUTurnLog = logId => {
    let savedTarget = null
    update(draft => {
      if (Array.isArray(draft.dietPlan?.uTurnLogs)) {
        draft.dietPlan.uTurnLogs = draft.dietPlan.uTurnLogs.filter(item => item.id !== logId)
      }
      const activePlan = getActiveDietPlan(draft, false)
      if (activePlan && Array.isArray(activePlan.uTurnLogs)) {
        activePlan.uTurnLogs = activePlan.uTurnLogs.filter(item => item.id !== logId)
        savedTarget = JSON.parse(JSON.stringify(activePlan))
      }
    })
    if (savedTarget) syncToBackend(savedTarget)
    toast(t("Item removed"))
  }

  const toolsActions = useDietToolsActions({
    update, toast, isFa, selectedDayIdx, currentDayIdx, activeDayRegimen, syncToBackend,
  })

  const executeLoadCoachTemplate = async () => {
    setIsSyncing(true)
    const res = await fetchDietTemplate()
    const templateToUse = res?.ok && res?.template ? res.template : DEFAULT_DIET_PLAN
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      draft.dietPlan.plans = [JSON.parse(JSON.stringify(templateToUse))]
      draft.dietPlan.activePlanId = templateToUse.id
      if (draft.dietPlan.syncWithCalories ?? true) {
        if (!draft.calories) draft.calories = {}
        draft.calories.goals = syncRegimenToGoals(draft, templateToUse.weeklyDays[currentDayIdx])
      }
    })
    await syncToBackend(templateToUse)
    setIsSyncing(false)
    toast(t("Coach template loaded & saved"))
  }

  const handleLoadCoachTemplate = () => {
    if (!plan) return executeLoadCoachTemplate()
    setConfirmState({
      title: t("Replace with coach template"),
      message: t("Replace your current plan with the coach template?"),
      confirmLabel: t("Replace"),
      tone: 'emerald',
      onConfirm: executeLoadCoachTemplate,
    })
  }

  const executeApplySportsPreset = async (presetPlan) => {
    const customPlan = buildUserPresetPlan(presetPlan, {
      authorName: S?.profile?.name, isFa, todayISO: todayISO(),
    })
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      draft.dietPlan.plans = [customPlan]
      draft.dietPlan.activePlanId = customPlan.id
      if (draft.dietPlan.syncWithCalories ?? true) {
        if (!draft.calories) draft.calories = {}
        const sampleDay = customPlan.weeklyDays?.[currentDayIdx] || Object.values(customPlan.weeklyDays || {})[0]
        if (sampleDay) draft.calories.goals = syncRegimenToGoals(draft, sampleDay)
      }
    })
    setIsSyncing(true)
    await syncToBackend(customPlan)
    setIsSyncing(false)
    toast(isFa ? `الگوی «${presetPlan.title || 'رژیم ورزشی'}» برای کل هفته اعمال شد` : 'Diet preset applied')
  }

  const handleApplySportsPreset = (presetPlan) => {
    if (!presetPlan) return
    if (!plan) return executeApplySportsPreset(presetPlan)
    setConfirmState({
      title: t("Replace current diet plan"),
      message: isFa ? `برنامهٔ فعلی شما با الگوی «${presetPlan.title || 'انتخابی'}» جایگزین می‌شود.` : 'Replace your current plan with this preset?',
      confirmLabel: t("Apply"),
      tone: 'emerald',
      onConfirm: () => executeApplySportsPreset(presetPlan),
    })
  }

  const handleCreateBlankPlan = async () => {
    const blankPlan = buildBlankDietPlan(isFa, todayISO())
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      draft.dietPlan.plans = [blankPlan]
      draft.dietPlan.activePlanId = blankPlan.id
    })
    await syncToBackend(blankPlan)
    toast(t("New blank plan created"))
  }

  const executeDeletePlan = async () => {
    const planIdToDelete = plan?.id
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      draft.dietPlan.plans = []
      draft.dietPlan.activePlanId = null
    })
    setIsSyncing(true)
    await deleteDietPlan(planIdToDelete)
    setIsSyncing(false)
    toast(t("Plan deleted"))
  }

  const handleDeletePlan = () => {
    setConfirmState({
      title: t("Delete diet plan"),
      message: t("Are you sure you want to permanently delete this diet plan?"),
      confirmLabel: t("Delete"),
      tone: 'danger',
      onConfirm: executeDeletePlan,
    })
  }

  const handlePullFromBackend = async () => {
    setIsSyncing(true)
    const res = await fetchDietPlan()
    setIsSyncing(false)
    if (res.ok) {
      if (res.plan) {
        update(draft => {
          if (!draft.dietPlan) draft.dietPlan = {}
          draft.dietPlan.plans = res.plans || [res.plan]
          draft.dietPlan.activePlanId = res.activePlanId || res.plan.id
        })
        setSyncStatus('synced')
        toast(t("Diet plan synced from server"))
      } else {
        toast(t("No diet plan found on server"))
      }
    } else {
      setSyncStatus('error')
      toast(isFa ? `خطا در اتصال به سرور: ${res.error || 'عدم دسترسی'}` : 'Sync failed')
    }
  }

  return {
    currentDayIdx, selectedIso, setSelectedIso, selectedDayIdx,
    activeTab, setActiveTab, editingDayIdx, setEditingDayIdx,
    showInfoModal, setShowInfoModal, showUgcShareModal, setShowUgcShareModal,
    isPresetsModalOpen, setIsPresetsModalOpen, isExportModalOpen, setIsExportModalOpen,
    isCopyDayOpen, setIsCopyDayOpen, swapTarget, setSwapTarget,
    confirmState, setConfirmState, isEditingCeiling, setIsEditingCeiling,
    tempCeilingInput, setTempCeilingInput, isSyncing, hasLoadedRemote, syncStatus,
    plan, activeDayRegimen, activeDayTotals, dietaryStyle, todayRegimenData,
    todayCalorieLogs, todayActualNutrition, autoSync, weeklyStats,
    uTurnLogs, todayTemptationScore,
    handleSelectDietaryStyle, handleToggleAutoSync, handleSyncSelectedDayGoals,
    handleLogSelectedDayMeals, handleSaveDay, handleUpdateCalorieCeiling,
    handleDuplicateToDay, handleAddUserUTurnLog, handleDeleteUserUTurnLog,
    handleLoadCoachTemplate, handleApplySportsPreset, handleCreateBlankPlan,
    handleDeletePlan, handlePullFromBackend,
    ...toolsActions,
  }
}
