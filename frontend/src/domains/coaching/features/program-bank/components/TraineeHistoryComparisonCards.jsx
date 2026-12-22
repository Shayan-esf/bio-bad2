import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function TraineeHistoryComparisonCards({
  historyTrainee,
  selectedPeriod,
  currentHistoryStats,
  activePastSnapshot,
  mdash,
  NOT_LOGGED,
}) {
  if (!currentHistoryStats || !historyTrainee) return null
  return (
    <div key={`${historyTrainee.id}-${selectedPeriod}`} className="bank-stagger grid grid-cols-1 gap-3.5 md:grid-cols-2">
      <div style={{ '--i': 0 }} className="bank-card relative space-y-4 overflow-hidden rounded-3xl border-2 border-indigo-500/30 bg-[var(--surface)] p-4 shadow-xs sm:p-5">
        <span className="bank-bar absolute inset-x-0 top-0 block h-1 bg-gradient-to-l from-indigo-500 via-violet-500 to-fuchsia-500" />
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2 pt-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse" />
            <span className="text-xs sm:text-sm font-black text-[var(--label)]">وضعیت و برنامه فعلی شاگرد (ماه جاری)</span>
          </div>
          <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold">
            اکنون
          </span>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
            <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
              <Icon name="dumbbell" size={13} className="text-amber-500" />
              <span>برنامه تمرین: {historyTrainee.split || 'اسپلیت جاری'}</span>
            </div>
            <div className="text-[11px] text-[var(--label-2)]">
              {toPersianDigits(currentHistoryStats.daysCount)} روز در هفته • {toPersianDigits(currentHistoryStats.totalSets)} ست کاری هفتگی
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
            <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
              <Icon name="apple" size={13} className="text-emerald-500" />
              <span>رژیم تغذیه: {mdash(currentHistoryStats.calories, ' kcal')} روزانه</span>
            </div>
            <div className="text-[11px] text-[var(--label-2)]">
              پروتئین: {mdash(currentHistoryStats.protein, 'g')} ({mdash(currentHistoryStats.proteinPerKg, 'g/kg')}) • کربو: {mdash(currentHistoryStats.carbs, 'g')}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
            <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
              <Icon name="bolt" size={13} className="text-purple-500" />
              <span>مکمل‌ها: {toPersianDigits(currentHistoryStats.supplementsCount)} مکمل فعال</span>
            </div>
            <div className="text-[11px] text-[var(--label-2)]">
              {currentHistoryStats.supplements.map(s => s.name).join('، ') || 'مکملی ثبت نشده'}
            </div>
          </div>
        </div>
      </div>

      <div style={{ '--i': 1 }} className="bank-card relative space-y-4 overflow-hidden rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-xs sm:p-5">
        <span className="bank-bar absolute inset-x-0 top-0 block h-1 bg-gradient-to-l from-zinc-400 via-zinc-300 to-zinc-400" style={{ animationDelay: '120ms' }} />
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2 pt-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-zinc-400" />
            <span className="text-xs sm:text-sm font-black text-[var(--label)]">
              {activePastSnapshot ? `دوره گذشته: ${activePastSnapshot.label}` : 'دوره گذشته'}
            </span>
          </div>
          {activePastSnapshot && (
            <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--label-3)] font-bold">
              {activePastSnapshot.jalaliDate}
            </span>
          )}
        </div>

        {activePastSnapshot ? (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
              <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                <Icon name="dumbbell" size={13} className="text-amber-500" />
                <span>برنامه تمرین: {activePastSnapshot.workout?.split || NOT_LOGGED}</span>
              </div>
              <div className="text-[11px] text-[var(--label-2)]">
                {mdash(activePastSnapshot.workout?.daysCount, ' روز')} در هفته • {mdash(activePastSnapshot.workout?.totalSets, ' ست')} کاری
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
              <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                <Icon name="apple" size={13} className="text-emerald-500" />
                <span>رژیم تغذیه (تخمین): {mdash(activePastSnapshot.nutrition?.calories, ' kcal')} روزانه</span>
              </div>
              <div className="text-[11px] text-[var(--label-2)]">
                پروتئین: {mdash(activePastSnapshot.nutrition?.protein, 'g')} • کربو: {mdash(activePastSnapshot.nutrition?.carbs, 'g')}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
              <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                <Icon name="bolt" size={13} className="text-purple-500" />
                <span>مکمل‌ها: {toPersianDigits((activePastSnapshot.supplements || []).length)} مکمل</span>
              </div>
              <div className="text-[11px] text-[var(--label-2)]">
                {(activePastSnapshot.supplements || []).map(s => s.name).join('، ') || 'مکملی ثبت نشده بود'}
              </div>
            </div>
          </div>
        ) : (
          <p className="m-0 text-xs text-[var(--label-3)]">
            برای ساخت مقایسه زمانی، ابتدا وزن فعلی این شاگرد را ثبت کنید.
          </p>
        )}
      </div>
    </div>
  )
}
