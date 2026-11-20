import React, { useMemo, useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { getStrength1RMRating } from '../../lib/sports-science.js'
import {
  POPULAR_1RM_EXERCISES,
  STRENGTH_1RM_DEFAULTS,
  isDefault1RMList,
  restore1RMDefaults,
  to1RMTargetsPayload,
} from '../../lib/onerm-model.js'
import AddStrengthLiftForm from './AddStrengthLiftForm.jsx'
import StrengthLiftRow from './StrengthLiftRow.jsx'

// Kept as named exports for the call sites that imported the catalogues from here.
export const DEFAULT_1RM_LIFTS = STRENGTH_1RM_DEFAULTS
export const POPULAR_EXERCISES = POPULAR_1RM_EXERCISES

/**
 * Editable list of 1RM targets. The parent owns the list (`targets` → `onChangeTargets`)
 * so adding or removing a lift survives saving the goal sheet.
 */
export default function Strength1RMTargetGrid({
  currentWeight = 75,
  gender = 'male',
  targets,
  onChangeTargets,
}) {
  const [isAdding, setIsAdding] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  // An explicitly empty map means the user removed every lift — do not resurrect the
  // defaults here; only a component rendered without a list falls back to them.
  const activeTargets = useMemo(
    () => (targets === undefined ? restore1RMDefaults() : to1RMTargetsPayload(targets)),
    [targets]
  )

  const lifts = useMemo(
    () => Object.entries(activeTargets).map(([key, data]) => ({ key, ...data })),
    [activeTargets]
  )

  const suggestions = useMemo(
    () => POPULAR_1RM_EXERCISES.filter(p => !activeTargets[p.key]),
    [activeTargets]
  )

  const emit = next => onChangeTargets?.(next)

  const setLiftKg = (key, kg) => {
    if (!activeTargets[key]) return
    const targetKg = Number.isFinite(kg) ? Math.min(999.9, Math.max(0, Math.round(kg * 10) / 10)) : null
    emit({ ...activeTargets, [key]: { ...activeTargets[key], targetKg } })
  }

  const removeLift = key => {
    const next = { ...activeTargets }
    delete next[key]
    emit(next)
  }

  const addLift = ({ key, labelFa, targetKg, icon, exerciseId }) => {
    const label = labelFa.trim()
    if (!label) return

    // Re-adding an existing lift by name updates its value instead of duplicating the row.
    const duplicateKey = Object.keys(activeTargets).find(
      k => activeTargets[k].labelFa.trim() === label
    )
    if (duplicateKey) {
      if (targetKg != null) setLiftKg(duplicateKey, targetKg)
      setIsAdding(false)
      return
    }

    const finalKey = key && !activeTargets[key] ? key : `custom_${Date.now()}`
    emit({
      ...activeTargets,
      [finalKey]: {
        labelFa: label,
        targetKg: targetKg ?? null,
        icon: icon || 'dumbbell',
        exerciseId: exerciseId || null,
      },
    })
    setIsAdding(false)
  }

  const resetLifts = () => {
    emit(restore1RMDefaults(activeTargets))
    setConfirmReset(false)
    setIsAdding(false)
  }

  const showReset = lifts.length > 0 && !isDefault1RMList(activeTargets)

  return (
    <div className="space-y-3" dir="rtl">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="block text-xs font-black text-[var(--label)]">
            رکوردهای تک‌تکرار بیشینه (۱RM)
          </span>
          <span className="mt-0.5 block text-[10px] text-[var(--label-3)]">
            بر مبنای وزن {toPersianDigits(currentWeight)} کیلوگرم
            {lifts.length > 0 ? ` · ${toPersianDigits(lifts.length)} حرکت` : ''}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {showReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              aria-label="بازگردانی لیست به چهار حرکت اصلی"
              title="بازگردانی به ۴ حرکت اصلی"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-black/5 text-[var(--label-3)] transition-all hover:text-[var(--label)] active:scale-90 dark:bg-white/5"
            >
              <Icon name="reset" size={14} />
            </button>
          ) : null}

          <button
            type="button"
            data-testid="add-1rm-target-btn"
            onClick={() => setIsAdding(prev => !prev)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500/10 px-2.5 text-[11px] font-bold text-amber-700 transition-all hover:bg-amber-500/15 active:scale-95 dark:text-amber-400 sm:text-xs"
          >
            <Icon name="plus" size={13} />
            <span>افزودن</span>
          </button>
        </div>
      </div>

      {confirmReset ? (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/20 bg-rose-500/5 px-2.5 py-2">
          <span className="text-[10.5px] font-bold text-[var(--label-2)]">
            لیست به ۴ حرکت اصلی برگردد؟ حرکات سفارشی حذف می‌شوند.
          </span>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-8 cursor-pointer rounded-lg px-2 text-[10.5px] font-bold text-[var(--label-3)] transition-colors hover:text-[var(--label)]"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={resetLifts}
              className="h-8 cursor-pointer rounded-lg bg-rose-500 px-2.5 text-[10.5px] font-bold text-white transition-all active:scale-95"
            >
              بازگردانی
            </button>
          </div>
        </div>
      ) : null}

      {isAdding ? (
        <AddStrengthLiftForm
          suggestions={suggestions}
          onClose={() => setIsAdding(false)}
          onSubmit={addLift}
        />
      ) : null}

      {lifts.length > 0 ? (
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2.5">
          {lifts.map(lift => (
            <StrengthLiftRow
              key={lift.key}
              lift={lift}
              rating={getStrength1RMRating(lift.key, lift.targetKg, currentWeight, gender)}
              onValueChange={kg => setLiftKg(lift.key, kg)}
              onRemove={() => removeLift(lift.key)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-dashed border-black/10 bg-[var(--surface-sunken)] p-5 text-center dark:border-white/10">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/10 text-amber-500">
            <Icon name="bolt" size={20} />
          </div>
          <div className="text-xs font-medium text-[var(--label-3)]">
            هیچ رکورد ۱RM در لیست نیست. حرکت دلخواه‌تان را اضافه کنید یا لیست پیش‌فرض را بازگردانید.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetLifts}
              className="h-11 flex-1 cursor-pointer rounded-xl bg-black/5 px-2 text-[11px] leading-tight font-bold text-[var(--label-2)] transition-all hover:bg-black/10 active:scale-95 dark:bg-white/5 dark:hover:bg-white/10 sm:h-9 sm:flex-none sm:px-3 sm:text-xs"
            >
              بازنشانی پیش‌فرض
            </button>
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="h-11 flex-[1.3] cursor-pointer rounded-xl bg-amber-500 text-xs font-bold text-white shadow-xs transition-all active:scale-95 sm:h-9 sm:flex-none sm:px-3"
            >
              + افزودن رکورد
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
