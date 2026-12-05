import { motion } from 'framer-motion'
import { createPortal } from 'react-dom'
import { usePortionSheet } from './portion-sheet/usePortionSheet.js'
import PortionSheetHeader from './portion-sheet/PortionSheetHeader.jsx'
import PortionSheetPortionControl from './portion-sheet/PortionSheetPortionControl.jsx'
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
  onDelete,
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
    setAmountValue,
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

  return createPortal(
    <div
      className="portion-sheet-wrap fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-black/60 p-3 backdrop-blur-sm select-none sm:p-4"
      style={{ direction: 'rtl' }}
      onClick={event => { if (event.target === event.currentTarget) onClose?.() }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={foodItem?.nameFa || 'جزئیات وعده'}
        className="card select-none w-full max-w-lg rounded-3xl !p-0 overflow-hidden shadow-2xl bg-[var(--surface)] border border-white/50 dark:border-white/10 flex flex-col max-h-[calc(100dvh-24px)] sm:max-h-[min(90dvh,800px)]"
      >
        <PortionSheetHeader categoryTheme={categoryTheme} foodItem={foodItem} onClose={onClose} />

        <div className="min-h-0 flex-1 p-4 overflow-y-auto overscroll-contain space-y-5">
          <PortionSheetPortionControl
            nutrients={nutrients}
            selectedUnit={selectedUnit}
            setSelectedUnit={setSelectedUnit}
            availableUnits={availableUnits}
            amount={amount}
            handleAmountChange={handleAmountChange}
            setAmountValue={setAmountValue}
          />

          {/* Section: calories hero, macro split and secondary nutrients */}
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
        <PortionSheetFooter
          slotKey={slotKey}
          handleConfirm={handleConfirm}
          onDelete={onDelete}
          kcal={nutrients.kcal}
          disabled={!Number.isFinite(Number(amount)) || Number(amount) <= 0}
        />
      </motion.div>
    </div>,
    document.body,
  )
}
