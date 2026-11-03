import { useSupplementPicker } from './useSupplementPicker.js'
import SupplementPickerHeader from './SupplementPickerHeader.jsx'
import SupplementCustomForm from './SupplementCustomForm.jsx'
import SupplementPickerSearch from './SupplementPickerSearch.jsx'
import SupplementCatalogList from './SupplementCatalogList.jsx'

// Bottom-sheet supplement picker, opened from NutritionMedicalSupplementsSection through
// useUI.getState().openSheet. The sheet shell (components/app/Modals.jsx) already gives us the
// backdrop, the grab handle and the scrolling surface, so this component renders content only.
export default function SupplementPickerSheet({
  close,
  activeMedicalSupplements = [],
  unifiedCatalog = [],
  onToggleFromCatalog,
  onSaveCustom,
}) {
  const {
    activeIds,
    customTimings,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    pendingId,
    setPendingId,
    chosenTiming,
    setChosenTiming,
    customTime,
    setCustomTime,
    isAddingCustom,
    setIsAddingCustom,
    customName,
    setCustomName,
    customTiming,
    setCustomTiming,
    customDosage,
    setCustomDosage,
    customMethod,
    setCustomMethod,
    groupedCatalog,
    submitCustom,
    startAddFlow,
    confirmAdd,
  } = useSupplementPicker({
    activeMedicalSupplements,
    unifiedCatalog,
    onToggleFromCatalog,
    onSaveCustom,
  })

  return (
    <div className="space-y-3 text-start font-sans">
    {/* Header */}
    <SupplementPickerHeader close={close} />

    <SupplementCustomForm
      isAddingCustom={isAddingCustom}
      setIsAddingCustom={setIsAddingCustom}
      submitCustom={submitCustom}
      customName={customName}
      setCustomName={setCustomName}
      customDosage={customDosage}
      setCustomDosage={setCustomDosage}
      customTiming={customTiming}
      setCustomTiming={setCustomTiming}
      customMethod={customMethod}
      setCustomMethod={setCustomMethod}
    />

    <SupplementPickerSearch
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      selectedCategory={selectedCategory}
      setSelectedCategory={setSelectedCategory}
    />

    <SupplementCatalogList
      groupedCatalog={groupedCatalog}
      activeIds={activeIds}
      customTimings={customTimings}
      pendingId={pendingId}
      setPendingId={setPendingId}
      chosenTiming={chosenTiming}
      setChosenTiming={setChosenTiming}
      customTime={customTime}
      setCustomTime={setCustomTime}
      confirmAdd={confirmAdd}
      onToggleFromCatalog={onToggleFromCatalog}
      startAddFlow={startAddFlow}
    />
    </div>
  )
}