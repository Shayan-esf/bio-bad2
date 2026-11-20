import React, { useState, useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import TimePicker24Dropdown from '@shared/ui/TimePicker24Dropdown.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  DEFAULT_COACH_VENUES,
  ALL_DAY_GROUPS,
  ALL_STANDARD_TIME_SLOTS,
} from '../lib/coach-schedule-data.js'

export function CoachAddCustomSlotModal({
  isOpen,
  onClose,
  initialData = {},
  venues = DEFAULT_COACH_VENUES,
  dayGroups = ALL_DAY_GROUPS,
  onAddCustomSlot,
  isFa = true,
}) {
  const [type, setType] = useState('adhoc')
  const [dayGroupId, setDayGroupId] = useState('even')
  const [venueId, setVenueId] = useState('main_hall')
  const [start, setStart] = useState('13:00')
  const [end, setEnd] = useState('14:00')
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [box, setBox] = useState('B1')
  const [capacity, setCapacity] = useState(1)

  useEffect(() => {
    if (isOpen) {
      setDayGroupId(initialData.dayGroupId || 'even')
      setVenueId(initialData.venueId || 'main_hall')
      if (initialData.start) setStart(initialData.start)
      if (initialData.end) setEnd(initialData.end)
      setType(initialData.type || 'adhoc')
      setNotes('')
      if (initialData.title) {
        setTitle(initialData.title)
      } else {
        setTitle('سانس فوق‌العاده')
      }
    }
  }, [isOpen, initialData])

  if (!isOpen) return null

  const handleTypeSelect = selectedType => {
    setType(selectedType)
    if (selectedType === 'consultation') {
      setTitle('مشاوره تخصصی و آنالیز بدنی')
      setCapacity(1)
      setBox('VIP')
    } else if (selectedType === 'vip') {
      setTitle('تمرین خصوصی ۱ به ۱')
      setCapacity(1)
      setBox('VIP')
    } else if (selectedType === 'break') {
      setTitle('وقت استراحت مربی')
      setCapacity(0)
    } else {
      setTitle('سانس فوق‌العاده')
      setCapacity(6)
      setBox('B1')
    }
  }

  const handleSubmit = e => {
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

    // Determine matching slot id or generate dynamic custom slot id
    const matchingStandardSlot = ALL_STANDARD_TIME_SLOTS.find(
      s => s.start === start && s.end === end
    )
    const slotId = matchingStandardSlot
      ? matchingStandardSlot.id
      : `t_adhoc_${start.replace(':', '')}_${end.replace(':', '')}`

    const newSlot = {
      id: `adhoc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: title || typeLabels[type],
      type,
      typeLabel: typeLabels[type] || 'خارج از برنامه',
      discipline: disciplines[type] || 'SPECIAL',
      dayGroupId,
      venueId,
      start,
      end,
      slotId,
      box,
      boxLabel: box === 'VIP' ? 'سالن VIP' : box === 'B2' ? 'باکس ۲' : 'باکس ۱',
      capacity: Number(capacity) || 1,
      booked: type === 'break' ? 0 : 1,
      freeSeats: type === 'break' ? 0 : Math.max(0, (Number(capacity) || 1) - 1),
      isFull: type === 'break' || Number(capacity) <= 1,
      notes,
      isAdhoc: true,
      createdAt: new Date().toISOString(),
    }

    onAddCustomSlot(newSlot)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[125] flex items-center justify-center p-3 sm:p-4 bg-stone-950/70 dark:bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#121316] border border-slate-200 dark:border-stone-800 text-slate-800 dark:text-stone-100 p-5 sm:p-6 shadow-2xl relative overflow-hidden"
        onClick={e => e.stopPropagation()}
        dir="rtl"
      >
        {/* Subtle decorative glow */}
        <div className="absolute top-0 end-0 -me-12 -mt-12 w-40 h-40 rounded-full bg-violet-500/10 dark:bg-violet-500/15 blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200/90 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
              <Icon name="sparkles" size={20} />
            </span>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white m-0">
                {isFa ? 'افزودن تایم خارج از برنامه' : 'Add Out-of-Schedule Slot'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-stone-400 font-medium m-0 mt-0.5">
                {isFa
                  ? 'ثبت سانس فوق‌العاده، مشاوره، تست بدنی یا وقت آزاد'
                  : 'Add ad-hoc, VIP, or consultation session'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-stone-800/80 dark:hover:bg-stone-700 text-slate-500 dark:text-stone-400 hover:text-slate-800 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="بستن"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-stone-300 mb-2">
              نوع سانس را مشخص کنید:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'adhoc', label: 'سانس فوق‌العاده', desc: 'کلاس یا تمرین آزاد', icon: 'sparkles' },
                { id: 'consultation', label: 'مشاوره و آنالیز', desc: 'ارزیابی بدنی و InBody', icon: 'heart' },
                { id: 'vip', label: 'خصوصی ۱ به ۱', desc: 'تمرین VIP انفرادی', icon: 'crown' },
                { id: 'break', label: 'وقت استراحت', desc: 'بازه مسدود / ناهار', icon: 'clock' },
              ].map(t => {
                const isActive = type === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleTypeSelect(t.id)}
                    className={`p-2.5 rounded-xl text-start transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-violet-500/15 border-violet-500 text-violet-800 dark:text-violet-300 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 dark:bg-stone-900/60 dark:hover:bg-stone-800 border-slate-200 dark:border-stone-800 text-slate-700 dark:text-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-black text-xs">
                      <Icon name={t.icon} size={14} className={isActive ? 'text-violet-600 dark:text-violet-400' : 'text-slate-400'} />
                      <span>{t.label}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-stone-400 m-0 mt-0.5 truncate">
                      {t.desc}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Day & Venue */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-stone-300 mb-1">
                روز برگزاری:
              </label>
              <select
                value={dayGroupId}
                onChange={e => setDayGroupId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-900 border border-slate-200 dark:border-stone-700 text-slate-800 dark:text-stone-100 text-xs font-bold focus:outline-none focus:border-violet-500"
              >
                {dayGroups.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-stone-300 mb-1">
                سالن / بخش:
              </label>
              <select
                value={venueId}
                onChange={e => setVenueId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-900 border border-slate-200 dark:border-stone-700 text-slate-800 dark:text-stone-100 text-xs font-bold focus:outline-none focus:border-violet-500"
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
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-stone-900/40 border border-slate-200/80 dark:border-stone-800/80 space-y-2">
            <span className="text-xs font-bold text-slate-700 dark:text-stone-300 flex items-center gap-1.5">
              <Icon name="clock" size={13} className="text-violet-500" />
              <span>ساعت برگزاری سانس (شروع و پایان - ۲۴ ساعته):</span>
            </span>

            <div className="grid grid-cols-2 gap-3">
              <TimePicker24Dropdown
                label="ساعت شروع:"
                value={start}
                onChange={setStart}
                minuteStep={5}
              />

              <TimePicker24Dropdown
                label="ساعت پایان:"
                value={end}
                onChange={setEnd}
                minuteStep={5}
              />
            </div>
          </div>

          {/* Title & Notes */}
          <div className="space-y-2">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-stone-300 mb-1">
                عنوان سانس:
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="مثال: مشاوره تغذیه، تمرین ریکاوری، تست توان..."
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-900 border border-slate-200 dark:border-stone-700 text-slate-800 dark:text-stone-100 text-xs font-bold placeholder:text-slate-400 focus:outline-none focus:border-violet-500"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-stone-300 mb-1">
                نام شاگرد یا یادداشت خصوصی (اختیاری):
              </label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="مثال: جلسه ارزیابی با سهراب کیانی، تست رکورد اسکات..."
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-stone-900 border border-slate-200 dark:border-stone-700 text-slate-800 dark:text-stone-100 text-xs font-medium placeholder:text-slate-400 focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {/* Capacity */}
          {type !== 'break' && (
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-stone-900/50 border border-slate-200 dark:border-stone-800">
              <span className="text-xs font-bold text-slate-700 dark:text-stone-300">
                حداکثر ظرفیت پذیرش:
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={capacity}
                  onChange={e => setCapacity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 px-2.5 py-1 text-center rounded-lg bg-white dark:bg-stone-800 border border-slate-200 dark:border-stone-700 text-xs font-black"
                />
                <span className="text-xs text-slate-500 font-bold">نفر</span>
              </div>
            </div>
          )}

          {/* Submit / Cancel Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-stone-300 hover:bg-slate-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-black bg-violet-600 hover:bg-violet-500 text-white shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Icon name="plus" size={14} />
              <span>ثبت در جدول برنامه</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
