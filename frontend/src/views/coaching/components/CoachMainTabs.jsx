import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CoachMainTabs({ activeMainTab, setActiveMainTab, pendingRequestsCount }) {
  return (
    <div className="p-1 sm:p-2 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => setActiveMainTab('dashboard')}
          className={`py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
            activeMainTab === 'dashboard'
              ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md font-black'
              : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
          }`}
        >
          <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'dashboard' ? 'bg-white/20 text-white' : 'text-amber-500 bg-amber-500/10'}`}>
            <Icon name="dumbbell" size={13} />
          </div>
          <span className="text-xs sm:text-sm whitespace-nowrap">
            داشبورد و کلاس‌ها
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMainTab('requests')}
          className={`py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
            activeMainTab === 'requests'
              ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md font-black'
              : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
          }`}
        >
          <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'requests' ? 'bg-white/20 text-white' : 'text-emerald-500 bg-emerald-500/10'}`}>
            <Icon name="bell" size={13} />
          </div>
          <span className="text-xs sm:text-sm whitespace-nowrap">
            درخواست‌ها
          </span>
          {pendingRequestsCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-black animate-pulse">
              {toPersianDigits(pendingRequestsCount)}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveMainTab('trainee_dossier')}
          className={`py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
            activeMainTab === 'trainee_dossier'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md font-black'
              : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
          }`}
        >
          <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'trainee_dossier' ? 'bg-white/20 text-white' : 'text-purple-500 bg-purple-500/10'}`}>
            <Icon name="fileText" size={13} />
          </div>
          <span className="text-xs sm:text-sm whitespace-nowrap">
            پرونده شاگرد
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMainTab('program_bank')}
          className={`py-2 sm:py-2.5 px-2 sm:px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
            activeMainTab === 'program_bank'
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md font-black'
              : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 font-bold border border-transparent'
          }`}
        >
          <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${activeMainTab === 'program_bank' ? 'bg-white/20 text-white' : 'text-indigo-500 bg-indigo-500/10'}`}>
            <Icon name="bookmark" size={13} />
          </div>
          <span className="text-xs sm:text-sm whitespace-nowrap">
            بانک برنامه‌ها
          </span>
        </button>
      </div>
    </div>
  )
}