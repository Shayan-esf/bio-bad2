import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function GoalSheetHeader({ currentWeight, close }) {
  return (
    <div className="p-4 sm:p-5 border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-3 bg-[var(--surface-sunken)]/60 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <CardIcon name="trophy" tone="amber" size="md" />
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-black text-[var(--label)] leading-tight">
              تنظیم اهداف استراتژیک بیوپاد
            </h2>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              SMART Framework
            </span>
          </div>
          <p className="text-[11px] text-[var(--label-2)] mt-0.5 font-medium flex items-center gap-1.5">
            <span>وزن مبنای فعلی:</span>
            <strong className="text-[var(--label)] font-black tabular-nums">
              {toPersianDigits(currentWeight)} کیلوگرم
            </strong>
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={close}
        aria-label="بستن"
        className="w-9 h-9 rounded-2xl flex items-center justify-center text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[var(--label)] transition-colors active:scale-95 cursor-pointer"
      >
        <Icon name="xmark" size={18} />
      </button>
    </div>
  )
}
