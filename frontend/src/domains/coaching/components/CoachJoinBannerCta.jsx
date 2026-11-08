import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function CoachJoinBannerCta({ onOpenApply, isFa = true }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border border-amber-500/20 dark:border-amber-400/15 p-3.5 sm:p-4 text-start font-sans shadow-xs transition-all">
      {/* Ambient background glow */}
      <div
        className="pointer-events-none absolute -end-6 -top-6 h-28 w-28 rounded-full bg-amber-500/10 dark:bg-amber-400/10 blur-2xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/25 ring-2 ring-amber-500/15">
            <Icon name="figureStrength" size={20} />
          </div>

          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-bold text-[var(--label)] m-0 leading-tight">
              {isFa ? 'مربی هستید؟ به بیوپاد بپیوندید' : 'Coach with BioPod'}
            </h4>
            <p className="text-[11px] sm:text-xs text-[var(--label-2)] m-0 mt-0.5 leading-snug line-clamp-2 sm:line-clamp-none">
              {isFa
                ? 'جذب شاگرد و طراحی هوشمند تمرین در پنل اختصاصی'
                : 'Connect with trainees and access smart coaching tools.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenApply}
          className="w-full sm:w-auto min-h-[38px] sm:min-h-[40px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-[0.98] text-white font-bold text-xs border-0 cursor-pointer shadow-sm shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5 shrink-0"
        >
          <span>{isFa ? 'درخواست مربی شدن' : 'Apply as Coach'}</span>
          <Icon name={isFa ? 'arrowLeft' : 'arrowRight'} size={13} />
        </button>
      </div>
    </div>
  )
}

