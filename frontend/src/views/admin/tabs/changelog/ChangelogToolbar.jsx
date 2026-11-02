import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function ChangelogToolbar({ search, setSearch, onTestPopup, onNew }) {
  return (
    <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] flex flex-wrap items-center justify-between gap-3 shadow-xs">
      <div className="flex items-center gap-2 flex-1 min-w-[240px]">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="جستجو در نسخه‌ها یا عناوین آپدیت..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-10 pr-9 pl-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-[var(--acc)] transition-colors"
          />
          <span className="absolute right-3 top-3 text-[var(--label-3)]">
            <Icon name="search" size={14} />
          </span>
        </div>

        <button
          type="button"
          onClick={onTestPopup}
          className="h-10 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] border border-[var(--sep)] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
          title="ریست کردن حافظه بازدید تا مودال روی گوشی یا مرورگر خودتان دوباره تست شود"
        >
          <Icon name="eye" size={14} />
          <span className="hidden sm:inline">تست باز شدن مودال کاربر</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onNew}
        className="h-10 px-4 rounded-xl bg-[var(--acc,#0284c7)] hover:opacity-90 active:scale-95 text-white text-xs font-extrabold shadow-sm transition-all cursor-pointer flex items-center gap-1.5 border-0"
      >
        <Icon name="plus" size={14} />
        <span>ثبت نسخه و چنج‌لاگ جدید</span>
      </button>
    </div>
  )
}
