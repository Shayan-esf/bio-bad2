import React, { useEffect, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { normalizeDigits, parseTargetKg } from '../../lib/onerm-model.js'

const displayValue = v => (v === '' || v == null ? '' : String(v))

/**
 * One editable 1RM target.
 *
 * Mobile is the constrained case: a 44px-tall stepper pill sits inline with the name,
 * so a lift costs ~60px of sheet height instead of a two-row card. From `sm` up the
 * card stacks (name / stepper) inside the two-column grid and the delete button moves
 * to the corner. The value input keeps its own draft so a half-typed "12." is not
 * rewritten mid-keystroke.
 */
export default function StrengthLiftRow({ lift, rating, onValueChange, onRemove }) {
  const inputRef = useRef(null)
  const editingRef = useRef(false)
  const [draft, setDraft] = useState(() => displayValue(lift.targetKg))

  useEffect(() => {
    if (editingRef.current) return
    setDraft(displayValue(lift.targetKg))
  }, [lift.targetKg])

  const handleChange = e => {
    const raw = normalizeDigits(e.target.value)
    setDraft(raw)
    if (raw === '') {
      onValueChange(null)
      return
    }
    const n = Number.parseFloat(raw)
    if (Number.isFinite(n)) onValueChange(Math.min(999.9, Math.max(0, Math.round(n * 10) / 10)))
  }

  const stepBy = delta => {
    const base = parseTargetKg(lift.targetKg) ?? 0
    const next = Math.max(0, Math.round((base + delta) * 10) / 10)
    setDraft(displayValue(next))
    onValueChange(next)
  }

  const hasRating = Number(rating?.ratio) > 0

  return (
    <div className="relative flex items-center gap-1.5 rounded-xl border border-black/5 bg-[var(--surface-sunken)] p-2 transition-colors dark:border-white/5 sm:flex-col sm:items-stretch sm:gap-2.5 sm:rounded-2xl sm:p-3.5">
      <div className="min-w-0 flex-1 sm:w-full sm:flex-none sm:pe-8">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="shrink-0 text-amber-600 dark:text-amber-400">
            <Icon name={lift.icon || 'dumbbell'} size={14} />
          </span>
          <span className="truncate text-[11.5px] font-bold text-[var(--label)] sm:text-xs">{lift.labelFa}</span>
        </div>

        <div className="mt-0.5 flex min-w-0 items-center gap-1 ps-5 text-[9.5px] leading-tight">
          {hasRating ? (
            <>
              <span className="shrink-0 font-black tabular-nums text-amber-600 dark:text-amber-400">
                {rating.ratioFa}
              </span>
              <span className="truncate text-[var(--label-3)]">· {rating.labelFa}</span>
            </>
          ) : (
            <span className="truncate text-[var(--label-3)]">هدف ۱RM را وارد کنید</span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center overflow-hidden rounded-xl border border-black/10 bg-[var(--surface)] dark:border-white/10 sm:w-full">
        <button
          type="button"
          onClick={() => stepBy(-2.5)}
          aria-label={`کاهش رکورد ${lift.labelFa}`}
          className="flex h-11 w-9 shrink-0 cursor-pointer touch-manipulation select-none items-center justify-center text-lg font-black leading-none text-[var(--label-2)] transition-colors active:bg-black/10 dark:active:bg-white/10 sm:h-9 sm:w-8 sm:text-base"
        >
          −
        </button>

        <input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          enterKeyHint="done"
          dir="ltr"
          placeholder="–"
          value={draft}
          onChange={handleChange}
          onFocus={() => {
            editingRef.current = true
            inputRef.current?.select()
          }}
          onBlur={() => {
            editingRef.current = false
            setDraft(displayValue(lift.targetKg))
          }}
          aria-label={`رکورد هدف ${lift.labelFa} به کیلوگرم`}
          className="h-11 w-14 min-w-0 bg-transparent text-center text-base font-black tabular-nums text-[var(--label)] placeholder:text-[var(--label-4)] focus:outline-none sm:h-9 sm:w-auto sm:flex-1 sm:text-sm"
        />

        <button
          type="button"
          onClick={() => stepBy(2.5)}
          aria-label={`افزایش رکورد ${lift.labelFa}`}
          className="flex h-11 w-9 shrink-0 cursor-pointer touch-manipulation select-none items-center justify-center text-lg font-black leading-none text-[var(--label-2)] transition-colors active:bg-black/10 dark:active:bg-white/10 sm:h-9 sm:w-8 sm:text-base"
        >
          +
        </button>

        <span className="hidden pe-2 text-[10px] font-bold text-[var(--label-3)] sm:inline">kg</span>
      </div>

      <button
        type="button"
        aria-label={`حذف ${lift.labelFa}`}
        title="حذف این رکورد"
        onClick={onRemove}
        className="flex h-11 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--label-3)] transition-all hover:bg-rose-500/10 hover:text-rose-500 active:scale-90 active:bg-rose-500/10 sm:absolute sm:top-2.5 sm:end-2.5 sm:h-7 sm:w-7"
      >
        <Icon name="trash" size={13} />
      </button>
    </div>
  )
}
