import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import RosterChips from './RosterChips.jsx'

export default function NutritionSupplementsTile({
  isFa,
  oddExtra,
  effectiveTakenSupplements,
  totalSupplements,
  leftSupplements,
  supplementsPct,
  supplementRoster,
}) {
  return (
    <div className={`relative p-3 rounded-2xl bg-gradient-to-b from-indigo-500/[0.08] via-[var(--surface-2)] to-[var(--surface-2)] border border-indigo-500/20 dark:border-indigo-400/15 flex flex-col justify-between overflow-hidden ${oddExtra ? 'col-span-2 sm:col-span-1' : ''}`}>
      <div className="relative z-10 flex items-center justify-between gap-1 text-[11px]">
        <span className="font-bold text-[var(--label-2)] flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
          <span>{isFa ? 'مکمل‌های روز' : 'Supplements'}</span>
        </span>
        <span className="font-black text-indigo-500 px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-[10px]">
          {toPersianDigits(effectiveTakenSupplements)}/{toPersianDigits(totalSupplements)}
        </span>
      </div>

      {oddExtra ? (
        <div className="relative z-10 my-2 flex items-center gap-3">
          <div className="shrink-0 pe-3 border-e border-[var(--sep)]">
            {effectiveTakenSupplements >= totalSupplements && totalSupplements > 0 ? (
              <span className="text-[11.5px] font-black text-emerald-500">{isFa ? 'کامل مصرف شد ✓' : 'Complete ✓'}</span>
            ) : (
              <>
                <div className="flex items-baseline gap-1">
                  <span className="text-[22px] font-black tracking-tight text-[var(--label)] leading-none">
                    {toPersianDigits(leftSupplements)}
                  </span>
                  <span className="text-[10px] font-bold text-[var(--label-3)]">{isFa ? 'مورد مانده' : 'left'}</span>
                </div>
                <div className="text-[9.5px] font-bold text-[var(--label-3)] mt-1">
                  {isFa
                    ? `${toPersianDigits(effectiveTakenSupplements)} از ${toPersianDigits(totalSupplements)} مصرف شد`
                    : `${effectiveTakenSupplements} of ${totalSupplements} taken`}
                </div>
              </>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  effectiveTakenSupplements >= totalSupplements && totalSupplements > 0
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_6px_rgba(16,185,129,0.5)]'
                    : 'bg-gradient-to-r from-indigo-500 to-violet-400 shadow-[0_0_6px_rgba(99,102,241,0.4)]'
                }`}
                style={{ width: `${supplementsPct}%` }}
              />
            </div>
            <RosterChips items={supplementRoster} tone="bg-indigo-400" isFa={isFa} />
          </div>
        </div>
      ) : (
        <>
          <div className="relative z-10 my-2.5">
            <div className="text-[12px] font-extrabold text-[var(--label)]">
              {effectiveTakenSupplements >= totalSupplements && totalSupplements > 0 ? (
                <span className="text-emerald-500 text-[11px] font-black">{isFa ? 'کامل مصرف شد ✓' : 'Complete ✓'}</span>
              ) : (
                <span>
                  {toPersianDigits(leftSupplements)}{' '}
                  <span className="text-[10px] font-medium text-[var(--label-3)]">
                    {isFa ? 'مورد مانده' : 'left'}
                  </span>
                </span>
              )}
            </div>
          </div>
          <div className="relative z-10 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                effectiveTakenSupplements >= totalSupplements && totalSupplements > 0
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_6px_rgba(16,185,129,0.5)]'
                  : 'bg-gradient-to-r from-indigo-500 to-violet-400 shadow-[0_0_6px_rgba(99,102,241,0.4)]'
              }`}
              style={{
                width: `${supplementsPct}%`,
              }}
            />
          </div>
        </>
      )}
    </div>
  )
}