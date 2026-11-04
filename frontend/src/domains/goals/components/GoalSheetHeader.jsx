import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function GoalSheetHeader({ currentWeight, close }) {
  return (
    <div className="px-5 pt-3 pb-3 border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-3 bg-[var(--surface)]">
      <div className="flex items-center gap-2.5 min-w-0">
        <div>
          <h2 className="text-base font-black text-[var(--label)] leading-tight tracking-tight">
            تنظیم اهداف
          </h2>
          <p className="text-[11px] text-[var(--label-3)] font-medium mt-0.5">
            وزن مبنای فعلی:{' '}
            <span className="text-[var(--label-2)] font-bold tabular-nums">
              {toPersianDigits(currentWeight)} کیلوگرم
            </span>
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={close}
        aria-label="بستن"
        className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--label-3)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors active:scale-95 cursor-pointer shrink-0"
      >
        <Icon name="xmark" size={16} />
      </button>
    </div>
  )
}
