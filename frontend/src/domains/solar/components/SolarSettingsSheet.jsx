import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SheetShell } from '@domains/coaching/index.js'
import {
  SOLAR_WEEKDAYS,
  SOLAR_SLOT_OPTIONS,
  SOLAR_HOUR_OPTIONS,
  normalizeSolarSettings,
} from '../lib/solar-devices.js'

const n = value => toPersianDigits(value)
const hourLabel = hour => `${n(String(hour).padStart(2, '0'))}:۰۰`

// Opening hours, slot length and the weekly closing days. Everything the grid and the week strip
// obey is set here once instead of being guessed at booking time.
export default function SolarSettingsSheet({ coachId, settings, onSaved, onClose, toast }) {
  const initial = normalizeSolarSettings(settings)
  const [openHour, setOpenHour] = useState(initial.openHour)
  const [closeHour, setCloseHour] = useState(initial.closeHour)
  const [slotMinutes, setSlotMinutes] = useState(initial.slotMinutes)
  const [closed, setClosed] = useState(initial.closedWeekdays)
  const [saving, setSaving] = useState(false)

  const toggleDay = day =>
    setClosed(prev => (prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day].sort((a, b) => a - b)))

  const save = async () => {
    setSaving(true)
    try {
      const res = await api('/api/coach/solar/settings', {
        method: 'POST',
        body: JSON.stringify({ coachId, openHour, closeHour, slotMinutes, closedWeekdays: closed }),
      })
      if (res?.ok) {
        toast?.('ساعات کاری و روزهای تعطیل سالن ذخیره شد.')
        onSaved?.(res.settings)
        onClose?.()
      } else {
        toast?.(res?.error || 'خطا در ذخیره تنظیمات سالن')
      }
    } catch (err) {
      toast?.(err.message || 'خطا در ارتباط با سرور')
    } finally {
      setSaving(false)
    }
  }

  return (
    <SheetShell
      title="ساعات کاری و ظرفیت سالن"
      subtitle="بازه فعالیت، طول هر سانس و روزهای تعطیل هفتگی"
      icon="gear"
      onClose={onClose}
    >
      <div className="flex flex-col gap-4 text-right" dir="rtl">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">ساعت شروع کار</label>
            <select
              value={openHour}
              onChange={e => setOpenHour(Number(e.target.value))}
              className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-black text-[var(--label)] outline-none"
            >
              {SOLAR_HOUR_OPTIONS.filter(h => h < closeHour).map(h => (
                <option key={h} value={h}>{hourLabel(h)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">ساعت پایان کار</label>
            <select
              value={closeHour}
              onChange={e => setCloseHour(Number(e.target.value))}
              className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-black text-[var(--label)] outline-none"
            >
              {SOLAR_HOUR_OPTIONS.filter(h => h > openHour).map(h => (
                <option key={h} value={h}>{hourLabel(h)}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">طول هر سانس (دقیقه)</label>
          <div className="flex flex-wrap gap-1.5">
            {SOLAR_SLOT_OPTIONS.map(min => (
              <button
                key={min}
                type="button"
                onClick={() => setSlotMinutes(min)}
                className={`min-h-9 min-w-12 rounded-xl border px-3 text-[11.5px] font-black transition-colors ${
                  slotMinutes === min
                    ? 'border-amber-500 bg-amber-500 text-stone-950'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                }`}
              >
                {n(min)} د
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">روزهای تعطیل هفتگی</label>
          <div className="flex flex-wrap gap-1.5">
            {SOLAR_WEEKDAYS.map(w => {
              const active = closed.includes(w.day)
              return (
                <button
                  key={w.day}
                  type="button"
                  onClick={() => toggleDay(w.day)}
                  aria-pressed={active}
                  className={`min-h-9 rounded-xl border px-3 text-[11.5px] font-black transition-colors ${
                    active
                      ? 'border-rose-500/50 bg-rose-500/15 text-rose-600 dark:text-rose-400'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  {w.labelFa}
                </button>
              )
            })}
          </div>
          <p className="m-0 mt-1.5 text-[10px] font-medium leading-relaxed text-[var(--label-3)]">
            در روزهای تعطیل، سانسهای آن روز در جدول زمانبندی غیرقابل رزرو نمایش داده میشوند.
          </p>
        </div>

        <div className="mt-1 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] py-2.5 text-[12px] font-bold text-[var(--label-2)]"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="flex-2 flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-[12px] font-black text-stone-950 transition-transform active:scale-95 disabled:opacity-50"
          >
            <Icon name={saving ? 'repeat' : 'check'} size={15} className={saving ? 'animate-spin' : ''} />
            <span>{saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات سالن'}</span>
          </button>
        </div>
      </div>
    </SheetShell>
  )
}
