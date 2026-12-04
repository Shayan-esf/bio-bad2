import { useRef, useState } from 'react'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { vibrate } from '@app/lib/sound.js'
import { useUI } from '@store/ui/useUI.js'
import { WheelColumn } from '../DurationWheel.jsx'
import { Button } from '../controls.jsx'

// A 24-hour clock picker: two scroll wheels (hour, minute) under the same highlight band the
// duration picker uses, plus a pair of number fields so the time can be typed as well as rolled.
// There is no AM/PM anywhere: the hour column runs 00..23.
const pad2 = n => String(n).padStart(2, '0')
const clamp = (n, max) => Math.max(0, Math.min(max, n))

const latinDigits = value => String(value ?? '')
  .replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
  .replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit))
  .replace(/[^\d]/g, '')

function parseTime(value) {
  const [rawHour, rawMinute] = String(value || '').split(':')
  const hour = Number(rawHour)
  const minute = Number(rawMinute)
  return [
    Number.isFinite(hour) ? clamp(hour, 23) : 0,
    Number.isFinite(minute) ? clamp(minute, 59) : 0,
  ]
}

function TimePicker24Sheet({ title, value, isFa = false, onDone, close }) {
  const [startHour, startMinute] = parseTime(value)
  const [hour, setHour] = useState(startHour)
  const [minute, setMinute] = useState(startMinute)
  const [hourText, setHourText] = useState(pad2(startHour))
  const [minuteText, setMinuteText] = useState(pad2(startMinute))
  const hourRow = useRef(null)
  const minuteRow = useRef(null)
  const t = (fa, en) => isFa ? fa : en
  const format = n => isFa ? toPersianDigits(pad2(n)) : pad2(n)
  const clock = `${pad2(hour)}:${pad2(minute)}`

  const type = (raw, max, setValue, setText) => {
    const digits = latinDigits(raw).slice(0, 2)
    setText(digits)
    if (digits !== '') setValue(clamp(Number(digits), max))
  }

  const done = () => {
    // Read the rows under the band, not the last settled pick: a flick followed straight by
    // Done must save the time the wheels are showing.
    const h = hourRow.current ? hourRow.current() : hour
    const m = minuteRow.current ? minuteRow.current() : minute
    close()
    onDone(`${pad2(h)}:${pad2(m)}`)
  }

  return (
    <div style={{ padding: 18, direction: isFa ? 'rtl' : 'ltr' }}>
      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
        {title || t('ساعت یادآوری', 'Reminder time')}
      </h3>
      <div className="muted small" style={{ marginTop: 4, marginBottom: 14 }}>
        {t('ساعت را با ستون‌ها انتخاب کنید یا عدد را تایپ کنید.', 'Roll the columns or type the numbers.')}
      </div>

      <div className="flex items-center justify-center gap-2" data-nodrag="" dir="ltr">
        <input
          aria-label={t('ساعت', 'Hour')}
          inputMode="numeric"
          maxLength={2}
          value={isFa ? toPersianDigits(hourText) : hourText}
          onChange={event => type(event.target.value, 23, setHour, setHourText)}
          onBlur={() => setHourText(pad2(hour))}
          className="min-h-12 w-20 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2 text-center text-2xl font-bold tabular-nums"
        />
        <span aria-hidden="true" className="text-2xl font-bold text-[var(--label-2)]">:</span>
        <input
          aria-label={t('دقیقه', 'Minute')}
          inputMode="numeric"
          maxLength={2}
          value={isFa ? toPersianDigits(minuteText) : minuteText}
          onChange={event => type(event.target.value, 59, setMinute, setMinuteText)}
          onBlur={() => setMinuteText(pad2(minute))}
          className="min-h-12 w-20 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2 text-center text-2xl font-bold tabular-nums"
        />
      </div>

      <div className="dw time-wheel" data-nodrag="" dir="ltr">
        <span className="dw-band" aria-hidden="true" />
        <span className="time-wheel-colon" aria-hidden="true">:</span>
        <WheelColumn
          count={24}
          index={hour}
          step={1}
          format={format}
          label={t('ساعت', 'Hour')}
          valueText={clock}
          rowRef={hourRow}
          onPick={next => { setHour(next); setHourText(pad2(next)); vibrate(4) }}
        />
        <WheelColumn
          count={60}
          index={minute}
          step={5}
          format={format}
          label={t('دقیقه', 'Minute')}
          valueText={clock}
          rowRef={minuteRow}
          onPick={next => { setMinute(next); setMinuteText(pad2(next)); vibrate(4) }}
        />
      </div>

      <Button variant="primary" onClick={done} className="w-full">
        {t('تایید', 'Done')}
      </Button>
    </div>
  )
}

/** Opens the 24-hour wheel in a bottom sheet; `onDone('HH:mm')` runs on Done. */
export function timeSheet({ title, value, isFa = false, onDone }) {
  return useUI.getState().openSheet(close =>
    <TimePicker24Sheet title={title} value={value} isFa={isFa} onDone={onDone} close={close} />)
}

export default TimePicker24Sheet
