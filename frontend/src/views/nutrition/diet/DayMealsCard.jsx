import MealIllustration from '@shared/ui/MealIllustration.jsx'
import { isMealSlotLogged } from '@domains/nutrition/lib/diet/diet-tools-model.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

const MEAL_SLOTS = [
  { key: 'breakfast', label: 'صبحانه' },
  { key: 'lunch', label: 'ناهار' },
  { key: 'dinner', label: 'شام' },
  { key: 'snack', label: 'میان‌وعده' },
]

export function DayMealsCard({
  activeDayRegimen,
  todayCalorieLogs,
  isToday,
  onEditDay,
  onOpenSwap,
  onLogSingleMeal,
}) {
  const slots = MEAL_SLOTS.map(slot => ({
    ...slot,
    items: activeDayRegimen?.meals?.[slot.key] || [],
  }))

  return (
    <section
      className="card emerald mb-4 rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4"
      data-tone="emerald"
      aria-label="وعده‌های روز"
    >
      <header className="mb-3 flex items-center gap-2.5">
        <CardIcon name="utensils" tone="emerald" size="sm" />
        <div className="min-w-0">
          <h3 className="m-0 text-sm font-black text-[var(--label)]">وعده‌های روز</h3>
          <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-2)]">
            تفکیک وعده‌های برنامه و ثبت در کالری‌شمار
          </p>
        </div>
      </header>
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
                    <MealIllustration slot={slot.key} />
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
    </section>
  )
}
