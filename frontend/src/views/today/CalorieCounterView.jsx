import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { toFaNum } from '../../domains/calories/calorie-data.js'
import { calculateDayTotals, calculateRealStreak } from '../../domains/calories/calorie-model.js'
import Icon from '../../components/ui/Icon.jsx'
import CardIcon from '../../components/ui/CardIcon.jsx'
import { Switch } from '../../components/ui/controls.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'

// Sub-components
import CaloriesTableBackground from './calories/components/CaloriesTableBackground.jsx'
import CaloriesDateStrip from './calories/components/CaloriesDateStrip.jsx'
import CaloriesOverviewCard from './calories/components/CaloriesOverviewCard.jsx'
import CaloriesQuickActionsCard from './calories/components/CaloriesQuickActionsCard.jsx'
import CaloriesLogSection from './calories/components/CaloriesLogSection.jsx'
import CaloriesStreakCard from './calories/components/CaloriesStreakCard.jsx'
import CaloriesBalanceTrendCard from './calories/components/CaloriesBalanceTrendCard.jsx'
import CaloriesTrendCard from './calories/components/CaloriesTrendCard.jsx'
import CaloriesBadgesCard from './calories/components/CaloriesBadgesCard.jsx'
import CaloriesVideoCard from './calories/components/CaloriesVideoCard.jsx'
import ShareSummaryDialog from './calories/components/ShareSummaryDialog.jsx'
import CaloriesPreviewDialog from './calories/components/CaloriesPreviewDialog.jsx'

// Flows & Sheets
import FoodScanFlow from './calories/flows/FoodScanFlow.jsx'
import ManualEntryFlow from './calories/flows/ManualEntryFlow.jsx'
import PortionSheet from './calories/flows/PortionSheet.jsx'
import MealSuggestionSheet from './calories/flows/MealSuggestionSheet.jsx'
import GoalsSheet from './calories/flows/GoalsSheet.jsx'
import { isAddonActive } from '../../lib/addons/addon-store.js'
import { getTodayRegimen, syncRegimenToGoals, populateDayWithRegimen } from '../../lib/diet/diet-service.js'
import ComingSoonView from '../../components/ui/ComingSoonView.jsx'

