import { useEffect, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'

export default function PortionSheetUnitPicker({ availableUnits, selectedUnit, setSelectedUnit }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  const current = availableUnits.find(u => u.id === selectedUnit) || availableUnits[0]

  useEffect(() => {
    if (!open) return
    const onPointerDown = event => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [open])

  return (
    <div ref={wrapRef} className="relative max-w-[60%]">
      <button
        type="button"
        aria-label="واحد اندازه‌گیری"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
        className="inline-flex h-8 max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 ps-3 pe-2.5 text-xs font-bold text-blue-800 transition-colors hover:bg-blue-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-200"
      >
        <span className="truncate">{current?.labelFa || 'گرم'}</span>
        <Icon
          name="chevronDown"
          size={14}
          className={`shrink-0 text-blue-600/80 transition-transform duration-200 dark:text-blue-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="انتخاب واحد اندازه‌گیری"
          className="absolute end-0 top-[calc(100%+8px)] z-50 m-0 max-h-60 min-w-[210px] max-w-[270px] list-none space-y-1 overflow-y-auto rounded-2xl border border-black/[0.08] bg-[var(--surface)] p-1.5 shadow-xl ring-1 ring-black/[0.03] dark:border-white/15 dark:ring-white/5"
        >
          {availableUnits.map(unit => {
            const active = unit.id === selectedUnit
            return (
              <li key={unit.id} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUnit(unit.id)
                    setOpen(false)
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-right text-xs transition-colors ${
                    active
                      ? 'bg-blue-500/12 font-black text-blue-800 dark:bg-blue-500/20 dark:text-blue-200'
                      : 'font-bold text-[var(--label)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <span className="min-w-0 truncate">{unit.labelFa}</span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    {unit.gramEquivalent > 0 && unit.id !== 'grams' && (
                      <span className="font-mono text-[10px] font-semibold text-[var(--label-3)]">
                        {toFaNum(unit.gramEquivalent)} گرم
                      </span>
                    )}
                    {active && (
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-white">
                        <Icon name="check" size={10} />
                      </span>
                    )}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
