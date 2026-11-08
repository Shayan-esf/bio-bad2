import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import BankOverlay from './BankOverlay.jsx'

const fa = toPersianDigits

const MEAL_SLOTS = [
  { id: 'breakfast', label: 'صبحانه' },
  { id: 'lunch', label: 'ناهار' },
  { id: 'dinner', label: 'شام' },
  { id: 'snack', label: 'میان‌وعده' },
]

const titleOf = item => item?.title || item?.nameFa || item?.name || 'برنامه'

function Stat({ label, value, accent }) {
  return (
    <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 px-2 py-2 text-center">
      <div className="text-[10px] font-bold text-[var(--label-3)]">{label}</div>
      <div className={`mt-0.5 text-xs font-black ${accent || 'text-[var(--label)]'}`}>{value}</div>
    </div>
  )
}

function WorkoutPreview({ item }) {
  const days = item?.days || []
  const [openDay, setOpenDay] = useState(0)
  const totalExercises = days.reduce((sum, day) => sum + (day.exercises?.length || 0), 0)
  const totalSets = days.reduce(
    (sum, day) => sum + (day.exercises || []).reduce((daySum, exercise) => daySum + (Number(exercise.sets) || 0), 0),
    0
  )

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="روز تمرینی" value={`${fa(days.length)} روز`} />
        <Stat label="کل حرکات" value={`${fa(totalExercises)} حرکت`} />
        <Stat label="کل ست‌ها" value={`${fa(totalSets)} ست`} accent="text-amber-600 dark:text-amber-400" />
      </div>

      {days.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[var(--sep)] px-4 py-8 text-center text-[11px] font-bold text-[var(--label-3)]">
          این الگو هنوز روز تمرینی ندارد.
        </div>
      )}

      <div className="space-y-2">
        {days.map((day, dayIndex) => {
          const isOpen = openDay === dayIndex
          return (
            <div key={day.dayId || dayIndex} className="overflow-hidden rounded-2xl border border-[var(--sep)] bg-[var(--surface)]">
              <button
                type="button"
                onClick={() => setOpenDay(isOpen ? -1 : dayIndex)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-2.5 p-3 text-start"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-500/12 text-[11px] font-black text-amber-600 dark:text-amber-400">
                  {fa(dayIndex + 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-black text-[var(--label)]">
                    {day.title || `روز ${fa(dayIndex + 1)}`}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] font-medium text-[var(--label-3)]">
                    {day.targetMuscles || 'عضلات هدف'} · {fa(day.exercises?.length || 0)} حرکت
                  </span>
                </span>
                <Icon
                  name="chevronDown"
                  size={15}
                  className={`shrink-0 text-[var(--label-3)] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {isOpen && (
                <div className="space-y-1.5 border-t border-[var(--sep)] bg-[var(--surface-2)]/40 p-2.5">
                  {(day.exercises || []).length === 0 ? (
                    <p className="m-0 py-2 text-center text-[11px] text-[var(--label-3)]">حرکتی ثبت نشده است.</p>
                  ) : (
                    (day.exercises || []).map((exercise, exIndex) => (
                      <div
                        key={`${exercise.id}_${exIndex}`}
                        className="flex items-center gap-2 rounded-xl bg-[var(--surface)] px-2.5 py-2"
                      >
                        <span className="text-[10px] font-black text-[var(--label-3)]">{fa(exIndex + 1)}</span>
                        <span className="min-w-0 flex-1 truncate text-[11px] font-bold text-[var(--label)]">
                          {exercise.name}
                        </span>
                        <span className="shrink-0 rounded-lg bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)]">
                          {fa(exercise.sets)} × {fa(exercise.reps)}
                        </span>
                        {exercise.load ? (
                          <span className="hidden shrink-0 text-[10px] text-[var(--label-3)] sm:inline">
                            {exercise.load}
                          </span>
                        ) : null}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function DietPreview({ item }) {
  const plan = item?.generatePlan ? item.generatePlan('مربی بیوپاد') : null
  const days = plan?.weeklyDays ? Object.keys(plan.weeklyDays).sort((a, b) => Number(a) - Number(b)) : []
  const [activeKey, setActiveKey] = useState(days[0] ?? null)
  const activeDay = plan?.weeklyDays?.[activeKey]

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        <Stat label="کالری" value={`${fa(item?.targetKcalAvg)}`} />
        <Stat label="پروتئین" value={`${fa(item?.proteinAvg)}g`} accent="text-blue-600 dark:text-blue-400" />
        <Stat label="کربو" value={`${fa(item?.carbsAvg)}g`} accent="text-amber-600 dark:text-amber-400" />
        <Stat label="چربی" value={`${fa(item?.fatAvg)}g`} accent="text-rose-600 dark:text-rose-400" />
      </div>

      <p className="m-0 text-[11px] font-medium leading-6 text-[var(--label-2)]">{item?.descriptionFa}</p>

      {days.length > 0 && (
        <>
          <div className="bank-scroll-x -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {days.map(key => {
              const day = plan.weeklyDays[key]
              const isActive = activeKey === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveKey(key)}
                  aria-pressed={isActive}
                  className={`bank-lift h-9 shrink-0 rounded-xl px-3 text-[11px] font-bold ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                      : 'border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  {day.dayName}
                </button>
              )
            })}
          </div>

          {activeDay && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {activeDay.isRestDay && (
                  <span className="rounded-full bg-sky-500/12 px-2 py-0.5 text-[10px] font-black text-sky-600 dark:text-sky-400">
                    روز استراحت
                  </span>
                )}
                <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
                  {fa(activeDay.targetKcal)} kcal
                </span>
                <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
                  پ {fa(activeDay.proteinGrams)}g · ک {fa(activeDay.carbsGrams)}g · چ {fa(activeDay.fatGrams)}g
                </span>
              </div>

              {activeDay.coachNotes && (
                <p className="m-0 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-2 text-[11px] font-medium leading-5 text-emerald-800 dark:text-emerald-300">
                  {activeDay.coachNotes}
                </p>
              )}

              {MEAL_SLOTS.map(slot => {
                const meals = activeDay.meals?.[slot.id] || []
                if (meals.length === 0) return null
                return (
                  <div key={slot.id} className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-2.5">
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-black text-[var(--label)]">
                      <span className="grid h-5 w-5 place-items-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                        <Icon name="utensils" size={11} />
                      </span>
                      {slot.label}
                    </div>
                    <div className="space-y-1">
                      {meals.map(food => (
                        <div key={food.id || food.name} className="flex items-center gap-2 text-[11px]">
                          <span className="min-w-0 flex-1 truncate text-[var(--label-2)]">
                            {food.name}
                            {food.amount ? <span className="text-[var(--label-3)]"> · {food.amount}</span> : null}
                          </span>
                          <span className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">
                            {fa(food.kcal)} kcal
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {!plan && (
        <div className="rounded-2xl border border-dashed border-[var(--sep)] px-4 py-8 text-center text-[11px] font-bold text-[var(--label-3)]">
          پیش‌نمایش هفت‌روزه برای این الگو در دسترس نیست.
        </div>
      )}
    </div>
  )
}

function BundlePreview({ item }) {
  return (
    <div className="space-y-2.5">
      <div className="rounded-2xl border border-amber-500/20 bg-amber-500/8 p-3">
        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-black text-[var(--label)]">
          <Icon name="dumbbell" size={13} className="text-amber-500" />
          برنامه تمرینی
        </div>
        <div className="text-xs font-bold text-[var(--label)]">{item?.workout?.splitTitle}</div>
        <div className="mt-1 text-[11px] leading-5 text-[var(--label-2)]">{item?.workout?.desc}</div>
        <div className="mt-1.5 text-[10px] font-bold text-[var(--label-3)]">
          {fa(item?.workout?.daysCount)} روز در هفته
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/8 p-3">
        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-black text-[var(--label)]">
          <Icon name="apple" size={13} className="text-emerald-500" />
          رژیم تغذیه
        </div>
        <div className="text-xs font-bold text-[var(--label)]">
          {item?.nutrition?.title} — {fa(item?.nutrition?.targetKcal)} kcal
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] font-bold text-[var(--label-2)]">
          <span className="rounded-full bg-[var(--surface)] px-2 py-0.5">پروتئین {fa(item?.nutrition?.proteinG)}g</span>
          <span className="rounded-full bg-[var(--surface)] px-2 py-0.5">کربو {fa(item?.nutrition?.carbsG)}g</span>
          <span className="rounded-full bg-[var(--surface)] px-2 py-0.5">چربی {fa(item?.nutrition?.fatG)}g</span>
        </div>
      </div>

      <div className="rounded-2xl border border-violet-500/20 bg-violet-500/8 p-3">
        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-black text-[var(--label)]">
          <Icon name="bolt" size={13} className="text-violet-500" />
          استک مکمل
        </div>
        <div className="text-xs font-bold text-[var(--label)]">{item?.supplements?.title}</div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {(item?.supplements?.items || []).map((supplement, index) => (
            <span
              key={`${supplement.name}_${index}`}
              className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]"
            >
              {supplement.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function SupplementPreview({ item }) {
  const supplements = item?.supplements || []
  return (
    <div className="space-y-2.5">
      <p className="m-0 rounded-2xl border border-violet-500/20 bg-violet-500/8 px-3 py-2 text-[11px] font-medium leading-5 text-[var(--label-2)]">
        {item?.target || item?.desc}
      </p>
      {supplements.map((supplement, index) => (
        <div key={`${supplement.name}_${index}`} className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-[var(--label)]">{supplement.name}</span>
            <span className="shrink-0 rounded-lg bg-violet-500/12 px-2 py-0.5 text-[10px] font-black text-violet-600 dark:text-violet-400">
              {supplement.dosage}
            </span>
          </div>
          <div className="mt-1.5 grid gap-1 text-[11px] text-[var(--label-2)]">
            <span>زمان مصرف: {supplement.timing || '—'}</span>
            {supplement.method ? <span className="text-[var(--label-3)]">روش: {supplement.method}</span> : null}
          </div>
        </div>
      ))}
    </div>
  )
}

/* Read-only detail for one bank item. Phones get the full height because a seven-day diet or a
 * five-day split is unreadable in a centred dialog. The apply action lives here so a coach can
 * read the whole plan and then assign it without reopening the card. */
export default function PreviewDetailSheet({ preview, onClose, onApply }) {
  const item = preview?.item
  const type = preview?.type

  return (
    <BankOverlay open={!!preview} onClose={onClose} label={`جزئیات ${titleOf(item)}`}>
      <header className="flex items-center gap-3 border-b border-[var(--sep)] bg-gradient-to-l from-[var(--surface-2)] to-transparent px-4 pb-3 pt-[calc(var(--sat)+12px)] sm:px-5 sm:pt-4">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--label-2)]">
          <Icon
            name={type === 'workout' ? 'dumbbell' : type === 'diet' ? 'apple' : type === 'supplement' ? 'bolt' : 'rocket'}
            size={16}
          />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="m-0 truncate text-sm font-black text-[var(--label)] sm:text-base">{titleOf(item)}</h2>
          <p className="m-0 mt-0.5 text-[10px] font-bold text-[var(--label-3)]">پیش‌نمایش کامل پیش از اعمال روی پرونده</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پیش‌نمایش"
          className="bank-lift grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]"
        >
          <Icon name="xmark" size={15} />
        </button>
      </header>

      <div className="bank-scroll-y min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
        {type === 'workout' && <WorkoutPreview item={item} />}
        {type === 'diet' && <DietPreview item={item} />}
        {type === 'bundle' && <BundlePreview item={item} />}
        {type === 'supplement' && <SupplementPreview item={item} />}
      </div>

      <footer className="border-t border-[var(--sep)] bg-[var(--surface)]/95 px-4 pb-[calc(12px+var(--sab))] pt-3 backdrop-blur-md sm:px-5 sm:pb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="bank-lift h-11 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-xs font-bold text-[var(--label-2)]"
          >
            بستن
          </button>
          <button
            type="button"
            onClick={() => onApply?.(type, titleOf(item), item)}
            className="bank-lift inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-indigo-600 px-4 text-xs font-black text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-500"
          >
            <Icon name="check" size={15} />
            <span>اعمال این برنامه به شاگرد</span>
          </button>
        </div>
      </footer>
    </BankOverlay>
  )
}
