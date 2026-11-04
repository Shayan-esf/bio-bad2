import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'

export default function PortionSheetUnitPicker({ availableUnits, selectedUnit, setSelectedUnit }) {
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)
  const selected = availableUnits.find(u => u.id === selectedUnit)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-bold outline-none cursor-pointer transition-all max-w-[190px] ${
          open
            ? 'border-emerald-500/60 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 text-emerald-700 dark:text-emerald-300 shadow-lg shadow-emerald-500/10'
            : 'border-black/10 dark:border-white/10 bg-gradient-to-br from-white/70 to-white/30 dark:from-white/10 dark:to-white/[0.03] backdrop-blur-md text-[var(--label)] shadow-sm'
        }`}
      >
        <span className="truncate">{selected?.labelFa || 'واحد'}</span>
        <Icon name="chevronDown" size={12} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label="واحد اندازه‌گیری"
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="absolute top-full mt-2 start-0 end-0 z-20 min-w-[190px] rounded-2xl border border-white/40 dark:border-white/10 bg-[var(--surface)]/85 backdrop-blur-xl shadow-2xl overflow-hidden p-1.5 list-none m-0"
          >
            {availableUnits.map(u => {
              const active = u.id === selectedUnit
              return (
                <li key={u.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => { setSelectedUnit(u.id); setOpen(false) }}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer transition-colors ${
                      active
                        ? 'bg-gradient-to-l from-emerald-500/15 to-teal-500/5 text-emerald-700 dark:text-emerald-300'
                        : 'text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/10'
                    }`}
                  >
                    <span>{u.labelFa}</span>
                    {active && <Icon name="check" size={13} />}
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
