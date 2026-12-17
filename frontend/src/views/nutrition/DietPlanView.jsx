import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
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
import DietRegimenInfoModal from '@domains/today/features/diet-regimen/DietRegimenInfoModal.jsx'
import DietUgcShareModal from '@domains/today/features/diet-regimen/DietUgcShareModal.jsx'
import PlanExportModal from '@domains/plan/components/PlanExportModal.jsx'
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
import DietPresetsBottomSheet from './diet/DietPresetsBottomSheet.jsx'
import DietConfirmSheet from './diet/DietConfirmSheet.jsx'
import DietFoodSwapSheet from './diet/DietFoodSwapSheet.jsx'
import DietCopyDaySheet from './diet/DietCopyDaySheet.jsx'
import DietToolsSection from './diet/DietToolsSection.jsx'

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
    toast(isFa ? 'سبک رژیم غذایی شما با موفقیت ثبت شد' : 'Dietary style saved')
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
        ? (isFa ? 'همگام‌سازی خودکار غیرفعال شد' : 'Auto sync disabled')
        : (isFa ? 'همگام‌سازی خودکار با کالری‌شمار فعال شد' : 'Auto sync enabled')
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
    toast(isFa ? 'ثبت دور برگردان با موفقیت انجام شد' : 'Diet U-Turn logged')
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
    toast(isFa ? 'مورد حذف شد' : 'Item removed')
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
    toast(isFa ? 'رژیم پیشنهادی مربی با موفقیت فعال و در سرور ذخیره شد' : 'Coach template loaded & saved')
  }

  const handleLoadCoachTemplate = () => {
    if (!plan) {
      executeLoadCoachTemplate()
      return
    }
    setConfirmState({
      title: isFa ? 'جایگزینی با نمونهٔ مربی' : 'Replace with coach template',
      message: isFa ? 'برنامهٔ فعلی شما با رژیم نمونهٔ مربی جایگزین می‌شود. ادامه می‌دهید؟' : 'Replace your current plan with the coach template?',
      confirmLabel: isFa ? 'جایگزین کن' : 'Replace',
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
      title: isFa ? 'تغییر برنامهٔ غذایی هفته' : 'Replace current diet plan',
      message: isFa ? `برنامهٔ فعلی شما با الگوی «${presetPlan.title || 'انتخابی'}» جایگزین می‌شود.` : 'Replace your current plan with this preset?',
      confirmLabel: isFa ? 'اعمال الگو' : 'Apply',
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
    toast(isFa ? 'رژیم غذایی جدید ایجاد شد' : 'New blank plan created')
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
    toast(isFa ? 'برنامه رژیم حذف شد' : 'Plan deleted')
  }

  const handleDeletePlan = () => {
    setConfirmState({
      title: isFa ? 'حذف برنامهٔ غذایی' : 'Delete diet plan',
      message: isFa ? 'آیا از حذف کامل این برنامهٔ غذایی اطمینان دارید؟ این کار قابل بازگشت نیست.' : 'Are you sure you want to permanently delete this diet plan?',
      confirmLabel: isFa ? 'حذف برنامه' : 'Delete',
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
        toast(isFa ? 'رژیم غذایی از سرور دریافت و به‌روز شد' : 'Diet plan synced from server')
      } else {
        toast(isFa ? 'هیچ رژیمی روی سرور یافت نشد' : 'No diet plan found on server')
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
          title={isFa ? 'برنامهٔ غذایی' : 'Diet plan'}
          subtitle={isFa ? 'وعده‌ها و اهداف هفته' : 'Meals and weekly targets'}
          backTo="/"
          showBack={true}
          icon="clipboard"
          iconColor="emerald"
          iconSize="lg"
          heroImage="hero-diet-plan.webp"
          onInfo={() => setShowInfoModal(true)}
          infoTitle={isFa ? 'راهنمای علمی رژیم هفتگی و سقف کالری' : 'Diet regimen guide'}
          onShare={plan ? () => setShowUgcShareModal(true) : undefined}
          shareTitle={isFa ? 'اشتراک‌گذاری رژیم غذایی امروز (UGC)' : 'Share today regimen'}
          actions={<button type="button" onClick={() => nav('/calories')} className="iconbtn text-emerald-600 dark:text-emerald-400" aria-label={isFa ? 'کالری‌شمار' : 'Calorie counter'}><Icon name="apple" size={17} /></button>}
        />
      )}

      {/* Top Segmented Tabs: Meal Plan vs Diet Companion Tools */}
      {editingDayIdx === null && (
        <div
          role="tablist"
          aria-label={isFa ? 'بخش‌های برنامه غذایی' : 'Diet plan sections'}
          className="mb-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-emerald-500/15 bg-[var(--surface-1)] p-1.5 shadow-2xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'plan'}
            onClick={() => setActiveTab('plan')}
            className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-xs font-black transition-all ${
              activeTab === 'plan'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-[var(--label-2)] hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300'
            }`}
          >
            <Icon name="clipboard" size={15} />
            <span>{isFa ? 'برنامهٔ غذایی' : 'Meal plan'}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tools'}
            onClick={() => setActiveTab('tools')}
            className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-xs font-black transition-all ${
              activeTab === 'tools'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-[var(--label-2)] hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300'
            }`}
          >
            <Icon name="sparkles" size={15} />
            <span>{isFa ? 'ابزارهای رژیم' : 'Diet tools'}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none tabular-nums ${
                activeTab === 'tools'
                  ? 'bg-white/20 text-white'
                  : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {isFa ? toPersianDigits(10) : '10'}
            </span>
          </button>
        </div>
      )}

      {/* TAB 1: Meal Plan */}
      {(activeTab === 'plan' || editingDayIdx !== null) && (
        <>
          {/* Empty State View if no plan exists */}
          {!plan && !hasLoadedRemote ? (
            <div className="card emerald mb-4 rounded-3xl p-5 text-sm text-[var(--label-2)]" data-tone="emerald" role="status">{isFa ? 'در حال بررسی برنامهٔ غذایی...' : 'Checking your meal plan...'}</div>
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
              {activeDayRegimen && (
                <>
                  <DayDetailCard
                    activeDayRegimen={activeDayRegimen}
                    activeDayTotals={activeDayTotals}
                    todayActualNutrition={todayActualNutrition}
                    selectedDayIdx={selectedDayIdx}
                    currentDayIdx={currentDayIdx}
                    isEditingCeiling={isEditingCeiling}
                    tempCeilingInput={tempCeilingInput}
                    onTempCeilingChange={setTempCeilingInput}
                    onStartCeilingEdit={() => {
                      setTempCeilingInput(String(activeDayRegimen.targetKcal || 2000))
                      setIsEditingCeiling(true)
                    }}
                    onCancelCeiling={() => setIsEditingCeiling(false)}
                    onSaveCeiling={handleUpdateCalorieCeiling}
                    onEditDay={() => setEditingDayIdx(selectedDayIdx)}
                    onOpenCopyDay={() => setIsCopyDayOpen(true)}
                    onSyncGoals={handleSyncSelectedDayGoals}
                    onLogMeals={handleLogSelectedDayMeals}
                  />

                  <DayMealsCard
                    activeDayRegimen={activeDayRegimen}
                    todayCalorieLogs={todayCalorieLogs}
                    isToday={selectedDayIdx === currentDayIdx}
                    onEditDay={() => setEditingDayIdx(selectedDayIdx)}
                    onOpenSwap={(slotKey, itemIndex, item) => setSwapTarget({ slotKey, itemIndex, item })}
                    onLogSingleMeal={handleLogSingleMeal}
                  />
                </>
              )}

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

              {/* Plan Sync & PDF Utility Actions */}
              {editingDayIdx === null && (
                <div className="mb-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handlePullFromBackend}
                    disabled={isSyncing}
                    className="flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-2.5 text-xs font-extrabold text-emerald-700 transition-colors hover:bg-emerald-500/15 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
                  >
                    <Icon name="refresh" className={isSyncing ? 'animate-spin shrink-0' : 'shrink-0'} size={14} />
                    <span className="truncate">{isFa ? 'دریافت از سرور' : 'Refresh'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsExportModalOpen(true)}
                    disabled={!plan}
                    className="flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-1)] px-2.5 text-xs font-extrabold text-[var(--label)] transition-colors hover:border-emerald-500/30 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:text-emerald-300"
                  >
                    <Icon name="share" className="shrink-0" size={14} />
                    <span className="truncate">{isFa ? 'خروجی PDF' : 'Export PDF'}</span>
                  </button>
                </div>
              )}

              {/* Fullscreen Day Editor Sheet Modal */}
              {editingDayIdx !== null && activeDayRegimen && (
                <DietDayEditorSheet
                  isOpen={true}
                  onClose={() => setEditingDayIdx(null)}
                  dayIndex={editingDayIdx}
                  dayData={getDayRegimen(plan, editingDayIdx)}
                  onSaveDay={handleSaveDay}
                  onDuplicateToDay={handleDuplicateToDay}
                />
              )}

              {/* Today UGC Share Modal */}
              {todayRegimenData && (
                <DietUgcShareModal
                  isOpen={showUgcShareModal}
                  onClose={() => setShowUgcShareModal(false)}
                  todayRegimenData={todayRegimenData}
                  onCopySuccess={msg => toast(msg)}
                />
              )}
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

      <DietRegimenInfoModal isOpen={showInfoModal} onClose={() => setShowInfoModal(false)} />

      <DietPresetsBottomSheet
        isOpen={isPresetsModalOpen}
        onClose={() => setIsPresetsModalOpen(false)}
        onApplyPreset={handleApplySportsPreset}
        authorName={S?.profile?.name || (isFa ? 'ورزشکار' : 'Self')}
        isFa={isFa}
      />

      <DietFoodSwapSheet
        target={swapTarget}
        isFa={isFa}
        onSelectSwap={handleReplaceMealItem}
        onClose={() => setSwapTarget(null)}
      />

      <DietCopyDaySheet
        isOpen={isCopyDayOpen}
        plan={plan}
        sourceDayIdx={selectedDayIdx}
        isFa={isFa}
        onConfirmCopy={handleCopyToMultipleDays}
        onClose={() => setIsCopyDayOpen(false)}
      />

      <DietConfirmSheet
        isOpen={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel}
        tone={confirmState?.tone || 'emerald'}
        isFa={isFa}
        onConfirm={confirmState?.onConfirm}
        onClose={() => setConfirmState(null)}
      />

      {/* 10. Universal Official Plan PDF Export Modal */}
      <PlanExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        mode="athlete"
        athlete={S?.profile || { name: 'ورزشکار بیوپاد', weightKg: S?.profile?.weight || 75 }}
        routines={S?.routines || []}
        dietPlan={plan}
        nutrition={S?.nutrition}
        coachName={plan?.author || S?.coach?.name || 'مربی رسمی بیوپاد'}
        gymName="سامانه هوشمند بیوپاد (BioPod Performance)"
      />
    </div>
  )
}
