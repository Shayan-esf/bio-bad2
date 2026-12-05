import { WEEK_DAYS_FA } from '@domains/nutrition/lib/diet/diet-service.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export function DayDetailCard({ activeDayRegimen, activeDayTotals, selectedDayIdx, currentDayIdx, isEditingCeiling, tempCeilingInput, onTempCeilingChange, onStartCeilingEdit, onCancelCeiling, onSaveCeiling, onEditDay, onSyncGoals, onLogMeals }) {
  const slots = [
    { key: 'breakfast', label: 'صبحانه', icon: 'cup' },
    { key: 'lunch', label: 'ناهار', icon: 'utensils' },
    { key: 'dinner', label: 'شام', icon: 'moon' },
    { key: 'snack', label: 'میان‌وعده', icon: 'apple' },
  ].map(slot => ({ ...slot, items: activeDayRegimen?.meals?.[slot.key] || [] }))
  const planned = activeDayTotals?.kcal || 0
  const target = activeDayRegimen?.targetKcal || 0
  const percent = target > 0 ? Math.round(planned / target * 100) : 0
  const isToday = selectedDayIdx === currentDayIdx

  return <section className="card emerald mb-4 rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4" data-tone="emerald" aria-label={`برنامه ${WEEK_DAYS_FA[selectedDayIdx].name}`}>
    <div className="mb-4 flex items-center justify-between gap-2">
      <div className="min-w-0"><h3 className="m-0 text-base font-black text-[var(--label)]">{WEEK_DAYS_FA[selectedDayIdx].name}{isToday ? ' · امروز' : ''}</h3><p className="mb-0 mt-1 text-[11px] text-[var(--label-2)]">{activeDayRegimen.isRestDay ? 'روز استراحت' : 'روز تمرین'} · {toPersianDigits(slots.reduce((sum, slot) => sum + slot.items.length, 0))} خوراکی در برنامه</p></div>
      <button type="button" onClick={onEditDay} className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700"><Icon name="pencil" size={13} />ویرایش روز</button>
    </div>

    <div className="rounded-2xl bg-emerald-500/5 p-3.5">
      <div className="flex items-center justify-between gap-2"><div><span className="block text-[11px] font-semibold text-[var(--label-2)]">هدف کالری روز</span><strong className="text-xl font-black text-[var(--label)]">{toPersianDigits(target)} <small className="text-[11px] font-medium">کیلوکالری</small></strong></div><button type="button" onClick={onStartCeilingEdit} className="min-h-10 rounded-xl bg-[var(--surface-1)] px-3 text-xs font-bold text-emerald-600 dark:text-emerald-400">تغییر هدف</button></div>
      {isEditingCeiling && <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-emerald-500/10 pt-3"><input type="number" min="1" inputMode="numeric" value={tempCeilingInput} onChange={e => onTempCeilingChange(e.target.value)} aria-label="هدف کالری روز" className="min-h-11 w-28 rounded-xl border border-emerald-500/40 bg-[var(--surface-1)] px-3 text-sm text-[var(--label)]" /><button type="button" onClick={() => onSaveCeiling(tempCeilingInput)} className="min-h-11 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white">ذخیره</button><button type="button" onClick={onCancelCeiling} className="min-h-11 px-2 text-xs text-[var(--label-2)]">لغو</button><div className="flex w-full flex-wrap gap-1.5">{[1800, 2000, 2200, 2500, 2800].map(value => <button key={value} type="button" onClick={() => onSaveCeiling(value)} className="rounded-lg bg-[var(--surface-1)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--label-2)]">{toPersianDigits(value)}</button>)}</div></div>}
      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-emerald-500/10 pt-3">{[['پروتئین', activeDayRegimen.proteinGrams], ['کربوهیدرات', activeDayRegimen.carbsGrams], ['چربی', activeDayRegimen.fatGrams]].map(([label, amount]) => <div key={label} className="rounded-xl bg-[var(--surface-1)] p-2 text-center"><span className="block text-[10px] text-[var(--label-2)]">{label}</span><strong className="text-xs text-[var(--label)]">{toPersianDigits(amount || 0)} گرم</strong></div>)}</div>
    </div>

    <div className="my-4"><div className="mb-1.5 flex flex-wrap justify-between gap-1 text-[11px]"><span className="font-bold text-[var(--label)]">کالری وعده‌های برنامه‌ریزی‌شده</span><span className="text-[var(--label-2)]">{toPersianDigits(planned)} از {toPersianDigits(target)} · {toPersianDigits(percent)}٪</span></div><div className="h-2 overflow-hidden rounded-full bg-emerald-500/10" role="progressbar" aria-label="نسبت کالری وعده‌های برنامه‌ریزی‌شده به هدف" aria-valuenow={Math.min(100, percent)} aria-valuemin={0} aria-valuemax={100}><div className={`h-full rounded-full ${percent > 100 ? 'bg-amber-500' : 'bg-emerald-600'}`} style={{ width: `${Math.min(100, percent)}%` }} /></div><p className="mb-0 mt-1 text-[10px] text-[var(--label-3)]">این عدد مقدار برنامه‌ریزی‌شده است، نه میزان مصرف واقعی.</p></div>

    {activeDayRegimen.coachNotes && <div className="mb-4 rounded-xl bg-amber-500/10 p-3 text-xs leading-6 text-[var(--label)]"><strong>یادداشت مربی: </strong>{activeDayRegimen.coachNotes}</div>}
    <h4 className="mb-2.5 mt-0 text-sm font-black text-[var(--label)]">وعده‌های روز</h4>
    <div className="space-y-2.5">
      {slots.map(slot => {
        const slotKcal = slot.items.reduce((sum, item) => sum + (Number(item.kcal) || 0), 0)
        return (
          <div
            key={slot.key}
            className="flex flex-col rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/80 p-3.5"
          >
            {/* Slot Header */}
            <div className={`flex items-center justify-between gap-2.5 ${slot.items.length ? 'border-b border-[var(--sep)] pb-3' : ''}`}>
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

              <button
                type="button"
                onClick={onEditDay}
                className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[var(--surface-1)] px-3 text-[11px] font-extrabold text-emerald-700 shadow-2xs transition-colors hover:bg-emerald-500/10 active:scale-[0.98] dark:text-emerald-300"
              >
                <Icon name={slot.items.length ? 'pencil' : 'plus'} size={12} />
                <span>{slot.items.length ? 'ویرایش' : 'افزودن'}</span>
              </button>
            </div>

            {/* Scrollable Food Items List with Max Height */}
            {slot.items.length ? (
              <ul className="mb-0 mt-3 max-h-72 space-y-2.5 overflow-y-auto p-0 pl-0.5 list-none">
                {slot.items.map((item, index) => (
                  <li
                    key={item.id || `${slot.key}-${index}`}
                    className="space-y-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-1)] p-2.5 shadow-2xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-sm">
                        {item.icon || <Icon name={slot.icon} size={15} className="text-emerald-600 dark:text-emerald-400" />}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                        <strong className="min-w-0 flex-1 text-[13px] font-black leading-snug text-[var(--label)]">
                          {item.name}
                        </strong>
                        {item.amount && (
                          <span className="max-w-full shrink-0 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[11px] font-bold leading-tight text-emerald-700 dark:text-emerald-300">
                            {item.amount}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {[
                        ['کالری', toPersianDigits(item.kcal || 0), true],
                        ['پروتئین', `${toPersianDigits(item.protein || 0)} گرم`, false],
                        ['کربوهیدرات', `${toPersianDigits(item.carbs || 0)} گرم`, false],
                        ['چربی', `${toPersianDigits(item.fat || 0)} گرم`, false],
                      ].map(([label, value, highlight]) => (
                        <div
                          key={label}
                          className="rounded-xl bg-[var(--surface-2)]/75 px-3 py-2 text-center"
                        >
                          <span className="block text-[10px] font-semibold text-[var(--label-2)]">
                            {label}
                          </span>
                          <strong
                            className={`mt-0.5 block text-xs font-black tabular-nums ${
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
    <div className="mt-4 grid grid-cols-1 gap-2 border-t border-[var(--sep)] pt-4 sm:grid-cols-2"><button type="button" onClick={onSyncGoals} className="min-h-11 rounded-xl bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)]">اعمال هدف این روز در کالری‌شمار</button><button type="button" onClick={onLogMeals} disabled={!isToday} title={!isToday ? 'برای ثبت مصرف، روز امروز را انتخاب کنید' : undefined} className="min-h-11 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white disabled:bg-[var(--surface-3)] disabled:text-[var(--label-3)]">{isToday ? 'ثبت وعده‌ها در مصرف امروز' : 'ثبت مصرف فقط برای امروز'}</button></div>
  </section>
}
