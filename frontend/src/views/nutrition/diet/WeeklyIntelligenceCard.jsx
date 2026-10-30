import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function WeeklyIntelligenceCard({
  plan, isFa, syncStatus, weeklyStats, autoSync,
  onOpenPresets, onLoadCoachTemplate, onDeletePlan, onToggleAutoSync,
}) {
  return (
    <div className="card mb-4 p-4 border border-black/5 dark:border-white/5 rounded-2xl bg-[var(--surface-1)]">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <CardIcon name="clipboard" tone="emerald" size="md" />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-black text-[var(--label)] m-0">{plan.title}</h2>
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">
                <span className={`w-1.5 h-1.5 rounded-full ${syncStatus === 'saving' ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
                {syncStatus === 'saving' ? (isFa ? 'درحال همگام‌سازی...' : 'Syncing...') : (isFa ? 'همگام با سرور' : 'Server Synced')}
              </span>
            </div>
            <p className="text-xs text-[var(--label-2)] m-0 mt-0.5">
              {plan.author} • {isFa ? 'بروزرسانی' : 'Updated'}: {toPersianDigits(plan.updatedAt || plan.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
          <button
            type="button"
            onClick={onOpenPresets}
            className="text-[11px] px-2.5 py-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-bold transition-colors cursor-pointer flex items-center gap-1 border border-emerald-500/25"
            title={isFa ? 'انتخاب رژیم آماده ۷ روزه' : 'Select Sports Preset'}
          >
            <span>📋</span>
            <span>{isFa ? 'الگوهای ۷ روزه' : 'Presets'}</span>
          </button>
          <button
            type="button"
            onClick={onLoadCoachTemplate}
            className="text-[11px] px-2.5 py-1 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] font-bold transition-colors cursor-pointer"
            title={isFa ? 'بازنشانی به الگوی استاندارد مربی' : 'Reset to coach template'}
          >
            {isFa ? 'الگوی مربی' : 'Coach Template'}
          </button>
          <button
            type="button"
            onClick={onDeletePlan}
            className="text-[11px] px-2 py-1 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold transition-colors cursor-pointer"
            title={isFa ? 'حذف رژیم' : 'Delete'}
          >
            <Icon name="trash" style={{ fontSize: 12 }} />
          </button>
        </div>
      </div>

      {/* Weekly Stats Row */}
      <div className="grid grid-cols-4 gap-2 text-center p-2.5 rounded-xl bg-[var(--surface-2)] mb-3">
        <div>
          <span className="text-[10px] text-[var(--label-3)] block mb-0.5">میانگین کالری</span>
          <span className="text-xs font-black font-mono text-emerald-600 dark:text-emerald-400">
            {toPersianDigits(weeklyStats.avgKcal)}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-[var(--label-3)] block mb-0.5">میانگین پروتئین</span>
          <span className="text-xs font-bold font-mono text-[var(--label)]">
            {toPersianDigits(weeklyStats.avgProtein)}g
          </span>
        </div>
        <div>
          <span className="text-[10px] text-[var(--label-3)] block mb-0.5">روزهای تمرین</span>
          <span className="text-xs font-bold text-[var(--label)]">
            {toPersianDigits(weeklyStats.workoutDays)} روز
          </span>
        </div>
        <div>
          <span className="text-[10px] text-[var(--label-3)] block mb-0.5">روزهای استراحت</span>
          <span className="text-xs font-bold text-[var(--label-2)]">
            {toPersianDigits(weeklyStats.restDays)} روز
          </span>
        </div>
      </div>

      {/* Auto Sync Toggle */}
      <div className="flex items-center justify-between pt-2 border-t border-black/5 dark:border-white/5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold text-[var(--label)]">
            {isFa ? 'همگام‌سازی خودکار اهداف با کالری‌شمار' : 'Auto sync daily targets with Calorie Counter'}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleAutoSync}
          className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
            autoSync ? 'bg-emerald-600' : 'bg-[var(--surface-3)]'
          }`}
        >
          <span
            className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
              autoSync ? 'left-6' : 'left-1'
            }`}
          />
        </button>
      </div>
    </div>
  )
}
