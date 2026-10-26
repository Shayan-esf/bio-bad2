import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Icon from '../../components/ui/Icon.jsx'
import CardIcon from '../../components/ui/CardIcon.jsx'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../lib/i18n/i18n.js'
import { todayISO } from '../../lib/i18n/format.js'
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
} from '../../lib/diet/diet-service.js'
import {
  fetchDietPlan,
  saveDietPlan,
  deleteDietPlan,
  fetchDietTemplate,
} from '../../lib/diet/diet-api.js'
import DietDayEditorSheet from '../../domains/today/features/diet-regimen/DietDayEditorSheet.jsx'
import DietRegimenInfoModal from '../../domains/today/features/diet-regimen/DietRegimenInfoModal.jsx'
import DietUgcShareModal from '../../domains/today/features/diet-regimen/DietUgcShareModal.jsx'
import SportsDietPresetsModal from '../../domains/trainer/features/nutrition-prescriptions/components/SportsDietPresetsModal.jsx'
import PlanExportModal from '../../components/plan/PlanExportModal.jsx'
import FeatureUnlockGate from '../../components/ui/FeatureUnlockGate.jsx'
import { DIETARY_STYLE_OPTIONS, withProfileUpdated } from '../../lib/profile/profile-model.js'

export default function DietPlanView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'

  const currentDayIdx = useMemo(() => getPersianDayIndex(new Date()), [])
  const [selectedDayIdx, setSelectedDayIdx] = useState(currentDayIdx)
  const [editingDayIdx, setEditingDayIdx] = useState(null)
  const [showInfoModal, setShowInfoModal] = useState(false)
  const [showUgcShareModal, setShowUgcShareModal] = useState(false)
  const [isPresetsModalOpen, setIsPresetsModalOpen] = useState(false)
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [isEditingCeiling, setIsEditingCeiling] = useState(false)
  const [tempCeilingInput, setTempCeilingInput] = useState('')
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncStatus, setSyncStatus] = useState('idle') // 'idle' | 'synced' | 'saving' | 'error'

  // Active plan (returns null if user has no diet plan)
  const plan = useMemo(() => getActiveDietPlan(S, false), [S?.dietPlan])
  const activeDayRegimen = useMemo(() => (plan ? getDayRegimen(plan, selectedDayIdx) : null), [plan, selectedDayIdx])
  const activeDayTotals = useMemo(() => calculateRegimenDayTotals(activeDayRegimen), [activeDayRegimen])

  const hasDietaryStyle = Boolean(S?.profile?.dietaryStyle && S?.profile?.dietaryStyle !== 'none')

  // Today UGC data
  const todayRegimenData = useMemo(() => getTodayRegimen(S, todayISO(), false), [S, S?.dietPlan])

  const autoSync = S?.dietPlan?.syncWithCalories ?? true

  // Initial fetch from backend API
  useEffect(() => {
    let active = true
    const initBackendFetch = async () => {
      setIsSyncing(true)
      const res = await fetchDietPlan()
      if (!active) return
      setIsSyncing(false)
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
  const weeklyStats = useMemo(() => {
    if (!plan) return { avgKcal: 0, avgProtein: 0, workoutDays: 0, restDays: 0 }
    let totalKcal = 0
    let totalProtein = 0
    let workoutDays = 0
    let restDays = 0

    for (let i = 0; i < 7; i++) {
      const d = getDayRegimen(plan, i)
      totalKcal += d?.targetKcal || 0
      totalProtein += d?.proteinGrams || 0
      if (d?.isRestDay) restDays++
      else workoutDays++
    }

    return {
      avgKcal: Math.round(totalKcal / 7),
      avgProtein: Math.round(totalProtein / 7),
      workoutDays,
      restDays,
    }
  }, [plan])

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
    if (!activeDayRegimen) return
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
      if (!draft.dietPlan) draft.dietPlan = { plans: [DEFAULT_DIET_PLAN], activePlanId: DEFAULT_DIET_PLAN.id }
      if (!draft.dietPlan.plans) draft.dietPlan.plans = [DEFAULT_DIET_PLAN]

      const activeId = draft.dietPlan.activePlanId || DEFAULT_DIET_PLAN.id
      let targetPlan = draft.dietPlan.plans.find(p => p.id === activeId)
      if (!targetPlan) {
        targetPlan = JSON.parse(JSON.stringify(DEFAULT_DIET_PLAN))
        draft.dietPlan.plans.push(targetPlan)
      }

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
    const safeKcal = Math.max(800, Math.min(8000, Number(newTargetKcal) || 2000))
    let savedTarget = null
    update(draft => {
      if (!draft.dietPlan) draft.dietPlan = { plans: [DEFAULT_DIET_PLAN], activePlanId: DEFAULT_DIET_PLAN.id }
      if (!draft.dietPlan.plans) draft.dietPlan.plans = [DEFAULT_DIET_PLAN]

      const activeId = draft.dietPlan.activePlanId || DEFAULT_DIET_PLAN.id
      let targetPlan = draft.dietPlan.plans.find(p => p.id === activeId)
      if (!targetPlan) {
        targetPlan = JSON.parse(JSON.stringify(DEFAULT_DIET_PLAN))
        draft.dietPlan.plans.push(targetPlan)
      }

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
      if (!draft.dietPlan) draft.dietPlan = { plans: [DEFAULT_DIET_PLAN], activePlanId: DEFAULT_DIET_PLAN.id }
      if (!draft.dietPlan.plans) draft.dietPlan.plans = [DEFAULT_DIET_PLAN]

      const activeId = draft.dietPlan.activePlanId || DEFAULT_DIET_PLAN.id
      let targetPlan = draft.dietPlan.plans.find(p => p.id === activeId)
      if (!targetPlan) {
        targetPlan = JSON.parse(JSON.stringify(DEFAULT_DIET_PLAN))
        draft.dietPlan.plans.push(targetPlan)
      }

      const updated = duplicateDayRegimen(targetPlan, fromIdx, toIdx)
      targetPlan.weeklyDays = updated.weeklyDays
      targetPlan.updatedAt = updated.updatedAt
      savedTarget = JSON.parse(JSON.stringify(targetPlan))
    })
    if (savedTarget) syncToBackend(savedTarget)
    toast(isFa ? `برنامه به ${WEEK_DAYS_FA[toIdx].name} کپی شد` : 'Copied to target day')
  }

  // Load coach template from backend or fallback
  const handleLoadCoachTemplate = async () => {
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
    const customPlan = {
      ...presetPlan,
      id: `plan_${Date.now()}`,
      author: S?.profile?.name || (isFa ? 'ورزشکار' : 'Self'),
      authorRole: 'user',
      createdAt: todayISO(),
      updatedAt: todayISO(),
    }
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
    const blankPlan = {
      id: `plan_${Date.now()}`,
      title: isFa ? 'برنامه رژیم اختصاصی من' : 'My Custom Diet Plan',
      author: isFa ? 'ورزشکار' : 'Self',
      authorRole: 'user',
      createdAt: todayISO(),
      updatedAt: todayISO(),
      notes: '',
      weeklyDays: {
        0: { dayName: 'شنبه', isRestDay: false, targetKcal: 2000, proteinGrams: 130, carbsGrams: 220, fatGrams: 55, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
        1: { dayName: 'یکشنبه', isRestDay: false, targetKcal: 2000, proteinGrams: 130, carbsGrams: 220, fatGrams: 55, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
        2: { dayName: 'دوشنبه', isRestDay: false, targetKcal: 2000, proteinGrams: 130, carbsGrams: 220, fatGrams: 55, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
        3: { dayName: 'سه‌شنبه', isRestDay: true, targetKcal: 1800, proteinGrams: 110, carbsGrams: 180, fatGrams: 50, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
        4: { dayName: 'چهارشنبه', isRestDay: false, targetKcal: 2000, proteinGrams: 130, carbsGrams: 220, fatGrams: 55, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
        5: { dayName: 'پنج‌شنبه', isRestDay: false, targetKcal: 2000, proteinGrams: 130, carbsGrams: 220, fatGrams: 55, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
        6: { dayName: 'جمعه', isRestDay: true, targetKcal: 1800, proteinGrams: 110, carbsGrams: 180, fatGrams: 50, meals: { breakfast: [], lunch: [], dinner: [], snack: [] } },
      }
    }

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

  const slots = [
    { key: 'breakfast', label: 'صبحانه', icon: 'cup', items: activeDayRegimen?.meals?.breakfast || [] },
    { key: 'lunch', label: 'ناهار', icon: 'utensils', items: activeDayRegimen?.meals?.lunch || [] },
    { key: 'dinner', label: 'شام', icon: 'moon', items: activeDayRegimen?.meals?.dinner || [] },
    { key: 'snack', label: 'میان‌وعده', icon: 'apple', items: activeDayRegimen?.meals?.snack || [] },
  ]

  // Adherence percentage of planned vs target
  const plannedKcal = activeDayTotals?.kcal || 0
  const targetKcal = activeDayRegimen?.targetKcal || 2000
  const adherencePct = targetKcal > 0 ? Math.min(100, Math.round((plannedKcal / targetKcal) * 100)) : 0

  return (
    <div className="narrow pb-24" dir="rtl">
      {/* 1. Header (Hidden during fullscreen editing) */}
      {editingDayIdx === null && (
        <PageHeader
          title={isFa ? 'مدیریت رژیم غذایی هفتگی' : 'Weekly Diet Regimen'}
          subtitle={isFa ? 'برنامه روزانه وعده‌ها، ماکروها و همگام‌ساز با سرور و کالری‌شمار' : 'Meals & calorie sync'}
          backTo="/"
          showBack={true}
          icon="clipboard"
          iconColor="emerald"
          iconSize="lg"
          onInfo={() => setShowInfoModal(true)}
          infoTitle={isFa ? 'راهنمای علمی رژیم هفتگی و سقف کالری' : 'Diet regimen guide'}
          onShare={plan ? () => setShowUgcShareModal(true) : undefined}
          shareTitle={isFa ? 'اشتراک‌گذاری رژیم غذایی امروز (UGC)' : 'Share today regimen'}
          actions={
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                className="iconbtn text-orange-500 hover:text-orange-600"
                title={isFa ? 'خروجی رسمی و PDF برنامه' : 'Export PDF'}
              >
                <Icon name="file" style={{ fontSize: 16 }} />
              </button>
              <button
                type="button"
                onClick={handlePullFromBackend}
                disabled={isSyncing}
                className="iconbtn text-[var(--label-2)] hover:text-emerald-600 dark:hover:text-emerald-400"
                title={isFa ? 'همگام‌سازی با سرور' : 'Sync with backend'}
              >
                <Icon name="refresh" className={isSyncing ? 'animate-spin' : ''} style={{ fontSize: 16 }} />
              </button>
              <button
                type="button"
                onClick={() => nav('/calories')}
                className="iconbtn text-emerald-600 dark:text-emerald-400"
                title={isFa ? 'ورود به کالری‌شمار' : 'Calorie Counter'}
              >
                <Icon name="apple" style={{ fontSize: 16 }} />
              </button>
            </div>
          }
        />
      )}

      {/* Feature Unlock Gate if dietaryStyle was skipped in questionnaire */}
      {!hasDietaryStyle && (
        <FeatureUnlockGate
          featureName={isFa ? 'برنامه رژیم غذایی' : 'Diet Regimen'}
          featureBadge={isFa ? 'نیاز به تعیین سبک رژیم' : 'Diet Style Required'}
          icon="apple"
          title={isFa ? 'فعال‌سازی پلن رژیم بر اساس سبک غذایی شما' : 'Unlock Diet Regimen'}
          description={isFa
            ? 'در پرسشنامه این فیلد را رد کرده بودید. اکنون با انتخاب سبک تغذیه خود، این بخش آنلاک می‌شود.'
            : 'You skipped this in the questionnaire. Select your dietary style to unlock this feature.'}
          options={DIETARY_STYLE_OPTIONS.map(d => ({
            value: d.id,
            label: isFa ? d.labelFa : d.id,
            icon: 'sparkles',
          }))}
          defaultValue="balanced"
          unlockText={isFa ? 'تکمیل سبک رژیم و آنلاک بخش' : 'Unlock Diet Plan'}
          onUnlock={style => {
            update(s => {
              const next = withProfileUpdated(s, { dietaryStyle: style })
              Object.assign(s, next)
            })
            toast(isFa ? 'سبک رژیم غذایی شما با موفقیت ثبت و بخش آنلاک شد!' : 'Diet style saved!')
          }}
        />
      )}

      {/* 2. Empty State View if no plan exists */}
      {!plan ? (
        <div className="card p-6 border border-black/5 dark:border-white/5 rounded-3xl bg-[var(--surface-1)] text-center my-6 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <Icon name="clipboard" style={{ fontSize: 32 }} />
          </div>
          <h2 className="text-lg font-black text-[var(--label)] m-0 mb-2">
            {isFa ? 'برنامه رژیم غذایی فعالی وجود ندارد' : 'No Active Diet Plan'}
          </h2>
          <p className="text-xs text-[var(--label-2)] max-w-sm mx-auto mb-6 leading-relaxed">
            {isFa
              ? 'هیچ برنامه رژیمی هفتگی در دستگاه شما یا سرور ثبت نشده است. می‌توانید برنامه پیشنهادی مربی را بارگذاری کنید یا رژیم اختصاصی خود را بسازید.'
              : 'No weekly diet plan found on your device or server. You can initialize the coach template or build your own custom meal plan.'}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsPresetsModalOpen(true)}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
            >
              <span className="text-base">📋</span>
              <span>{isFa ? 'کاتالوگ رژیم‌های آماده ۷ روزه (حجم، کات، وگان، کتو)' : 'Browse 7-Day Sports Presets'}</span>
            </button>

            <button
              type="button"
              onClick={handleLoadCoachTemplate}
              disabled={isSyncing}
              className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-xs flex items-center justify-center gap-2 border border-black/5 dark:border-white/5 transition-all cursor-pointer"
            >
              <Icon name="sparkles" style={{ fontSize: 16 }} />
              <span>{isFa ? 'الگوی مربی' : 'Coach Template'}</span>
            </button>

            <button
              type="button"
              onClick={handleCreateBlankPlan}
              disabled={isSyncing}
              className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-xs flex items-center justify-center gap-2 border border-black/5 dark:border-white/5 transition-all cursor-pointer"
            >
              <Icon name="plus" style={{ fontSize: 16 }} />
              <span>{isFa ? 'رژیم خام جدید' : 'Create Blank Plan'}</span>
            </button>

            <button
              type="button"
              onClick={handlePullFromBackend}
              disabled={isSyncing}
              className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              title={isFa ? 'بررسی مجدد سرور' : 'Check server'}
            >
              <Icon name="refresh" className={isSyncing ? 'animate-spin' : ''} style={{ fontSize: 16 }} />
              <span>{isFa ? 'بررسی مجدد سرور' : 'Check Server'}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Dedicated Coach Prescription Hero Banner */}
          {(plan.isCoachPrescribed || plan.authorRole === 'coach') && (
            <div className="mb-4 p-4 rounded-3xl bg-gradient-to-br from-emerald-500/15 via-[var(--surface-1)] to-blue-500/10 border-2 border-emerald-500/35 shadow-sm space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl font-black border border-emerald-500/30">
                    👨‍🏫
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full bg-emerald-500/20">
                        ★ رژیم اختصاصی مربی رسمی
                      </span>
                      <span className="text-[10.5px] text-[var(--label-3)]">
                        تایید شده فدراسیون
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0 mt-0.5">
                      تجویز شده توسط {plan.coachName || plan.author || 'مربی رسمی بیو پاد'}
                    </h3>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-600 text-white text-[11px] font-black shadow-xs">
                  <Icon name="shield" size={12} />
                  <span>پروتکل رسمی فعال</span>
                </div>
              </div>

              {(plan.notes || plan.generalNotes) && (
                <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs space-y-1">
                  <div className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <Icon name="sparkles" size={13} />
                    <span>دستورالعمل و توصیه مربی به شما:</span>
                  </div>
                  <p className="text-[11.5px] text-[var(--label)] m-0 leading-relaxed font-medium">
                    {plan.notes || plan.generalNotes}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between text-[10.5px] text-[var(--label-3)] pt-1 border-t border-black/5 dark:border-white/5">
                <span>🔒 اهداف کالری و درشت‌مغذی‌ها مستقیماً با کالری‌شمار و پرونده ورزشی شما هماهنگ شده است.</span>
                {plan.prescribedAt && (
                  <span className="font-mono">تاریخ تجویز: {toPersianDigits(plan.prescribedAt.slice(0, 10))}</span>
                )}
              </div>
            </div>
          )}

          {/* 3. Top Weekly Intelligence & Sync Card */}
          <div className="card mb-4 p-4 border border-black/5 dark:border-white/5 rounded-2xl bg-[var(--surface-1)]">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <CardIcon name="clipboard" tone="emerald" size="md" />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-black text-[var(--label)] m-0">{plan.title}</h2>
                    <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">
                      <span className={`w-1.5 h-1.5 rounded-full ${syncStatus === 'saving' ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
                      {syncStatus === 'saving' ? (isFa ? 'درحال همگام‌سازی...' : 'Syncing...') : (isFa ? 'همگام با سرور' : 'Server Synced')}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--label-2)] m-0 mt-0.5">
                    {plan.author} • {isFa ? 'بروزرسانی' : 'Updated'}: {toPersianDigits(plan.updatedAt || plan.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                <button
                  type="button"
                  onClick={() => setIsPresetsModalOpen(true)}
                  className="text-[11px] px-2.5 py-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-bold transition-colors cursor-pointer flex items-center gap-1 border border-emerald-500/25"
                  title={isFa ? 'انتخاب رژیم آماده ۷ روزه' : 'Select Sports Preset'}
                >
                  <span>📋</span>
                  <span>{isFa ? 'الگوهای ۷ روزه' : 'Presets'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLoadCoachTemplate}
                  className="text-[11px] px-2.5 py-1 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] font-bold transition-colors cursor-pointer"
                  title={isFa ? 'بازنشانی به الگوی استاندارد مربی' : 'Reset to coach template'}
                >
                  {isFa ? 'الگوی مربی' : 'Coach Template'}
                </button>
                <button
                  type="button"
                  onClick={handleDeletePlan}
                  className="text-[11px] px-2 py-1 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold transition-colors cursor-pointer"
                  title={isFa ? 'حذف رژیم' : 'Delete'}
                >
                  <Icon name="trash" style={{ fontSize: 12 }} />
                </button>
              </div>
            </div>

            {/* Weekly Stats Row */}
            <div className="grid grid-cols-4 gap-2 text-center p-2.5 rounded-xl bg-[var(--surface-2)] mb-3">
              <div>
                <span className="text-[10px] text-[var(--label-3)] block mb-0.5">میانگین کالری</span>
                <span className="text-xs font-black font-mono text-emerald-600 dark:text-emerald-400">
                  {toPersianDigits(weeklyStats.avgKcal)}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[var(--label-3)] block mb-0.5">میانگین پروتئین</span>
                <span className="text-xs font-bold font-mono text-[var(--label)]">
                  {toPersianDigits(weeklyStats.avgProtein)}g
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[var(--label-3)] block mb-0.5">روزهای تمرین</span>
                <span className="text-xs font-bold text-[var(--label)]">
                  {toPersianDigits(weeklyStats.workoutDays)} روز
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[var(--label-3)] block mb-0.5">روزهای استراحت</span>
                <span className="text-xs font-bold text-[var(--label-2)]">
                  {toPersianDigits(weeklyStats.restDays)} روز
                </span>
              </div>
            </div>

            {/* Auto Sync Toggle */}
            <div className="flex items-center justify-between pt-2 border-t border-black/5 dark:border-white/5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-[var(--label)]">
                  {isFa ? 'همگام‌سازی خودکار اهداف با کالری‌شمار' : 'Auto sync daily targets with Calorie Counter'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleAutoSync}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                  autoSync ? 'bg-emerald-600' : 'bg-[var(--surface-3)]'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                    autoSync ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* 4. 7-Day Selector Strip */}
          <div className="mb-4">
            <label className="block text-xs font-bold text-[var(--label)] mb-2">روزهای هفته:</label>
            <div className="grid grid-cols-7 gap-1.5">
              {WEEK_DAYS_FA.map(day => {
                const isSelected = selectedDayIdx === day.idx
                const isToday = currentDayIdx === day.idx
                const dayData = getDayRegimen(plan, day.idx)

                return (
                  <button
                    key={day.idx}
                    type="button"
                    onClick={() => setSelectedDayIdx(day.idx)}
                    className={`flex flex-col items-center py-2.5 px-1 rounded-2xl transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-[1.02]'
                        : isToday
                        ? 'bg-[var(--surface-2)] text-[var(--label)] border-emerald-500/40'
                        : 'bg-[var(--surface-1)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    <span className="text-[11px] font-bold">{day.name.slice(0, 3)}</span>
                    <span className="text-[12px] font-mono font-black mt-1">
                      {toPersianDigits(Math.round((dayData?.targetKcal || 0) / 100) * 100 || 0)}
                    </span>
                    <span className="text-[9px] opacity-75 mt-0.5">
                      {dayData?.isRestDay ? 'استراحت' : 'تمرینی'}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 5. Active Day Detailed Container */}
          {activeDayRegimen && (
            <div className="card p-4 border border-black/5 dark:border-white/5 rounded-2xl bg-[var(--surface-1)] mb-4">
              {/* Day Header */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                  <h3 className="text-base font-black text-[var(--label)] m-0">
                    {WEEK_DAYS_FA[selectedDayIdx].name}
                  </h3>
                  {selectedDayIdx === currentDayIdx && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      امروز
                    </span>
                  )}
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold inline-flex items-center gap-1 ${
                      activeDayRegimen.isRestDay
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${activeDayRegimen.isRestDay ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                    {activeDayRegimen.isRestDay ? 'استراحت' : 'تمرینی'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingDayIdx(selectedDayIdx)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm shrink-0"
                >
                  <Icon name="pencil" style={{ fontSize: 11 }} />
                  <span>ویرایش روز</span>
                </button>
              </div>

              {/* Macro Targets 4-Box Grid with Calorie Ceiling Quick-Edit */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] mb-3 space-y-3 border border-black/5 dark:border-white/5">
                {/* Calorie Ceiling Row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 shadow-[0_0_6px_rgba(16,185,129,0.5)]" />
                    <div className="min-w-0">
                      <span className="text-xs font-black text-[var(--label)] block truncate">
                        بودجه کالری هدف
                      </span>
                      <span className="text-[10px] text-[var(--label-3)] block truncate">
                        همگام با سرور و کالری‌شمار
                      </span>
                    </div>
                  </div>

                  {!isEditingCeiling ? (
                    <button
                      type="button"
                      onClick={() => {
                        setTempCeilingInput(String(activeDayRegimen.targetKcal || 2000))
                        setIsEditingCeiling(true)
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold transition-all cursor-pointer border border-emerald-500/20 shrink-0 active:scale-95"
                      title="تغییر سریع سقف کالری"
                    >
                      <span className="font-mono font-black text-sm">
                        {toPersianDigits(activeDayRegimen.targetKcal || 2000)}
                      </span>
                      <span className="text-[10px] font-sans opacity-75">kcal</span>
                      <Icon name="pencil" style={{ fontSize: 10 }} />
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        value={tempCeilingInput}
                        onChange={e => setTempCeilingInput(e.target.value)}
                        className="w-20 px-2 py-1 text-center font-mono font-black text-xs rounded-xl bg-[var(--surface-1)] border border-emerald-500 text-emerald-600 dark:text-emerald-400 focus:outline-none"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => handleUpdateCalorieCeiling(tempCeilingInput)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer shadow-xs active:scale-95"
                        title="ذخیره"
                      >
                        <Icon name="check" style={{ fontSize: 11 }} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingCeiling(false)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-[var(--surface-3)] text-[var(--label-2)] hover:bg-[var(--surface-1)] cursor-pointer active:scale-95"
                        title="انصراف"
                      >
                        <Icon name="xmark" style={{ fontSize: 11 }} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Quick presets for Calorie Ceiling */}
                <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-black/5 dark:border-white/5">
                  <span className="text-[10px] text-[var(--label-3)] shrink-0 font-medium">سقف سریع:</span>
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                    {[1800, 2000, 2200, 2500, 2800].map(k => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => handleUpdateCalorieCeiling(k)}
                        className={`px-2 py-0.5 rounded-lg font-mono text-[10px] font-black transition-all cursor-pointer ${
                          activeDayRegimen.targetKcal === k
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-[var(--surface-1)] text-[var(--label-2)] hover:bg-[var(--surface-3)] hover:text-[var(--label)] border border-black/5 dark:border-white/5'
                        }`}
                      >
                        {toPersianDigits(k)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3 Macro target boxes with tinted semantic badges */}
                <div className="grid grid-cols-3 gap-2 text-center pt-2.5 border-t border-black/5 dark:border-white/5">
                  <div className="p-2 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5">
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block mb-0.5 font-bold">پروتئین</span>
                    <span className="text-xs font-black text-[var(--label)] font-mono">
                      {toPersianDigits(activeDayRegimen.proteinGrams || 0)}g
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5">
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 block mb-0.5 font-bold">کربوهیدرات</span>
                    <span className="text-xs font-black text-[var(--label)] font-mono">
                      {toPersianDigits(activeDayRegimen.carbsGrams || 0)}g
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5">
                    <span className="text-[10px] text-blue-600 dark:text-blue-400 block mb-0.5 font-bold">چربی</span>
                    <span className="text-xs font-black text-[var(--label)] font-mono">
                      {toPersianDigits(activeDayRegimen.fatGrams || 0)}g
                    </span>
                  </div>
                </div>
              </div>

              {/* Planned vs Target Adherence Bar */}
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] mb-3 border border-black/5 dark:border-white/5">
                <div className="flex items-center justify-between text-xs mb-1.5 flex-wrap gap-1">
                  <span className="text-[11px] font-bold text-[var(--label-2)]">
                    غذای ثبت‌شده: <span className="font-mono font-black text-[var(--label)]">{toPersianDigits(plannedKcal)}</span> / <span className="font-mono text-[var(--label-3)]">{toPersianDigits(targetKcal)} kcal</span>
                  </span>
                  <span className={`text-[11px] font-mono font-black ${
                    adherencePct > 105 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
                  }`}>
                    {toPersianDigits(adherencePct)}٪ پوشش هدف
                  </span>
                </div>

                {/* Visual Track */}
                <div className="h-2 w-full rounded-full bg-black/5 dark:bg-white/5 overflow-hidden flex flex-row-reverse">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      adherencePct > 105
                        ? 'bg-amber-500'
                        : 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                    }`}
                    style={{ width: `${Math.min(100, adherencePct)}%` }}
                  />
                </div>
              </div>

              {activeDayRegimen.coachNotes && (
                <div className="mb-3 text-xs p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 leading-relaxed flex items-start gap-1.5">
                  <Icon name="sparkles" className="shrink-0 mt-0.5 text-amber-500" style={{ fontSize: 13 }} />
                  <span><strong>نکته مربی:</strong> {activeDayRegimen.coachNotes}</span>
                </div>
              )}

              {/* Rich Meals Cards Stack */}
              <div className="space-y-3 mb-4">
                {slots.map(slot => {
                  const slotKcal = slot.items.reduce((s, it) => s + (it.kcal || 0), 0)
                  const slotProtein = slot.items.reduce((s, it) => s + (it.protein || 0), 0)
                  const slotCarbs = slot.items.reduce((s, it) => s + (it.carbs || 0), 0)
                  const slotFat = slot.items.reduce((s, it) => s + (it.fat || 0), 0)

                  return (
                    <div
                      key={slot.key}
                      className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2.5"
                    >
                      {/* Slot Header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-[var(--surface-1)] text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                            <Icon name={slot.icon} style={{ fontSize: 13 }} />
                          </span>
                          <span className="text-xs font-black text-[var(--label)]">{slot.label}</span>
                          <span className="text-[10px] text-[var(--label-3)] font-mono">
                            ({toPersianDigits(slot.items.length)} قلم)
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-black text-emerald-600 dark:text-emerald-400">
                            {toPersianDigits(slotKcal)} kcal
                          </span>
                          <span className="text-[10px] text-[var(--label-2)] font-mono">
                            P: {toPersianDigits(slotProtein)}g
                          </span>
                        </div>
                      </div>

                      {/* Items in this slot */}
                      <div className="space-y-1.5">
                        {slot.items.map(item => (
                          <div
                            key={item.id}
                            className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {item.icon && <span className="text-base flex-none">{item.icon}</span>}
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[var(--label)] truncate">{item.name}</div>
                                <div className="text-[11px] text-[var(--label-3)] font-mono mt-0.5">
                                  {item.amount} • {toPersianDigits(item.kcal)} kcal
                                </div>
                              </div>
                            </div>

                            {/* Nutrient Pills */}
                            <div className="flex items-center gap-1 shrink-0 font-mono text-[10px]">
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">
                                {toPersianDigits(item.protein)}g P
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400">
                                {toPersianDigits(item.carbs)}g C
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                {toPersianDigits(item.fat)}g F
                              </span>
                            </div>
                          </div>
                        ))}

                        {slot.items.length === 0 && (
                          <div className="text-center py-2.5 text-xs text-[var(--label-3)] bg-[var(--surface-1)] rounded-xl">
                            هنوز غذایی برای {slot.label} اضافه نشده است.
                          </div>
                        )}
                      </div>

                      {/* Quick Add Button to Slot */}
                      <button
                        type="button"
                        onClick={() => setEditingDayIdx(selectedDayIdx)}
                        className="w-full py-1.5 rounded-xl border border-dashed border-black/15 dark:border-white/15 hover:border-emerald-500 text-[var(--label-2)] hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Icon name="plus" style={{ fontSize: 11 }} />
                        <span>افزودن غذا به {slot.label}</span>
                      </button>
                    </div>
                  )
                })}
              </div>

              {/* Actions for this day */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-black/5 dark:border-white/5">
                <button
                  type="button"
                  onClick={handleSyncSelectedDayGoals}
                  className="py-2.5 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Icon name="bolt" style={{ fontSize: 13 }} />
                  <span>اعمال اهداف این روز در کالری‌شمار</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogSelectedDayMeals}
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-sm"
                >
                  <Icon name="plus" style={{ fontSize: 13 }} />
                  <span>ثبت وعده‌ها در دفترچه امروز</span>
                </button>
              </div>
            </div>
          )}

          {/* 6. Fullscreen Day Editor Sheet Modal */}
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

          {/* 7. Info Guidance Modal */}
          <DietRegimenInfoModal
            isOpen={showInfoModal}
            onClose={() => setShowInfoModal(false)}
          />

          {/* 8. Today UGC Share Modal */}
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

      {/* 9. Sports 7-Day Presets Modal */}
      <SportsDietPresetsModal
        isOpen={isPresetsModalOpen}
        onClose={() => setIsPresetsModalOpen(false)}
        onApplyPreset={handleApplySportsPreset}
        coachName={S?.profile?.name || (isFa ? 'ورزشکار' : 'Self')}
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
