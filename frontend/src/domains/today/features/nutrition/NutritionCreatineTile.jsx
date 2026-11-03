import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CreatineTubSvg from './components/CreatineTubSvg.jsx'

export default function NutritionCreatineTile({
  isFa,
  creatinePct,
  creatineConsumed,
  targetCreatine,
}) {
  return (
    <div className="relative p-3 rounded-2xl bg-gradient-to-b from-emerald-500/[0.08] via-[var(--surface-2)] to-[var(--surface-2)] border border-emerald-500/20 dark:border-emerald-400/15 flex flex-col justify-between overflow-hidden group">
      {/* Ambient Background Glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none -mr-6 -mt-6" />

      {/* Header with Title and 3D Creatine Tub Vector Icon */}
      <div className="relative z-10 flex items-start justify-between gap-1">
        <div className="min-w-0">
          <span className="font-bold text-[var(--label-2)] text-[11px] flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${creatineConsumed >= targetCreatine ? 'bg-emerald-500' : 'bg-blue-500'}`} />
            {isFa ? 'کراتین' : 'Creatine'}
          </span>
          <div className="mt-1">
            <span
              className={`font-black px-1.5 py-0.5 rounded-md text-[10px] ${
                creatineConsumed >= targetCreatine
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : 'bg-blue-500/10 text-blue-500'
              }`}
            >
              {creatineConsumed >= targetCreatine
                ? (isFa ? 'تکمیل ✓' : 'Done ✓')
                : `${toPersianDigits(creatinePct)}٪`}
            </span>
          </div>
        </div>

        {/* 3D Creatine Tub Vector */}
        <div className="shrink-0 -mt-1 group-hover:scale-105 transition-transform duration-200">
          <CreatineTubSvg size={46} isCompleted={creatineConsumed >= targetCreatine} />
        </div>
      </div>

      <div className="relative z-10 my-2">
        <div className="flex items-baseline gap-1">
          <span className="text-[22px] font-black tracking-tight text-[var(--label)] leading-none">
            {toPersianDigits(creatineConsumed)}
          </span>
          <span className="text-[11px] font-medium text-[var(--label-2)]">
            / {toPersianDigits(targetCreatine)} {isFa ? 'گرم' : 'g'}
          </span>
        </div>
      </div>

      {/* Tactile High-Glow Progress Track */}
      <div className="relative z-10 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden p-[1px]">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            creatineConsumed >= targetCreatine
              ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
              : 'bg-gradient-to-r from-blue-500 to-cyan-400 shadow-[0_0_8px_rgba(59,130,246,0.5)]'
          }`}
          style={{ width: `${creatinePct}%` }}
        />
      </div>
    </div>
  )
}