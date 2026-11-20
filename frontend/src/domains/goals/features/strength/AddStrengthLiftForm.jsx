import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { normalizeDigits, parseTargetKg } from '../../lib/onerm-model.js'

/**
 * Inline "add lift" form for the 1RM target list. On phones the suggestion chips
 * scroll sideways, every control is a 44px tap target, and inputs use a 16px font
 * so iOS does not zoom the sheet when the keyboard opens.
 */
export default function AddStrengthLiftForm({ suggestions = [], onClose, onSubmit }) {
  const [name, setName] = useState('')
  const [key, setKey] = useState('')
  const [icon, setIcon] = useState('dumbbell')
  const [exerciseId, setExerciseId] = useState(null)
  const [kg, setKg] = useState('')

  const canSubmit = name.trim().length > 0

  const pickSuggestion = sug => {
    setName(sug.labelFa)
    setKey(sug.key)
    setIcon(sug.icon || 'dumbbell')
    setExerciseId(sug.exerciseId || null)
  }

  const handleSubmit = e => {
    e?.preventDefault()
    if (!canSubmit) return
    onSubmit({
      key,
      labelFa: name.trim(),
      targetKg: parseTargetKg(kg),
      icon,
      exerciseId,
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-2xl border border-dashed border-amber-500/30 bg-[var(--surface)] p-3 animate-in fade-in slide-in-from-top-2 duration-200 sm:p-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-black text-[var(--label)]">
          <Icon name="bolt" size={14} className="text-amber-500" />
          افزودن رکورد ۱RM
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن فرم افزودن رکورد"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--label-3)] transition-colors hover:bg-black/5 hover:text-[var(--label)] active:scale-90 dark:hover:bg-white/10"
        >
          <Icon name="xmark" size={14} />
        </button>
      </div>

      {suggestions.length > 0 ? (
        <div className="space-y-1.5">
          <span className="block text-[10px] font-bold text-[var(--label-3)]">حرکات پرتکرار:</span>
          <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {suggestions.map(sug => {
              const active = key === sug.key
              return (
                <button
                  key={sug.key}
                  type="button"
                  onClick={() => pickSuggestion(sug)}
                  className={`h-8 shrink-0 cursor-pointer rounded-xl px-2.5 text-[11px] font-bold transition-all active:scale-95 ${
                    active
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'bg-black/5 text-[var(--label-2)] hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10'
                  }`}
                >
                  {sug.labelFa}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">نام حرکت</span>
          <input
            data-testid="custom-exercise-name-input"
            type="text"
            autoComplete="off"
            placeholder="مثلاً: بارفیکس، هیپ تراست"
            value={name}
            onChange={e => {
              setName(e.target.value)
              setKey('')
              setExerciseId(null)
            }}
            className="h-11 w-full rounded-xl border border-black/5 bg-[var(--surface-sunken)] px-3 text-base font-bold text-[var(--label)] focus:border-amber-500 focus:outline-none dark:border-white/5 sm:h-9 sm:text-xs"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">رکورد هدف (کیلوگرم)</span>
          <input
            data-testid="custom-exercise-kg-input"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="done"
            dir="ltr"
            placeholder="مثلاً: 100"
            value={kg}
            onChange={e => setKg(normalizeDigits(e.target.value))}
            className="h-11 w-full rounded-xl border border-black/5 bg-[var(--surface-sunken)] px-3 text-center text-base font-black tabular-nums text-[var(--label)] placeholder:font-normal placeholder:text-[var(--label-4)] focus:border-amber-500 focus:outline-none dark:border-white/5 sm:h-9 sm:text-xs"
          />
        </label>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onClose}
          className="h-11 flex-1 cursor-pointer rounded-xl text-xs font-bold text-[var(--label-3)] transition-colors hover:text-[var(--label)] sm:h-9 sm:flex-none sm:px-3"
        >
          انصراف
        </button>
        <button
          type="submit"
          data-testid="submit-add-target-btn"
          disabled={!canSubmit}
          className="h-11 flex-[1.4] cursor-pointer rounded-xl bg-amber-500 text-xs font-bold text-white shadow-xs transition-all hover:bg-amber-600 active:scale-95 disabled:pointer-events-none disabled:opacity-50 sm:h-9 sm:flex-none sm:px-4"
        >
          افزودن به لیست
        </button>
      </div>
    </form>
  )
}
