import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { DietUTurnCard } from '@domains/nutrition/index.js'
import SportsDietPresetsModal from './components/SportsDietPresetsModal.jsx'
import FoodSubstitutesModal from './components/FoodSubstitutesModal.jsx'
import AutoBalanceMealModal from './components/AutoBalanceMealModal.jsx'
import TraineeAdherenceCard from './components/TraineeAdherenceCard.jsx'
import TraineeTemptationReportCard from './components/TraineeTemptationReportCard.jsx'
import TraineeNutritionMonitoringCenter from './components/TraineeNutritionMonitoringCenter.jsx'
import CoachCustomRecipeModal from './components/CoachCustomRecipeModal.jsx'
import CoachRecipePickerModal from './components/CoachRecipePickerModal.jsx'
import DietaryRestrictionsPicker from './components/DietaryRestrictionsPicker.jsx'
import CopyMealModal from './components/CopyMealModal.jsx'
import MetabolicCalculatorDrawer from './components/MetabolicCalculatorDrawer.jsx'
import CoachMacroTargetsPanel from './components/CoachMacroTargetsPanel.jsx'
import PrescriptionWeekPlanCard from './components/PrescriptionWeekPlanCard.jsx'
import CoachFoodPickerModal from './components/CoachFoodPickerModal.jsx'
import CoachDietBankPickerModal from './components/CoachDietBankPickerModal.jsx'
import CoachCustomFoodModal from './components/CoachCustomFoodModal.jsx'
import CopyDayPlanModal from './components/CopyDayPlanModal.jsx'
import CoachSupplementStudio from '../supplements/CoachSupplementStudio.jsx'
import usePrescriptionPlan from './hooks/usePrescriptionPlan.js'
import {
  ACTIVITY_LEVELS,
  CALORIE_GOALS,
  MACRO_SPLIT_PRESETS,
  MEAL_CATEGORIES,
  STANDARD_UNITS,
  calculateBMR,
} from './constants/prescription-constants.js'

export {
  ACTIVITY_LEVELS,
  CALORIE_GOALS,
  MACRO_SPLIT_PRESETS,
  STANDARD_UNITS,
  calculateBMR,
}

