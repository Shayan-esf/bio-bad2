import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import TimePicker24Dropdown from '@shared/ui/TimePicker24Dropdown.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  DEFAULT_COACH_VENUES,
  ALL_DAY_GROUPS,
  ALL_STANDARD_TIME_SLOTS,
} from '../../lib/coach-schedule-data.js'

export function ScheduleAdhocSlotsTab({
  customSlots = [],
  onAddCustomSlot,
  onDeleteCustomSlot,
  dayGroups = ALL_DAY_GROUPS,
  venues = DEFAULT_COACH_VENUES,
}) {
  const [isAdding, setIsAdding] = useState(false)
  const [type, setType] = useState('adhoc')
  const [dayGroupId, setDayGroupId] = useState('even')
  const [venueId, setVenueId] = useState('main_hall')
  const [start, setStart] = useState('13:00')
  const [end, setEnd] = useState('14:30')
  const [title, setTitle] = useState('سانس فوق‌العاده')
  const [notes, setNotes] = useState('')
  const [capacity, setCapacity] = useState(1)

  const handleAddSubmit = e => {
    e.preventDefault()

    const typeLabels = {
      adhoc: 'سانس فوق‌العاده',
      consultation: 'مشاوره و ارزیابی',
      vip: 'خصوصی ۱ به ۱',
      break: 'زمان استراحت',
    }

    const disciplines = {
      adhoc: 'SPECIAL SESSION',
      consultation: 'BIO-ANALYSIS',
      vip: 'VIP 1-ON-1',
      break: 'BREAK TIME',
    }

    const matchingStandard = ALL_STANDARD_TIME_SLOTS.find(
      s => s.start === start && s.end === end
    )
    const slotId = matchingStandard
      ? matchingStandard.id
      : `t_adhoc_${start.replace(':', '')}_${end.replace(':', '')}`

    const newSlot = {
      id: `adhoc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim() || typeLabels[type],
      type,
      typeLabel: typeLabels[type] || 'خارج از برنامه',
      discipline: disciplines[type] || 'SPECIAL',
      dayGroupId,
      venueId,
      start,
      end,
      slotId,
      box: type === 'vip' ? 'VIP' : 'B1',
      boxLabel: type === 'vip' ? 'سالن VIP' : 'باکس ۱',
      capacity: Number(capacity) || 1,
      booked: type === 'break' ? 0 : 1,
      freeSeats: type === 'break' ? 0 : Math.max(0, (Number(capacity) || 1) - 1),
      isFull: type === 'break' || Number(capacity) <= 1,
      notes: notes.trim(),
      isAdhoc: true,
      createdAt: new Date().toISOString(),
    }

    onAddCustomSlot(newSlot)
    setIsAdding(false)
    setNotes('')
  }

  return (
    <div className="space-y-4 text-xs">
      {/* Top Banner & Quick Add Trigger */}
      <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-violet-500/10 border border-violet-500/25">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-violet-500/20 text-violet-700 dark:text-violet-300 flex items-center justify-center shrink-0">
            <Icon name="sparkles" size={16} />
          </span>
          <div>
            <div className="font-black text-xs text-[var(--label)]">
              سانس‌های خارج از روتین برنامه
            </div>
            <div className="text-[10.5px] text-[var(--label-3)]">
              {customSlots.length > 0
                ? `${toPersianDigits(customSlots.length)} سانس سفارشی ثبت شده است`
                : 'هنوز سانسی خارج از برنامه ثبت نشده است'}
            </div>
          </div>
        </div>

        {!isAdding && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-black text-xs flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Icon name="plus" size={13} />
            <span>ثبت تایم جدید</span>
          </button>
        )}
      </div>

      {/* Inline Form to Add New Slot */}
      {isAdding && (
        <form
          onSubmit={handleAddSubmit}
          className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-violet-500/40 space-y-3"
        >
          <div className="flex items-center justify-between pb-2 border-b border-[var(--sep)]">
            <span className="font-black text-xs text-violet-700 dark:text-violet-300 flex items-center gap-1.5">
              <Icon name="plus" size={13} />
              <span>تعریف سانس خارج از برنامه</span>
            </span>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-[var(--label-3)] hover:text-[var(--label)] text-xs font-bold cursor-pointer"
            >
              انصراف
            </button>
          </div>

          {/* Type Select */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'adhoc', label: 'سانس فوق‌العاده', defaultTitle: 'سانس فوق‌العاده' },
              { id: 'consultation', label: 'مشاوره و آنالیز', defaultTitle: 'مشاوره تخصصی و آنالیز بدنی' },
              { id: 'vip', label: 'خصوصی ۱ به ۱', defaultTitle: 'تمرین خصوصی ۱ به ۱' },
              { id: 'break', label: 'وقت استراحت', defaultTitle: 'وقت استراحت مربی' },
            ].map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setType(t.id)
                  setTitle(t.defaultTitle)
                }}
                className={`p-2 rounded-xl text-center font-bold text-xs transition-colors cursor-pointer border ${
                  type === t.id
                    ? 'bg-violet-600 text-white border-violet-700 shadow-2xs font-black'
                    : 'bg-[var(--surface)] text-[var(--label-2)] border-[var(--sep)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Day & Venue */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-3)] mb-1">
                روز برگزاری:
              </label>
              <select
                value={dayGroupId}
                onChange={e => setDayGroupId(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-[var(--label)] font-bold"
              >
                {dayGroups.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-3)] mb-1">
                سالن / بخش:
              </label>
              <select
                value={venueId}
                onChange={e => setVenueId(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-[var(--label)] font-bold"
              >
                {venues.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.shortName || v.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Time Start & End */}
          <div className="grid grid-cols-2 gap-2">
            <TimePicker24Dropdown
              label="ساعت شروع (۲۴h):"
              value={start}
              onChange={setStart}
              minuteStep={5}
            />
            <TimePicker24Dropdown
              label="ساعت پایان (۲۴h):"
              value={end}
              onChange={setEnd}
              minuteStep={5}
            />
          </div>

          {/* Title & Notes */}
          <div className="space-y-2">
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="عنوان سانس..."
              className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-[var(--label)] font-bold"
              required
            />
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="نام شاگرد یا یادداشت خصوصی (اختیاری)..."
              className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-[var(--label)] font-medium"
            />
          </div>

          {/* Action */}
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-black text-xs cursor-pointer shadow-md"
            >
              افزودن به جدول برنامه
            </button>
          </div>
        </form>
      )}

      {/* List of Custom Slots */}
      <div className="space-y-2">
        {customSlots.length === 0 && !isAdding ? (
          <div className="p-8 text-center rounded-2xl bg-[var(--surface-2)] border border-dashed border-[var(--sep)] text-[var(--label-3)]">
            هنوز سانسی خارج از برنامه ثبت نشده است. برای مواقع اضطراری، مشاوره یا کلاس‌های
            فوق‌العاده از دکمه بالا استفاده کنید.
          </div>
        ) : (
          customSlots.map(slot => (
            <div
              key={slot.id}
              className="p-3 rounded-2xl bg-[var(--surface)] border border-violet-500/20 shadow-xs flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-violet-500/15 text-violet-700 dark:text-violet-300 flex items-center justify-center shrink-0">
                  <Icon name="sparkles" size={15} />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-xs text-[var(--label)] truncate">
                      {slot.title}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-violet-500/15 text-violet-700 dark:text-violet-300 font-bold shrink-0">
                      {slot.typeLabel}
                    </span>
                  </div>
                  <div className="text-[10.5px] text-[var(--label-3)] font-medium mt-0.5 truncate">
                    {toPersianDigits(slot.start)} تا {toPersianDigits(slot.end)} • {slot.boxLabel}
                    {slot.notes ? ` • ${slot.notes}` : ''}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm('آیا این سانس خارج از برنامه حذف شود؟')) {
                    onDeleteCustomSlot(slot.id)
                  }
                }}
                className="w-7 h-7 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                title="حذف سانس"
              >
                <Icon name="trash" size={13} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
