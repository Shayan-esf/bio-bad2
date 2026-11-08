import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const fa = toPersianDigits

const SOURCE_FILTERS = [
  { id: 'all', label: 'همه' },
  { id: 'custom', label: 'اختصاصی مربی' },
  { id: 'starter', label: 'اسپلیت پایه' },
  { id: 'catalog', label: 'کاتالوگ بیوپاد' },
]

const sourceOf = item => (item.isCustom ? 'custom' : item.isStarter ? 'starter' : 'catalog')

const SOURCE_BADGE = {
  custom: 'border-purple-500/25 bg-purple-500/12 text-purple-600 dark:text-purple-400',
  starter: 'border-amber-500/25 bg-amber-500/12 text-amber-700 dark:text-amber-300',
  catalog: 'border-sky-500/25 bg-sky-500/12 text-sky-600 dark:text-sky-400',
}

const SOURCE_LABEL = { custom: 'اختصاصی مربی', starter: 'اسپلیت پایه', catalog: 'کاتالوگ بیوپاد' }

export default function WorkoutRoutinesTab({
  allWorkoutSplits,
  handleDeleteCustomRoutine,
  handleEditCustomRoutine,
  handleDuplicateCustomRoutine,
  handleOpenAssignModal,
  setPreviewDetailItem,
}) {
  const [filter, setFilter] = useState('all')

  const counts = useMemo(() => {
    const tally = { all: allWorkoutSplits.length, custom: 0, starter: 0, catalog: 0 }
    allWorkoutSplits.forEach(item => {
      tally[sourceOf(item)] += 1
    })
    return tally
  }, [allWorkoutSplits])

  const visible = filter === 'all' ? allWorkoutSplits : allWorkoutSplits.filter(item => sourceOf(item) === filter)

  return (
    <div className="space-y-3.5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="m-0 flex items-center gap-2 text-sm font-black text-[var(--label)]">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
            <Icon name="dumbbell" size={16} />
          </span>
          <span>بانک برنامه‌ها و اسپلیت‌های تمرینی مربی</span>
        </h3>
        <div className="bank-scroll-x -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {SOURCE_FILTERS.map(item => {
            const isActive = filter === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                aria-pressed={isActive}
                className={`bank-lift flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[11px] font-bold ${
                  isActive
                    ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/25'
                    : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[var(--surface-2)] text-[var(--label-3)]'
                  }`}
                >
                  {fa(counts[item.id])}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--sep)] bg-[var(--surface)] px-5 py-10 text-center">
          <span className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)]">
            <Icon name="dumbbell" size={20} />
          </span>
          <p className="m-0 text-xs font-black text-[var(--label)]">در این دسته الگویی وجود ندارد</p>
          <p className="m-0 mt-1 text-[11px] text-[var(--label-3)]">
            دسته دیگری را انتخاب کنید یا با دکمه «طراحی روتین تمرینی جدید» الگوی خودتان را بسازید.
          </p>
          {filter !== 'all' && (
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="bank-lift mt-3 h-9 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label-2)]"
            >
              نمایش همه برنامه‌ها
            </button>
          )}
        </div>
      ) : (
        <div key={filter} className="bank-stagger grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((item, idx) => {
            const source = sourceOf(item)
            const days = item.days || []
            const daysCount = days.length
            const exerciseCount = days.reduce((sum, day) => sum + (day.exercises?.length || 0), 0)

            return (
              <article
                key={item.id || idx}
                style={{ '--i': idx }}
                className="bank-card relative flex flex-col overflow-hidden rounded-3xl border border-[var(--sep)] bg-[var(--surface)] shadow-sm hover:border-amber-500/40"
              >
                <span aria-hidden="true" className="bank-bar block h-1 w-full bg-gradient-to-l from-amber-400 via-orange-500 to-rose-500" />

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex items-start gap-2.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-500 to-rose-500 text-white shadow-md shadow-amber-500/25">
                      <Icon name={item.isCustom ? 'pencil' : 'dumbbell'} size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h4 className="m-0 line-clamp-2 text-[13px] font-black leading-5 text-[var(--label)]">
                        {item.title}
                      </h4>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${SOURCE_BADGE[source]}`}>
                          {SOURCE_LABEL[source]}
                        </span>
                        <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-3)]">
                          {fa(daysCount)} روز · {fa(exerciseCount)} حرکت
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="m-0 line-clamp-2 text-[11px] leading-5 text-[var(--label-2)]">
                    {item.desc || 'الگوی تمرینی مهندسی‌شده با حرکات کاتالوگ بیوپاد'}
                  </p>

                  <div className="flex flex-wrap items-center gap-1">
                    {days.slice(0, 3).map((day, dayIndex) => (
                      <span
                        key={day.dayId || dayIndex}
                        className="max-w-[9.5rem] truncate rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-0.5 text-[10px] text-[var(--label-2)]"
                      >
                        {day.title || `جلسه ${fa(dayIndex + 1)}`}
                      </span>
                    ))}
                    {daysCount > 3 && (
                      <span className="text-[10px] font-bold text-[var(--label-3)]">
                        +{fa(daysCount - 3)} روز دیگر
                      </span>
                    )}
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--sep)] pt-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewDetailItem({ type: 'workout', item })}
                        className="bank-lift inline-flex h-8 items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[11px] font-bold text-[var(--label-2)] hover:text-[var(--label)]"
                      >
                        <Icon name="list" size={12} />
                        <span>حرکات</span>
                      </button>
                      {item.isCustom && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleEditCustomRoutine?.(item)}
                            title="ویرایش الگو"
                            aria-label="ویرایش الگو"
                            className="bank-lift grid h-8 w-8 place-items-center rounded-xl text-[var(--label-2)] hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400"
                          >
                            <Icon name="pencil" size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateCustomRoutine?.(item)}
                            title="تکثیر الگو"
                            aria-label="تکثیر الگو"
                            className="bank-lift grid h-8 w-8 place-items-center rounded-xl text-[var(--label-2)] hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400"
                          >
                            <Icon name="copy" size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomRoutine(item.id)}
                            title="حذف از بانک"
                            aria-label="حذف از بانک"
                            className="bank-lift grid h-8 w-8 place-items-center rounded-xl text-rose-500 hover:bg-rose-500/10"
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenAssignModal('workout', item.title, item)}
                      className="bank-lift inline-flex h-8 items-center gap-1 rounded-xl bg-amber-600 px-3 text-[11px] font-black text-white shadow-sm shadow-amber-600/25 hover:bg-amber-500"
                    >
                      <Icon name="check" size={12} />
                      <span>اعمال به شاگرد</span>
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
