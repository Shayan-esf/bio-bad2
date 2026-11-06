import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import { useUI } from '@store/ui/useUI.js'
import SportsDietPresetsModal from './components/SportsDietPresetsModal.jsx'
import FoodSubstitutesModal from './components/FoodSubstitutesModal.jsx'
import AutoBalanceMealModal from './components/AutoBalanceMealModal.jsx'
import TraineeAdherenceCard from './components/TraineeAdherenceCard.jsx'
import DietaryRestrictionsPicker from './components/DietaryRestrictionsPicker.jsx'
import CopyMealModal from './components/CopyMealModal.jsx'
import MetabolicCalculatorDrawer from './components/MetabolicCalculatorDrawer.jsx'
import CoachMacroTargetsPanel from './components/CoachMacroTargetsPanel.jsx'
import PrescriptionWeekPlanCard from './components/PrescriptionWeekPlanCard.jsx'
import CoachFoodPickerModal from './components/CoachFoodPickerModal.jsx'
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
  const [showCalculator, setShowCalculator] = useState(false)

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

  const plan = usePrescriptionPlan({ selectedTrainee, onSendPlan, onUpdateNutrition })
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
      {/* 1. Header Card with Live Action Buttons */}
      <div className="coach-card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--amber)]">
              <Icon name="apple" size={20} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="m-0 text-sm font-black text-[var(--label)]">
                  طراحی و تجویز رژیم غذایی اختصاصی شاگرد
                </h2>
                <StatusPill>نسخه مربی</StatusPill>
              </div>
              <p className="m-0 mt-0.5 text-[11px] font-semibold text-[var(--label-3)]">
                متصل به بانک غذاهای ایرانی، محاسبه BMR/TDEE و همگام‌سازی بلادرنگ با پروفایل کاربر
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCalculator(v => !v)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
            >
              <Icon name="scale" size={14} />
              <span>{showCalculator ? 'بستن ماشین‌حساب BMR' : 'محاسبه متابولیک BMR / TDEE'}</span>
            </button>

            <button
              type="button"
              onClick={handleSendAndSyncWithTrainee}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[var(--amber)] px-4 text-xs font-black text-[#20160a] shadow-xs transition-opacity hover:opacity-90"
            >
              <Icon name="arrowUpRight" size={14} />
              <span>ارسال و همگام‌سازی با شاگرد</span>
            </button>
          </div>
        </div>

        {/* Plan Title & Notes Header Input */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--sep)]">
          <div>
            <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">
              عنوان رژیم تجویزی:
            </label>
            <input
              type="text"
              value={planTitle}
              onChange={e => setPlanTitle(e.target.value)}
              placeholder="رژیم هایپرتروفی و کات عضلانی..."
              className="min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-base font-bold text-[var(--label)] focus:border-[var(--amber)] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">
              دستورالعمل کلی مربی به شاگرد:
            </label>
            <input
              type="text"
              value={generalNotes}
              onChange={e => setGeneralNotes(e.target.value)}
              placeholder="توصیه‌های مصرف آب، زمان‌بندی وعده‌ها و استراحت..."
              className="min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-base text-[var(--label)] focus:border-[var(--amber)] focus:outline-none"
            />
          </div>
        </div>

        {/* Trainee Dietary Restrictions & Allergies Selector */}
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

        {/* Metabolic Calculator Collapsible Drawer */}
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
      </div>

      {/* Trainee Real-world Adherence Telemetry Card */}
      <TraineeAdherenceCard
        trainee={selectedTrainee}
        prescribedKcal={Number(caloriesInput) || null}
        prescribedProtein={Number(proteinInput) || null}
        prescribedCarbs={Number(carbsInput) || null}
        prescribedFat={Number(fatsInput) || null}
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
    </div>
  )
}
