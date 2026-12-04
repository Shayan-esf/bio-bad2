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
import SportsDietPresetsModal from '@domains/coaching/features/nutrition-prescriptions/components/SportsDietPresetsModal.jsx'
import PlanExportModal from '@domains/plan/components/PlanExportModal.jsx'
import FeatureUnlockGate from '@shared/ui/FeatureUnlockGate.jsx'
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

  // Auto-open presets modal if triggered via query param (?presets=1)
  useEffect(() => {
    try {
      const search = window.location.search
      if (search && (search.includes('presets=1') || search.includes('presets=true'))) {
        setIsPresetsModalOpen(true)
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

  // Diet U-Turn (دور برگردان) Logs
  const uTurnLogs = S?.dietPlan?.uTurnLogs || []

  const todayTemptationScore = useMemo(() => {
    const todayLogs = getTodayTemptationLogs(S?.temptations?.logs, todayISO())
    return calcTodayScore(todayLogs)
  }, [S?.temptations?.logs])

  const handleAddUserUTurnLog = newLog => {
    let savedTarget = null
    update(draft => {
      const targetPlan = ensureActiveDietPlan(draft)
      if (!targetPlan.uTurnLogs) targetPlan.uTurnLogs = []
      targetPlan.uTurnLogs.unshift(newLog)
      savedTarget = JSON.parse(JSON.stringify(targetPlan))
    })
    if (savedTarget) syncToBackend(savedTarget)
    toast(isFa ? 'ثبت دور برگردان با موفقیت انجام شد' : 'Diet U-Turn logged')
  }

  const handleDeleteUserUTurnLog = logId => {
    let savedTarget = null
    update(draft => {
      const targetPlan = ensureActiveDietPlan(draft)
      if (Array.isArray(targetPlan.uTurnLogs)) {
        targetPlan.uTurnLogs = targetPlan.uTurnLogs.filter(item => item.id !== logId)
      }
      savedTarget = JSON.parse(JSON.stringify(targetPlan))
    })
    if (savedTarget) syncToBackend(savedTarget)
    toast(isFa ? 'مورد حذف شد' : 'Item removed')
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

      {/* Diet Assessment & Well-Being CTA */}
      {editingDayIdx === null && <DietAssessmentCta className="mb-3.5" />}

      {/* Coach package promo: the admin ticks which diet states see it (no plan / self plan / coach plan) */}
      {editingDayIdx === null && <DietPromoSlider className="mb-3" />}

      {/* Intermittent fasting: enable + configure here, card shows up on Today */}
      <FastingControlCard S={S} />

      {/* Diet U-Turn (دور برگردان) */}
      {editingDayIdx === null && (
        <DietUTurnCard
          logs={uTurnLogs}
          onAddLog={handleAddUserUTurnLog}
          onDeleteLog={handleDeleteUserUTurnLog}
          className="mb-3.5"
        />
      )}

      {/* Temptations Resistance Tracker (خوشمزه‌های وسوسه‌انگیز) */}
      {editingDayIdx === null && (
        <div
          onClick={() => nav('/temptations')}
          className="mb-3.5 flex cursor-pointer items-center justify-between rounded-2xl border border-teal-500/20 bg-teal-50/50 p-3.5 transition-all duration-150 hover:bg-teal-50 active:scale-[0.99] dark:border-teal-500/20 dark:bg-teal-950/20 dark:hover:bg-teal-950/30"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500 text-white shadow-xs">
              <Icon name="shieldCheck" size={18} />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">
                خوشمزه‌های وسوسه‌انگیز
              </h3>
              <p className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                ثبت مقاومت در برابر هوس‌های غذایی • {toPersianDigits(todayTemptationScore)} / {toPersianDigits(60)} امتیاز امروز
              </p>
            </div>
          </div>
          <Icon name="chevronLeft" className="text-slate-400 dark:text-slate-500" size={18} />
        </div>
      )}

      {/* 2. Empty State View if no plan exists */}
      {!plan ? (
        <EmptyDietPlan
          isFa={isFa}
          isSyncing={isSyncing}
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

          {/* 3. Top Weekly Intelligence & Sync Card */}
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

          {/* 4. 7-Day Selector Strip */}
          <WeekDayStrip
            plan={plan}
            selectedDayIdx={selectedDayIdx}
            currentDayIdx={currentDayIdx}
            onSelectDay={setSelectedDayIdx}
          />

          {/* 5. Active Day Detailed Container */}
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
