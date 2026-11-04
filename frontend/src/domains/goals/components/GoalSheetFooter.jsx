import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function GoalSheetFooter({
  weightDelta,
  estimatedWeeks,
  isLoss,
  onSave,
  onCancel,
}) {
  return (
    <div className="px-5 py-3 border-t border-black/5 dark:border-white/5 bg-[var(--surface)] flex items-center justify-between gap-3">
      {/* Target delta summary */}
      <div className="text-xs text-[var(--label-2)] min-w-0 truncate">
        {weightDelta > 0 ? (
          <span>
            {toPersianDigits(weightDelta)} کیلوگرم {isLoss ? 'کاهش' : 'افزایش'}
            {estimatedWeeks > 0 && (
              <span className="text-[var(--label-3)]"> · ~{toPersianDigits(estimatedWeeks)} هفته</span>
            )}
          </span>
        ) : (
          <span className="text-[var(--label-3)]">تثبیت وزن فعلی</span>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-2 rounded-xl text-xs font-bold text-[var(--label-3)] hover:text-[var(--label-2)] transition-colors cursor-pointer"
        >
          انصراف
        </button>

        <button
          type="button"
          onClick={onSave}
          className="px-4 py-2.5 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-600 text-white transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Icon name="check" size={14} />
          <span>ذخیره اهداف</span>
        </button>
      </div>
    </div>
  )
}
