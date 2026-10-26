import React from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function CoachSharingStatusBanner({
  coachSharedCount = 0,
  totalPhotos = 0,
  onOpenBatchShare,
  onFilterCoachShared,
  isCoachFilterActive = false,
  isFa = true,
}) {
  return (
    <div className="relative overflow-hidden p-4 rounded-3xl bg-[var(--surface)] border border-orange-500/20 shadow-xs mb-4.5 transition-all">
      {/* Atmospheric corner glow (DESIGN.md signature) */}
      <div
        className="pointer-events-none absolute -top-12 -end-12 w-40 h-40 rounded-full bg-orange-400/15 dark:bg-orange-500/10 blur-2xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-start sm:items-center justify-between flex-col sm:flex-row gap-3.5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 shadow-2xs border border-orange-500/20">
            <Icon name="share" size={19} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-black text-[var(--label)] m-0 tracking-tight">
                {isFa ? 'کارتابل ارزیابی مربی' : 'Coach Review Portal'}
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                <span>
                  {isFa
                    ? `${toPersianDigits(coachSharedCount)} از ${toPersianDigits(totalPhotos)} عکس در پنل`
                    : `${coachSharedCount} of ${totalPhotos} shared`}
                </span>
              </span>
            </div>
            <p className="text-xs text-[var(--label-2)] m-0 mt-1 leading-relaxed">
              {isFa
                ? 'تصاویر دارای نشانگر اختصاصی در پرونده فیگورینگ و آنتروپومتری مربی‌تان همگام‌سازی می‌شوند.'
                : 'Tagged progress stills automatically sync with your trainer’s anthropometry dossier.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-center justify-end shrink-0 pt-1 sm:pt-0">
          <button
            type="button"
            onClick={onFilterCoachShared}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border select-none active:scale-95 whitespace-nowrap inline-flex items-center gap-1.5 ${
              isCoachFilterActive
                ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)] hover:border-[var(--label-3)]'
            }`}
          >
            <Icon name="filter" size={12} />
            <span>{isCoachFilterActive ? (isFa ? 'همه عکس‌ها' : 'All') : (isFa ? 'عکس‌های مربی' : 'Coach')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenBatchShare}
            className="px-3 py-1.5 rounded-xl text-xs font-black bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-orange-600 dark:text-orange-400 border border-orange-500/30 transition-all cursor-pointer shadow-2xs active:scale-95 whitespace-nowrap"
          >
            {isFa ? 'دسترسی مربی' : 'Manage'}
          </button>
        </div>
      </div>
    </div>
  )
}
