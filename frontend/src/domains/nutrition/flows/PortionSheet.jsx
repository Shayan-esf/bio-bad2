import { motion } from 'framer-motion'
import { usePortionSheet } from './portion-sheet/usePortionSheet.js'
import PortionSheetHeader from './portion-sheet/PortionSheetHeader.jsx'
import PortionSheetTitleRow from './portion-sheet/PortionSheetTitleRow.jsx'
import PortionSheetNutritionGrid from './portion-sheet/PortionSheetNutritionGrid.jsx'
import PortionSheetGlycemicGauges from './portion-sheet/PortionSheetGlycemicGauges.jsx'
import PortionSheetMicronutrients from './portion-sheet/PortionSheetMicronutrients.jsx'
import PortionSheetFooter from './portion-sheet/PortionSheetFooter.jsx'

export default function PortionSheet({
  foodItem,
  slotKey = 'lunch',
  initialAmount,
  initialUnit,
  existingLogId,
  onClose,
  onSave,
}) {
  const vm = usePortionSheet({
    foodItem,
    slotKey,
    initialAmount,
    initialUnit,
    existingLogId,
    onSave,
    onClose,
  })
  const {
    selectedUnit,
    setSelectedUnit,
    amount,
    handleAmountChange,
    nutrients,
    availableUnits,
    handleConfirm,
    categoryTheme,
    microChips,
    giText,
    giValue,
    giPercent,
    glText,
    glValue,
    glPercent,
  } = vm

  return (
    <div
      className="portion-sheet-wrap fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex flex-col justify-center items-center p-4 select-none"
      style={{ direction: 'rtl' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={foodItem?.nameFa || 'جزئیات وعده'}
        className="card select-none w-full max-w-lg rounded-3xl p-0 overflow-hidden shadow-2xl bg-[var(--surface)]/95 backdrop-blur-xl border border-white/50 dark:border-white/10 flex flex-col max-h-[min(88vh,calc(100dvh-108px))]"
      >
        <PortionSheetHeader categoryTheme={categoryTheme} foodItem={foodItem} onClose={onClose} />

        <div className="p-3.5 sm:p-4 overflow-y-auto space-y-3">
          <PortionSheetTitleRow
            categoryTheme={categoryTheme}
            foodItem={foodItem}
            nutrients={nutrients}
            selectedUnit={selectedUnit}
            setSelectedUnit={setSelectedUnit}
            availableUnits={availableUnits}
            amount={amount}
            handleAmountChange={handleAmountChange}
          />

          {/* Section: Colored Nutritional Values (2x4 Grid matching design) */}
          <PortionSheetNutritionGrid nutrients={nutrients} />

          {/* Section: Glycemic Index & Load Gauges */}
          <PortionSheetGlycemicGauges
            giText={giText}
            giValue={giValue}
            giPercent={giPercent}
            glText={glText}
            glValue={glValue}
            glPercent={glPercent}
          />

          {/* Section: Extra Micronutrients Row */}
          <PortionSheetMicronutrients microChips={microChips} />
        </div>

        {/* Footer Action Button */}
        <PortionSheetFooter slotKey={slotKey} handleConfirm={handleConfirm} />
      </motion.div>
    </div>
  )
}