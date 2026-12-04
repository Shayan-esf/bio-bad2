import Icon from '@shared/ui/Icon.jsx'
import { useMedicalSupplementsModel } from './useMedicalSupplementsModel.jsx'
import MedicalSupplementsHeader from './MedicalSupplementsHeader.jsx'
import MedicalSupplementsEmptyState from './MedicalSupplementsEmptyState.jsx'
import MedicalSupplementGroups from './MedicalSupplementGroups.jsx'

export default function NutritionMedicalSupplementsSection({
  activeMedicalSupplements = [],
  dayLog = {},
  onToggleDayMedicalSupplement,
  onToggleActiveMedicalSupplement,
  isFuture = false,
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
    removeFromRoutine,
  } = useMedicalSupplementsModel({
    activeMedicalSupplements,
    dayLog,
    onToggleActiveMedicalSupplement,
    onToggleDayMedicalSupplement,
  })

  const pickerAction = (
    <button type="button" onClick={openPicker} aria-label={isFa ? 'افزودن مکمل' : 'Add supplement'}
      title={isFa ? 'افزودن مکمل' : 'Add supplement'}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-700 transition-colors hover:bg-blue-500/15 focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-blue-300">
      <Icon name="plus" size={17} />
    </button>
  )

  return (
    <section className="card mb-4 overflow-hidden rounded-2xl !p-0 text-start before:hidden" aria-labelledby="daily-supplement-title">
      <MedicalSupplementsHeader
        isFa={isFa}
        total={activeItems.length}
        takenCount={takenCount}
      >
        {pickerAction}
      </MedicalSupplementsHeader>
      <div className="px-3.5 pb-3.5 sm:px-4">
        {isFuture && <p className="m-0 mb-2 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--label-2)]">
          {isFa ? 'برای ثبت مصرف، امروز یا یک روز گذشته را انتخاب کنید.' : 'Select today or an earlier date to log intake.'}
        </p>}
        {activeItems.length === 0 ? <MedicalSupplementsEmptyState isFa={isFa} /> : (
          <MedicalSupplementGroups
            interactions={interactions}
            groupedActiveItems={groupedActiveItems}
            takenList={takenList}
            handleBatchToggleWindow={handleBatchToggleWindow}
            onToggleDayMedicalSupplement={onToggleDayMedicalSupplement}
            removeFromRoutine={removeFromRoutine}
            isFuture={isFuture}
            isFa={isFa}
          />
        )}
      </div>
    </section>
  )
}
