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
      className={`sticky top-0 z-30 transition-all duration-200 px-4 py-3 flex items-center justify-between ${
        isScrolled
          ? 'bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md shadow-xs border-b border-black/5 dark:border-white/5'
          : 'bg-transparent'
      }`}
    >
      {/* Settings Slider Button (Right side in RTL) */}
      <button
        type="button"
        onClick={() => setSettingsOpen(true)}
        className="w-10 h-10 rounded-full bg-white dark:bg-zinc-800 shadow-xs border border-black/5 dark:border-white/10 flex items-center justify-center text-[var(--label)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
        title="تنظیمات تمرین"
        aria-label="تنظیمات تمرین"
      >
        <Icon name="sliders" style={{ fontSize: 16 }} />
      </button>

      {/* Center Title (visible when scrolled) */}
      <div
        className={`text-center transition-opacity duration-200 ${
          isScrolled ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <h2 className="text-sm font-black text-[var(--label)] m-0">
          روز {toPersianDigits(selectedDay)}
        </h2>
        <span className="text-[10px] text-[var(--label-3)] font-bold">
          {plan.categoryLabel}
        </span>
      </div>

      {/* Close Button (Left side in RTL) */}
      <button
        type="button"
        onClick={close}
        className="w-10 h-10 rounded-full bg-white dark:bg-zinc-800 shadow-xs border border-black/5 dark:border-white/10 flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
        title="بستن"
        aria-label="بستن"
      >
        ✕
      </button>
    </header>
  )
}