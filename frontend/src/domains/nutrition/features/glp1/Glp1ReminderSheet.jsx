import { useRef, useState } from 'react'
import { WheelColumn } from '@shared/ui/DurationWheel.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { isoOf, toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { MOBILE, ensureNotifyPermission } from '@app/lib/mobile.js'
import { glp1SlotDate } from '../../lib/glp1/glp1-schedule.js'

export const REMINDER_DAYS = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه']
const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5]
const pad = value => String(value).padStart(2, '0')

function computeNextScheduleStart(dayOfWeek, time) {
  const now = new Date()
  const target = new Date(now)
  const diff = (dayOfWeek - now.getDay() + 7) % 7
  target.setDate(now.getDate() + diff)
  return `${isoOf(target)}T${time}`
}

export default function Glp1ReminderSheet({ protocol, weekly, onSave, close }) {
  const start = glp1SlotDate(protocol.scheduleStart)
  const [enabled, setEnabled] = useState(Boolean(protocol.reminderEnabled))
  const [day, setDay] = useState(protocol.reminderDay ?? start?.getDay() ?? 2)
  const [hour, setHour] = useState(Number(protocol.reminderTime?.slice(0, 2) ?? start?.getHours() ?? 9))
  const [minute, setMinute] = useState(Number(protocol.reminderTime?.slice(3) ?? start?.getMinutes() ?? 0))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const hourRow = useRef(null)
  const minuteRow = useRef(null)

  const save = async () => {
    const time = `${pad(hourRow.current?.() ?? hour)}:${pad(minuteRow.current?.() ?? minute)}`
    if (enabled && MOBILE && !protocol.reminderEnabled) {
      setSaving(true)
      const allowed = await ensureNotifyPermission().catch(() => false)
      setSaving(false)
      if (!allowed) {
        setError('برای فعال‌کردن یادآور، اجازهٔ اعلان را در تنظیمات گوشی بدهید.')
        return
      }
    }
    const nextScheduleStart = start
      ? protocol.scheduleStart
      : computeNextScheduleStart(weekly ? day : new Date().getDay(), time)

    onSave({
      reminderEnabled: enabled,
      reminderDay: weekly ? day : null,
      reminderTime: time,
      scheduleStart: nextScheduleStart,
    })
    close()
  }

  return (
    <div dir="rtl" className="space-y-5 p-4 sm:p-5">
      <header className="flex items-center justify-between border-b border-(--sep) pb-3">
        <h2 className="m-0 text-base font-black text-(--label)">یادآور</h2>
        <button
          type="button"
          onClick={close}
          aria-label="بستن"
          className="flex size-9 items-center justify-center rounded-xl text-blue-700 hover:bg-blue-500/10 dark:text-blue-300"
        >
          <Icon name="chevronDown" size={18} />
        </button>
      </header>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => { setEnabled(!enabled); setError('') }}
        className="flex min-h-14 w-full items-center justify-between rounded-2xl bg-(--surface-2) px-4 text-sm font-bold text-(--label)"
      >
        <span>یادآور درمان</span>
        <span
          aria-hidden="true"
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
            enabled ? 'bg-blue-600' : 'bg-black/15 dark:bg-white/20'
          }`}
        >
          <span
            className={`absolute top-1 size-5 rounded-full bg-white shadow-xs transition-all ${
              enabled ? 'right-1' : 'right-6'
            }`}
          />
        </span>
      </button>

      {weekly && (
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-2.5 text-sm font-black text-(--label)">انتخاب روز</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {WEEK_ORDER.map(value => {
              const selected = day === value
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setDay(value)}
                  className={`min-h-12 rounded-2xl border px-3 text-sm transition-colors ${
                    selected
                      ? 'border-blue-600 bg-blue-500/10 font-black text-blue-700 dark:text-blue-300'
                      : 'border-(--sep) bg-(--surface-1) font-bold text-(--label-2) hover:border-blue-500/40'
                  }`}
                >
                  {REMINDER_DAYS[value]}
                </button>
              )
            })}
          </div>
        </fieldset>
      )}

      <div>
        <h3 className="m-0 mb-2 text-sm font-black text-(--label)">انتخاب زمان</h3>
        <div className="dw time-wheel" data-nodrag="" dir="ltr">
          <span className="dw-band" aria-hidden="true" />
          <span className="time-wheel-colon" aria-hidden="true">:</span>
          <WheelColumn count={24} index={hour} onPick={setHour} label="ساعت" format={value => fa(pad(value))} step={1} rowRef={hourRow} />
          <WheelColumn count={60} index={minute} onPick={setMinute} label="دقیقه" format={value => fa(pad(value))} step={1} rowRef={minuteRow} />
        </div>
      </div>

      {error && <p role="alert" className="m-0 text-xs text-red-600">{error}</p>}

      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          onClick={close}
          disabled={saving}
          aria-label="بازگشت"
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-(--sep) bg-(--surface-2) text-(--label) transition-colors hover:bg-(--surface-3)"
        >
          <Icon name="arrowRight" size={18} />
        </button>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="min-h-12 flex-1 rounded-2xl bg-blue-700 px-4 text-sm font-black text-white shadow-sm transition-colors hover:bg-blue-800 disabled:opacity-50"
        >
          ذخیره
        </button>
      </div>
    </div>
  )
}
