import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { Switch } from '@shared/ui/controls.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function CalorieSyncCard({
  syncWithRegimen,
  todayRegimenData,
  handleToggleSyncRegimen,
  nav,
}) {
  const dayName = todayRegimenData?.dayName || 'امروز'
  const regimen = todayRegimenData?.regimen

  return (
    <div
      className={`card select-none border transition-colors ${
        syncWithRegimen
          ? 'emerald border-emerald-500/25'
          : 'slate border-[var(--border)]'
      }`}
      data-tone={syncWithRegimen ? 'emerald' : 'slate'}
    >
      {/* Top Header Row — Icon + Compact Title/Status + Switch aligned on one row */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <CardIcon
            name="utensils"
            tone={syncWithRegimen ? 'emerald' : 'slate'}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <h4 className="text-[13.5px] font-black text-[var(--label)] leading-tight truncate">
              همگام‌سازی با رژیم غذایی
            </h4>
            <div className="mt-1 flex items-center gap-1.5 text-[11px] font-bold leading-none">
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  syncWithRegimen ? 'bg-emerald-500' : 'bg-[var(--label-3)]'
                }`}
              />
              <span
                className={
                  syncWithRegimen
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-[var(--label-2)]'
                }
              >
                {syncWithRegimen ? `رژیم فعال · ${dayName}` : 'غیرفعال · حالت دستی'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center shrink-0">
          <Switch
            checked={syncWithRegimen}
            onChange={handleToggleSyncRegimen}
            aria-label="همگام‌سازی با برنامه رژیم غذایی"
          />
        </div>
      </div>

      {/* Full-Width Body Panel — Spans entire card width with zero dead space */}
      {syncWithRegimen ? (
        <div className="mt-3 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/20 px-3 py-2.5">
          {regimen ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface)]/85 border border-emerald-500/20 px-2 py-1 text-[11px] font-bold text-[var(--label-2)]">
                  <Icon name="flame" size={12} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <strong className="font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                    {toFaNum(Math.round(regimen.targetKcal || 0))}
                  </strong>
                  <span>کالری</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface)]/85 border border-sky-500/20 px-2 py-1 text-[11px] font-bold text-[var(--label-2)]">
                  <strong className="font-black tabular-nums text-sky-600 dark:text-sky-400">
                    {toFaNum(Math.round(regimen.proteinGrams || 0))}
                  </strong>
                  <span>گرم پروتئین</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => nav('/diet-plan')}
                className="text-emerald-700 dark:text-emerald-300 font-black text-[11px] hover:underline inline-flex items-center gap-0.5 cursor-pointer shrink-0"
              >
                <span>برنامه کامل</span>
                <Icon name="chevronLeft" size={12} />
              </button>
            </div>
          ) : (
            <p className="text-[11px] text-emerald-800 dark:text-emerald-200 font-medium leading-relaxed m-0">
              وعده‌های برنامه «{dayName}» وارد شدند؛ کافی است تیک مصرف بزنید یا اسکن کنید.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-3 rounded-xl bg-[var(--surface-2)]/80 border border-black/[0.04] dark:border-white/[0.06] px-3 py-2.5 flex items-center justify-between gap-2.5">
          <p className="text-[11px] text-[var(--label-2)] font-medium leading-relaxed m-0">
            با فعال‌سازی، اهداف کالری و وعده‌های پیش‌فرض از برنامه رژیم هفتگی همگام می‌شوند.
          </p>
          <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] px-2 py-1 text-[10px] font-bold text-[var(--label-2)] shrink-0">
            <Icon name="repeat" size={11} className="text-[var(--label-3)] shrink-0" />
            خودکار
          </span>
        </div>
      )}
    </div>
  )
}