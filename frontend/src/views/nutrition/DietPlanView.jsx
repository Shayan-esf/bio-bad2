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
import DietPresetsBottomSheet from './diet/DietPresetsBottomSheet.jsx'
import PlanExportModal from '@domains/plan/components/PlanExportModal.jsx'
import FastingControlCard from '@domains/today/features/fasting/FastingControlCard.jsx'
import {
  DietAssessmentCta,
  DietUTurnCard,
  getTodayTemptationLogs,
  calcTodayScore,
} from '@domains/nutrition/index.js'
import { DietPromoSlider } from './diet/DietPromoSlider.jsx'
import { DIETARY_STYLE_OPTIONS, withProfileUpdated } from '@shared/lib/profile/profile-model.js'
import { EmptyDietPlan } from './diet/EmptyDietPlan.jsx'
import { CoachPrescriptionBanner } from './diet/CoachPrescriptionBanner.jsx'
import { WeeklyIntelligenceCard } from './diet/WeeklyIntelligenceCard.jsx'
import { WeekDayStrip } from './diet/WeekDayStrip.jsx'
import { DayDetailCard } from './diet/DayDetailCard.jsx'
import SmartFoodSwapCard from './diet/tools/SmartFoodSwapCard.jsx'
import TdeeMacroCalculatorCard from './diet/tools/TdeeMacroCalculatorCard.jsx'
import MealPrepTimingCard from './diet/tools/MealPrepTimingCard.jsx'
import SatietyDigestionCard from './diet/tools/SatietyDigestionCard.jsx'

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

  // Today UGC data
  const todayRegimenData = useMemo(() => getTodayRegimen(S, todayISO(), false), [S, S?.dietPlan])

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

  // Diet Companion Tools: TDEE Apply, Meal Prep & Timing, Satiety & Digestion Logs
  const mealTiming = S?.dietPlan?.mealTiming || null
  const prepChecklist = S?.dietPlan?.prepChecklist || null
  const satietyLogs = S?.dietPlan?.satietyLogs || []

  const handleApplyTdeeTargets = (result, scope = 'week') => {
    let savedTarget = null
    const targetDayIndices = scope === 'week' ? [0, 1, 2, 3, 4, 5, 6] : [currentDayIdx]
    update(draft => {
      const targetPlan = ensureActiveDietPlan(draft)
      if (!targetPlan.weeklyDays) targetPlan.weeklyDays = {}
      for (const idx of targetDayIndices) {
        const cur = targetPlan.weeklyDays[idx] || DEFAULT_DIET_PLAN.weeklyDays[idx]
        targetPlan.weeklyDays[idx] = {
          ...cur,
          targetKcal: result.targetKcal,
          proteinGrams: result.proteinGrams,
          carbsGrams: result.carbsGrams,
          fatGrams: result.fatGrams,
        }
      }
      targetPlan.updatedAt = new Date().toISOString().split('T')[0]
      savedTarget = JSON.parse(JSON.stringify(targetPlan))

      if (!draft.calories) draft.calories = {}
      draft.calories.goals = syncRegimenToGoals(draft, targetPlan.weeklyDays[currentDayIdx])
    })
    if (savedTarget) syncToBackend(savedTarget)
    toast(
      scope === 'week'
        ? (isFa ? `هدف ${toPersianDigits(result.targetKcal)} کالری روی کل هفته اعمال شد` : `${result.targetKcal} kcal applied to full week`)
        : (isFa ? `هدف ${toPersianDigits(result.targetKcal)} کالری روی امروز اعمال شد` : `${result.targetKcal} kcal applied to today`)
    )
  }

  const handleUpdateMealTiming = nextTiming => {
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      draft.dietPlan.mealTiming = nextTiming
    })
  }

  const handleUpdatePrepChecklist = nextChecklist => {
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      draft.dietPlan.prepChecklist = nextChecklist
    })
  }

  const handleAddSatietyLog = entry => {
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = {}
      const prev = Array.isArray(draft.dietPlan.satietyLogs) ? draft.dietPlan.satietyLogs : []
      draft.dietPlan.satietyLogs = [entry, ...prev].slice(0, 60)
    })
    toast(isFa ? 'وضعیت سیری و هضم ثبت شد' : 'Satiety & digestion logged')
  }

  const handleDeleteSatietyLog = logId => {
    update(draft => {
      if (!draft.dietPlan?.satietyLogs) return
      draft.dietPlan.satietyLogs = draft.dietPlan.satietyLogs.filter(item => item.id !== logId)
    })
    toast(isFa ? 'مورد حذف شد' : 'Entry removed')
  }

  // Load coach template from backend or fallback
  const handleLoadCoachTemplate = async () => {
    if (plan && !window.confirm(isFa ? 'برنامهٔ فعلی با نمونهٔ مربی جایگزین شود؟' : 'Replace your current plan with the coach template?')) return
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

  // Apply a 7-day sports diet preset (Bulk, Cut, Vegan, Keto, etc.)
  const handleApplySportsPreset = async (presetPlan) => {
    if (!presetPlan) return
    if (plan && !window.confirm(isFa ? 'برنامهٔ فعلی با برنامهٔ انتخابی جایگزین شود؟' : 'Replace your current plan with this preset?')) return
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
    toast(isFa ? `الگوی «${presetPlan.title || 'رژیم ورزشی'}» با موفقیت برای کل هفته اعمال شد!` : 'Sports preset applied')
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
  const handleDeletePlan = async () => {
    if (!window.confirm(isFa ? 'آیا از حذف کامل این برنامه رژیم اطمینان دارید؟' : 'Delete this diet plan?')) return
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
    <div className="narrow pb-24" dir="rtl">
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
              {isFa ? toPersianDigits(8) : '8'}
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
                <DayDetailCard
                  activeDayRegimen={activeDayRegimen}
                  activeDayTotals={activeDayTotals}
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
                  onSyncGoals={handleSyncSelectedDayGoals}
                  onLogMeals={handleLogSelectedDayMeals}
                />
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
        <section className="mb-4 space-y-3" aria-label={isFa ? 'ابزارهای همراه رژیم' : 'Diet tools'}>
          {/* Smart Food Swap (جایگزین هوشمند غذا) */}
          <SmartFoodSwapCard
            todayRegimen={todayRegimenData?.dayRegimen || activeDayRegimen}
            isFa={isFa}
          />

          {/* TDEE & Macro Calculator with Direct Apply */}
          <TdeeMacroCalculatorCard
            profile={S?.profile}
            isFa={isFa}
            onApplyTargets={handleApplyTdeeTargets}
          />

          {/* Meal Prep & Timing Checklist */}
          <MealPrepTimingCard
            timing={mealTiming}
            checklist={prepChecklist}
            plan={plan}
            currentDayIdx={currentDayIdx}
            isFa={isFa}
            onUpdateTiming={handleUpdateMealTiming}
            onUpdateChecklist={handleUpdatePrepChecklist}
          />

          {/* Satiety & Digestion Log */}
          <SatietyDigestionCard
            logs={satietyLogs}
            isFa={isFa}
            onAddLog={handleAddSatietyLog}
            onDeleteLog={handleDeleteSatietyLog}
          />

          {/* Diet Assessment & Well-Being CTA */}
          <DietAssessmentCta />

          {/* Intermittent fasting: enable + configure here, card shows up on Today */}
          <FastingControlCard S={S} />

          {/* Diet U-Turn (دور برگردان) */}
          <DietUTurnCard
            logs={uTurnLogs}
            onAddLog={handleAddUserUTurnLog}
            onDeleteLog={handleDeleteUserUTurnLog}
          />

          {/* Temptations Resistance Tracker */}
          <button
            type="button"
            onClick={() => nav('/temptations')}
            className="card emerald group block w-full cursor-pointer rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 text-start shadow-sm transition-all hover:border-emerald-500/35 active:scale-[0.99]"
            data-tone="emerald"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
                  <Icon name="shieldCheck" size={20} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <strong className="text-sm font-black text-[var(--label)]">
                      {isFa ? 'مدیریت وسوسه' : 'Craving management'}
                    </strong>
                    <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      {isFa ? 'مقاومت غذایی' : 'Craving shield'}
                    </span>
                  </div>
                  <p className="mb-0 mt-0.5 text-[11.5px] text-[var(--label-2)]">
                    {isFa ? 'ثبت لحظه‌های وسوسه و امتیاز مقاومت امروز' : 'Log cravings and track your daily resistance'}
                  </p>
                </div>
              </div>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 transition-transform group-hover:-translate-x-0.5 dark:text-emerald-300">
                <Icon name="chevronLeft" size={16} />
              </span>
            </div>

            <div className="mt-3 rounded-2xl bg-emerald-500/[0.06] px-3 py-2.5">
              <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
                <span className="font-bold text-[var(--label-2)]">
                  {isFa ? 'امتیاز مقاومت امروز' : 'Today’s resistance score'}
                </span>
                <span className="font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                  {isFa ? `${toPersianDigits(todayTemptationScore)} از ${toPersianDigits(60)}` : `${todayTemptationScore} / 60`}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-emerald-500/15">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-400"
                  style={{ width: `${Math.min(100, Math.round((todayTemptationScore / 60) * 100))}%` }}
                />
              </div>
            </div>
          </button>
        </section>
      )}

      <DietRegimenInfoModal isOpen={showInfoModal} onClose={() => setShowInfoModal(false)} />

      {/* 9. Dedicated 7-Day Diet Presets Bottom Sheet */}
      <DietPresetsBottomSheet
        isOpen={isPresetsModalOpen}
        onClose={() => setIsPresetsModalOpen(false)}
        onApplyPreset={handleApplySportsPreset}
        authorName={S?.profile?.name || (isFa ? 'ورزشکار' : 'Self')}
        isFa={isFa}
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
