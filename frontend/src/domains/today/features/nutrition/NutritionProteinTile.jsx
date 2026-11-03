import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import ProteinWheyShakerSvg from './components/ProteinWheyShakerSvg.jsx'

export default function NutritionProteinTile({
  isFa,
  proteinPct,
  proteinConsumed,
  targetProtein,
}) {
  return (
    <div className="relative p-3 rounded-2xl bg-gradient-to-b from-amber-500/[0.08] via-[var(--surface-2)] to-[var(--surface-2)] border border-amber-500/20 dark:border-amber-400/15 flex flex-col justify-between overflow-hidden group">
      {/* Ambient Background Glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-xl pointer-events-none -mr-6 -mt-6" />

      {/* Header with Title and 3D Shaker Vector Icon */}
      <div className="relative z-10 flex items-start justify-between gap-1">
        <div className="min-w-0">
          <span className="font-bold text-[var(--label-2)] text-[11px] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            {isFa ? 'پروتئین (وی)' : 'Protein (Whey)'}
          </span>
          <div className="mt-1">
            <span className="font-black text-amber-500 px-1.5 py-0.5 rounded-md bg-amber-500/10 text-[10px]">
              {toPersianDigits(proteinPct)}٪
            </span>
          </div>
        </div>

        {/* 3D Shaker Bottle Vector */}
        <div className="shrink-0 -mt-1 group-hover:scale-105 transition-transform duration-200">
          <ProteinWheyShakerSvg size={46} fillPct={proteinPct} />
        </div>
      </div>

      <div className="relative z-10 my-2">
        <div className="flex items-baseline gap-1">
          <span className="text-[22px] font-black tracking-tight text-[var(--label)] leading-none">
            {toPersianDigits(proteinConsumed)}
          </span>
          <span className="text-[11px] font-medium text-[var(--label-2)]">
            / {toPersianDigits(targetProtein)} {isFa ? 'گرم' : 'g'}
          </span>
        </div>
      </div>

      {/* Tactile High-Glow Progress Track */}
      <div className="relative z-10 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden p-[1px]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400 shadow-[0_0_8px_rgba(245,158,11,0.5)] transition-all duration-500 ease-out"
          style={{ width: `${proteinPct}%` }}
        />
      </div>
    </div>
  )
}