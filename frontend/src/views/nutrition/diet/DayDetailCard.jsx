import { WEEK_DAYS_FA } from '@domains/nutrition/lib/diet/diet-service.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'

export function DayDetailCard({
  activeDayRegimen,
  activeDayTotals,
  todayActualNutrition,
  selectedDayIdx,
  currentDayIdx,
  isEditingCeiling,
  tempCeilingInput,
  onTempCeilingChange,
  onStartCeilingEdit,
  onCancelCeiling,
  onSaveCeiling,
  onEditDay,
  onOpenCopyDay,
  onSyncGoals,
  onLogMeals,
}) {
  const totalItemsCount = ['breakfast', 'lunch', 'dinner', 'snack'].reduce(
    (sum, key) => sum + (activeDayRegimen?.meals?.[key]?.length || 0),
    0
  )

  const planned = activeDayTotals?.kcal || 0
  const target = activeDayRegimen?.targetKcal || 0
  const plannedPct = target > 0 ? Math.round((planned / target) * 100) : 0
  const isToday = selectedDayIdx === currentDayIdx

  const actualKcal = todayActualNutrition?.kcal || 0
  const actualProtein = todayActualNutrition?.protein || 0
  const actualPct = target > 0 ? Math.round((actualKcal / target) * 100) : 0
  const remainingKcal = Math.max(0, target - actualKcal)

  return (
    <section
      className="card emerald mb-4 rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4"
      data-tone="emerald"
      aria-label={`برنامه ${WEEK_DAYS_FA[selectedDayIdx].name}`}
    >
      {/* Day Header + Quick Actions */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="m-0 text-base font-black text-[var(--label)]">
            {WEEK_DAYS_FA[selectedDayIdx].name}
            {isToday ? ' · امروز' : ''}
          </h3>
          <p className="mb-0 mt-1 text-[11px] text-[var(--label-2)]">
            {activeDayRegimen.isRestDay ? 'روز استراحت' : 'روز تمرین'} ·{' '}
            {toPersianDigits(totalItemsCount)} خوراکی در برنامه
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {onOpenCopyDay && (
            <button
              type="button"
              onClick={onOpenCopyDay}
              title="کپی این روز به روزهای دیگر"
              aria-label="کپی این روز به روزهای دیگر"
              className="flex min-h-10 cursor-pointer items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-xs font-bold text-[var(--label-2)] transition-colors hover:border-emerald-500/30 hover:text-[var(--label)]"
            >
              <IllustratedIcon name="dietPlan" size={20} />
              <span className="hidden sm:inline">کپی</span>
            </button>
          )}
          <button
            type="button"
            onClick={onEditDay}
            className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <Icon name="pencil" size={13} />
            <span>ویرایش روز</span>
          </button>
        </div>
      </div>

      {/* Daily Target & Macro Summary */}
      <div className="rounded-2xl bg-emerald-500/5 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="block text-[11px] font-semibold text-[var(--label-2)]">هدف کالری روز</span>
            <strong className="text-xl font-black tabular-nums text-[var(--label)]">
              {toPersianDigits(target)} <small className="text-[11px] font-medium">کیلوکالری</small>
            </strong>
          </div>
          <button
            type="button"
            onClick={onStartCeilingEdit}
            className="min-h-10 cursor-pointer rounded-xl bg-[var(--surface-1)] px-3 text-xs font-bold text-emerald-600 dark:text-emerald-400"
          >
            تغییر هدف
          </button>
        </div>

        {isEditingCeiling && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-emerald-500/10 pt-3">
            <input
              type="number"
              min="1"
              inputMode="numeric"
              value={tempCeilingInput}
              onChange={e => onTempCeilingChange(e.target.value)}
              aria-label="هدف کالری روز"
              className="min-h-11 w-28 rounded-xl border border-emerald-500/40 bg-[var(--surface-1)] px-3 text-sm tabular-nums text-[var(--label)]"
            />
            <button
              type="button"
              onClick={() => onSaveCeiling(tempCeilingInput)}
              className="min-h-11 cursor-pointer rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white"
            >
              ذخیره
            </button>
            <button
              type="button"
              onClick={onCancelCeiling}
              className="min-h-11 cursor-pointer px-2 text-xs text-[var(--label-2)]"
            >
              لغو
            </button>
            <div className="flex w-full flex-wrap gap-1.5">
              {[1800, 2000, 2200, 2500, 2800].map(value => (
                <button
                  key={value}
                  type="button"
                  onClick={() => onSaveCeiling(value)}
                  className="cursor-pointer rounded-lg bg-[var(--surface-1)] px-2.5 py-1.5 text-[11px] font-semibold tabular-nums text-[var(--label-2)]"
                >
                  {toPersianDigits(value)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-emerald-500/10 pt-3">
          {[
            ['پروتئین', activeDayRegimen.proteinGrams],
            ['کربوهیدرات', activeDayRegimen.carbsGrams],
            ['چربی', activeDayRegimen.fatGrams],
          ].map(([label, amount]) => (
            <div key={label} className="rounded-xl bg-[var(--surface-1)] p-2 text-center">
              <span className="block text-[10px] text-[var(--label-2)]">{label}</span>
              <strong className="text-xs tabular-nums text-[var(--label)]">
                {toPersianDigits(amount || 0)} گرم
              </strong>
            </div>
          ))}
        </div>
      </div>

      {/* Live Actual vs Planned Progress */}
      <div className="my-4 space-y-2">
        {isToday ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-1 text-[11.5px]">
              <span className="font-black text-[var(--label)]">مصرف واقعی امروز</span>
              <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                {toPersianDigits(actualKcal)} از {toPersianDigits(target)} · {toPersianDigits(actualPct)}٪
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-emerald-500/12"
              role="progressbar"
              aria-label="پیشرفت مصرف واقعی امروز نسبت به هدف"
              aria-valuenow={Math.min(100, actualPct)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full rounded-full transition-all ${actualPct > 105 ? 'bg-amber-500' : 'bg-emerald-600'}`}
                style={{ width: `${Math.min(100, actualPct)}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-semibold tabular-nums text-[var(--label-2)]">
              <span>
                باقی‌مانده: {toPersianDigits(remainingKcal)} کالری · پروتئین: {toPersianDigits(actualProtein)} از{' '}
                {toPersianDigits(activeDayRegimen.proteinGrams || 0)} گرم
              </span>
              <span className="text-[var(--label-3)]">
                جمع برنامه: {toPersianDigits(planned)} کالری
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap justify-between gap-1 text-[11px]">
              <span className="font-bold text-[var(--label)]">جمع وعده‌های برنامه‌ریزی‌شده</span>
              <span className="tabular-nums text-[var(--label-2)]">
                {toPersianDigits(planned)} از {toPersianDigits(target)} · {toPersianDigits(plannedPct)}٪
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-emerald-500/10"
              role="progressbar"
              aria-label="نسبت کالری وعده‌های برنامه‌ریزی‌شده به هدف"
              aria-valuenow={Math.min(100, plannedPct)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full rounded-full ${plannedPct > 100 ? 'bg-amber-500' : 'bg-emerald-600'}`}
                style={{ width: `${Math.min(100, plannedPct)}%` }}
              />
            </div>
          </>
        )}
      </div>

      {activeDayRegimen.coachNotes && (
        <div className="mb-4 rounded-xl bg-amber-500/10 p-3 text-xs leading-6 text-[var(--label)]">
          <strong>یادداشت مربی: </strong>
          {activeDayRegimen.coachNotes}
        </div>
      )}

      {/* Footer Bulk Actions */}
      <div className="mt-4 grid grid-cols-1 gap-2 border-t border-[var(--sep)] pt-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={onSyncGoals}
          className="min-h-11 cursor-pointer rounded-xl bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)]"
        >
          اعمال هدف این روز در کالری‌شمار
        </button>
        <button
          type="button"
          onClick={onLogMeals}
          disabled={!isToday}
          title={!isToday ? 'برای ثبت مصرف، روز امروز را انتخاب کنید' : undefined}
          className="min-h-11 cursor-pointer rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[var(--surface-3)] disabled:text-[var(--label-3)]"
        >
          {isToday ? 'ثبت کل وعده‌های امروز' : 'ثبت مصرف فقط برای امروز'}
        </button>
      </div>
    </section>
  )
}
