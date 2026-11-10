import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ChallengeDetailHeader({
  isScrolled,
  selectedDay,
  plan,
  setSettingsOpen,
  close,
}) {
  return (
    <header
      className={`sticky top-0 z-30 flex items-center justify-between gap-2 px-4 pb-3 transition-colors duration-200 ${
        isScrolled
          ? 'border-b border-[var(--border)] bg-[var(--surface)]/90 shadow-xs backdrop-blur-md'
          : 'bg-transparent'
      }`}
      style={{ paddingTop: 'calc(var(--sat) + 12px)' }}
    >
      {/* Settings (right side in RTL) */}
      <button
        type="button"
        onClick={() => setSettingsOpen(true)}
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/80 text-[var(--label)] shadow-xs backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
        title="تنظیمات تمرین"
        aria-label="تنظیمات تمرین"
      >
        <Icon name="sliders" style={{ fontSize: 17 }} />
      </button>

      {/* Center title, revealed once the hero scrolls away */}
      <div
        aria-hidden={!isScrolled}
        className={`min-w-0 flex-1 text-center transition-opacity duration-200 ${
          isScrolled ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <h2 className="m-0 truncate text-[13px] font-black text-[var(--label)]">
          روز {toPersianDigits(selectedDay)}
        </h2>
        <span className="mt-0.5 block truncate text-[10px] font-bold text-[var(--label-3)]">
          {plan.categoryLabel}
        </span>
      </div>

      {/* Close (left side in RTL) */}
      <button
        type="button"
        onClick={close}
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/80 text-[var(--label-2)] shadow-xs backdrop-blur-md transition-transform hover:scale-105 hover:text-[var(--label)] active:scale-95"
        title="بستن"
        aria-label="بستن"
      >
        <Icon name="xmark" style={{ fontSize: 17 }} />
      </button>
    </header>
  )
}
