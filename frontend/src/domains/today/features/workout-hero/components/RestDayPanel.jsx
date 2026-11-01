import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function RestDayPanel({ isFa }) {
  return (
    <div className="mb-4 p-3.5 rounded-xl bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5 flex flex-col gap-2.5">
      <p className="text-xs text-[var(--label-2)] leading-relaxed m-0">
        {isFa
          ? 'امروز در برنامه شما جلسه تمرینی برنامه‌ریزی نشده است. عضلات برای رشد و ترمیم به ریکاوری نیاز دارند؛ اما در صورت تمایل می‌توانید یک روتین دلخواه شروع کنید.'
          : t('No workout scheduled for today. Muscles grow during recovery; take time to rest, or choose a routine below.')}
      </p>
      {/* Recovery Pillars Quick Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/[0.08] text-blue-600 dark:text-blue-400 text-[11px] font-bold border border-blue-500/15 shrink-0">
          <Icon name="sparkles" style={{ fontSize: 12 }} />
          <span>{isFa ? 'خواب و ترمیم بافت‌ها' : t('Deep sleep')}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/[0.08] text-emerald-600 dark:text-emerald-400 text-[11px] font-bold border border-emerald-500/15 shrink-0">
          <Icon name="bolt" style={{ fontSize: 11 }} />
          <span>{isFa ? 'تغذیه و هیدراتاسیون' : t('Nutrition & Hydration')}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-500/[0.08] text-slate-700 dark:text-slate-300 text-[11px] font-bold border border-slate-500/15 shrink-0">
          <Icon name="stretch" style={{ fontSize: 12 }} />
          <span>{isFa ? 'موبیلیتی یا کشش سبک' : t('Light mobility')}</span>
        </span>
      </div>
    </div>
  )
}
