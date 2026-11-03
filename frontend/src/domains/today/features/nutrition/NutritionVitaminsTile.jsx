import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import RosterChips from './RosterChips.jsx'

export default function NutritionVitaminsTile({
  isFa,
  oddExtra,
  vitaminsTakenCount,
  activeVitamins,
  vitaminRoster,
}) {
  return (
    <div className={`relative p-3 rounded-2xl bg-gradient-to-b from-purple-500/[0.08] via-[var(--surface-2)] to-[var(--surface-2)] border border-purple-500/20 dark:border-purple-400/15 flex flex-col justify-between overflow-hidden ${oddExtra ? 'col-span-2 sm:col-span-1' : ''}`}>
      <div className="relative z-10 flex items-center justify-between gap-1 text-[11px]">
        <span className="font-bold text-[var(--label-2)] flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
          {isFa ? 'ویتامین‌ها' : 'Vitamins'}
        </span>
        <span className="font-black text-purple-500 px-1.5 py-0.5 rounded-md bg-purple-500/10 text-[10px]">
          {toPersianDigits(vitaminsTakenCount)}/{toPersianDigits(activeVitamins.length)}
        </span>
      </div>

      {oddExtra ? (
        <div className="relative z-10 my-2 flex items-center gap-3">
          <div className="shrink-0 pe-3 border-e border-[var(--sep)]">
            {vitaminsTakenCount === activeVitamins.length && activeVitamins.length > 0 ? (
              <span className="text-[11.5px] font-black text-emerald-500">{isFa ? 'کامل مصرف شد' : 'Complete'}</span>
            ) : (
              <>
                <div className="flex items-baseline gap-1">
                  <span className="text-[22px] font-black tracking-tight text-[var(--label)] leading-none">
                    {toPersianDigits(Math.max(0, activeVitamins.length - vitaminsTakenCount))}
                  </span>
                  <span className="text-[10px] font-bold text-[var(--label-3)]">{isFa ? 'مورد مانده' : 'left'}</span>
                </div>
                <div className="text-[9.5px] font-bold text-[var(--label-3)] mt-1">
                  {isFa
                    ? `${toPersianDigits(vitaminsTakenCount)} از ${toPersianDigits(activeVitamins.length)} مصرف شد`
                    : `${vitaminsTakenCount} of ${activeVitamins.length} taken`}
                </div>
              </>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-400 shadow-[0_0_6px_rgba(168,85,247,0.4)] transition-all duration-300"
                style={{ width: `${activeVitamins.length > 0 ? (vitaminsTakenCount / activeVitamins.length) * 100 : 0}%` }}
              />
            </div>
            <RosterChips items={vitaminRoster} tone="bg-purple-400" isFa={isFa} />
          </div>
        </div>
      ) : (
        <>
          <div className="relative z-10 my-2.5">
            <div className="text-[12px] font-extrabold text-[var(--label)]">
              {vitaminsTakenCount === activeVitamins.length && activeVitamins.length > 0 ? (
                <span className="text-emerald-500 text-[11px] font-black">{isFa ? 'کامل مصرف شد' : 'Complete'}</span>
              ) : (
                <span>
                  {toPersianDigits(Math.max(0, activeVitamins.length - vitaminsTakenCount))}{' '}
                  <span className="text-[10px] font-medium text-[var(--label-3)]">
                    {isFa ? 'مورد مانده' : 'left'}
                  </span>
                </span>
              )}
            </div>
          </div>
          <div className="relative z-10 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-400 shadow-[0_0_6px_rgba(168,85,247,0.4)] transition-all duration-300"
              style={{
                width: `${activeVitamins.length > 0 ? (vitaminsTakenCount / activeVitamins.length) * 100 : 0}%`,
              }}
            />
          </div>
        </>
      )}
    </div>
  )
}