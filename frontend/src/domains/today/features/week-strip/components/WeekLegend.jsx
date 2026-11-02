import { t } from '@shared/lib/i18n/i18n.js'

// The dot colour key under the calendar row.
export default function WeekLegend({ isFa }) {
  return (
    <div className="flex items-center justify-center gap-3 flex-wrap pt-2 pb-0.5 text-[10px] text-[var(--label-3)] font-semibold border-t border-black/5 dark:border-white/5 mt-1.5 select-none">
      <span className="inline-flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_4px_rgba(16,185,129,0.7)]" />
        <span>{isFa ? 'طبق برنامه' : t('On plan')}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_4px_rgba(6,182,212,0.8)]" />
        <span>{isFa ? 'فوق‌العاده / خارج برنامه' : t('Bonus')}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_4px_rgba(168,85,247,0.7)]" />
        <span>{isFa ? 'جابجا / جایگزین شده' : t('Substituted')}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_4px_rgba(244,63,94,0.7)]" />
        <span>{isFa ? 'انجام‌نشده (کسری)' : t('Missed')}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-[#155dfc] shadow-[0_0_4px_rgba(21,93,252,0.6)]" />
        <span>{isFa ? 'برنامه آینده' : t('Upcoming')}</span>
      </span>
    </div>
  )
}
