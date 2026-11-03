import React from 'react'
import { useMedicalSupplementsModel } from './useMedicalSupplementsModel.jsx'
import MedicalSupplementsHeader from './MedicalSupplementsHeader.jsx'
import MedicalSupplementsEmptyState from './MedicalSupplementsEmptyState.jsx'
import MedicalSupplementGroups from './MedicalSupplementGroups.jsx'

export default function NutritionMedicalSupplementsSection({
  activeMedicalSupplements = [],
  dayLog = {},
  onToggleDayMedicalSupplement,
  onToggleActiveMedicalSupplement,
}) {
  const {
    isFa,
    activeItems,
    takenCount,
    takenList,
    groupedActiveItems,
    interactions,
    openPicker,
    handleBatchToggleWindow,
    handleRemoveCustom,
  } = useMedicalSupplementsModel({
    activeMedicalSupplements,
    dayLog,
    onToggleActiveMedicalSupplement,
    onToggleDayMedicalSupplement,
  })

  return (
    <div className="card purple p-4 sm:p-5 mb-5 rounded-3xl bg-[var(--surface)] border border-purple-500/20 shadow-xs relative overflow-hidden backdrop-blur-xs text-start select-text">
      {/* Header */}
      <MedicalSupplementsHeader
        isFa={isFa}
        activeItems={activeItems}
        takenCount={takenCount}
        openPicker={openPicker}
      />

      {/* Empty State */}
      {activeItems.length === 0 ? (
        <MedicalSupplementsEmptyState openPicker={openPicker} />
      ) : (
        <MedicalSupplementGroups
          interactions={interactions}
          groupedActiveItems={groupedActiveItems}
          takenList={takenList}
          handleBatchToggleWindow={handleBatchToggleWindow}
          onToggleDayMedicalSupplement={onToggleDayMedicalSupplement}
          onToggleActiveMedicalSupplement={onToggleActiveMedicalSupplement}
          handleRemoveCustom={handleRemoveCustom}
        />
      )}

    </div>
  )
}