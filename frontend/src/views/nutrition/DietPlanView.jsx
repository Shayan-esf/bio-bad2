import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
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
import DietDayEditorSheet from '@domains/today/features/diet-regimen/DietDayEditorSheet.jsx'
import DietUgcShareModal from '@domains/today/features/diet-regimen/DietUgcShareModal.jsx'
import {
  getTodayTemptationLogs,
  calcTodayScore,
} from '@domains/nutrition/index.js'
import { computeTodayActualNutrition } from '@domains/nutrition/lib/diet/diet-tools-model.js'
import { useDietToolsActions } from './diet/useDietToolsActions.js'
import { DietPromoSlider } from './diet/DietPromoSlider.jsx'
import { DIETARY_STYLE_OPTIONS, withProfileUpdated } from '@shared/lib/profile/profile-model.js'
import { EmptyDietPlan } from './diet/EmptyDietPlan.jsx'
import { CoachPrescriptionBanner } from './diet/CoachPrescriptionBanner.jsx'
import { WeeklyIntelligenceCard } from './diet/WeeklyIntelligenceCard.jsx'
import { WeekDayStrip } from './diet/WeekDayStrip.jsx'
import { DayDetailCard } from './diet/DayDetailCard.jsx'
import { DayMealsCard } from './diet/DayMealsCard.jsx'
import DietToolsSection from './diet/DietToolsSection.jsx'
import DietPlanModals from './DietPlanModals.jsx'
import DietPlanSyncAndEditors from './DietPlanSyncAndEditors.jsx'
import { DietPlanTabBar, DietPlanActiveDaySection } from './DietPlanSections.jsx'

