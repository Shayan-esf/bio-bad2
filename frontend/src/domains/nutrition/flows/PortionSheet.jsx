import { motion } from 'framer-motion'
import { createPortal } from 'react-dom'
import { usePortionSheet } from './portion-sheet/usePortionSheet.js'
import PortionSheetHeader from './portion-sheet/PortionSheetHeader.jsx'
import PortionSheetPortionControl from './portion-sheet/PortionSheetPortionControl.jsx'
import PortionSheetNutritionGrid from './portion-sheet/PortionSheetNutritionGrid.jsx'
import PortionSheetGlycemicGauges from './portion-sheet/PortionSheetGlycemicGauges.jsx'
import PortionSheetMicronutrients from './portion-sheet/PortionSheetMicronutrients.jsx'
import PortionSheetFooter from './portion-sheet/PortionSheetFooter.jsx'
import { checkFoodConflicts, MEAL_CONTEXT_TAGS } from '@domains/nutrition/features/calories/calorie-cross-sync.js'
import Icon from '@shared/ui/Icon.jsx'

export default function PortionSheet({
  foodItem,
  slotKey = 'lunch',
  initialAmount,
  initialUnit,
  existingLogId,
  activeRestrictions = [],
  fastingStatus = null,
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
    contextTag,
    setContextTag,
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

  const conflicts = checkFoodConflicts(foodItem, activeRestrictions)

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
          {conflicts.length > 0 && (
            <div className="flex items-start gap-2 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
              <Icon name="shield" size={16} className="mt-0.5 shrink-0 text-amber-600" />
              <div className="font-bold leading-relaxed">
                هشدار محدودیت رژیم: این غذا ممکن است با{' '}
                <span className="underline">{conflicts.map(c => c.label).join('، ')}</span>{' '}
                تداخل داشته باشد.
              </div>
            </div>
          )}

          {fastingStatus?.isFasting && (
            <div className="flex items-center gap-2 rounded-2xl border border-purple-500/30 bg-purple-500/10 p-3 text-xs font-bold text-purple-800 dark:text-purple-200">
              <Icon name="clock" size={15} className="shrink-0" />
              <span>در حال فستینگ هستید؛ ثبت این وعده فست فعلی را می‌شکند.</span>
            </div>
          )}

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

          {/* Section: Optional Context Tag */}
          <div>
            <div className="mb-2 text-[11px] font-bold text-(--label-2)">برچسب موقعیت وعده (اختیاری)</div>
            <div className="flex flex-wrap gap-1.5">
              {MEAL_CONTEXT_TAGS.map(tag => {
                const active = contextTag === tag.id
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => setContextTag(active ? null : tag.id)}
                    className={`inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-xl border px-2.5 text-[11px] font-bold transition-colors ${
                      active
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-(--sep) bg-(--surface-2) text-(--label-2)'
                    }`}
                  >
                    <Icon name={tag.icon} size={12} />
                    <span>{tag.labelFa}</span>
                  </button>
                )
              })}
            </div>
          </div>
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
