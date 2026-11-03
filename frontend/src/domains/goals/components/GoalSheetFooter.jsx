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
    <div className="p-4 sm:p-5 border-t border-black/5 dark:border-white/5 bg-[var(--surface-sunken)]/60 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
      {/* Quick Summary Pill */}
      <div className="flex items-center gap-2 text-xs text-[var(--label-2)]">
        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
        <span>
          فاصله تا هدف: <strong className="font-black text-[var(--label)] tabular-nums">{toPersianDigits(weightDelta)} کیلوگرم</strong>{' '}
          ({isLoss ? 'کاهش وزن' : 'افزایش وزن'})
        </span>
        {estimatedWeeks > 0 && (
          <span className="hidden sm:inline text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-lg border border-blue-500/20">
            ~{toPersianDigits(estimatedWeeks)} هفته
          </span>
        )}
      </div>

      <div className="flex items-center gap-2.5 ms-auto">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-2xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
        >
          انصراف
        </button>

        <button
          type="button"
          onClick={onSave}
          className="px-5 py-2.5 rounded-2xl text-xs font-black bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md hover:from-amber-600 hover:to-orange-600 transition-all active:scale-[0.98] flex items-center gap-1.5 cursor-pointer"
        >
          <Icon name="check" size={15} />
          <span>ذخیره و همگام‌سازی اهداف</span>
        </button>
      </div>
    </div>
  )
}
