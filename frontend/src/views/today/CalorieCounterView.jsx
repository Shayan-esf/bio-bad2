import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { toFaNum } from '../../domains/calories/calorie-data.js'
import { calculateDayTotals } from '../../domains/calories/calorie-model.js'
import Icon from '../../components/ui/Icon.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'

// Sub-components
import CaloriesTableBackground from './calories/components/CaloriesTableBackground.jsx'
import CaloriesDateStrip from './calories/components/CaloriesDateStrip.jsx'
import CaloriesAssistantCard from './calories/components/CaloriesAssistantCard.jsx'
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

export default function CalorieCounterView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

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

  const waterGlasses = caloriesState.waterGlassesByDate?.[selectedDate] ?? 5

  // Total items logged today
  const totalItemCount = useMemo(() => {
    return Object.values(currentDayLogs).reduce((acc, list) => acc + (list?.length || 0), 0)
  }, [currentDayLogs])

  // Assistant dynamic headline & body
  const assistantCopy = useMemo(() => {
    const target = goals.targetKcal || 2000
    const eaten = dayTotals.kcal
    const ratio = target > 0 ? eaten / target : 0

    if (ratio === 0) {
      return {
        headline: 'روز جدید را با صبحانه‌ای متعادل شروع کن',
        body: 'هنوز وعده‌ای برای امروز ثبت نکرده‌ای. ثبت زودهنگام به تنظیم سطح قند خون و جلوگیری از پرخوری عصرانه کمک می‌کند.',
      }
    }
    if (ratio > 1.05) {
      return {
        headline: 'عبور جزئی از کالری هدف روزانه',
        body: `تا الان ${toFaNum(eaten)} کیلوکالری مصرف شده است. شام را به سالاد، سبزیجات تازه یا منابع سبک پروتئینی اختصاص بده.`,
      }
    }
    if (dayTotals.protein < (goals.proteinGrams || 100) * 0.5) {
      return {
        headline: 'پروتئین امروز نیازمند توجه است',
        body: `دریافت فیبر و انرژی مناسب بوده اما تنها ${toFaNum(dayTotals.protein)} گرم پروتئین دریافت شده است. وعده‌ی بعدی را پروتئین‌محور انتخاب کن.`,
      }
    }
    return {
      headline: 'ریتم تغذیه امروز عالی و متوازن است',
      body: `مصرف کالری و درشت‌مغذی‌ها در تعادل کامل با برنامه کاهش وزن است؛ با یک میان‌وعده سالم انرژی‌ات را حفظ کن.`,
    }
  }, [dayTotals, goals])

  // --- Handlers ---
  const handleOpenScan = (slot = 'lunch') => {
    setTargetSlot(slot)
    setActiveFlow('scan')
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
          {/* 2. Smart Health Assistant Advice Card */}
          <CaloriesAssistantCard
            headline={assistantCopy.headline}
            description={assistantCopy.body}
            eatenKcal={dayTotals.kcal}
            proteinGrams={Math.round(dayTotals.protein)}
            fiberGrams={18}
            actionLabel="پیشنهاد وعده‌ی بعدی"
            onActionTap={() => handleOpenSuggest('dinner')}
            onChatTap={() => nav('/assistant')}
          />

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
          />

          {/* 6. Nutrition Achievement Badges Card */}
          <CaloriesBadgesCard
            dayTotals={dayTotals}
            goals={goals}
            waterGlasses={waterGlasses}
            streakDays={7}
            dateIso={selectedDate}
            S={S}
          />

          {/* 7. 7-Day Intake Trend Card */}
          <CaloriesTrendCard
            goal={goals.targetKcal || 2000}
          />

          {/* 8. Deficit / Surplus Zero-Line Balance Trend Card */}
          <CaloriesBalanceTrendCard />

          {/* 9. Streak & Water Card */}
          <CaloriesStreakCard
            waterGlasses={waterGlasses}
            targetGlasses={8}
            streakDays={7}
            bestStreakDays={12}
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
    </div>
  )
}
