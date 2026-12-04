import { useState } from 'react'
import { createPortal } from 'react-dom'
import { todayISO } from '@shared/lib/i18n/format.js'
import { formatJalaliNumeric, isFaLang } from '@shared/lib/i18n/persian-date.js'
import CalendarMonthModal from '../CalendarMonthModal.jsx'
import Icon from '../Icon.jsx'

export default function PersianDateField({ value = '', onChange, withTime = false, clearable = false, min, max, required, className, style, 'aria-label': label }) {
  const [open, setOpen] = useState(false)
  const [date, time = ''] = (value || '').split('T')
  const [draftDate, setDraftDate] = useState('')
  const isFa = isFaLang()
  const title = label || (isFa ? 'انتخاب تاریخ شمسی' : 'Choose Persian date')
  const dateValue = date || draftDate
  const emit = next => onChange({ target: { value: next } })

  return (
    <span className="inline-flex max-w-full flex-wrap items-center gap-2">
      <button type="button" className={className} style={style} aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        <Icon name="calendar" size={16} />
        {' '}{dateValue ? formatJalaliNumeric(dateValue) : title}
      </button>
      {withTime && (
        <input type="time" dir="ltr" className={className} style={style} required={required}
          aria-label={isFa ? 'ساعت' : 'Time'} value={time}
          onChange={event => {
            const day = dateValue || todayISO()
            const nextTime = event.target.value
            setDraftDate(nextTime ? '' : day)
            emit(nextTime ? `${day}T${nextTime}` : '')
          }} />
      )}
      {clearable && dateValue && (
        <button type="button" className="min-h-11 px-2 text-xs" onClick={() => { setDraftDate(''); emit('') }}>
          {isFa ? 'پاک کردن' : 'Clear'}
        </button>
      )}
      {open && createPortal(
        <CalendarMonthModal isOpen forcePersian dateOnly tone="blue" title={title} minIso={min?.slice(0, 10)} maxIso={max?.slice(0, 10)}
          selectedIso={dateValue} onClose={() => setOpen(false)}
          onSelectIso={day => {
            setDraftDate(withTime && !time ? day : '')
            if (!withTime || time) emit(withTime ? `${day}T${time}` : day)
          }} />,
        document.body
      )}
    </span>
  )
}
