import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'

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
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${categoryTheme.tagColor}`}>
            {categoryTheme.tagFa}
          </span>
          {foodItem?.isHighProtein && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 font-mono">
              High Protein ⚡
            </span>
          )}
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-[var(--label)] m-0 mt-1 leading-tight">
          {foodItem?.nameFa || 'غذا'}
        </h2>
        <p className="text-[11px] font-medium text-[var(--label-2)] mt-0.5">
          اطلاعات غذایی (بر اساس {toFaNum(nutrients.grams || 100)} گرم)
        </p>
      </div>

      {/* Inputs: Amount and Unit Dropdown */}
      <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
        {/* Unit Dropdown */}
        <div className="relative">
          <select
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            className="appearance-none rounded-xl border border-black/10 dark:border-white/10 bg-[var(--surface-2)] text-[var(--label)] text-xs font-bold pl-7 pr-3 py-2 outline-none cursor-pointer focus:border-emerald-500 transition-colors"
          >
            {availableUnits.map(u => (
              <option key={u.id} value={u.id} className="bg-[var(--surface)] text-[var(--label)]">
                {u.labelFa}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--label-2)]">
            <Icon name="chevronDown" size={12} />
          </div>
        </div>

        {/* Amount Input */}
        <input
          type="number"
          min="1"
          step={selectedUnit === 'grams' ? '10' : '0.5'}
          value={amount}
          onChange={handleAmountChange}
          className="w-20 rounded-xl border border-black/10 dark:border-white/10 bg-[var(--surface-2)] text-[var(--label)] text-sm font-black font-mono text-center py-1.5 px-2 outline-none focus:border-emerald-500 transition-colors"
        />
      </div>
    </div>
  )
}