export default function NutritionPrescriptionSection({
  selectedTrainee,
  onSendPlan,
  onUpdateNutrition,
}) {
  const toast = useUI(s => s.toast)
  const reduce = useReducedMotion()
  const [showCalculator, setShowCalculator] = useState(false)
  const [showMoreActions, setShowMoreActions] = useState(false)

  // Custom Food Modal State
  const [isCustomFoodModalOpen, setIsCustomFoodModalOpen] = useState(false)
  const [customFoodName, setCustomFoodName] = useState('')
  const [customFoodAmount, setCustomFoodAmount] = useState('۱ پرس (۱۰۰ گرم)')
  const [customFoodKcal, setCustomFoodKcal] = useState('300')
  const [customFoodProtein, setCustomFoodProtein] = useState('25')
  const [customFoodCarbs, setCustomFoodCarbs] = useState('35')
  const [customFoodFat, setCustomFoodFat] = useState('8')
  const [customFoodIcon, setCustomFoodIcon] = useState('🍲')
  const [customFoodPrepNote, setCustomFoodPrepNote] = useState('')
  const [saveToCoachLibrary, setSaveToCoachLibrary] = useState(true)

  // Modal flags owned by the presentation layer
  const [isCopyDayModalOpen, setIsCopyDayModalOpen] = useState(false)
  const [isCopyMealModalOpen, setIsCopyMealModalOpen] = useState(false)
  const [copyMealSourceKey, setCopyMealSourceKey] = useState('breakfast')
  const [isPresetsModalOpen, setIsPresetsModalOpen] = useState(false)
  const [isDietBankModalOpen, setIsDietBankModalOpen] = useState(false)

  const updateStore = useStore(s => s.update)
  const currentTrainee = useStore(s =>
    s.trainer?.trainees?.find(t => t.id === selectedTrainee?.id)
  )
  const uTurnLogs = currentTrainee?.uTurnLogs || selectedTrainee?.uTurnLogs || []

  const handleAddUTurnLog = newLog => {
    updateStore(draft => {
      const t = draft.trainer?.trainees?.find(tr => tr.id === selectedTrainee?.id)
      if (t) {
        if (!t.uTurnLogs) t.uTurnLogs = []
        t.uTurnLogs.unshift(newLog)
      }
    })
    toast?.('ثبت دور برگردان با موفقیت انجام شد')
  }

  const handleDeleteUTurnLog = logId => {
    updateStore(draft => {
      const t = draft.trainer?.trainees?.find(tr => tr.id === selectedTrainee?.id)
      if (t && Array.isArray(t.uTurnLogs)) {
        t.uTurnLogs = t.uTurnLogs.filter(item => item.id !== logId)
      }
    })
    toast?.('مورد حذف شد')
  }

  const plan = usePrescriptionPlan({ selectedTrainee, onSendPlan, onUpdateNutrition, toast })
  const {
    activeDayIdx,
    setActiveDayIdx,
    planTitle,
    setPlanTitle,
    generalNotes,
    setGeneralNotes,
    weeklyDays,
    currentDay,
    dietaryRestrictions,
    setDietaryRestrictions,
    caloriesInput,
    proteinInput,
    carbsInput,
    fatsInput,
    waterInput,
    supplements,
    setSupplements,
    selectedMacroPreset,
    setSelectedMacroPreset,
    calcFormula,
    setCalcFormula,
    calcWeight,
    setCalcWeight,
    calcHeight,
    setCalcHeight,
    calcAge,
    setCalcAge,
    calcGender,
    setCalcGender,
    calcActivity,
    setCalcActivity,
    calcGoal,
    setCalcGoal,
    metabolicResults,
    buildOfficialPlan,
    notifyParent,
    handleAutoDistributeMacros,
    handleCaloriesChange,
    handleProteinChange,
    handleCarbsChange,
    handleFatsChange,
    handleWaterChange,
    handleToggleRestDay,
    handleDayNotesChange,
    handleMealNotesChange,
    handleAppendMealNote,
    handleScaleItemPortion,
    handleClearDay,
    addMealItem,
    persistCustomFood,
    copyTargetDays,
    setCopyTargetDays,
    handleExecuteCopyMeal,
    handleExecuteCopyDay,
    handleApplySportsPreset,
    bank,
    isSubstitutesModalOpen,
    setIsSubstitutesModalOpen,
    substituteTargetItem,
    handleOpenSubstitutes,
    handleApplySubstitute,
    handleAppendNoteToFood,
    isAutoBalanceModalOpen,
    setIsAutoBalanceModalOpen,
    autoBalanceTargetMealKey,
    handleOpenAutoBalance,
    handleAddAutoBalancedItems,
    isCopiedWhatsApp,
    handleExportWhatsApp,
    handleSendAndSyncWithTrainee,
    coachCustomRecipes,
    isCustomRecipeModalOpen,
    setIsCustomRecipeModalOpen,
    isRecipePickerModalOpen,
    setIsRecipePickerModalOpen,
    recipePickerTargetMealKey,
    handleOpenRecipePicker,
    handleAddRecipeToMeal,
    handleSaveCustomRecipe,
    handleUpdateDailyAdvice,
    handleSendNudge,
  } = plan

  const {
    foodSearchQuery,
    setFoodSearchQuery,
    selectedFoodCategory,
    setSelectedFoodCategory,
    coachAthleteOnly,
    setCoachAthleteOnly,
    coachMinProtein,
    setCoachMinProtein,
    coachProteinSource,
    setCoachProteinSource,
    totalDatabaseCount,
    isDatabaseConnected,
    isLoadingFoods,
    isLoadingMore,
    hasMore,
    handleLoadMore,
    filteredFoods,
    foodCategories,
  } = plan.foodSearch

  const {
    isFoodPickerOpen,
    setIsFoodPickerOpen,
    targetMealKey,
    setTargetMealKey,
    selectedFoodItem,
    setSelectedFoodItem,
    selectedUnit,
    setSelectedUnit,
    portionQuantity,
    setPortionQuantity,
    foodPreparationNote,
    setFoodPreparationNote,
    availableUnitsForFood,
    pickerItemDetails,
    handleOpenFoodPicker,
    handleAddFoodToMeal,
    handleRemoveFoodFromMeal,
  } = plan.picker

  // Add Custom Manual Food Item
  const handleAddCustomFood = () => {
    if (!customFoodName.trim()) return

    const kcalNum = Number(customFoodKcal) || 200
    const pNum = Number(customFoodProtein) || 15
    const cNum = Number(customFoodCarbs) || 20
    const fNum = Number(customFoodFat) || 5

    const newItem = {
      id: `custom_${Date.now()}`,
      foodId: `custom_${Date.now()}`,
      name: customFoodName.trim(),
      amount: customFoodAmount.trim() || '۱ پرس (۱۰۰ گرم)',
      kcal: kcalNum,
      protein: pNum,
      carbs: cNum,
      fat: fNum,
      icon: customFoodIcon || '🍲',
      note: customFoodPrepNote.trim(),
      isCustom: true,
    }

    if (saveToCoachLibrary) {
      persistCustomFood({
        id: `coach_fav_${Date.now()}`,
        nameFa: newItem.name,
        nameEn: newItem.name,
        icon: newItem.icon,
        category: 'coach_custom',
        categoryFa: 'غذاهای شخصی من',
        defaultUnit: 'grams',
        defaultAmount: 100,
        kcalPer100g: kcalNum,
        proteinPer100g: pNum,
        carbsPer100g: cNum,
        fatPer100g: fNum,
        isHighProtein: pNum >= 15,
      })
    }

    addMealItem(newItem)
    setIsCustomFoodModalOpen(false)
    setCustomFoodName('')
    setCustomFoodPrepNote('')
  }

  return (
    <div className="dossier-section-wrap font-sans text-start select-text">
      <DossierCard
        icon="apple"
        tone="amber"
        title="طراحی و تجویز رژیم غذایی اختصاصی شاگرد"
        subtitle="بانک غذاهای ایرانی، محاسبه BMR/TDEE و همگام‌سازی بلادرنگ با پروفایل شاگرد"
        status={<StatusPill tone="amber">نسخه مربی</StatusPill>}
        actions={
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={handleSendAndSyncWithTrainee}
              className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--amber)] px-4 text-[13px] font-black text-[#20160a] shadow-[0_10px_24px_-16px_var(--amber)] transition-transform active:scale-[0.98] min-[520px]:w-auto"
            >
              <Icon name="arrowUpRight" size={15} />
              <span>ارسال و همگام‌سازی با شاگرد</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDietBankModalOpen(true)}
              className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[12px] font-extrabold text-[var(--label-2)] transition-colors hover:text-[var(--label)] active:scale-[0.98] min-[520px]:flex-none"
            >
              <Icon name="folder" size={14} />
              <span className="whitespace-nowrap">از بانک رژیم من</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCustomRecipeModalOpen(true)}
              className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[12px] font-extrabold text-[var(--label-2)] transition-colors hover:text-[var(--label)] active:scale-[0.98] min-[520px]:flex-none"
            >
              <Icon name="plus" size={14} />
              <span className="whitespace-nowrap">دستور پخت اختصاصی</span>
            </button>

            <button
              type="button"
              onClick={() => setShowMoreActions(v => !v)}
              aria-expanded={showMoreActions}
              aria-label="کارهای بیشتر نسخه تغذیه"
              className={`grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl border transition-colors active:scale-[0.96] ${
                showMoreActions
                  ? 'border-[var(--amber)]/45 bg-[var(--amber)]/12 text-[var(--amber)]'
                  : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)]'
              }`}
            >
              <Icon name={showMoreActions ? 'chevronUp' : 'list'} size={16} />
            </button>
          </div>
        }
      >
        {showMoreActions && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2"
          >
            <button
              type="button"
              onClick={() => {
                setShowCalculator(v => !v)
                setShowMoreActions(false)
              }}
              aria-expanded={showCalculator}
              className="flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-start transition-colors hover:bg-[var(--surface-3)]"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--blue)]/12 text-[var(--blue)]">
                <Icon name="scale" size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-extrabold text-[var(--label)]">
                  {showCalculator ? 'بستن ماشین‌حساب BMR' : 'محاسبه متابولیک BMR / TDEE'}
                </span>
                <span className="block text-[10.5px] font-semibold text-[var(--label-3)]">
                  بر پایه قد، وزن، سن و سطح فعالیت؛ نتیجه روی درشت‌مغذی‌ها اعمال می‌شود
                </span>
              </span>
              <Icon name="chevronLeft" size={14} className="shrink-0 text-[var(--label-4)]" />
            </button>
          </motion.div>
        )}

        <div className="grid grid-cols-1 gap-2.5 border-t border-[var(--sep)] pt-3 min-[560px]:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="prescription-title" className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">
              عنوان رژیم تجویزی
            </label>
            <input
              id="prescription-title"
              type="text"
              value={planTitle}
              onChange={e => setPlanTitle(e.target.value)}
              placeholder="رژیم هایپرتروفی و کات عضلانی..."
              className="min-h-11 w-full min-w-0 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[16px] font-bold text-[var(--label)] transition-colors placeholder:font-medium placeholder:text-[var(--label-4)] focus:border-[var(--amber)] focus:outline-none sm:text-[12.5px]"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="prescription-notes" className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">
              دستورالعمل کلی مربی به شاگرد
            </label>
            <input
              id="prescription-notes"
              type="text"
              value={generalNotes}
              onChange={e => setGeneralNotes(e.target.value)}
              placeholder="توصیه‌های مصرف آب، زمان‌بندی وعده‌ها و استراحت..."
              className="min-h-11 w-full min-w-0 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[16px] text-[var(--label)] transition-colors placeholder:text-[var(--label-4)] focus:border-[var(--amber)] focus:outline-none sm:text-[12.5px]"
            />
          </div>
        </div>

        {showCalculator && (
          <MetabolicCalculatorDrawer
            onSyncBiometrics={() => {
              setCalcWeight(Number(selectedTrainee?.biometrics?.weightKg) || Number(selectedTrainee?.weightKg) || '')
              setCalcHeight(Number(selectedTrainee?.biometrics?.heightCm) || Number(selectedTrainee?.heightCm) || '')
              setCalcAge(Number(selectedTrainee?.age) || '')
              setCalcGender(selectedTrainee?.gender || '')
            }}
            calcFormula={calcFormula}
            setCalcFormula={setCalcFormula}
            calcWeight={calcWeight}
            setCalcWeight={setCalcWeight}
            calcHeight={calcHeight}
            setCalcHeight={setCalcHeight}
            calcAge={calcAge}
            setCalcAge={setCalcAge}
            calcGender={calcGender}
            setCalcGender={setCalcGender}
            calcActivity={calcActivity}
            setCalcActivity={setCalcActivity}
            calcGoal={calcGoal}
            setCalcGoal={setCalcGoal}
            metabolicResults={metabolicResults}
            onApplyResults={() => {
              if (!metabolicResults) return
              setCaloriesInput(String(metabolicResults.targetKcal))
              setProteinInput(String(metabolicResults.pGrams))
              setCarbsInput(String(metabolicResults.cGrams))
              setFatsInput(String(metabolicResults.fGrams))
              notifyParent(
                metabolicResults.targetKcal,
                metabolicResults.pGrams,
                metabolicResults.cGrams,
                metabolicResults.fGrams,
                waterInput,
                supplements,
                weeklyDays
              )
            }}
          />
        )}
      </DossierCard>

      <DietaryRestrictionsPicker
        selectedRestrictions={dietaryRestrictions}
        onChange={newRestrictions => {
          setDietaryRestrictions(newRestrictions)
          const fullPlan = { ...buildOfficialPlan(), dietaryRestrictions: newRestrictions }
          onUpdateNutrition?.(
            {
              targetCalories: Number(caloriesInput) || 0,
              proteinGrams: Number(proteinInput) || 0,
              carbsGrams: Number(carbsInput) || 0,
              fatsGrams: Number(fatsInput) || 0,
              waterTargetLiters: Number(waterInput) || 0,
              supplements,
            },
            fullPlan
          )
        }}
      />

      <CoachMacroTargetsPanel
        selectedMacroPreset={selectedMacroPreset}
        setSelectedMacroPreset={setSelectedMacroPreset}
        onAutoDistribute={handleAutoDistributeMacros}
        caloriesInput={caloriesInput}
        onCaloriesChange={handleCaloriesChange}
        proteinInput={proteinInput}
        onProteinChange={handleProteinChange}
        carbsInput={carbsInput}
        onCarbsChange={handleCarbsChange}
        fatsInput={fatsInput}
        onFatsChange={handleFatsChange}
        waterInput={waterInput}
        onWaterChange={handleWaterChange}
      />

      <TraineeNutritionMonitoringCenter
        trainee={selectedTrainee}
        prescribedKcal={Number(caloriesInput) || null}
        prescribedProtein={Number(proteinInput) || null}
        prescribedCarbs={Number(carbsInput) || null}
        prescribedFat={Number(fatsInput) || null}
        weeklyDays={weeklyDays}
        onUpdateDailyAdvice={handleUpdateDailyAdvice}
        onSendNudge={handleSendNudge}
        onOpenCustomRecipeModal={() => setIsCustomRecipeModalOpen(true)}
        onOpenRecipePicker={() => handleOpenRecipePicker('lunch')}
        coachRecipes={coachCustomRecipes}
      />

      {/* دور برگردان (Diet U-Turn) */}
      <DietUTurnCard
        logs={uTurnLogs}
        onAddLog={handleAddUTurnLog}
        onDeleteLog={handleDeleteUTurnLog}
        traineeName={selectedTrainee?.name}
      />

      {/* خوشمزه‌های وسوسه‌انگیز (Temptations Resistance Tracker) */}
      <TraineeTemptationReportCard
        selectedTrainee={selectedTrainee}
      />

      {/* 2. 7-Day Meal Plan Inspection & Daily Schedule (متصل به بانک غذا) */}
      <PrescriptionWeekPlanCard
        activeDayIdx={activeDayIdx}
        setActiveDayIdx={setActiveDayIdx}
        weeklyDays={weeklyDays}
        currentDay={currentDay}
        dietaryRestrictions={dietaryRestrictions}
        isCopiedWhatsApp={isCopiedWhatsApp}
        onToggleRestDay={handleToggleRestDay}
        onDayNotesChange={handleDayNotesChange}
        onOpenPresets={() => setIsPresetsModalOpen(true)}
        onExportWhatsApp={handleExportWhatsApp}
        onOpenCopyDay={() => {
          setCopyTargetDays([])
          setIsCopyDayModalOpen(true)
        }}
        onClearDay={handleClearDay}
        onCopyMeal={mealKey => {
          setCopyMealSourceKey(mealKey)
          setIsCopyMealModalOpen(true)
        }}
        onAutoBalance={handleOpenAutoBalance}
        onOpenFoodPicker={handleOpenFoodPicker}
        onOpenCustomFood={mealKey => {
          setTargetMealKey(mealKey)
          setCustomFoodName('')
          setCustomFoodPrepNote('')
          setIsCustomFoodModalOpen(true)
        }}
        onOpenRecipePicker={handleOpenRecipePicker}
        onScaleItemPortion={handleScaleItemPortion}
        onRemoveFoodFromMeal={handleRemoveFoodFromMeal}
        onOpenSubstitutes={handleOpenSubstitutes}
        onMealNotesChange={handleMealNotesChange}
        onAppendMealNote={handleAppendMealNote}
      />

      {/* 3. High-Speed Athletic Supplement Studio */}
      <CoachSupplementStudio
        supplements={supplements}
        onChangeSupplements={newSups => {
          setSupplements(newSups)
          notifyParent(caloriesInput, proteinInput, carbsInput, fatsInput, waterInput, newSups, weeklyDays)
        }}
        traineeName={selectedTrainee?.name}
        bankStacks={bank.supplementBankRecords}
        onSaveStackToBank={bank.handleSaveStackToBank}
        toast={toast}
      />

      {/* 4. Food Database Search & Picker Modal (متصل به بانک غذای ایرانی FOOD_DATABASE) */}
      <CoachFoodPickerModal
        isOpen={isFoodPickerOpen}
        onClose={() => setIsFoodPickerOpen(false)}
        targetMealKey={targetMealKey}
        activeDayIdx={activeDayIdx}
        isDatabaseConnected={isDatabaseConnected}
        totalDatabaseCount={totalDatabaseCount}
        foodSearchQuery={foodSearchQuery}
        setFoodSearchQuery={setFoodSearchQuery}
        foodCategories={foodCategories}
        selectedFoodCategory={selectedFoodCategory}
        setSelectedFoodCategory={setSelectedFoodCategory}
        coachAthleteOnly={coachAthleteOnly}
        setCoachAthleteOnly={setCoachAthleteOnly}
        coachMinProtein={coachMinProtein}
        setCoachMinProtein={setCoachMinProtein}
        coachProteinSource={coachProteinSource}
        setCoachProteinSource={setCoachProteinSource}
        filteredFoods={filteredFoods}
        isLoadingFoods={isLoadingFoods}
        hasMore={hasMore}
        isLoadingMore={isLoadingMore}
        onLoadMore={handleLoadMore}
        dietaryRestrictions={dietaryRestrictions}
        selectedFoodItem={selectedFoodItem}
        setSelectedFoodItem={setSelectedFoodItem}
        setSelectedUnit={setSelectedUnit}
        setPortionQuantity={setPortionQuantity}
        availableUnitsForFood={availableUnitsForFood}
        pickerItemDetails={pickerItemDetails}
        selectedUnit={selectedUnit}
        portionQuantity={portionQuantity}
        foodPreparationNote={foodPreparationNote}
        setFoodPreparationNote={setFoodPreparationNote}
        onOpenCustomFood={() => {
          setIsFoodPickerOpen(false)
          setCustomFoodName(foodSearchQuery.trim())
          setCustomFoodPrepNote('')
          setIsCustomFoodModalOpen(true)
        }}
        onAddFood={handleAddFoodToMeal}
      />

      {/* 5. Custom Food Item Modal */}
      <CoachCustomFoodModal
        isOpen={isCustomFoodModalOpen}
        onClose={() => setIsCustomFoodModalOpen(false)}
        dietaryRestrictions={dietaryRestrictions}
        customFoodIcon={customFoodIcon}
        setCustomFoodIcon={setCustomFoodIcon}
        customFoodName={customFoodName}
        setCustomFoodName={setCustomFoodName}
        customFoodAmount={customFoodAmount}
        setCustomFoodAmount={setCustomFoodAmount}
        customFoodKcal={customFoodKcal}
        setCustomFoodKcal={setCustomFoodKcal}
        customFoodProtein={customFoodProtein}
        setCustomFoodProtein={setCustomFoodProtein}
        customFoodCarbs={customFoodCarbs}
        setCustomFoodCarbs={setCustomFoodCarbs}
        customFoodFat={customFoodFat}
        setCustomFoodFat={setCustomFoodFat}
        customFoodPrepNote={customFoodPrepNote}
        setCustomFoodPrepNote={setCustomFoodPrepNote}
        saveToCoachLibrary={saveToCoachLibrary}
        setSaveToCoachLibrary={setSaveToCoachLibrary}
        onAddCustomFood={handleAddCustomFood}
      />

      {/* 6. Copy Day Modal */}
      <CopyDayPlanModal
        isOpen={isCopyDayModalOpen}
        onClose={() => setIsCopyDayModalOpen(false)}
        activeDayIdx={activeDayIdx}
        copyTargetDays={copyTargetDays}
        setCopyTargetDays={setCopyTargetDays}
        onExecuteCopyDay={() => {
          if (!copyTargetDays.length) return
          handleExecuteCopyDay()
          setIsCopyDayModalOpen(false)
        }}
      />

      {/* 7. Sports Diet Presets Modal */}
      <SportsDietPresetsModal
        isOpen={isPresetsModalOpen}
        onClose={() => setIsPresetsModalOpen(false)}
        onApplyPreset={handleApplySportsPreset}
        coachName={selectedTrainee?.coachName || 'مربی فیتنس'}
      />

      {/* 7b. Coach Diet Bank Modal (الگوهای ذخیره‌شدهٔ خود مربی) */}
      <CoachDietBankPickerModal
        isOpen={isDietBankModalOpen}
        onClose={() => setIsDietBankModalOpen(false)}
        records={bank.dietBankRecords}
        currentPlanTitle={planTitle.trim()}
        onApplyRecord={bank.handleApplyDietBankRecord}
        onSaveCurrentPlan={bank.handleSavePlanToDietBank}
      />

      {/* 8. Smart Food Macro Substitutes Modal */}
      <FoodSubstitutesModal
        isOpen={isSubstitutesModalOpen}
        onClose={() => setIsSubstitutesModalOpen(false)}
        sourceFood={substituteTargetItem}
        onApplySubstitute={handleApplySubstitute}
        onAppendNote={handleAppendNoteToFood}
      />

      {/* 9. Smart Auto-Balance Meal Modal */}
      <AutoBalanceMealModal
        isOpen={isAutoBalanceModalOpen}
        onClose={() => setIsAutoBalanceModalOpen(false)}
        initialTargetProtein={Math.round((Number(proteinInput) || 0) / 4)}
        initialTargetKcal={Math.round((Number(caloriesInput) || 0) / 4)}
        mealTitle={MEAL_CATEGORIES.find(m => m.key === autoBalanceTargetMealKey)?.label || 'وعده'}
        onAddItems={handleAddAutoBalancedItems}
      />

      {/* 10. Smart Copy Meal Modal */}
      <CopyMealModal
        isOpen={isCopyMealModalOpen}
        onClose={() => setIsCopyMealModalOpen(false)}
        sourceMealKey={copyMealSourceKey}
        sourceMealLabel={MEAL_CATEGORIES.find(m => m.key === copyMealSourceKey)?.label || 'این وعده'}
        sourceDayIdx={activeDayIdx}
        onCopyMeal={handleExecuteCopyMeal}
      />

      {/* 11. Coach Custom Recipe Modal */}
      <CoachCustomRecipeModal
        isOpen={isCustomRecipeModalOpen}
        onClose={() => setIsCustomRecipeModalOpen(false)}
        onSave={handleSaveCustomRecipe}
      />

      {/* 12. Coach Recipe Picker Modal */}
      <CoachRecipePickerModal
        isOpen={isRecipePickerModalOpen}
        onClose={() => setIsRecipePickerModalOpen(false)}
        onSelectRecipe={handleAddRecipeToMeal}
        coachRecipes={coachCustomRecipes}
        targetMealKey={recipePickerTargetMealKey}
        onCreateNewRecipe={() => setIsCustomRecipeModalOpen(true)}
      />
    </div>
  )
}