export default function DietPlanView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'

  const currentDayIdx = useMemo(() => getPersianDayIndex(new Date()), [])
  const [selectedIso, setSelectedIso] = useState(() => todayISO())
  const selectedDayIdx = useMemo(() => getPersianDayIndex(selectedIso), [selectedIso])
  const [activeTab, setActiveTab] = useState('plan') // 'plan' | 'tools'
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
  const [syncStatus, setSyncStatus] = useState('idle') // 'idle' | 'synced' | 'saving' | 'error'

  // Active plan (returns null if user has no diet plan)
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

  // Today UGC data & live actuals from Calorie Counter
  const todayStr = todayISO()
  const todayRegimenData = useMemo(() => getTodayRegimen(S, todayStr, false), [S, S?.dietPlan, todayStr])
  const todayCalorieLogs = S?.calories?.days?.[todayStr] || null
  const todayActualNutrition = useMemo(
    () => computeTodayActualNutrition(todayCalorieLogs),
    [todayCalorieLogs]
  )

  const autoSync = S?.dietPlan?.syncWithCalories ?? true

  // Auto-open presets modal (?presets=1) or tools tab (?tab=tools) via query param
  useEffect(() => {
    try {
      const search = window.location.search
      if (search && (search.includes('presets=1') || search.includes('presets=true'))) {
        setIsPresetsModalOpen(true)
      }
      if (search && search.includes('tab=tools')) {
        setActiveTab('tools')
      }
    } catch {}
  }, [])

  // Initial fetch from backend API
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

  // Helper to persist updated plan to backend
  const syncToBackend = async (targetPlan) => {
    setSyncStatus('saving')
    const res = await saveDietPlan(targetPlan)
    if (res.ok) {
      setSyncStatus('synced')
    } else {
      setSyncStatus('error')
      console.warn('[DietPlanView] save to backend failed:', res.error)
    }
  }

  // Weekly stats calculations
  const weeklyStats = useMemo(() => dietWeeklyStats(plan), [plan])

  // Handlers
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
    toast(
      autoSync
        ? (t("Auto sync disabled"))
        : (t("Auto sync enabled"))
    )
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
      const dayLogs = draft.calories.days[iso] || {
        breakfast: [],
        lunch: [],
        dinner: [],
        snack: [],
      }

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

  // Set explicit daily/weekly calorie limit and sync immediately
  const handleUpdateCalorieCeiling = (newTargetKcal) => {
    const safeKcal = clampCalorieCeiling(newTargetKcal)
    let savedTarget = null
    update(draft => {
      const targetPlan = ensureActiveDietPlan(draft)

      if (!targetPlan.weeklyDays) targetPlan.weeklyDays = {}
      const cur = targetPlan.weeklyDays[selectedDayIdx] || DEFAULT_DIET_PLAN.weeklyDays[selectedDayIdx]
      const updatedDay = {
        ...cur,
        targetKcal: safeKcal,
      }
      targetPlan.weeklyDays[selectedDayIdx] = updatedDay
      targetPlan.updatedAt = new Date().toISOString().split('T')[0]
      savedTarget = JSON.parse(JSON.stringify(targetPlan))

      // Sync directly to S.calories.goals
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

  // Diet U-Turn (دور برگردان) Logs — read from dietPlan.uTurnLogs with fallback to active plan logs
  const uTurnLogs = useMemo(() => {
    const topLogs = Array.isArray(S?.dietPlan?.uTurnLogs) ? S.dietPlan.uTurnLogs : []
    const planLogs = Array.isArray(plan?.uTurnLogs) ? plan.uTurnLogs : []
    if (!planLogs.length) return topLogs
    if (!topLogs.length) return planLogs
    const seen = new Set(topLogs.map(item => item?.id))
    return [...topLogs, ...planLogs.filter(item => item && !seen.has(item.id))]
  }, [S?.dietPlan?.uTurnLogs, plan?.uTurnLogs])

  const todayTemptationScore = useMemo(() => {
    const todayLogs = getTodayTemptationLogs(S?.temptations?.logs, todayISO())
    return calcTodayScore(todayLogs)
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

  const {
    handleLogSingleMeal,
    handleReplaceMealItem,
    handleCopyToMultipleDays,
    handleApplyTdeeTargets,
    handleApplyCalorieBanking,
    handleUpdateMealTiming,
    handleUpdatePrepChecklist,
    handleToggleGroceryChecked,
    handleClearGroceryChecked,
    handleAddSatietyLog,
    handleDeleteSatietyLog,
  } = useDietToolsActions({
    update,
    toast,
    isFa,
    selectedDayIdx,
    currentDayIdx,
    activeDayRegimen,
    syncToBackend,
  })

  // Load coach template from backend or fallback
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
    if (!plan) {
      executeLoadCoachTemplate()
      return
    }
    setConfirmState({
      title: t("Replace with coach template"),
      message: t("Replace your current plan with the coach template?"),
      confirmLabel: t("Replace"),
      tone: 'emerald',
      onConfirm: executeLoadCoachTemplate,
    })
  }

  // Apply a 7-day sports diet preset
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
        if (sampleDay) {
          draft.calories.goals = syncRegimenToGoals(draft, sampleDay)
        }
      }
    })
    setIsSyncing(true)
    await syncToBackend(customPlan)
    setIsSyncing(false)
    toast(isFa ? `الگوی «${presetPlan.title || 'رژیم ورزشی'}» برای کل هفته اعمال شد` : 'Diet preset applied')
  }

  const handleApplySportsPreset = (presetPlan) => {
    if (!presetPlan) return
    if (!plan) {
      executeApplySportsPreset(presetPlan)
      return
    }
    setConfirmState({
      title: t("Replace current diet plan"),
      message: isFa ? `برنامهٔ فعلی شما با الگوی «${presetPlan.title || 'انتخابی'}» جایگزین می‌شود.` : 'Replace your current plan with this preset?',
      confirmLabel: t("Apply"),
      tone: 'emerald',
      onConfirm: () => executeApplySportsPreset(presetPlan),
    })
  }

  // Create a brand new blank plan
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

  // Delete / clear diet plan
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

  // Refresh manually from backend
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

  return (
    <div className="narrow pb-24 relative isolate min-h-screen" dir="rtl">
      {/* 1. Header (Hidden during fullscreen editing) */}
      {editingDayIdx === null && (
        <PageHeader
          title={t("Diet plan")}
          subtitle={t("Meals and weekly targets")}
          backTo="/"
          showBack={true}
          icon="dietPlan"
          iconColor="emerald"
          iconSize="lg"
          heroImage="hero-diet-plan.webp"
          onInfo={() => setShowInfoModal(true)}
          infoTitle={t("Diet regimen guide")}
          onShare={plan ? () => setShowUgcShareModal(true) : undefined}
          shareTitle={t("Share today regimen")}
          actions={<button type="button" onClick={() => nav('/calories')} className="iconbtn text-emerald-600 dark:text-emerald-400" aria-label={t("Calorie counter")}><Icon name="apple" size={17} /></button>}
        />
      )}

      {/* Top Segmented Tabs: Meal Plan vs Diet Companion Tools */}
      {editingDayIdx === null && (
        <DietPlanTabBar activeTab={activeTab} setActiveTab={setActiveTab} isFa={isFa} />
      )}

      {/* TAB 1: Meal Plan */}
      {(activeTab === 'plan' || editingDayIdx !== null) && (
        <>
          {/* Empty State View if no plan exists */}
          {!plan && !hasLoadedRemote ? (
            <div className="card emerald mb-4 rounded-3xl p-5 text-sm text-[var(--label-2)]" data-tone="emerald" role="status">{t("Checking your meal plan...")}</div>
          ) : !plan ? (
            <EmptyDietPlan
              isFa={isFa}
              isSyncing={isSyncing}
              dietaryStyle={dietaryStyle}
              dietaryOptions={DIETARY_STYLE_OPTIONS}
              onSelectDietaryStyle={handleSelectDietaryStyle}
              onOpenPresets={() => setIsPresetsModalOpen(true)}
              onLoadCoachTemplate={handleLoadCoachTemplate}
              onCreateBlankPlan={handleCreateBlankPlan}
              onPullFromBackend={handlePullFromBackend}
            />
          ) : (
            <>
              {/* Dedicated Coach Prescription Hero Banner */}
              {(plan.isCoachPrescribed || plan.authorRole === 'coach') && (
                <CoachPrescriptionBanner plan={plan} />
              )}

              {/* 7-Day Calendar Strip (shared DateStrip) */}
              <WeekDayStrip
                plan={plan}
                S={S}
                selectedIso={selectedIso}
                onSelectIso={setSelectedIso}
                isFa={isFa}
              />

              {/* Active Day Detailed Container */}
              <DietPlanActiveDaySection
                activeDayRegimen={activeDayRegimen}
                activeDayTotals={activeDayTotals}
                todayActualNutrition={todayActualNutrition}
                todayCalorieLogs={todayCalorieLogs}
                selectedDayIdx={selectedDayIdx}
                currentDayIdx={currentDayIdx}
                isEditingCeiling={isEditingCeiling}
                tempCeilingInput={tempCeilingInput}
                setTempCeilingInput={setTempCeilingInput}
                setIsEditingCeiling={setIsEditingCeiling}
                handleUpdateCalorieCeiling={handleUpdateCalorieCeiling}
                setEditingDayIdx={setEditingDayIdx}
                setIsCopyDayOpen={setIsCopyDayOpen}
                handleSyncSelectedDayGoals={handleSyncSelectedDayGoals}
                handleLogSelectedDayMeals={handleLogSelectedDayMeals}
                setSwapTarget={setSwapTarget}
                handleLogSingleMeal={handleLogSingleMeal}
              />

              {/* Weekly Intelligence & Sync Card */}
              <WeeklyIntelligenceCard
                plan={plan}
                isFa={isFa}
                syncStatus={syncStatus}
                weeklyStats={weeklyStats}
                autoSync={autoSync}
                onOpenPresets={() => setIsPresetsModalOpen(true)}
                onLoadCoachTemplate={handleLoadCoachTemplate}
                onDeletePlan={handleDeletePlan}
                onToggleAutoSync={handleToggleAutoSync}
              />

              <DietPlanSyncAndEditors
                editingDayIdx={editingDayIdx}
                setEditingDayIdx={setEditingDayIdx}
                isSyncing={isSyncing}
                handlePullFromBackend={handlePullFromBackend}
                setIsExportModalOpen={setIsExportModalOpen}
                plan={plan}
                activeDayRegimen={activeDayRegimen}
                handleSaveDay={handleSaveDay}
                handleDuplicateToDay={handleDuplicateToDay}
                todayRegimenData={todayRegimenData}
                showUgcShareModal={showUgcShareModal}
                setShowUgcShareModal={setShowUgcShareModal}
                toast={toast}
              />
            </>
          )}

          {/* Coach package promo: the admin ticks which diet states see it (no plan / self plan / coach plan) */}
          {editingDayIdx === null && <DietPromoSlider className="mb-3" />}
        </>
      )}

      {/* TAB 2: Diet Companion Tools */}
      {activeTab === 'tools' && editingDayIdx === null && (
        <DietToolsSection
          S={S}
          plan={plan}
          todayRegimen={todayRegimenData?.dayRegimen || activeDayRegimen}
          currentDayIdx={currentDayIdx}
          isFa={isFa}
          uTurnLogs={uTurnLogs}
          todayTemptationScore={todayTemptationScore}
          onNavigateTemptations={() => nav('/temptations')}
          onAddUTurnLog={handleAddUserUTurnLog}
          onDeleteUTurnLog={handleDeleteUserUTurnLog}
          onApplyTdeeTargets={handleApplyTdeeTargets}
          onApplyBanking={handleApplyCalorieBanking}
          onUpdateMealTiming={handleUpdateMealTiming}
          onUpdatePrepChecklist={handleUpdatePrepChecklist}
          onToggleGroceryChecked={handleToggleGroceryChecked}
          onClearGroceryChecked={handleClearGroceryChecked}
          onAddSatietyLog={handleAddSatietyLog}
          onDeleteSatietyLog={handleDeleteSatietyLog}
          onToast={toast}
        />
      )}

      <DietPlanModals
        showInfoModal={showInfoModal}
        setShowInfoModal={setShowInfoModal}
        isPresetsModalOpen={isPresetsModalOpen}
        setIsPresetsModalOpen={setIsPresetsModalOpen}
        handleApplySportsPreset={handleApplySportsPreset}
        S={S}
        isFa={isFa}
        swapTarget={swapTarget}
        setSwapTarget={setSwapTarget}
        handleReplaceMealItem={handleReplaceMealItem}
        isCopyDayOpen={isCopyDayOpen}
        setIsCopyDayOpen={setIsCopyDayOpen}
        plan={plan}
        selectedDayIdx={selectedDayIdx}
        handleCopyToMultipleDays={handleCopyToMultipleDays}
        confirmState={confirmState}
        setConfirmState={setConfirmState}
        isExportModalOpen={isExportModalOpen}
        setIsExportModalOpen={setIsExportModalOpen}
      />
    </div>
  )
}
