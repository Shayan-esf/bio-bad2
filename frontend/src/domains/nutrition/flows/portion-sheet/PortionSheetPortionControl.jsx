import { useRef } from 'react'
import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'
import PortionSheetUnitPicker from './PortionSheetUnitPicker.jsx'

const GRAM_PRESETS = [50, 100, 150, 200, 250]
const UNIT_PRESETS = [0.5, 1, 1.5, 2, 3]

function PortionRuler({ current, step, unit, onChange }) {
  const drag = useRef(null)
  const interval = step / 2
  const position = current / interval
  const center = Math.round(position)
  const tickSpacing = 12

  const move = event => {
    const start = drag.current
    if (start?.id !== event.pointerId) return
    const distance = start.x - event.clientX
    const ticks = Math.round(distance / tickSpacing)
    if (ticks === start.ticks) return
    start.ticks = ticks
    const next = Number((start.value + ticks * interval).toFixed(4))
    onChange(next > 0 ? next : Math.min(start.value || interval, interval))
  }

  return (
    <div
      dir="ltr"
      role="spinbutton"
      tabIndex={0}
      aria-label="تنظیم مقدار با خط‌کش"
      aria-valuemin={0}
      aria-valuenow={current}
      aria-valuetext={toFaNum(current) + ' ' + unit}
      onKeyDown={event => {
        const delta = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key]
        if (!delta) return
        event.preventDefault()
        if (current + delta * interval > 0) onChange(Number((current + delta * interval).toFixed(4)))
      }}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { id: event.pointerId, x: event.clientX, value: current, ticks: 0 }
      }}
      onPointerMove={move}
      onLostPointerCapture={() => { drag.current = null }}
      className="relative mx-1 h-12 touch-pan-y cursor-ew-resize overflow-hidden rounded-lg focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black_16%,black_84%,transparent)]" aria-hidden>
        {Array.from({ length: 43 }, (_, i) => {
          const tick = center + i - 21
          if (tick < 0) return null
          const major = tick % 4 === 0
          return (
            <div
              key={i}
              className="absolute top-1 flex -translate-x-1/2 flex-col items-center gap-1"
              style={{ left: 'calc(50% + ' + (tick - position) * tickSpacing + 'px)' }}
            >
              <span className={major ? 'h-4 w-0.5 rounded-full bg-blue-500' : 'h-2.5 w-px bg-slate-400/75'} />
              {major && <span className="text-xs font-bold text-(--label-2)">{toFaNum(tick * interval)}</span>}
            </div>
          )
        })}
      </div>
      <span aria-hidden className="absolute left-1/2 top-0 h-6 w-1 -translate-x-1/2 rounded-full bg-blue-600 ring-2 ring-(--surface) dark:bg-blue-400" />
    </div>
  )
}

export default function PortionSheetPortionControl({
  selectedUnit,
  setSelectedUnit,
  availableUnits,
  amount,
  handleAmountChange,
  setAmountValue,
}) {
  const unit = availableUnits.find(u => String(u.id) === String(selectedUnit))
  const isGrams = selectedUnit === 'grams' || unit?.labelFa === 'گرم'
  const step = isGrams ? 10 : 0.5
  const presets = isGrams ? GRAM_PRESETS : UNIT_PRESETS
  const current = Number(amount) || 0
  const bump = delta => setAmountValue(Number((current + delta).toFixed(4)))

  return (
    <section aria-label="مقدار مصرف" className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 text-sm font-black">مقدار مصرف</h3>
        <PortionSheetUnitPicker
          availableUnits={availableUnits}
          selectedUnit={selectedUnit}
          setSelectedUnit={setSelectedUnit}
        />
      </div>

      <div dir="ltr" className="flex items-center gap-2 px-2 py-0.5">
        <button
          type="button"
          onClick={() => bump(-step)}
          disabled={current <= step}
          aria-label="کمتر"
          className="grid size-10 shrink-0 place-items-center rounded-full transition-transform active:scale-90 bg-blue-500/10 text-blue-700 ring-1 ring-blue-500/15 disabled:opacity-40 dark:text-blue-300"
        >
          <Icon name="minus" size={18} />
        </button>
        <input
          type="text"
          inputMode="decimal"
          value={toFaNum(amount)}
          onChange={handleAmountChange}
          onFocus={event => event.target.select()}
          aria-label="مقدار"
          aria-invalid={current <= 0}
          className="min-w-0 flex-1 bg-transparent text-center text-3xl font-black tabular-nums rounded-xl focus-visible:outline-blue-500"
        />
        <button
          type="button"
          onClick={() => bump(step)}
          aria-label="بیشتر"
          className="grid size-10 shrink-0 place-items-center rounded-full transition-transform active:scale-90 bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/25 hover:bg-blue-700"
        >
          <Icon name="plus" size={18} />
        </button>
      </div>
      <PortionRuler current={current} step={step} unit={unit?.labelFa || ''} onChange={setAmountValue} />
      {current <= 0 && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">مقدار را بیشتر از صفر وارد کن.</p>}

      <div className="grid grid-cols-5 gap-1 rounded-2xl bg-(--surface-2) p-1" role="group" aria-label="مقدارهای پیشنهادی">
        {presets.map(value => (
          <button
            key={value}
            type="button"
            onClick={() => setAmountValue(value)}
            aria-pressed={current === value}
            className="min-h-9 rounded-xl text-sm font-bold transition-colors aria-pressed:bg-blue-600 aria-pressed:text-white aria-pressed:shadow-md aria-pressed:shadow-blue-500/20"
          >
            {toFaNum(value)}
          </button>
        ))}
      </div>
    </section>
  )
}
