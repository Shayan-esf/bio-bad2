import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import PortionSheetUnitPicker from './PortionSheetUnitPicker.jsx'

export default function PortionSheetTitleRow({
  categoryTheme,
  foodItem,
  nutrients,
  selectedUnit,
  setSelectedUnit,
  availableUnits,
  amount,
  handleAmountChange,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        {foodItem?.isHighProtein && (
          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-l from-emerald-500/20 to-teal-500/5 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 backdrop-blur-md">
            پروتئین بالا ⚡
          </span>
        )}
        <h2 className="text-xl sm:text-2xl font-black text-[var(--label)] m-0 mt-1 leading-tight">
          {foodItem?.nameFa || 'غذا'}
        </h2>
        {foodItem?.nameEn && (
          <p className="text-[11px] font-medium text-[var(--label-2)] mt-0.5" dir="ltr" style={{ textAlign: 'right' }}>
            {foodItem.nameEn}
          </p>
        )}
        <p className="text-[11px] font-medium text-[var(--label-2)] mt-0.5">
          اطلاعات غذایی (بر اساس {toFaNum(nutrients.grams || 100)} گرم)
        </p>
      </div>

      {/* Controls: amount, unit, then category chip — RTL reading order */}
      <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 flex-wrap">
        <label className="relative">
          <span className="sr-only">مقدار</span>
          <input
            type="number"
            min="1"
            step={selectedUnit === 'grams' ? '10' : '0.5'}
            value={amount}
            onChange={handleAmountChange}
            className="w-20 rounded-2xl border border-black/10 dark:border-white/10 bg-gradient-to-br from-white/70 to-white/30 dark:from-white/10 dark:to-white/[0.03] backdrop-blur-md text-[var(--label)] text-sm font-black font-mono text-center py-2 px-2 outline-none focus:border-emerald-500 shadow-sm transition-colors"
          />
        </label>

        <PortionSheetUnitPicker
          availableUnits={availableUnits}
          selectedUnit={selectedUnit}
          setSelectedUnit={setSelectedUnit}
        />

        <span className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-bold border shadow-sm backdrop-blur-md ${categoryTheme.tagColor}`}>
          <span aria-hidden>{categoryTheme.badgeIcon}</span>
          <span>{foodItem?.categoryFa || categoryTheme.labelFa}</span>
        </span>
      </div>
    </div>
  )
}
