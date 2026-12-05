import { useState } from 'react'
import { MEAL_SLOTS, toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'

export default function PortionSheetFooter({ slotKey, handleConfirm, onDelete, kcal, disabled = false }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const isEditing = typeof onDelete === 'function'
  const slotLabel = MEAL_SLOTS[slotKey]?.labelFa || 'وعده'

  return (
    <div className="p-3 pb-[calc(12px+var(--sab))] border-t border-black/5 dark:border-white/10 bg-[var(--surface)] shrink-0 space-y-2">
      <div className="flex items-center gap-3">
        {kcal != null && (
          <div className="shrink-0 text-center leading-none px-1" aria-live="polite">
            <div className="text-xl font-black font-mono text-[var(--label)]">{toFaNum(kcal)}</div>
            <div className="text-[10px] font-bold text-[var(--label-2)] mt-1">کالری</div>
          </div>
        )}
        <button
          type="button"
          onClick={handleConfirm}
          disabled={disabled}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3 text-sm font-black text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon name="check" size={18} />
          <span>{isEditing ? 'ذخیرهٔ تغییرات' : `ثبت در ${slotLabel}`}</span>
        </button>
      </div>

      {isEditing && !confirmingDelete && (
        <button
          type="button"
          onClick={() => setConfirmingDelete(true)}
          className="w-full py-2 rounded-2xl text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 font-black text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Icon name="trash" size={14} />
          <span>حذف این غذا از وعده</span>
        </button>
      )}

      {isEditing && confirmingDelete && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDelete}
            className="flex-1 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Icon name="trash" size={14} />
            <span>بله، حذف شود</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmingDelete(false)}
            className="flex-1 py-2.5 rounded-2xl border border-black/10 dark:border-white/10 bg-[var(--surface-2)] text-[var(--label)] font-black text-xs cursor-pointer"
          >
            انصراف
          </button>
        </div>
      )}
    </div>
  )
}
