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
  return (
    <>
      {/* 2. Diet Regimen Sync Toggle Switch Card */}
      <div
        className="card emerald select-none border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent shadow-2xs !p-3.5 sm:!p-4 !mb-0"
        data-tone="emerald"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <CardIcon name="utensils" tone="emerald" size="md" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-[13.5px] font-black text-[var(--label)] leading-snug">
                  تنظیم کالری‌شمار بر اساس رژیم غذایی
                </h4>
                <span
                  className={`inline-flex items-center text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 transition-colors ${
                    syncWithRegimen
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'
                      : 'bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--border)]'
                  }`}
                >
                  {syncWithRegimen ? 'رژیم فعال' : 'غیرفعال'}
                </span>
              </div>
              <p className="text-[11px] text-[var(--label-2)] mt-0.5 font-medium leading-relaxed">
                {syncWithRegimen
                  ? `وعده‌های برنامه «${todayRegimenData?.dayName || 'امروز'}» وارد شدند؛ کافی است تیک مصرف بزنید یا اسکن کنید.`
                  : 'همگام‌سازی اهداف کالری و اقلام پیش‌فرض با برنامه رژیم هفتگی'}
              </p>
            </div>
          </div>

          {/* Standard Design-System Switch with full RTL support */}
          <div className="flex items-center shrink-0">
            <Switch
              checked={syncWithRegimen}
              onChange={handleToggleSyncRegimen}
              aria-label="همگام‌سازی با برنامه رژیم غذایی"
            />
          </div>
        </div>

        {syncWithRegimen && todayRegimenData?.regimen && (
          <div className="mt-3 pt-3 flex items-center justify-between border-t border-emerald-500/20 text-[11px] flex-wrap gap-2">
            <div className="flex items-center gap-2.5 text-[var(--label-2)] flex-wrap">
              <span>
                هدف روز ({todayRegimenData.dayName}):{' '}
                <strong className="font-mono text-emerald-600 dark:text-emerald-400 font-black">
                  {toFaNum(todayRegimenData.regimen.targetKcal)}
                </strong>{' '}
                کالری
              </span>
              <span>•</span>
              <span>
                پروتئین:{' '}
                <strong className="font-mono text-sky-500 font-black">
                  {toFaNum(todayRegimenData.regimen.proteinGrams)} گرم
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => nav('/diet-plan')}
              className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1 cursor-pointer shrink-0"
            >
              <span>مشاهده برنامه کامل</span>
              <Icon name="chevronLeft" size={12} />
            </button>
          </div>
        )}
      </div>
    </>
  )
}