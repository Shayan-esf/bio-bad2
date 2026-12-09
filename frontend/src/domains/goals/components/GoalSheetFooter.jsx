import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function GoalSheetFooter({ weightDelta, estimatedWeeks, isLoss, hasWeightGoal, onSave, onCancel }) {
  return (
    <div className="mt-auto shrink-0 border-t border-black/5 bg-[var(--bg)]/90 px-4 pb-[max(14px,var(--sab,0px))] pt-3 backdrop-blur-md dark:border-white/10 sm:px-5">
      <div className="mb-2.5 truncate text-center text-[11px] text-[var(--label-2)]">
        {hasWeightGoal && weightDelta > 0
          ? <span>{toPersianDigits(weightDelta)} کیلوگرم {isLoss ? 'کاهش' : 'افزایش'}{estimatedWeeks > 0 && ` · حدود ${toPersianDigits(estimatedWeeks)} هفته`}</span>
          : 'تغییرات همهٔ بخش‌ها با هم ذخیره می‌شود'}
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={onCancel} className="min-h-11 rounded-xl border border-black/10 px-4 text-xs font-bold text-[var(--label-2)] hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5">انصراف</button>
        <button type="button" onClick={onSave} className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-black text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500">
          <Icon name="check" size={16} />
          ذخیره اهداف
        </button>
      </div>
    </div>
  )
}
