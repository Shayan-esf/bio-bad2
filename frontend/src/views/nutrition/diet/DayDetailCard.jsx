import { WEEK_DAYS_FA } from '@domains/nutrition/lib/diet/diet-service.js'
import { isMealSlotLogged } from '@domains/nutrition/lib/diet/diet-tools-model.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export function DayDetailCard({
  activeDayRegimen,
  activeDayTotals,
  todayCalorieLogs,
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
  onOpenSwap,
  onSyncGoals,
  onLogMeals,
  onLogSingleMeal,
}) {
  const slots = [
    { key: 'breakfast', label: 'صبحانه', icon: 'cup' },
    { key: 'lunch', label: 'ناهار', icon: 'utensils' },
    { key: 'dinner', label: 'شام', icon: 'moon' },
    { key: 'snack', label: 'میان‌وعده', icon: 'apple' },
  ].map(slot => ({ ...slot, items: activeDayRegimen?.meals?.[slot.key] || [] }))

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
            {toPersianDigits(slots.reduce((sum, slot) => sum + slot.items.length, 0))} خوراکی در برنامه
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
              <Icon name="clipboard" size={13} />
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

      {/* Meals List (No Nested Scroll, Compact Macro Strip, Single-Meal Log & Inline Swap) */}
      <h4 className="mb-2.5 mt-0 text-sm font-black text-[var(--label)]">وعده‌های روز</h4>
      <div className="space-y-2.5">
        {slots.map(slot => {
          const slotKcal = slot.items.reduce((sum, item) => sum + (Number(item.kcal) || 0), 0)
          const slotLogged = isToday && isMealSlotLogged(todayCalorieLogs, slot.key, slot.items)

          return (
            <div
              key={slot.key}
              className="flex flex-col rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/80 p-3.5"
            >
              {/* Slot Header */}
              <div className={`flex items-center justify-between gap-2 ${slot.items.length ? 'border-b border-[var(--sep)] pb-2.5' : ''}`}>
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
                    <Icon name={slot.icon} size={16} />
                  </span>
                  <div className="min-w-0">
                    <strong className="block text-[13.5px] font-black leading-tight text-[var(--label)]">
                      {slot.label}
                    </strong>
                    <span className="mt-0.5 block text-[11px] font-semibold text-[var(--label-2)]">
                      {slot.items.length ? (
                        <>
                          <span className="tabular-nums">{toPersianDigits(slot.items.length)} خوراکی</span>
                          <span className="mx-1 text-[var(--label-3)]">·</span>
                          <span className="font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                            {toPersianDigits(slotKcal)} کالری
                          </span>
                        </>
                      ) : (
                        'هنوز خوراکی ثبت نشده'
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {isToday && slot.items.length > 0 && onLogSingleMeal && (
                    <button
                      type="button"
                      disabled={slotLogged}
                      onClick={() => onLogSingleMeal(slot.key, slot.items, slot.label)}
                      className={`inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-xl px-2.5 text-[11px] font-extrabold transition-colors ${
                        slotLogged
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      <Icon name={slotLogged ? 'checkCircle' : 'check'} size={13} />
                      <span>{slotLogged ? 'ثبت شد' : 'ثبت وعده'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onEditDay}
                    aria-label={slot.items.length ? `ویرایش ${slot.label}` : `افزودن به ${slot.label}`}
                    className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-emerald-500/25 bg-[var(--surface-1)] px-2.5 text-[11px] font-extrabold text-emerald-700 transition-colors hover:bg-emerald-500/10 dark:text-emerald-300"
                  >
                    <Icon name={slot.items.length ? 'pencil' : 'plus'} size={12} />
                    {!isToday && <span>{slot.items.length ? 'ویرایش' : 'افزودن'}</span>}
                  </button>
                </div>
              </div>

              {/* Compact Food Rows */}
              {slot.items.length ? (
                <ul className="mb-0 mt-2.5 list-none space-y-2 p-0">
                  {slot.items.map((item, index) => (
                    <li
                      key={item.id || `${slot.key}-${index}`}
                      className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-1)] p-2.5 shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <strong className="block text-[13px] font-black leading-snug text-[var(--label)]">
                            {item.name}
                          </strong>
                          {item.amount && (
                            <span className="mt-0.5 inline-block text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                              {item.amount}
                            </span>
                          )}
                        </div>
                        {onOpenSwap && (
                          <button
                            type="button"
                            onClick={() => onOpenSwap(slot.key, index, item)}
                            title="جایگزینی سریع این غذا"
                            className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-emerald-500/10 px-2 text-[10.5px] font-extrabold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                          >
                            <Icon name="repeat" size={12} />
                            <span>جایگزین</span>
                          </button>
                        )}
                      </div>

                      <div className="mt-2 grid grid-cols-4 gap-1 rounded-xl bg-[var(--surface-2)]/75 px-1.5 py-1.5 text-center">
                        {[
                          ['کالری', toPersianDigits(item.kcal || 0), true],
                          ['پروتئین', `${toPersianDigits(item.protein || 0)}g`, false],
                          ['کربو', `${toPersianDigits(item.carbs || 0)}g`, false],
                          ['چربی', `${toPersianDigits(item.fat || 0)}g`, false],
                        ].map(([label, value, highlight]) => (
                          <div key={label}>
                            <span className="block text-[9.5px] font-semibold text-[var(--label-2)]">
                              {label}
                            </span>
                            <strong
                              className={`block text-[11px] font-black tabular-nums ${
                                highlight
                                  ? 'text-emerald-700 dark:text-emerald-300'
                                  : 'text-[var(--label)]'
                              }`}
                            >
                              {value}
                            </strong>
                          </div>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mb-0 mt-2 text-[11px] text-[var(--label-3)]">
                  برای این وعده غذایی ثبت نشده است.
                </p>
              )}
            </div>
          )
        })}
      </div>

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
