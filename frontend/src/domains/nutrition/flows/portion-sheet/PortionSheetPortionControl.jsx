import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'
import PortionSheetUnitPicker from './PortionSheetUnitPicker.jsx'

const GRAM_PRESETS = [50, 100, 150, 200, 250]
const UNIT_PRESETS = [0.5, 1, 1.5, 2, 3]

export default function PortionSheetPortionControl({
  nutrients,
  selectedUnit,
  setSelectedUnit,
  availableUnits,
  amount,
  handleAmountChange,
  setAmountValue,
}) {
  const isGrams = selectedUnit === 'grams'
  const step = isGrams ? 10 : 0.5
  const presets = isGrams ? GRAM_PRESETS : UNIT_PRESETS
  const current = Number(amount) || 0

  const bump = delta => {
    const next = Math.max(step, Math.round((current + delta) * 100) / 100)
    setAmountValue(next)
  }

  return (
    <section aria-label="مقدار مصرف" className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="m-0 text-[13px] font-black text-[var(--label)]">چقدر خوردی؟</h3>
        {!isGrams && (
          <span className="text-[11px] font-bold text-[var(--label-2)]">
            معادل حدود {toFaNum(Math.round(nutrients.grams || 0))} گرم
          </span>
        )}
      </div>

      <div className="flex min-w-0 items-stretch gap-2">
        {/* Stepper: kept LTR so − is on the left and + on the right */}
        <div dir="ltr" className="flex shrink-0 items-center rounded-2xl border border-black/10 bg-[var(--surface-2)] p-1 dark:border-white/10">
          <button
            type="button"
            onClick={() => bump(-step)}
            aria-label="کمتر"
            className="flex size-9 items-center justify-center rounded-xl text-[var(--label)] transition-all hover:bg-[var(--surface)] active:scale-95 sm:size-10"
          >
            <Icon name="minus" size={16} />
          </button>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step={step}
            value={amount}
            onChange={handleAmountChange}
            aria-label="مقدار"
            className="w-12 bg-transparent text-center font-mono text-lg font-black text-[var(--label)] outline-none sm:w-16"
          />
          <button
            type="button"
            onClick={() => bump(step)}
            aria-label="بیشتر"
            className="flex size-9 items-center justify-center rounded-xl text-[var(--label)] transition-all hover:bg-[var(--surface)] active:scale-95 sm:size-10"
          >
            <Icon name="plus" size={16} />
          </button>
        </div>

        <div className="flex-1 min-w-0 [&>div]:h-full [&_button[aria-haspopup]]:h-full [&_button[aria-haspopup]]:w-full [&_button[aria-haspopup]]:max-w-none [&_button[aria-haspopup]]:justify-between">
          <PortionSheetUnitPicker
            availableUnits={availableUnits}
            selectedUnit={selectedUnit}
            setSelectedUnit={setSelectedUnit}
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5" role="group" aria-label="مقدارهای پیشنهادی">
        {presets.map(v => {
          const active = current === v
          return (
            <button
              key={v}
              type="button"
              onClick={() => setAmountValue(v)}
              aria-pressed={active}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-black font-mono border transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'bg-[var(--surface)] border-black/10 dark:border-white/10 text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {toFaNum(v)}
            </button>
          )
        })}
      </div>
    </section>
  )
}
