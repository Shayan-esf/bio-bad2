import React from 'react'
import { formatToman } from '@domains/coaching/lib/format.js'

export function RequestPackagePicker({ packages = [], selectedPackageId, onSelectPackage, isFa = true }) {
  return (
    <div>
      <label className="block text-[11px] sm:text-[11.5px] font-black text-[var(--label)] mb-1.5">
        {isFa ? '۱. پکیج یا سانس انتخابی:' : '1. Selected package or class:'}
      </label>
      <div className="space-y-1.5 sm:space-y-2">
        {packages.map(pkg => {
          const isPkgSelected = selectedPackageId === pkg.id
          const isOnline = pkg.category !== 'in_person'
          return (
            <div
              key={pkg.id}
              onClick={() => onSelectPackage(pkg.id)}
              className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                isPkgSelected
                  ? 'bg-amber-500/15 border-amber-500 text-[var(--label)] shadow-xs ring-1 ring-amber-500/30'
                  : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 hover:border-amber-500/40 text-[var(--label-2)]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    isPkgSelected ? 'border-amber-500 bg-amber-500 text-stone-950 font-black text-[9px] sm:text-[10px]' : 'border-[var(--sep)]'
                  }`}
                >
                  {isPkgSelected ? '✓' : ''}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11.5px] sm:text-[12px] font-black text-[var(--label)] truncate">{pkg.title}</span>
                    <span className={`text-[8.5px] px-1.5 py-0.2 rounded-full shrink-0 font-bold ${
                      isOnline ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    }`}>
                      {isOnline ? (isFa ? 'آنلاین' : 'Online') : (isFa ? 'حضوری در باشگاه' : 'In-gym')}
                    </span>
                  </div>
                  {pkg.schedule && (
                    <div className="text-[9.5px] text-amber-600 dark:text-amber-400 mt-0.5 truncate font-medium">
                      🗓️ {pkg.schedule}
                    </div>
                  )}
                  {pkg.desc && !pkg.schedule && (
                    <div className="text-[9.5px] text-[var(--label-3)] mt-0.5 truncate">{pkg.desc}</div>
                  )}
                </div>
              </div>
              <div className="text-end shrink-0">
                <div className="text-[11.5px] sm:text-[12.5px] font-black text-amber-600 dark:text-amber-400 tabular-nums">
                  {formatToman(pkg.price)}
                </div>
                <div className="text-[8.5px] text-[var(--label-3)]">{isFa ? 'تومان' : 'Toman'}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