export default function CalorieCounterView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  // Coming Soon modal state for Food Scan with AI
  const [showScanComingSoon, setShowScanComingSoon] = useState(false)

  // Current selected date (YYYY-MM-DD)
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split('T')[0]
  })

  // Sheet & Dialog states
  const [activeFlow, setActiveFlow] = useState(null) // null | 'scan' | 'manual' | 'portion' | 'suggest' | 'goals'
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

  // --- Handlers ---
  const handleToggleSyncRegimen = () => {
    const nextVal = !syncWithRegimen
    update(draft => {
      if (!draft.calories) draft.calories = {}
      draft.calories.syncWithRegimen = nextVal
      if (nextVal && todayRegimenData?.regimen) {
        const curLogs = draft.calories.days?.[selectedDate] || {
          breakfast: [],
          lunch: [],
          dinner: [],
          snack: [],
        }
        draft.calories.days = draft.calories.days || {}
        draft.calories.days[selectedDate] = populateDayWithRegimen(curLogs, todayRegimenData.regimen)
        draft.calories.goals = syncRegimenToGoals(draft, todayRegimenData.regimen)
      }
    })
    if (nextVal) {
      toast?.('کالری‌شمار بر اساس رژیم غذایی همگام شد')
    } else {
      toast?.('همگام‌سازی با رژیم غیرفعال شد')
    }
  }

  const handleToggleConsumed = (slotKey, itemId) => {
    let toggledItem = null
    let nextState = false
    update(draft => {
      if (!draft.calories?.days?.[selectedDate]?.[slotKey]) return
      const list = draft.calories.days[selectedDate][slotKey]
      const item = list.find(i => i.id === itemId)
      if (item) {
        nextState = item.consumed === false ? true : false
        item.consumed = nextState
        toggledItem = item
      }
    })
    if (toggledItem) {
      toast?.(
        nextState
          ? `«${toggledItem.nameFa || toggledItem.name}» میل شد و در کالری مصرفی محاسبه گشت`
          : `«${toggledItem.nameFa || toggledItem.name}» به حالت در انتظار مصرف تغییر کرد`
      )
    }
  }

  const handleOpenScan = (slot = 'lunch') => {
    setTargetSlot(slot)
    setShowScanComingSoon(true)
  }

  const handleOpenManual = (slot = 'lunch') => {
    setTargetSlot(slot)
    setActiveFlow('manual')
  }

  const handleOpenSuggest = (slot = 'lunch') => {
    setTargetSlot(slot)
    setActiveFlow('suggest')
  }

  const handleSelectItemForPortion = (food, slot) => {
    setTargetSlot(slot)
    setSelectedFoodForPortion(food)
    setEditingItemInfo(null)
    setActiveFlow('portion')
  }

  const handleEditItem = (slotKey, item) => {
    setTargetSlot(slotKey)
    setSelectedFoodForPortion({
      id: item.foodId,
      nameFa: item.nameFa,
      icon: item.icon,
      kcalPer100g: item.grams > 0 ? Math.round((item.kcal / item.grams) * 100) : 150,
      proteinPer100g: item.grams > 0 ? Number(((item.protein / item.grams) * 100).toFixed(1)) : 10,
      carbsPer100g: item.grams > 0 ? Number(((item.carbs / item.grams) * 100).toFixed(1)) : 20,
      fatPer100g: item.grams > 0 ? Number(((item.fat / item.grams) * 100).toFixed(1)) : 5,
    })
    setEditingItemInfo({
      existingLogId: item.id,
      initialAmount: item.amount,
      initialUnit: item.unit,
    })
    setActiveFlow('portion')
  }

  const handleDeleteItem = (slotKey, itemId) => {
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.days) draft.calories.days = {}
      if (!draft.calories.days[selectedDate]) draft.calories.days[selectedDate] = {}
      const list = draft.calories.days[selectedDate][slotKey] || []
      draft.calories.days[selectedDate][slotKey] = list.filter(i => i.id !== itemId)
    })
    toast?.('غذا از وعده حذف شد')
  }

  const handleSavePortion = (slotKey, logItem) => {
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.days) draft.calories.days = {}
      if (!draft.calories.days[selectedDate]) {
        draft.calories.days[selectedDate] = { breakfast: [], lunch: [], dinner: [], snack: [] }
      }
      const list = draft.calories.days[selectedDate][slotKey] || []
      const existingIdx = list.findIndex(i => i.id === logItem.id)
      if (existingIdx >= 0) {
        list[existingIdx] = logItem
      } else {
        list.push(logItem)
      }
      draft.calories.days[selectedDate][slotKey] = list
    })
    toast?.('غذا با موفقیت در وعده ثبت شد')
  }

  const handleConfirmScanItems = (slotKey, items) => {
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.days) draft.calories.days = {}
      if (!draft.calories.days[selectedDate]) {
        draft.calories.days[selectedDate] = { breakfast: [], lunch: [], dinner: [], snack: [] }
      }
      const list = draft.calories.days[selectedDate][slotKey] || []
      draft.calories.days[selectedDate][slotKey] = [...list, ...items]
    })
    toast?.(`${toFaNum(items.length)} قلم غذا توسط هوش مصنوعی ثبت شد`)
  }

  const handleApplySuggestion = (slotKey, suggestion) => {
    const items = suggestion.items.map((it, idx) => ({
      id: `sug_${Date.now()}_${idx}`,
      foodId: `custom_${idx}`,
      nameFa: it.nameFa,
      amount: 1,
      unit: 'piece',
      grams: 100,
      kcal: it.kcal,
      protein: Math.round(suggestion.protein / suggestion.items.length),
      carbs: Math.round(suggestion.carbs / suggestion.items.length),
      fat: Math.round(suggestion.fat / suggestion.items.length),
      icon: '🍲',
    }))

    handleConfirmScanItems(slotKey, items)
  }

  const handleUpdateWater = (glasses) => {
    update(draft => {
      if (!draft.calories) draft.calories = {}
      if (!draft.calories.waterGlassesByDate) draft.calories.waterGlassesByDate = {}
      draft.calories.waterGlassesByDate[selectedDate] = glasses

      if (!draft.hydration) draft.hydration = {}
      if (!draft.hydration[selectedDate]) draft.hydration[selectedDate] = {}
      draft.hydration[selectedDate].total = glasses * 250
      draft.hydration[selectedDate]._ts = Date.now()
    })
  }

  const handleSaveGoals = ({ goals: newGoals, profile: newProfile }) => {
    update(draft => {
      if (!draft.calories) draft.calories = {}
      draft.calories.goals = newGoals
      draft.calories.profile = newProfile
    })
    toast?.('اهداف کالری و درشت‌مغذی‌ها به‌روزرسانی شد')
  }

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

  return (
    <div className="narrow pb-28 select-none" style={{ direction: 'rtl' }}>
      {/* Top Header */}
      <PageHeader
        title="کالری‌شمار و متابولیسم"
        subtitle="پایش هوشمند درشت‌مغذی‌ها، تعادل انرژی و آب روزانه"
        icon="apple"
        iconColor="emerald"
        iconSize="lg"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/home'))}
        onShare={() => setShowShareDialog(true)}
        shareTitle="اشتراک‌گذاری خلاصه کالری"
        onInfo={() => setShowInfoDialog(true)}
        infoTitle="راهنمای علمی و اطلاعات کالری‌شمار"
        actions={
          <button
            type="button"
            onClick={() => setActiveFlow('goals')}
            className="iconbtn"
            title="تنظیمات اهداف و بیومتریک"
          >
            <Icon name="sliders" style={{ fontSize: 16 }} />
          </button>
        }
      />

      {/* 1. Date Selector Week Strip */}
      <div className="mb-4">
        <CaloriesDateStrip
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          S={S}
        />
      </div>

      {/* Cards Stack */}
      <div className="space-y-4">
        {/* Dedicated Coach Regimen Badge */}
        {(todayRegimenData?.isCoachPrescribed || S?.dietPlan?.isCoachPrescribed || goals?.isCoachLocked) && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-blue-500/10 to-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs flex-wrap gap-2 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <span className="text-xl shrink-0">⭐</span>
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-black text-emerald-800 dark:text-emerald-300">
                    رژیم اختصاصی مربی ({todayRegimenData?.coachName || S?.dietPlan?.coachName || goals?.coachName || 'مربی رسمی'})
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-emerald-600 text-white">
                    اهداف تجویزی
                  </span>
                </div>
                <span className="text-[10.5px] text-[var(--label-2)] block mt-0.5">
                  اهداف کالری و ماکروها مستقیماً توسط مربی تعیین شده و در کالری‌شمار اعمال شده است.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => nav('/diet-plan')}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] shadow-xs cursor-pointer inline-flex items-center gap-1"
            >
              <span>مشاهده دستور مربی</span>
              <Icon name="chevronLeft" size={11} />
            </button>
          </div>
        )}

        {/* 2. Diet Regimen Sync Toggle Switch Card */}
          <div className="card emerald select-none border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent shadow-2xs" data-tone="emerald">
            <div className="card-header flex items-center justify-between p-3.5 gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <CardIcon name="utensils" tone="emerald" size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-[13.5px] font-black text-[var(--label)] leading-tight">
                      تنظیم کالری‌شمار بر اساس رژیم غذایی
                    </h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                      syncWithRegimen
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-[var(--surface-3)] text-[var(--label-2)]'
                    }`}>
                      {syncWithRegimen ? 'رژیم فعال' : 'غیرفعال'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--label-2)] mt-0.5 font-medium leading-relaxed truncate">
                    {syncWithRegimen
                      ? `وعده‌های برنامه «${todayRegimenData?.dayName || 'امروز'}» وارد شدند؛ کافی است تیک مصرف بزنید یا اسکن کنید.`
                      : 'همگام‌سازی اهداف کالری و اقلام پیش‌فرض با برنامه رژیم هفتگی'}
                  </p>
                </div>
              </div>

              {/* Standard Design-System Switch with full RTL support */}
              <div className="flex items-center shrink-0">
                <Switch
                  checked={syncWithRegimen}
                  onChange={handleToggleSyncRegimen}
                  aria-label="همگام‌سازی با برنامه رژیم غذایی"
                />
              </div>
            </div>

            {syncWithRegimen && todayRegimenData?.regimen && (
              <div className="px-3.5 pb-3 pt-2.5 flex items-center justify-between border-t border-black/5 dark:border-white/5 text-[11px] flex-wrap gap-2">
                <div className="flex items-center gap-2.5 text-[var(--label-2)] flex-wrap">
                  <span>هدف روز ({todayRegimenData.dayName}): <strong className="font-mono text-emerald-600 dark:text-emerald-400 font-black">{toFaNum(todayRegimenData.regimen.targetKcal)}</strong> کالری</span>
                  <span>•</span>
                  <span>پروتئین: <strong className="font-mono text-sky-500 font-black">{toFaNum(todayRegimenData.regimen.proteinGrams)} گرم</strong></span>
                </div>
                <button
                  type="button"
                  onClick={() => nav('/diet-plan')}
                  className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>مشاهده برنامه کامل</span>
                  <Icon name="chevronLeft" size={12} />
                </button>
              </div>
            )}
          </div>

          {/* 3. Overview Card (Ring & Macro bars) */}
          <CaloriesOverviewCard
            dayTotals={dayTotals}
            goals={goals}
            tdee={goals.tdee || 2300}
            onSelectSlot={(slot) => handleOpenManual(slot)}
            onOpenGoals={() => setActiveFlow('goals')}
          />

          {/* 4. Quick Actions Card */}
          <CaloriesQuickActionsCard
            onOpenScan={() => handleOpenScan('lunch')}
            onOpenManualEntry={() => handleOpenManual('lunch')}
            onOpenSuggest={() => handleOpenSuggest('lunch')}
          />

          {/* 5. Log Section (Accordion meal slots & food items) */}
          <CaloriesLogSection
            dayLogs={currentDayLogs}
            targetKcal={goals.targetKcal || 2000}
            onAddFood={(slotKey) => handleOpenManual(slotKey)}
            onEditFood={handleEditItem}
            onDeleteFood={handleDeleteItem}
            onToggleConsumed={handleToggleConsumed}
            onScanFood={(slotKey) => handleOpenScan(slotKey)}
          />

          {/* 6. Nutrition Achievement Badges Card */}
          <CaloriesBadgesCard
            dayTotals={dayTotals}
            goals={goals}
            waterGlasses={waterGlasses}
            streakDays={realStreak.streakDays}
            dateIso={selectedDate}
            S={S}
          />

          {/* 7. 7-Day Intake Trend Card */}
          <CaloriesTrendCard
            goal={goals.targetKcal || 2000}
            days={days}
            goals={goals}
          />

          {/* 8. Deficit / Surplus Zero-Line Balance Trend Card */}
          <CaloriesBalanceTrendCard
            days={days}
            goals={goals}
          />

          {/* 9. Streak & Water Card */}
          <CaloriesStreakCard
            days={days}
            goals={goals}
            waterGlasses={waterGlasses}
            targetGlasses={8}
            streakDays={realStreak.streakDays}
            bestStreakDays={realStreak.bestStreakDays}
            goalKcal={goals.targetKcal || 2000}
            onUpdateWater={handleUpdateWater}
          />

          {/* 10. Educational Nutrition Video Card */}
          <CaloriesVideoCard
            title="چرا شمردن کالری بدون پروتئین کافی جواب نمی‌دهد؟"
            subtitle="ویدیو آموزشی تغذیه"
            duration="۰۴:۲۵"
          />
        </div>

      {/* Share Summary Modal */}
      <ShareSummaryDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        eatenKcal={dayTotals.kcal}
        targetKcal={goals.targetKcal || 2000}
        protein={Math.round(dayTotals.protein)}
        carbs={Math.round(dayTotals.carbs)}
        fat={Math.round(dayTotals.fat)}
        itemCount={totalItemCount}
        onCopySuccess={msg => toast?.(msg)}
      />

      {/* Info / About Preview Notice */}
      <CaloriesPreviewDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />

      {/* Modals & Flow Overlays */}
      <AnimatePresence>
        {activeFlow === 'scan' && (
          <FoodScanFlow
            initialSlot={targetSlot}
            onClose={() => setActiveFlow(null)}
            onConfirmLog={handleConfirmScanItems}
          />
        )}

        {activeFlow === 'manual' && (
          <ManualEntryFlow
            initialSlot={targetSlot}
            onClose={() => setActiveFlow(null)}
            onSelectItemForPortion={handleSelectItemForPortion}
          />
        )}

        {activeFlow === 'portion' && selectedFoodForPortion && (
          <PortionSheet
            foodItem={selectedFoodForPortion}
            slotKey={targetSlot}
            initialAmount={editingItemInfo?.initialAmount}
            initialUnit={editingItemInfo?.initialUnit}
            existingLogId={editingItemInfo?.existingLogId}
            onClose={() => {
              setActiveFlow(null)
              setSelectedFoodForPortion(null)
              setEditingItemInfo(null)
            }}
            onSave={handleSavePortion}
          />
        )}

        {activeFlow === 'suggest' && (
          <MealSuggestionSheet
            remainingKcal={Math.max(250, (goals.targetKcal || 2000) - dayTotals.kcal)}
            initialSlot={targetSlot}
            onClose={() => setActiveFlow(null)}
            onApplySuggestion={handleApplySuggestion}
          />
        )}

        {activeFlow === 'goals' && (
          <GoalsSheet
            initialProfile={profile}
            initialGoals={goals}
            onClose={() => setActiveFlow(null)}
            onSave={handleSaveGoals}
          />
        )}
      </AnimatePresence>

      {/* Food Scan with AI Camera Coming Soon Overlay */}
      {showScanComingSoon && (
        <ComingSoonView
          isOverlay={true}
          title="اسکن هوشمند تصویر غذا با هوش مصنوعی"
          subtitle="در حال تکمیل الگوریتم‌های بینایی ماشین برای تشخیص خودکار غذا، تخمین وزن و تفکیک بلادرنگ درشت‌مغذی‌ها هستیم."
          badgeText="به زودی فعال می‌شود • شمارش معکوس انتشار"
          features={scanFeatures}
          onClose={() => setShowScanComingSoon(false)}
        />
      )}
    </div>
  )
}
