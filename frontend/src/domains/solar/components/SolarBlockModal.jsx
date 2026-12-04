import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SheetShell } from '@domains/coaching/index.js'
import { SOLAR_DEVICES, SOLAR_BLOCK_REASONS } from '../lib/solar-devices.js'

const n = value => toPersianDigits(value)
const DURATION_OPTIONS = [20, 30, 60, 120]

// A device window taken out of service — maintenance, cleaning or a private booking. It turns red
// in the grid and refuses new appointments that would overlap it.
export default function SolarBlockModal({
  coachId,
  initialDate,
  initialDeviceId = 'device_stand_1',
  initialTime = '12:00',
  onBlocked,
  onClose,
  toast,
}) {
  const [date, setDate] = useState(initialDate || new Date().toISOString().slice(0, 10))
  const [deviceId, setDeviceId] = useState(initialDeviceId)
  const [startTime, setStartTime] = useState(initialTime)
  const [durationMinutes, setDurationMinutes] = useState(60)
  const [reason, setReason] = useState(SOLAR_BLOCK_REASONS[0])
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async e => {
    e?.preventDefault()
    if (!coachId || !date || !startTime) {
      setErrorMsg('تاریخ و ساعت شروع تعطیلی الزامی است.')
      return
    }
    setSubmitting(true)
    setErrorMsg('')
    try {
      const res = await api('/api/coach/solar/block', {
        method: 'POST',
        body: JSON.stringify({ coachId, date, deviceId, startTime, durationMinutes, reason }),
      })
      if (res?.ok) {
        toast?.(`تعطیلی دستگاه در ${n(startTime)} ثبت شد.`)
        onBlocked?.(res.block)
        onClose?.()
      } else {
        setErrorMsg(res?.error || 'خطا در ثبت تعطیلی دستگاه')
      }
    } catch (err) {
      setErrorMsg(err.message || 'خطا در برقراری ارتباط با سرور')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <SheetShell
      title="ثبت تعطیلی یا سرویس دستگاه"
      subtitle="بازهای که نباید در آن نوبت ثبت شود"
      icon="wrench"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-right" dir="rtl">
        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-[11.5px] font-bold text-rose-600 dark:text-rose-400">
            <Icon name="alertTriangle" size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">دستگاه</label>
          <div className="grid grid-cols-2 gap-2">
            {SOLAR_DEVICES.map(dev => (
              <button
                key={dev.id}
                type="button"
                onClick={() => setDeviceId(dev.id)}
                className={`flex flex-col rounded-xl border p-2 text-right transition-all ${
                  deviceId === dev.id
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                }`}
              >
                <span className="text-[11.5px] font-black text-[var(--label)]">{dev.shortName}</span>
                <span className="mt-0.5 text-[9.5px] opacity-75">{dev.lamps}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">تاریخ</label>
            <PersianDateField
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-2 text-[11.5px] font-black text-[var(--label)] outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">ساعت شروع</label>
            <input
              type="time"
              value={startTime}
              onChange={e => setStartTime(e.target.value)}
              className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-2 text-[11.5px] font-black text-[var(--label)] outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">مدت تعطیلی (دقیقه)</label>
          <div className="flex flex-wrap gap-1.5">
            {DURATION_OPTIONS.map(min => (
              <button
                key={min}
                type="button"
                onClick={() => setDurationMinutes(min)}
                className={`min-h-9 min-w-14 rounded-xl border px-3 text-[11.5px] font-black transition-colors ${
                  durationMinutes === min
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
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">علت</label>
          <div className="flex flex-wrap gap-1.5">
            {SOLAR_BLOCK_REASONS.map(item => (
              <button
                key={item}
                type="button"
                onClick={() => setReason(item)}
                className={`min-h-9 rounded-xl border px-3 text-[11px] font-black transition-colors ${
                  reason === item
                    ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-400'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] py-2.5 text-[12px] font-bold text-[var(--label-2)]"
          >
            انصراف
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-2 flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-[12px] font-black text-stone-950 transition-transform active:scale-95 disabled:opacity-50"
          >
            <Icon name={submitting ? 'repeat' : 'check'} size={15} className={submitting ? 'animate-spin' : ''} />
            <span>{submitting ? 'در حال ثبت...' : 'ثبت تعطیلی دستگاه'}</span>
          </button>
        </div>
      </form>
    </SheetShell>
  )
}
