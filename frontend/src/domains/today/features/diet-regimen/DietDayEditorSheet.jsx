import { useState } from 'react'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { DietQualityRadarCard, FoodSubstitutesModal, AutoBalanceMealModal } from '@domains/coaching/index.js'
import { useDietDayEditor } from './hooks/useDietDayEditor.js'
import { useFoodCatalog } from './hooks/useFoodCatalog.js'
import DietDayEditorHeader from './DietDayEditorHeader.jsx'
import DietTargetsCard from './DietTargetsCard.jsx'
import DietProteinAnalyzerCard from './DietProteinAnalyzerCard.jsx'
import DietSlotTabs from './DietSlotTabs.jsx'
import DietActiveSlotCard from './DietActiveSlotCard.jsx'
import DietFoodAdder from './DietFoodAdder.jsx'

export default function DietDayEditorSheet({
  isOpen,
  onClose,
  dayIndex,
  dayData,
  onSaveDay,
  onDuplicateToDay,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  if (!isOpen || !dayData) return null

  const [addMode, setAddMode] = useState('catalog') // 'catalog' | 'manual'

  // Copy day state
  const [targetCopyDay, setTargetCopyDay] = useState(dayIndex === 6 ? 0 : dayIndex + 1)

  const {
    formData,
    selectedSlot,
    setSelectedSlot,
    manualItem,
    setManualItem,
    showCombosSection,
    setShowCombosSection,
    editingItemId,
    setEditingItemId,
    tempItemGrams,
    setTempItemGrams,
    isCopySlotOpen,
    setIsCopySlotOpen,
    isSubstitutesModalOpen,
    setIsSubstitutesModalOpen,
    substituteTargetItem,
    isAutoBalanceModalOpen,
    setIsAutoBalanceModalOpen,
    handleUpdateField,
    handleAddCatalogFood,
    handleAddFrequentFood,
    handleAddMealCombo,
    handleAdjustItemGrams,
    handleSetItemGrams,
    handleCopySlotToOtherSlot,
    handleAddManualItem,
    handleRemoveItem,
    handleOpenSubstitutes,
    handleApplySubstitute,
    handleAppendNoteToFood,
    handleAddAutoBalancedItems,
    currentSlotItems,
    slotTotals,
    dayTotals,
    targetProtein,
    proteinGap,
    proteinProgress,
  } = useDietDayEditor({ dayData })

  const {
    filteredFoods,
    categories,
    totalDatabaseCount,
    isDatabaseConnected,
    isLoadingFoods,
    isLoadingMore,
    hasMore,
    handleLoadMore,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    athleteOnly,
    setAthleteOnly,
    minProtein,
    setMinProtein,
    proteinSource,
    setProteinSource,
  } = useFoodCatalog()

  const handleSave = () => {
    onSaveDay(dayIndex, formData)
    onClose()
  }

  const slots = [
    { key: 'breakfast', label: 'صبحانه', icon: 'cup' },
    { key: 'lunch', label: 'ناهار', icon: 'utensils' },
    { key: 'dinner', label: 'شام', icon: 'moon' },
    { key: 'snack', label: 'میان‌وعده', icon: 'apple' },
  ]

  return (
    <div
      className="fixed inset-0 z-[100] w-screen h-screen bg-[var(--bg)] flex flex-col overflow-hidden text-[var(--label)] animate-in fade-in"
      dir="rtl"
    >
      <DietDayEditorHeader
        isFa={isFa}
        formData={formData}
        onClose={onClose}
        onUpdateField={handleUpdateField}
        onSave={handleSave}
      />

      <div className="flex-1 overflow-y-auto p-4 max-w-4xl w-full mx-auto space-y-4">
        <DietTargetsCard
          formData={formData}
          dayIndex={dayIndex}
          targetCopyDay={targetCopyDay}
          setTargetCopyDay={setTargetCopyDay}
          onDuplicateToDay={onDuplicateToDay}
          onUpdateField={handleUpdateField}
        />

        <DietProteinAnalyzerCard
          dayTotals={dayTotals}
          targetProtein={targetProtein}
          proteinProgress={proteinProgress}
          proteinGap={proteinGap}
          onFixGap={() => {
            setAddMode('catalog')
            setAthleteOnly(true)
            if (minProtein === 0) setMinProtein(15)
          }}
        />

        <DietQualityRadarCard dayRegimen={formData} compact />

        <DietSlotTabs
          slots={slots}
          meals={formData.meals}
          selectedSlot={selectedSlot}
          onSelect={setSelectedSlot}
        />

        <DietActiveSlotCard
          slots={slots}
          selectedSlot={selectedSlot}
          currentSlotItems={currentSlotItems}
          slotTotals={slotTotals}
          showCombosSection={showCombosSection}
          onToggleCombos={() => setShowCombosSection(prev => !prev)}
          onCloseCombos={() => setShowCombosSection(false)}
          isCopySlotOpen={isCopySlotOpen}
          onToggleCopySlot={() => setIsCopySlotOpen(prev => !prev)}
          onCloseCopySlot={() => setIsCopySlotOpen(false)}
          onCopySlotToOtherSlot={handleCopySlotToOtherSlot}
          onOpenAutoBalance={() => setIsAutoBalanceModalOpen(true)}
          onAddCombo={handleAddMealCombo}
          onAdjustItemGrams={handleAdjustItemGrams}
          onSetItemGrams={handleSetItemGrams}
          editingItemId={editingItemId}
          setEditingItemId={setEditingItemId}
          tempItemGrams={tempItemGrams}
          setTempItemGrams={setTempItemGrams}
          onOpenSubstitutes={handleOpenSubstitutes}
          onRemoveItem={handleRemoveItem}
        />

        <DietFoodAdder
          slotLabel={slots.find(s => s.key === selectedSlot)?.label}
          isDatabaseConnected={isDatabaseConnected}
          totalDatabaseCount={totalDatabaseCount}
          isLoadingFoods={isLoadingFoods}
          addMode={addMode}
          setAddMode={setAddMode}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          athleteOnly={athleteOnly}
          setAthleteOnly={setAthleteOnly}
          minProtein={minProtein}
          setMinProtein={setMinProtein}
          proteinSource={proteinSource}
          setProteinSource={setProteinSource}
          filteredFoods={filteredFoods}
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
          onLoadMore={handleLoadMore}
          onAddCatalogFood={handleAddCatalogFood}
          onAddFrequentFood={handleAddFrequentFood}
          manualItem={manualItem}
          setManualItem={setManualItem}
          onAddManualItem={handleAddManualItem}
        />

        {/* Smart Food Macro Substitutes Modal */}
        <FoodSubstitutesModal
          isOpen={isSubstitutesModalOpen}
          onClose={() => setIsSubstitutesModalOpen(false)}
          sourceFood={substituteTargetItem}
          onApplySubstitute={handleApplySubstitute}
          onAppendNote={handleAppendNoteToFood}
        />

        {/* Smart Auto-Balance Meal Modal */}
        <AutoBalanceMealModal
          isOpen={isAutoBalanceModalOpen}
          onClose={() => setIsAutoBalanceModalOpen(false)}
          initialTargetProtein={Math.round((formData.proteinGrams || 160) / 4)}
          initialTargetKcal={Math.round((formData.targetKcal || 2200) / 4)}
          mealTitle={slots.find(s => s.key === selectedSlot)?.label || 'وعده'}
          onAddItems={handleAddAutoBalancedItems}
        />
      </div>
    </div>
  )
}
