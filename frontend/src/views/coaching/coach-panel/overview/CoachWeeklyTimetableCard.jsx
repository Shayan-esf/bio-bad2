import React, { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  buildWeeklyTimetable,
  formatMinutes,
} from '@domains/coaching/lib/trainer/week-timetable.js'

const TONES = [
  'border-amber-500/30 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300',
  'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300',
  'border-sky-500/30 bg-sky-500/10 text-sky-700 hover:bg-sky-500/20 dark:text-sky-300',
  'border-purple-500/30 bg-purple-500/10 text-purple-700 hover:bg-purple-500/20 dark:text-purple-300',
  'border-rose-500/30 bg-rose-500/10 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300',
]

function shortTitle(title) {
  return String(title || 'کلاس')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 3)
    .join(' ')
}

export default function CoachWeeklyTimetableCard({
  classes = [],
  onManageSchedule,
  onAddClass,
  onManageClass,
}) {
  const { days, todayId, rows, stats } = useMemo(() => buildWeeklyTimetable(classes), [classes])
  const [activeDayId, setActiveDayId] = useState(todayId)

  const todayLabel = days.find(day => day.id === todayId)?.label || ''
  const activeDay = days.find(day => day.id === activeDayId) || days[0]

  const sessionsByDay = useMemo(() => {
    const map = {}
    days.forEach(day => {
      map[day.id] = rows.flatMap(row => row.cells[day.id] || [])
    })
    return map
  }, [days, rows])

  const activeSessions = sessionsByDay[activeDay?.id] || []

  return (
    <section className="coach-card min-w-0" aria-labelledby="coach-week-title">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 id="coach-week-title" className="coach-section-title">
            جدول هفتگی سانس‌ها
          </h2>
          <p className="coach-section-sub">
            {stats.classes > 0
              ? `خودکار از ${toPersianDigits(stats.classes)} کلاس فعال · ${toPersianDigits(stats.weeklySessions)} سانس در هفته`
              : 'هنوز کلاسی برای چیدن جدول نیست'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onAddClass?.()}
          className="flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-1.5 text-[10.5px] font-black text-[var(--label-2)] transition-colors hover:border-amber-500/50 hover:text-[var(--label)]"
        >
          <Icon name="plus" size={12} />
          <span>سانس جدید</span>
        </button>
      </div>

      {rows.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)] px-3 py-4 text-center">
          <p className="m-0 text-[11px] font-bold text-[var(--label-3)]">
            با ثبت اولین سانس، خانه‌های روز و ساعت اینجا خودکار پر می‌شوند.
          </p>
          <button
            type="button"
            onClick={() => onAddClass?.()}
            className="mt-2 cursor-pointer text-[11px] font-black text-amber-600 transition-colors hover:text-amber-500 dark:text-amber-400"
          >
            ثبت اولین سانس
          </button>
        </div>
      ) : (
        <>
          {/* Phone: one day at a time, no horizontal overflow. */}
          <div className="mt-3 min-w-0 sm:hidden">
            <div className="grid grid-cols-7 gap-1" role="tablist" aria-label="روزهای هفته">
              {days.map(day => {
                const isActive = day.id === activeDay?.id
                const isToday = day.id === todayId
                const count = (sessionsByDay[day.id] || []).length
                return (
                  <button
                    key={day.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    title={day.label}
                    onClick={() => setActiveDayId(day.id)}
                    className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-lg border py-2 transition-colors ${
                      isActive
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                    }`}
                  >
                    <span className={`text-[11px] font-black ${isToday && !isActive ? 'text-amber-600 dark:text-amber-400' : ''}`}>
                      {day.short}
                    </span>
                    <span className="text-[8.5px] font-bold tabular-nums text-[var(--label-3)]">
                      {count > 0 ? toPersianDigits(count) : '–'}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-2 space-y-1.5">
              {activeSessions.length === 0 ? (
                <button
                  type="button"
                  onClick={() => onAddClass?.()}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2.5 text-[10.5px] font-bold text-[var(--label-3)] transition-colors hover:border-amber-500/50 hover:text-[var(--label)]"
                >
                  <Icon name="plus" size={11} />
                  <span>سانسی برای {activeDay?.label} ثبت نشده؛ افزودن سانس</span>
                </button>
              ) : (
                activeSessions.map(item => (
                  <button
                    key={`${activeDay.id}-${item.id}`}
                    type="button"
                    onClick={() => onManageClass?.(item.cls)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2 text-start transition-colors hover:border-amber-500/40"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[11px] font-black text-[var(--label)]">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-[9.5px] font-bold text-[var(--label-3)]">
                        {item.timeLabel} · {toPersianDigits(item.booked)} از{' '}
                        {toPersianDigits(item.capacity)} نفر
                      </span>
                    </span>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-3)] text-[var(--label-2)]">
                      <Icon name="arrowLeft" size={12} />
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Tablet and up: the full week grid. */}
          <div className="mt-3 hidden max-w-full overflow-x-auto pb-1 sm:block">
            <table className="w-full min-w-[520px] border-separate border-spacing-0 text-[10px]">
              <caption className="sr-only">
                جدول هفتگی سانس‌های مربی بر اساس روز و ساعت شروع کلاس‌ها
              </caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="w-[54px] pb-1.5 text-center text-[9px] font-bold text-[var(--label-3)]"
                  >
                    ساعت
                  </th>
                  {days.map(day => {
                    const isToday = day.id === todayId
                    return (
                      <th
                        key={day.id}
                        scope="col"
                        title={day.label}
                        className={`pb-1.5 text-center text-[9.5px] font-black ${
                          isToday ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--label-3)]'
                        }`}
                      >
                        <span
                          className={
                            isToday
                              ? 'inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-stone-950'
                              : ''
                          }
                        >
                          {day.short}
                        </span>
                        <span className="sr-only">{day.label}</span>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr key={row.key}>
                    <th
                      scope="row"
                      className="whitespace-nowrap border-t border-[var(--sep)] p-1.5 text-center align-middle tabular-nums"
                    >
                      <span className="block text-[9.5px] font-black text-[var(--label)]">
                        {formatMinutes(row.startMin)}
                      </span>
                      <span className="block text-[8.5px] font-bold text-[var(--label-3)]">
                        تا {formatMinutes(row.endMin)}
                      </span>
                    </th>
                    {days.map(day => {
                      const cellItems = row.cells[day.id] || []
                      const isToday = day.id === todayId
                      return (
                        <td
                          key={day.id}
                          className={`border-t border-[var(--sep)] p-1 align-top ${
                            isToday ? 'bg-amber-500/[0.06]' : ''
                          }`}
                        >
                          <div className="flex min-h-[32px] flex-col gap-1">
                            {cellItems.map(item => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => onManageClass?.(item.cls)}
                                title={`${item.title} · ${item.timeLabel} · ${toPersianDigits(item.booked)} از ${toPersianDigits(item.capacity)} نفر`}
                                className={`w-full cursor-pointer truncate rounded-md border px-1 py-1 text-[9px] font-black transition-colors ${TONES[item.tone]}`}
                              >
                                {shortTitle(item.title)}
                              </button>
                            ))}
                            {cellItems.length === 0 && (
                              <button
                                type="button"
                                onClick={() => onAddClass?.()}
                                aria-label={`افزودن سانس روز ${day.label}`}
                                className="flex min-h-[26px] w-full cursor-pointer items-center justify-center rounded-md border border-dashed border-[var(--sep)] text-[var(--label-3)] opacity-50 transition-opacity hover:border-amber-500/50 hover:opacity-100"
                              >
                                <Icon name="plus" size={10} />
                              </button>
                            )}
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-[var(--surface-2)] px-2 py-1 text-[9.5px] font-bold text-[var(--label-3)]">
            امروز: {todayLabel}
          </span>
          {stats.conflicts > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-1 text-[9.5px] font-black text-amber-700 dark:text-amber-300">
              <Icon name="warning" size={10} />
              {toPersianDigits(stats.conflicts)} تداخل زمانی
            </span>
          )}
          {stats.unscheduled > 0 && (
            <span className="rounded-full bg-[var(--surface-2)] px-2 py-1 text-[9.5px] font-bold text-[var(--label-3)]">
              {toPersianDigits(stats.unscheduled)} کلاس بدون زمان
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onManageSchedule?.()}
          className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--label)] px-3 py-1.5 text-[10.5px] font-black text-[var(--surface)] transition-opacity hover:opacity-90"
        >
          <Icon name="calendar" size={12} />
          <span>مدیریت جدول هفتگی</span>
        </button>
      </div>
    </section>
  )
}
