import React, { useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits, formatPersianDateLong } from '@shared/lib/i18n/persian-date.js'
import { fmtDate, todayISO } from '@shared/lib/i18n/format.js'
import { SOLAR_DEVICES, generateTimeSlots, isClosedOnDate } from '../lib/solar-devices.js'

const n = v => toPersianDigits(v)

const toMinutes = value => {
  const [h, m] = String(value || '').split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

// Shift date string by N days
function shiftDate(isoDate, deltaDays) {
  const d = new Date(isoDate + 'T12:00:00')
  d.setDate(d.getDate() + deltaDays)
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

export default function SolarTimeSheetGrid({
  date = todayISO(),
  onDateChange,
  appointments = [],
  trainees = [],
  loading = false,
  onOpenBookModal,
  onOpenCheckinModal,
  onCancelAppointment,
  onDirectPunch,
  settings,
  blocks = [],
  onRemoveBlock,
  onOpenBlock,
}) {
  const [activeDeviceId, setActiveDeviceId] = useState('all') // 'all' | 'device_stand_1' | 'device_lie_2'
  const [filterQuery, setFilterQuery] = useState('')

  const slots = useMemo(
    () => generateTimeSlots(settings?.openHour ?? 9, settings?.closeHour ?? 22, settings?.slotMinutes ?? 20),
    [settings]
  )

  const closedDay = isClosedOnDate(settings, date)

  // A slot is blocked when a maintenance window covers its start on the same device and day.
  const blockFor = (deviceId, slotStart) =>
    blocks.find(b => {
      if (b.deviceId !== deviceId || b.date !== date) return false
      const start = toMinutes(slotStart)
      const bStart = toMinutes(b.startTime)
      const bEnd = b.endTime ? toMinutes(b.endTime) : bStart + (Number(b.durationMinutes) || 20)
      return start >= bStart && start < bEnd
    })

  const devicesToDisplay = useMemo(() => {
    if (activeDeviceId === 'all') return SOLAR_DEVICES
    return SOLAR_DEVICES.filter(d => d.id === activeDeviceId)
  }, [activeDeviceId])

  // Map appointments by `${deviceId}_${slot.startTime}` or time overlap
  const appointmentsMap = useMemo(() => {
    const map = {}
    appointments.forEach(apt => {
      if (apt.status === 'cancelled') return
      const key = `${apt.deviceId}_${apt.startTime}`
      map[key] = apt
    })
    return map
  }, [appointments])

  // Count summary stats
  const stats = useMemo(() => {
    const active = appointments.filter(a => a.status !== 'cancelled')
    const completed = active.filter(a => a.status === 'completed').length
    const booked = active.filter(a => a.status === 'booked').length
    return { total: active.length, completed, booked }
  }, [appointments])

  return (
    <div className="flex flex-col gap-3.5" dir="rtl">
      {/* Top Controls Bar: Date Navigator & Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3">
        {/* Date Stepper */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onDateChange?.(shiftDate(date, -1))}
            className="grid h-8 w-8 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] transition-colors hover:bg-[var(--surface-3)]"
            title="روز قبل"
            aria-label="روز قبل"
          >
            <Icon name="arrowRight" size={14} />
          </button>

          <button
            type="button"
            onClick={() => onDateChange?.(todayISO())}
            className={`rounded-xl border px-3 py-1.5 text-[11px] font-black transition-colors ${
              date === todayISO()
                ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-400'
                : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
            }`}
          >
            امروز
          </button>

          <button
            type="button"
            onClick={() => onDateChange?.(shiftDate(date, 1))}
            className="grid h-8 w-8 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] transition-colors hover:bg-[var(--surface-3)]"
            title="روز بعد"
            aria-label="روز بعد"
          >
            <Icon name="arrowLeft" size={14} />
          </button>

          <div className="mr-2 text-[12px] font-black text-[var(--label)]">
            {formatPersianDateLong(date)}
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onDirectPunch?.()}
            className="flex min-h-8 items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[10.5px] font-bold text-[var(--label-2)] hover:bg-[var(--surface-3)]"
          >
            <Icon name="bolt" size={13} className="text-amber-500" />
            <span>ثبت حضور آزاد (بدون وقت)</span>
          </button>

          {onOpenBlock && (
            <button
              type="button"
              onClick={() => onOpenBlock({ date })}
              className="flex min-h-8 items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[10.5px] font-bold text-[var(--label-2)] hover:bg-[var(--surface-3)]"
            >
              <Icon name="wrench" size={13} className="text-rose-500" />
              <span>تعطیلی دستگاه</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenBookModal?.({ date })}
            className="flex min-h-8 items-center gap-1 rounded-xl bg-amber-500 px-3 text-[11px] font-black text-stone-950 shadow-xs hover:bg-amber-400 active:scale-95"
          >
            <Icon name="plus" size={13} />
            <span>+ نوبت جدید</span>
          </button>
        </div>
      </div>

      {closedDay && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] font-bold text-rose-600 dark:text-rose-400">
          <Icon name="warning" size={15} className="shrink-0" />
          <span>این روز از روزهای تعطیل هفتگی سالن است؛ ثبت نوبت جدید در آن ممکن نیست.</span>
        </div>
      )}

      {/* Device Filter & Daily Summary Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Device Switcher */}
        <div className="flex items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-1 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setActiveDeviceId('all')}
            className={`rounded-lg px-2.5 py-1 transition-all ${
              activeDeviceId === 'all'
                ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs'
                : 'text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            همه دستگاه‌ها
          </button>
          {SOLAR_DEVICES.map(dev => (
            <button
              key={dev.id}
              type="button"
              onClick={() => setActiveDeviceId(dev.id)}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 transition-all ${
                activeDeviceId === dev.id
                  ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-xs'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: dev.accent }} />
              <span>{dev.shortName}</span>
            </button>
          ))}
        </div>

        {/* Daily Stats Pill */}
        <div className="flex items-center gap-2 text-[10.5px] font-bold text-[var(--label-3)]">
          <span>کل نوبت‌ها: <b className="text-[var(--label)]">{n(stats.total)}</b></span>
          <span>•</span>
          <span className="text-amber-600 dark:text-amber-400">در انتظار: <b>{n(stats.booked)}</b></span>
          <span>•</span>
          <span className="text-emerald-600 dark:text-emerald-400">انجام‌شده: <b>{n(stats.completed)}</b></span>
        </div>
      </div>

      {/* Grid: Columns for Devices, Rows for Time Slots */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--sep)] bg-[var(--surface)] shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-[12px] font-bold text-[var(--label-3)]">
            در حال دریافت نوبت‌های شیت تایم...
          </div>
        ) : (
          <div className="min-w-[620px]">
            {/* Table Header: Devices */}
            <div className="grid border-b border-[var(--sep)] bg-[var(--surface-2)] text-[11.5px] font-black text-[var(--label)]"
              style={{ gridTemplateColumns: `80px repeat(${devicesToDisplay.length}, minmax(0, 1fr))` }}
            >
              <div className="border-l border-[var(--sep)] p-2.5 text-center text-[var(--label-3)]">
                ساعت
              </div>
              {devicesToDisplay.map(dev => (
                <div key={dev.id} className="flex items-center justify-between border-l border-[var(--sep)] p-2.5 last:border-l-0">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: dev.accent }} />
                    <span>{dev.name}</span>
                  </div>
                  <span className="rounded-md bg-[var(--surface)] px-1.5 py-0.5 text-[9.5px] font-bold text-[var(--label-3)]">
                    {dev.lamps}
                  </span>
                </div>
              ))}
            </div>

            {/* Table Body: Time Slots */}
            <div className="divide-y divide-[var(--sep)]">
              {slots.map(slot => {
                return (
                  <div
                    key={slot.id}
                    className="grid text-right hover:bg-[var(--surface-2)]/40 transition-colors"
                    style={{ gridTemplateColumns: `80px repeat(${devicesToDisplay.length}, minmax(0, 1fr))` }}
                  >
                    {/* Time Label */}
                    <div className="flex items-center justify-center border-l border-[var(--sep)] p-2 text-[11px] font-black text-[var(--label-3)] bg-[var(--surface-2)]/20">
                      {slot.startTimeFa}
                    </div>

                    {/* Device Slot Cells */}
                    {devicesToDisplay.map(dev => {
                      const apt = appointmentsMap[`${dev.id}_${slot.startTime}`]
                      const blk = blockFor(dev.id, slot.startTime)

                      if (blk) {
                        return (
                          <div
                            key={dev.id}
                            className="flex items-center justify-between border-l border-[var(--sep)] p-1.5 last:border-l-0 bg-rose-500/10"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <Icon name="wrench" size={14} className="shrink-0 text-rose-500" />
                              <div className="min-w-0">
                                <div className="truncate text-[10.5px] font-black text-rose-700 dark:text-rose-400">تعطیل / سرویس</div>
                                <div className="truncate text-[9px] font-bold text-[var(--label-3)]">{blk.reason || 'سرویس دستگاه'}</div>
                              </div>
                            </div>
                            {onRemoveBlock && (
                              <button
                                type="button"
                                onClick={() => onRemoveBlock(blk)}
                                className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[var(--label-3)] hover:bg-rose-500/20 hover:text-rose-600 transition-colors"
                                title="حذف تعطیلی دستگاه"
                                aria-label="حذف تعطیلی دستگاه"
                              >
                                <Icon name="xmark" size={13} />
                              </button>
                            )}
                          </div>
                        )
                      }

                      if (!apt) {
                        if (closedDay) {
                          return (
                            <div
                              key={dev.id}
                              className="flex items-center justify-center border-l border-[var(--sep)] p-1.5 last:border-l-0"
                            >
                              <span className="text-[10px] font-bold text-[var(--label-4)]">تعطیل</span>
                            </div>
                          )
                        }
                        return (
                          <div
                            key={dev.id}
                            className="flex items-center justify-between border-l border-[var(--sep)] p-1.5 last:border-l-0 group"
                          >
                            <span className="text-[10px] text-[var(--label-4)] opacity-0 group-hover:opacity-100 transition-opacity">
                              سانس خالی
                            </span>
                            <button
                              type="button"
                              onClick={() => onOpenBookModal?.({ date, time: slot.startTime, deviceId: dev.id })}
                              className="rounded-lg border border-dashed border-[var(--sep)] px-2.5 py-1 text-[10px] font-bold text-[var(--label-3)] hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-600 transition-all cursor-pointer"
                            >
                              + ثبت وقت
                            </button>
                          </div>
                        )
                      }

                      const isCompleted = apt.status === 'completed'

                      return (
                        <div
                          key={dev.id}
                          className={`flex items-center justify-between border-l border-[var(--sep)] p-1.5 last:border-l-0 ${
                            isCompleted
                              ? 'bg-emerald-500/10'
                              : 'bg-amber-500/10 border-amber-500/30'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[10px] font-black ${
                                isCompleted
                                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                                  : 'bg-amber-500/20 text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {(apt.traineeName || 'ش').slice(0, 2)}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-[11.5px] font-black text-[var(--label)]">
                                {apt.traineeName}
                              </div>
                              <div className="flex items-center gap-1.5 text-[9.5px] font-bold text-[var(--label-3)]">
                                <span>{n(apt.durationMinutes)} د</span>
                                <span>•</span>
                                <span>SPF {n(apt.spf || 30)}</span>
                                {apt.sessionIndex && (
                                  <>
                                    <span>•</span>
                                    <span>جلسه {n(apt.sessionIndex)}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {isCompleted ? (
                              <span className="flex items-center gap-1 rounded-md bg-emerald-500/20 px-2 py-0.5 text-[9.5px] font-black text-emerald-700 dark:text-emerald-400">
                                <Icon name="check" size={12} />
                                انجام شد
                              </span>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onOpenCheckinModal?.(apt)}
                                  className="flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1 text-[10px] font-black text-white shadow-xs transition-transform active:scale-95"
                                  title="تایید حضور و انجام جلسه"
                                >
                                  <Icon name="check" size={12} />
                                  <span>حضور</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onCancelAppointment?.(apt)}
                                  className="grid h-6 w-6 place-items-center rounded-lg text-[var(--label-3)] hover:bg-rose-500/20 hover:text-rose-600 transition-colors"
                                  title="لغو نوبت"
                                  aria-label="لغو نوبت"
                                >
                                  <Icon name="xmark" size={13} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
