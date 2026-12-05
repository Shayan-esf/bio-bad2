import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function GoalSheetHeader({ currentWeight, close }) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-black/5 bg-[var(--surface)] px-4 py-3 dark:border-white/10 sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-blue-500/10 text-blue-700 dark:text-blue-300"><Icon name="target" size={19} /></span>
        <div className="min-w-0">
          <h2 className="m-0 text-base font-black leading-tight text-[var(--label)]">تنظیم اهداف</h2>
          <p className="m-0 mt-0.5 truncate text-[11px] text-[var(--label-3)]">وزن فعلی: {toPersianDigits(currentWeight)} کیلوگرم · برنامهٔ شخصی تو</p>
        </div>
      </div>
      <button type="button" onClick={close} aria-label="بستن" className="grid size-10 shrink-0 place-items-center rounded-xl text-[var(--label-2)] hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:bg-white/5"><Icon name="xmark" size={17} /></button>
    </header>
  )
}
