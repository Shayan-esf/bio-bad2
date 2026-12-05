import { useId, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { FASTING_PROTOCOLS, formatClock, protocolById } from '@domains/nutrition/lib/fasting/fasting.js'
import { fastingDay } from '@domains/nutrition/lib/fasting/fasting-plan.js'
import { formatJalaliNumeric, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CalendarMonthModal from '@shared/ui/CalendarMonthModal.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

const TIME_PRESETS = ['19:00', '20:00', '21:00', '22:00']
const MINUTE_JUMPS = [0, 15, 30, 45]

function addDaysIso(iso, delta) {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + delta)
  return fastingDay(d.getTime())
}

function parseTimeParts(timeStr) {
  const parts = (timeStr || '20:00').split(':').map(Number)
  const h = Number.isFinite(parts[0]) ? Math.max(0, Math.min(23, parts[0])) : 20
  const m = Number.isFinite(parts[1]) ? Math.max(0, Math.min(59, parts[1])) : 0
  return [h, m]
}

function periodLabel(hours, isFa) {
  if (hours >= 5 && hours < 12) return isFa ? 'صبح' : 'Morning'
  if (hours >= 12 && hours < 15) return isFa ? 'ظهر' : 'Noon'
  if (hours >= 15 && hours < 19) return isFa ? 'عصر' : 'Afternoon'
  if (hours >= 19 && hours < 24) return isFa ? 'شب' : 'Evening'
  return isFa ? 'بامداد' : 'Night'
}

export default function FastingPlanner({ isFa, now, sessions, protocolId, onSave, onStart }) {
  const today = fastingDay(now)
  const tomorrow = useMemo(() => addDaysIso(today, 1), [today])

  const [when, setWhen] = useState('')
  const [protocol, setProtocol] = useState(null)
  const [error, setError] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteDay, setDeleteDay] = useState(null)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [timeOpen, setTimeOpen] = useState(false)

  const protocolSelectId = useId()
  const timePanelId = useId()

  const dateFmt = useMemo(
    () => new Intl.DateTimeFormat(isFa ? 'fa-IR-u-ca-persian' : 'en', { weekday: 'short', month: 'short', day: 'numeric' }),
    [isFa],
  )
  const clockFmt = useMemo(
    () => new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
    [isFa],
  )

  const upcoming = sessions.filter(session => session.day >= today)
  const [selectedDay = '', selectedTime = ''] = when ? when.split('T') : ['', '']
  const [hours, minutes] = parseTimeParts(selectedTime || '20:00')
  const activeProtocolId = protocol || protocolId
  const activeProtocol = protocolById(activeProtocolId)

  const defaultFutureTimeForDay = day => {
    if (day !== today) return '20:00'
    const cur = new Date(now)
    const nextHour = cur.getHours() + 1
    if (nextHour <= 23) return `${String(nextHour).padStart(2, '0')}:00`
    return '23:55'
  }

  const setDayValue = nextDay => {
    const nextTime = selectedTime || defaultFutureTimeForDay(nextDay)
    setWhen(`${nextDay}T${nextTime}`)
    setError(false)
  }

  const setTimeValue = (nextH, nextM) => {
    const clampedH = Math.max(0, Math.min(23, nextH))
    const clampedM = Math.max(0, Math.min(59, nextM))
    const nextTime = `${String(clampedH).padStart(2, '0')}:${String(clampedM).padStart(2, '0')}`
    const day = selectedDay || tomorrow
    setWhen(`${day}T${nextTime}`)
    setError(false)
  }

  const previewInfo = useMemo(() => {
    if (!selectedDay || !selectedTime) return null
    const startMs = new Date(`${selectedDay}T${selectedTime}`).getTime()
    if (!Number.isFinite(startMs) || startMs <= now) return null
    const endMs = startMs + activeProtocol.fastHours * 3600000
    return {
      startMs,
      endText: formatClock(endMs, { isFa, nowMs: startMs }).text,
      endDateText: dateFmt.format(endMs),
    }
  }, [selectedDay, selectedTime, now, activeProtocol.fastHours, isFa, dateFmt])

  function submit(event) {
    event.preventDefault()
    const [day, time] = when.split('T')
    const start = new Date(when).getTime()
    if (!day || !time || !Number.isFinite(start) || start <= Date.now() || (day !== editing && sessions.some(session => session.day === day))) {
      setError(true)
      return
    }
    onSave(day, { time, protocol: activeProtocolId })
    setWhen('')
    setEditing(null)
    setProtocol(null)
    setError(false)
    setTimeOpen(false)
  }

  const cancelEdit = () => {
    setEditing(null)
    setWhen('')
    setProtocol(null)
    setError(false)
    setTimeOpen(false)
  }

  const formattedSelectedDay = selectedDay
    ? (isFa ? formatJalaliNumeric(selectedDay) : dateFmt.format(new Date(`${selectedDay}T12:00:00`)))
    : ''

  const formattedSelectedTime = selectedTime
    ? (isFa ? toPersianDigits(selectedTime) : selectedTime)
    : ''

  return (
    <section className="card mb-4 rounded-2xl border border-black/5 bg-[var(--surface-1)] p-4 dark:border-white/5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="calendar" tone="blue" size="md" />
          <div className="min-w-0">
            <h2 className="m-0 text-sm font-black text-[var(--label)]">
              {isFa ? 'برنامه‌ریزی ناشتایی' : 'Fasting planner'}
            </h2>
            <p className="m-0 mt-0.5 text-xs text-[var(--label-2)]">
              {upcoming.length
                ? (isFa
                    ? `${toPersianDigits(upcoming.length)} برنامهٔ پیشِ رو ثبت شده است.`
                    : `${upcoming.length} upcoming fast${upcoming.length > 1 ? 's' : ''} scheduled.`)
                : (isFa
                    ? 'برای ناشتایی بعدی یک زمان و پروتکل انتخاب کن.'
                    : 'Pick a time and protocol for your next fast.')}
            </p>
          </div>
        </div>
        {editing && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-blue-500/12 px-2.5 py-1 text-[10.5px] font-bold text-blue-700 dark:text-blue-300">
            <Icon name="pencil" size={11} />
            {isFa ? 'ویرایش' : 'Editing'}
          </span>
        )}
      </div>

      {/* Upcoming planned sessions */}
      {upcoming.length > 0 && (
        <ul className="my-3.5 grid list-none gap-2.5 p-0">
          {upcoming.map(session => {
            const canEdit = session.status === 'pending' && session.start > now
            const sessionProto = protocolById(session.protocol)
            const endMs = session.start + sessionProto.fastHours * 3600000
            const isConfirmingDelete = deleteDay === session.day && canEdit
            const isBeingEdited = editing === session.day

            return (
              <li
                key={session.day}
                className={`rounded-2xl border p-3 text-xs transition-colors ${
                  isBeingEdited
                    ? 'border-blue-500/50 bg-blue-500/10'
                    : 'border-black/5 bg-[var(--surface-2)] dark:border-white/8'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <strong className="text-xs font-black text-[var(--label)]">
                        {dateFmt.format(session.start)} · <bdi dir="ltr">{clockFmt.format(session.start)}</bdi>
                      </strong>
                      <span className="rounded-full bg-blue-500/12 px-2 py-0.5 text-[10px] font-black text-blue-700 dark:text-blue-300">
                        {isFa ? sessionProto.labelFa : session.protocol.replace('_', ':')}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-[var(--label-2)]">
                      <Icon name="timer" size={12} className="shrink-0 text-blue-500" />
                      <span>
                        {isFa ? 'پایان فست:' : 'Ends:'}{' '}
                        <strong className="font-bold text-[var(--label)]">
                          {formatClock(endMs, { isFa, nowMs: session.start }).text}
                        </strong>
                      </span>
                    </div>
                  </div>
                  {session.day === today && session.status === 'pending' && onStart && (
                    <button
                      type="button"
                      className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-blue-700 px-3 text-[11px] font-black text-white transition-colors hover:bg-blue-600 active:scale-[0.98]"
                      onClick={() => onStart(session.protocol)}
                    >
                      <Icon name="play" size={11} />
                      <span>{isFa ? 'شروع این ناشتایی' : 'Start this fast'}</span>
                    </button>
                  )}
                </div>

                {canEdit && !isConfirmingDelete && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-black/5 pt-2.5 dark:border-white/8">
                    <button
                      type="button"
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-blue-500/10 px-2.5 text-[11px] font-bold text-blue-700 transition-colors hover:bg-blue-500/18 dark:text-blue-300"
                      onClick={() => {
                        setEditing(session.day)
                        setWhen(`${session.day}T${session.time}`)
                        setProtocol(session.protocol)
                        setError(false)
                        setTimeOpen(true)
                      }}
                    >
                      <Icon name="pencil" size={12} />
                      {isFa ? 'ویرایش' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-black/[0.04] px-2.5 text-[11px] font-bold text-[var(--label-2)] transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:bg-white/[0.06] dark:hover:text-rose-400"
                      onClick={() => setDeleteDay(session.day)}
                    >
                      <Icon name="trash" size={12} />
                      {isFa ? 'لغو برنامه' : 'Cancel plan'}
                    </button>
                  </div>
                )}

                {isConfirmingDelete && (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-2.5">
                    <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                      {isFa ? 'این برنامه حذف شود؟' : 'Remove this planned fast?'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        className="min-h-9 cursor-pointer rounded-lg bg-rose-600 px-3 text-[11px] font-black text-white transition-colors hover:bg-rose-500"
                        onClick={() => {
                          onSave(session.day, null)
                          setDeleteDay(null)
                          if (editing === session.day) cancelEdit()
                        }}
                      >
                        {isFa ? 'تأیید لغو' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        className="min-h-9 cursor-pointer rounded-lg bg-[var(--surface-1)] px-3 text-[11px] font-bold text-[var(--label-2)]"
                        onClick={() => setDeleteDay(null)}
                      >
                        {isFa ? 'بازگشت' : 'Back'}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {/* Planner Form */}
      <form className="mt-3.5 grid gap-3" onSubmit={submit}>
        {/* Quick day shortcuts (hidden when editing a locked date) */}
        {!editing && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[var(--label-3)]">
              {isFa ? 'انتخاب سریع:' : 'Quick day:'}
            </span>
            {[
              { iso: today, label: isFa ? 'امروز' : 'Today' },
              { iso: tomorrow, label: isFa ? 'فردا' : 'Tomorrow' },
            ].map(chip => {
              const active = selectedDay === chip.iso
              return (
                <button
                  key={chip.iso}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDayValue(chip.iso)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold transition-colors ${
                    active
                      ? 'border-blue-500/60 bg-blue-500/12 text-blue-700 dark:text-blue-300'
                      : 'border-black/6 bg-[var(--surface-2)] text-[var(--label-2)] hover:border-blue-500/35 dark:border-white/8'
                  }`}
                >
                  {chip.label}
                </button>
              )
            })}
          </div>
        )}

        {/* Date & Time Trigger Row */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {/* Date Picker Trigger */}
          <div className="grid gap-1">
            <span className="text-[11px] font-bold text-[var(--label-2)]">
              {isFa ? 'تاریخ شروع' : 'Start date'}
            </span>
            <button
              type="button"
              disabled={Boolean(editing)}
              aria-label={isFa ? 'تاریخ شروع ناشتایی' : 'Fasting start date'}
              aria-haspopup="dialog"
              aria-expanded={calendarOpen}
              onClick={() => setCalendarOpen(true)}
              className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                editing
                  ? 'cursor-not-allowed border-black/5 bg-[var(--surface-2)] opacity-75 dark:border-white/8'
                  : calendarOpen
                    ? 'cursor-pointer border-blue-500 bg-[var(--surface-2)] ring-3 ring-blue-500/15'
                    : 'cursor-pointer border-black/8 bg-[var(--surface-2)] hover:border-blue-500/40 dark:border-white/10'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-400">
                  <Icon name="calendar" size={14} />
                </span>
                <span className={`truncate tabular-nums ${formattedSelectedDay ? 'text-[var(--label)]' : 'text-[var(--label-3)]'}`}>
                  {formattedSelectedDay || (isFa ? 'انتخاب تاریخ' : 'Pick a date')}
                </span>
              </span>
              {!editing && <Icon name="chevronDown" size={13} className="shrink-0 text-[var(--label-3)]" />}
            </button>
          </div>

          {/* Expandable Time Picker Trigger */}
          <div className="grid gap-1">
            <span className="text-[11px] font-bold text-[var(--label-2)]">
              {isFa ? 'ساعت شروع' : 'Start time'}
            </span>
            <button
              type="button"
              aria-label={isFa ? 'ساعت شروع ناشتایی' : 'Fasting start time'}
              aria-expanded={timeOpen}
              aria-controls={timePanelId}
              onClick={() => setTimeOpen(prev => !prev)}
              className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                timeOpen
                  ? 'border-blue-500 bg-[var(--surface-2)] ring-3 ring-blue-500/15'
                  : 'border-black/8 bg-[var(--surface-2)] hover:border-blue-500/40 dark:border-white/10'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-blue-500/12 text-blue-600 dark:text-blue-400">
                  <Icon name="clock" size={14} />
                </span>
                {formattedSelectedTime ? (
                  <span className="flex items-center gap-1.5">
                    <bdi dir="ltr" className="text-sm font-black tabular-nums text-[var(--label)]">
                      {formattedSelectedTime}
                    </bdi>
                    <span className="rounded-md bg-blue-500/12 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                      {periodLabel(hours, isFa)}
                    </span>
                  </span>
                ) : (
                  <span className="truncate text-[var(--label-3)]">
                    {isFa ? 'انتخاب ساعت' : 'Pick a time'}
                  </span>
                )}
              </span>
              <Icon
                name="chevronDown"
                size={13}
                className={`shrink-0 transition-transform duration-200 ${timeOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : 'text-[var(--label-3)]'}`}
              />
            </button>
          </div>
        </div>

        {/* Inline Expandable 24-Hour Time Picker Panel */}
        <div
          id={timePanelId}
          data-open={timeOpen}
          inert={!timeOpen}
          className="fasting-expandable"
        >
          <div className="rounded-2xl border border-blue-500/20 bg-[var(--surface-2)] p-3">
            {/* Common fasting start times */}
            <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[10.5px] font-bold text-[var(--label-3)]">
                {isFa ? 'ساعت‌های رایج:' : 'Common times:'}
              </span>
              {TIME_PRESETS.map(preset => {
                const [ph, pm] = parseTimeParts(preset)
                const active = selectedTime === preset
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTimeValue(ph, pm)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-bold tabular-nums transition-colors ${
                      active
                        ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                        : 'border-black/6 bg-[var(--surface-1)] text-[var(--label)] hover:border-blue-500/40 dark:border-white/8'
                    }`}
                  >
                    {isFa ? toPersianDigits(preset) : preset}
                  </button>
                )
              })}
            </div>

            {/* 24-Hour Steppers (always LTR so HH : MM reads naturally) */}
            <div
              dir="ltr"
              className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl border border-black/6 bg-[var(--surface-1)] p-2.5 dark:border-white/8"
            >
              {/* Hours */}
              <div className="text-center">
                <div className="mb-1 text-[10px] font-bold text-[var(--label-3)]">
                  {isFa ? 'ساعت' : 'Hour'}
                </div>
                <div className="flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    aria-label={isFa ? 'کاهش ساعت' : 'Decrease hour'}
                    onClick={() => setTimeValue(hours === 0 ? 23 : hours - 1, minutes)}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-black/8 bg-[var(--surface-2)] text-sm font-black text-[var(--label)] transition-colors hover:border-blue-500/40 active:scale-95 dark:border-white/10"
                  >
                    −
                  </button>
                  <span className="min-w-9 text-center text-lg font-black tabular-nums text-blue-600 dark:text-blue-400">
                    {isFa ? toPersianDigits(String(hours).padStart(2, '0')) : String(hours).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    aria-label={isFa ? 'افزایش ساعت' : 'Increase hour'}
                    onClick={() => setTimeValue(hours === 23 ? 0 : hours + 1, minutes)}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-black/8 bg-[var(--surface-2)] text-sm font-black text-[var(--label)] transition-colors hover:border-blue-500/40 active:scale-95 dark:border-white/10"
                  >
                    +
                  </button>
                </div>
              </div>

              <span className="pt-4 text-lg font-black text-blue-600 dark:text-blue-400">:</span>

              {/* Minutes */}
              <div className="text-center">
                <div className="mb-1 text-[10px] font-bold text-[var(--label-3)]">
                  {isFa ? 'دقیقه' : 'Min'}
                </div>
                <div className="flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    aria-label={isFa ? 'کاهش دقیقه' : 'Decrease minute'}
                    onClick={() => {
                      const rounded = Math.floor(minutes / 5) * 5
                      setTimeValue(hours, rounded <= 0 ? 55 : rounded - 5)
                    }}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-black/8 bg-[var(--surface-2)] text-sm font-black text-[var(--label)] transition-colors hover:border-blue-500/40 active:scale-95 dark:border-white/10"
                  >
                    −
                  </button>
                  <span className="min-w-9 text-center text-lg font-black tabular-nums text-blue-600 dark:text-blue-400">
                    {isFa ? toPersianDigits(String(minutes).padStart(2, '0')) : String(minutes).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    aria-label={isFa ? 'افزایش دقیقه' : 'Increase minute'}
                    onClick={() => {
                      const rounded = Math.floor(minutes / 5) * 5
                      setTimeValue(hours, rounded >= 55 ? 0 : rounded + 5)
                    }}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-black/8 bg-[var(--surface-2)] text-sm font-black text-[var(--label)] transition-colors hover:border-blue-500/40 active:scale-95 dark:border-white/10"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Quick minute jumps + confirm */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {MINUTE_JUMPS.map(m => {
                  const active = selectedTime && minutes === m
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTimeValue(hours, m)}
                      className={`cursor-pointer rounded-lg border px-2 py-1 text-[10.5px] font-bold tabular-nums transition-colors ${
                        active
                          ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                          : 'border-black/6 bg-[var(--surface-1)] text-[var(--label-2)] hover:border-blue-500/40 dark:border-white/8'
                      }`}
                    >
                      :{isFa ? toPersianDigits(String(m).padStart(2, '0')) : String(m).padStart(2, '0')}
                    </button>
                  )
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!selectedTime) setTimeValue(hours, minutes)
                  setTimeOpen(false)
                }}
                className="cursor-pointer rounded-lg bg-blue-700 px-3 py-1.5 text-[11px] font-black text-white transition-colors hover:bg-blue-600"
              >
                {isFa ? 'تأیید ساعت' : 'Done'}
              </button>
            </div>
          </div>
        </div>

        {/* Branded Protocol Dropdown */}
        <div className="grid gap-1">
          <label htmlFor={protocolSelectId} className="text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'پروتکل برنامه' : 'Planned protocol'}
          </label>
          <select
            id={protocolSelectId}
            name="protocol"
            value={activeProtocolId}
            onChange={event => setProtocol(event.target.value)}
            className="fasting-select"
          >
            {FASTING_PROTOCOLS.map(item => (
              <option key={item.id} value={item.id}>
                {isFa ? `${item.labelFa} — ${item.descFa}` : `${item.fastHours}:${item.eatHours} — ${item.fastHours}h fast / ${item.eatHours}h eat`}
              </option>
            ))}
          </select>
        </div>

        {/* Live End-Time Preview */}
        {previewInfo && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-blue-500/20 bg-blue-500/[0.08] px-3 py-2 text-[11px]">
            <span className="flex items-center gap-1.5 font-bold text-[var(--label-2)]">
              <Icon name="timer" size={13} className="shrink-0 text-blue-600 dark:text-blue-400" />
              {isFa ? 'پایان ناشتایی پیش‌بینی‌شده' : 'Estimated fast end'}
            </span>
            <strong className="font-black tabular-nums text-blue-700 dark:text-blue-300">
              {previewInfo.endText}
            </strong>
          </div>
        )}

        {/* Validation Error */}
        {error && (
          <p
            role="alert"
            className="m-0 flex items-center gap-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-300"
          >
            <Icon name="alertCircle" size={14} className="shrink-0" />
            <span>
              {isFa ? 'زمانی در آینده انتخاب کن. هر روز یک برنامه دارد.' : 'Choose a future time. Each day can have one plan.'}
            </span>
          </p>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="submit"
            className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-3 text-xs font-black text-white shadow-sm transition-all hover:bg-blue-600 active:scale-[0.98]"
          >
            <Icon name={editing ? 'check' : 'plus'} size={14} />
            <span>
              {editing
                ? (isFa ? 'ذخیره تغییرات' : 'Save changes')
                : (isFa ? 'افزودن به برنامه' : 'Add to plan')}
            </span>
          </button>
          {editing && (
            <button
              type="button"
              onClick={cancelEdit}
              className="min-h-11 cursor-pointer rounded-xl border border-black/8 bg-[var(--surface-2)] px-3.5 text-xs font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)] dark:border-white/10"
            >
              {isFa ? 'انصراف' : 'Cancel'}
            </button>
          )}
        </div>
      </form>

      {/* Persian Calendar Modal */}
      {calendarOpen && createPortal(
        <CalendarMonthModal
          isOpen
          forcePersian={isFa}
          dateOnly
          tone="blue"
          title={isFa ? 'تاریخ شروع ناشتایی' : 'Fasting start date'}
          minIso={editing || today}
          maxIso={editing || undefined}
          selectedIso={selectedDay}
          onClose={() => setCalendarOpen(false)}
          onSelectIso={day => setDayValue(day)}
        />,
        document.body,
      )}
    </section>
  )
}
