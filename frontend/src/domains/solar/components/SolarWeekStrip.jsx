import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { weekdayLabelFa } from '../lib/solar-devices.js'

const n = value => toPersianDigits(value)
const AMBER = '#F59E0B'

// The week at a glance: one card per day with how full the room is, so the coach can spot the
// busy and the quiet days before opening a single one.
export default function SolarWeekStrip({
  days = [],
  activeDate,
  onSelectDate,
  loading = false,
  onOpenSettings,
  onOpenBlock,
}) {
  return (
    <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-2.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[11.5px] font-black text-[var(--label)]">
          <Icon name="calendar" size={14} className="text-amber-500" />
          نمای هفته و پرشدگی سانسها
        </span>
        <div className="flex items-center gap-1.5">
          {onOpenBlock && (
            <button
              type="button"
              onClick={onOpenBlock}
              className="flex items-center gap-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-1 text-[10.5px] font-bold text-[var(--label-2)] hover:bg-[var(--surface-3)]"
            >
              <Icon name="wrench" size={12} />
              تعطیلی دستگاه
            </button>
          )}
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center gap-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-1 text-[10.5px] font-bold text-[var(--label-2)] hover:bg-[var(--surface-3)]"
            >
              <Icon name="gear" size={12} />
              ساعات کاری
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="p-4 text-center text-[11px] font-bold text-[var(--label-3)]">در حال دریافت هفته...</div>
      ) : days.length === 0 ? (
        <div className="p-4 text-center text-[11px] font-bold text-[var(--label-3)]">هفتهای برای نمایش نیست.</div>
      ) : (
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {days.map(day => {
            const active = day.date === activeDate
            return (
              <button
                key={day.date}
                type="button"
                onClick={() => onSelectDate?.(day.date)}
                className={`flex min-w-[76px] flex-1 flex-col items-center gap-1 rounded-xl border p-2 transition-all cursor-pointer ${
                  active
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] hover:border-amber-500/40'
                } ${day.open ? '' : 'opacity-70'}`}
              >
                <span className="whitespace-nowrap text-[10px] font-black text-[var(--label-3)]">
                  {weekdayLabelFa(day.date)}
                </span>
                <span className="text-[15px] font-black text-[var(--label)]">{n(Number(day.date.slice(8)))}</span>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${day.occupancyPct}%`, background: day.open ? AMBER : '#94A3B8' }}
                  />
                </div>
                <span className="whitespace-nowrap text-[9.5px] font-bold text-[var(--label-3)]">
                  {day.open ? `${n(day.booked)} نوبت` : 'تعطیل'}
                </span>
                {day.blocks > 0 && (
                  <span className="rounded-full bg-rose-500/15 px-1.5 text-[8.5px] font-black text-rose-600 dark:text-rose-400">
                    {n(day.blocks)} سرویس
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
