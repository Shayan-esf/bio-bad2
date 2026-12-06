import { useState } from 'react'
import { createPortal } from 'react-dom'
import { todayISO } from '@shared/lib/i18n/format.js'
import { formatJalaliNumeric, isFaLang, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CalendarMonthModal from '../CalendarMonthModal.jsx'
import Icon from '../Icon.jsx'
import { timeSheet } from './TimePicker24Wheel.jsx'

function nowTimeHHmm() {
  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

export default function PersianDateField({
  value = '',
  onChange,
  withTime = false,
  clearable = false,
  min,
  max,
  required,
  className = '',
  style,
  'aria-label': label,
}) {
  const [open, setOpen] = useState(false)
  const [date, time = ''] = (value || '').split('T')
  const [draftDate, setDraftDate] = useState('')
  const isFa = isFaLang()
  const title = label || (isFa ? 'انتخاب تاریخ شمسی' : 'Choose Persian date')
  const dateValue = date || draftDate
  const emit = next => onChange({ target: { value: next } })

  const openTimeModal = (targetDay = dateValue) => {
    timeSheet({
      title: isFa ? 'انتخاب ساعت' : 'Choose time',
      value: time || nowTimeHHmm(),
      isFa,
      onDone: nextTime => {
        const day = targetDay || todayISO()
        setDraftDate('')
        emit(`${day}T${nextTime}`)
      },
    })
  }

  const fieldBtnClass = [
    'inline-flex min-h-11 min-w-0 cursor-pointer items-center justify-center gap-2 text-xs font-bold transition-colors active:scale-[0.99]',
    withTime ? 'flex-1 basis-[9.5rem]' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span
      className={
        withTime
          ? 'flex w-full min-w-0 flex-wrap items-center gap-2'
          : 'inline-flex max-w-full flex-wrap items-center gap-2'
      }
    >
      <button
        type="button"
        className={fieldBtnClass}
        style={style}
        aria-label={label}
        aria-required={required || undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Icon name="calendar" size={16} className="shrink-0 opacity-80" />
        <span className="truncate">
          {dateValue ? formatJalaliNumeric(dateValue) : title}
        </span>
      </button>

      {withTime && (
        <button
          type="button"
          className={fieldBtnClass}
          style={style}
          aria-label={isFa ? 'ساعت' : 'Time'}
          aria-required={required || undefined}
          aria-haspopup="dialog"
          onClick={() => openTimeModal(dateValue)}
        >
          <Icon name="clock" size={15} className="shrink-0 opacity-80" />
          <span className="tabular-nums" dir="ltr">
            {time
              ? (isFa ? toPersianDigits(time) : time)
              : (isFa ? 'انتخاب ساعت' : 'Choose time')}
          </span>
        </button>
      )}

      {clearable && (dateValue || time) && (
        <button
          type="button"
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg px-2.5 text-xs font-semibold text-[var(--label-2)] hover:text-[var(--label)]"
          onClick={() => {
            setDraftDate('')
            emit('')
          }}
        >
          {isFa ? 'پاک کردن' : 'Clear'}
        </button>
      )}

      {open && createPortal(
        <CalendarMonthModal
          isOpen
          forcePersian
          dateOnly
          tone="blue"
          title={title}
          minIso={min?.slice(0, 10)}
          maxIso={max?.slice(0, 10)}
          selectedIso={dateValue}
          onClose={() => setOpen(false)}
          onSelectIso={day => {
            if (withTime && !time) {
              setDraftDate(day)
              setTimeout(() => openTimeModal(day), 60)
            } else {
              setDraftDate('')
              emit(withTime ? `${day}T${time}` : day)
            }
          }}
        />,
        document.body
      )}
    </span>
  )
}
