import { useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { syncReminder } from '@app/lib/mobile.js'
import { useStore } from '@store/core/useStore.js'
import { useMediaUrl } from '@domains/media/index.js'
import { progressPhotosOf } from '@domains/stats/lib/progress-photos.js'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { NumberField } from '@shared/ui/controls.jsx'

const KG_TO_LB = 2.2046226218
const REMINDER_ID = 'weight-checkin'

export function WeightWeeklyInsight({ comparison, displayUnit, isFa }) {
  const { current, previous, recentCount, previousCount } = comparison
  const num = value => isFa ? toPersianDigits(fmtNum(value)) : fmtNum(value)
  const delta = Math.round(((current ?? 0) - (previous ?? 0)) * 10) / 10
  const enough = recentCount >= 2 && previousCount >= 2
  return (
    <div className="mt-3 rounded-xl bg-[var(--weight-tint)] p-3 text-xs">
      <strong>{isFa ? 'مقایسهٔ هفتگی' : 'Weekly comparison'}</strong>
      <p className="mb-1 mt-1">
        {!enough
          ? (isFa ? 'برای مقایسه، در هر بازه حداقل دو وزن ثبت کنید.' : 'Log at least two weights in each week to compare.')
          : delta === 0
            ? (isFa ? 'میانگین ۷ روز اخیر ثابت بوده است.' : 'The 7-day average stayed steady.')
            : (isFa
              ? `میانگین ۷ روز اخیر، ${num(Math.abs(delta))} ${displayUnit} ${delta < 0 ? 'کمتر' : 'بیشتر'} از ۷ روز قبل است.`
              : `The latest 7-day average is ${num(Math.abs(delta))} ${displayUnit} ${delta < 0 ? 'lower' : 'higher'} than the previous week.`)}
      </p>
      <span className="text-[var(--label-2)]">
        {isFa ? `این بازه ${num(recentCount)} ثبت · بازهٔ قبل ${num(previousCount)} ثبت`
          : `Current week: ${num(recentCount)} · Previous week: ${num(previousCount)}`}
      </span>
    </div>
  )
}

export function WeightGoalSummary({ first, current, target, unit, displayUnit, marginKg, onMarginChange, isFa }) {
  const factor = unit === 'lb' ? KG_TO_LB : 1
  const margin = Math.round((Number(marginKg) || 0) * factor * 10) / 10
  const lower = Math.max(0, target - margin)
  const upper = target + margin
  const gap = current == null || target == null ? null : Math.max(lower - current, current - upper, 0)
  const num = value => isFa ? toPersianDigits(fmtNum(value)) : fmtNum(value)
  return (
    <div className="mt-3 grid gap-3 text-xs">
      <dl className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--weight-tint)] p-3">
        {[
          [isFa ? 'شروع' : 'Start', first],
          [isFa ? 'میانگین ۷ روز' : '7-day average', current],
          [isFa ? 'فاصله تا هدف' : 'To target', gap],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-[var(--label-2)]">{label}</dt>
            <dd className="m-0 mt-1 font-bold">{value == null ? '—' : `${num(value)} ${displayUnit}`}</dd>
          </div>
        ))}
      </dl>
      {target != null && (
        <label className="flex items-center justify-between gap-2">
          <span>
            {isFa ? `بازهٔ حفظ وزن (± ${displayUnit})` : `Maintenance range (± ${displayUnit})`}
            {margin > 0 && <small className="mt-1 block">{num(lower)} – {num(upper)} {displayUnit}</small>}
          </span>
          <NumberField className="w-24" value={margin} min={0} max={Math.floor(target * 10 - 1) / 10} step={0.1}
            onChange={value => onMarginChange(Math.min(Math.max(0, Number(value) || 0), Math.max(0, target - 0.1)) / factor)} />
        </label>
      )}
    </div>
  )
}

function ComparePhoto({ photo, isFa }) {
  const media = useMediaUrl(photo.m)
  return media.url
    ? <img src={media.url} alt={isFa ? 'عکس پیشرفت' : 'Progress photo'} className="aspect-square w-full rounded-xl object-cover" loading="lazy" />
    : <p className="text-xs text-[var(--label-2)]">{media.status === 'loading' ? (isFa ? 'در حال دریافت عکس…' : 'Loading photo…') : isFa ? 'تصویر در دسترس نیست' : 'Photo unavailable'}</p>
}

export function WeightProgressComparison({ state, list, displayUnit, isFa, onOpenMeasurements }) {
  const photos = progressPhotosOf(state)
  const measurements = (state.measurements || []).filter(entry => Number(entry.waist) > 0)
  const dates = [...new Set([...list, ...measurements, ...photos].map(entry => entry.d).filter(Boolean))].sort()
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const before = dates.includes(start) ? start : dates[0]
  const after = dates.includes(end) ? end : dates.at(-1)
  const waistFactor = state.unit === 'lb' ? 1 / 2.54 : 1
  const waistUnit = state.unit === 'lb' ? (isFa ? 'اینچ' : 'in') : (isFa ? 'سانتی‌متر' : 'cm')
  const num = value => isFa ? toPersianDigits(fmtNum(value)) : fmtNum(value)
  const datesValid = before && after && before < after
  const metric = (entries, key, date, factor = 1) => {
    const value = Number(entries.find(entry => entry.d === date)?.[key])
    return value > 0 ? value * factor : null
  }
  const metrics = [
    [isFa ? 'وزن' : 'Weight', list, 'w', displayUnit, 1],
    [isFa ? 'دور کمر' : 'Waist', measurements, 'waist', waistUnit, waistFactor],
  ]
  return (
    <section className="card card-energy">
      <div className="weight-detail-heading">
        <CardIcon name="chartLine" tone="peach" size="md" />
        <div><h2>{isFa ? 'مقایسهٔ پیشرفت' : 'Compare progress'}</h2>
          <p>{isFa ? 'وزن، دور کمر و عکس در دو تاریخ' : 'Weight, waist, and photos on two dates'}</p></div>
      </div>
      <button type="button" className="weight-detail-secondary mt-3 text-xs" onClick={onOpenMeasurements}>
        {isFa ? 'اندازه‌گیری بدن' : 'Body measurements'}
      </button>
      {dates.length < 2 ? (
        <p className="mt-3 text-sm">{isFa ? 'برای مقایسه، در دو تاریخ وزن، اندازه یا عکس ثبت کنید.' : 'Log weight, a measurement, or a photo on two dates to compare.'}</p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[[before, setStart, isFa ? 'شروع' : 'Start'], [after, setEnd, isFa ? 'پایان' : 'End']].map(([value, setter, label]) => (
              <label key={label} className="grid min-w-0 gap-1 text-xs">{label}
                <select value={value} onChange={event => setter(event.target.value)}>
                  {dates.map(date => <option key={date} value={date}>{fmtDate(date, true)}</option>)}
                </select>
              </label>
            ))}
          </div>
          {datesValid ? (
            <>
              <div className="mt-3 grid grid-cols-4 gap-1 px-2 text-xs font-bold">
                <span>{isFa ? 'شاخص' : 'Metric'}</span>
                <span>{isFa ? 'شروع' : 'Start'}</span>
                <span>{isFa ? 'پایان' : 'End'}</span>
                <span>{isFa ? 'تغییر' : 'Change'}</span>
              </div>
              <dl className="my-2 grid gap-2 text-xs">
                {metrics.map(([label, entries, key, unitLabel, factor]) => {
                  const a = metric(entries, key, before, factor)
                  const b = metric(entries, key, after, factor)
                  const delta = a != null && b != null ? Math.round((b - a) * 10) / 10 : null
                  return <div key={key} className="grid grid-cols-4 gap-1 rounded-xl bg-[var(--weight-tint)] p-2">
                    <dt>{label} ({unitLabel})</dt>
                    <dd className="m-0">{a == null ? '—' : num(a)}</dd>
                    <dd className="m-0">{b == null ? '—' : num(b)}</dd>
                    <dd className="m-0 font-bold"><bdi>{delta == null ? '—' : (delta > 0 ? '+' : '') + num(delta)}</bdi></dd>
                  </div>
                })}
              </dl>
              <div className="grid grid-cols-2 gap-2">
                {[before, after].map(date => {
                  const photo = photos.find(entry => entry.d === date)
                  return <div key={date}><p className="mb-1 text-xs">{fmtDate(date)}</p>
                    {photo ? <ComparePhoto photo={photo} isFa={isFa} /> : <p className="text-xs">{isFa ? 'عکسی ثبت نشده' : 'No photo logged'}</p>}
                  </div>
                })}
              </div>
            </>
          ) : <p role="status" className="mt-2 text-xs">{isFa ? 'تاریخ شروع باید قبل از پایان باشد.' : 'Start must be before the end date.'}</p>}
        </>
      )}
    </section>
  )
}

export function WeightReminder({ reminder, update, isFa }) {
  const [open, setOpen] = useState(false)
  const [time, setTime] = useState(reminder?.time || '08:00')
  const [days, setDays] = useState(reminder?.days || [6, 1, 3])
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const native = Capacitor.isNativePlatform()
  const labels = isFa ? ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه']
    : ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri']

  async function save(on) {
    if (saving || (on && (!native || !days.length || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)))) return
    setSaving(true)
    const previous = useStore.getState().S.customReminders?.find(item => item.id === REMINDER_ID)
    const item = { id: REMINDER_ID, on, days, time, title: isFa ? 'یادآور وزن‌کشی' : 'Weigh-in reminder',
      note: isFa ? 'وزن خود را در بیوپاد ثبت کنید.' : 'Log your weight in BioPad.' }
    const replace = (state, entry) => {
      state.customReminders = (state.customReminders || []).filter(row => row.id !== REMINDER_ID)
      if (entry) state.customReminders.push(entry)
    }
    const state = useStore.getState().S
    const draft = { ...state }
    replace(draft, item)
    if (!on) update(saved => replace(saved, item))
    const scheduled = await syncReminder(draft, on)
    const ok = !on || scheduled
    if (on && ok) update(saved => replace(saved, item))
    if (!ok) await syncReminder(useStore.getState().S)
    setStatus(ok ? (on ? (isFa ? 'یادآور ذخیره شد.' : 'Reminder saved.') : (isFa ? 'یادآور خاموش شد.' : 'Reminder disabled.'))
      : (isFa ? 'تنظیم یادآور انجام نشد. مجوز اعلان را بررسی کنید.' : 'Could not schedule the reminder. Check notification permissions.'))
    if (!ok && previous) { setTime(previous.time); setDays(previous.days) }
    setSaving(false)
  }

  return (
    <div className="mt-2 text-xs">
      <button type="button" className="weight-detail-secondary w-full" aria-expanded={open} onClick={() => setOpen(value => !value)}>
        {isFa ? 'یادآور وزن‌کشی' : 'Weigh-in reminder'}
        {reminder?.on && (isFa ? ' · فعال' : ' · On')}
      </button>
      {open && (native ? (
        <div className="mt-2 grid gap-2">
          <label className="flex items-center justify-between gap-2">
            {isFa ? 'ساعت یادآور' : 'Reminder time'}
            <input type="time" value={time} onChange={event => setTime(event.target.value)} />
          </label>
          <div className="flex flex-wrap gap-1" role="group" aria-label={isFa ? 'روزهای یادآور' : 'Reminder days'}>
            {labels.map((label, index) => {
              const day = (index + 6) % 7
              return <button type="button" key={day} aria-pressed={days.includes(day)}
                className="weight-detail-secondary aria-pressed:bg-[var(--weight-tint)]"
                onClick={() => setDays(current => current.includes(day) ? current.filter(value => value !== day) : [...current, day])}>{label}</button>
            })}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="weight-detail-secondary" disabled={saving || !days.length || !time} onClick={() => save(true)}>{isFa ? 'ذخیرهٔ یادآور' : 'Save reminder'}</button>
            {reminder?.on && <button type="button" className="weight-detail-secondary" disabled={saving} onClick={() => save(false)}>{isFa ? 'خاموش کردن' : 'Disable'}</button>}
          </div>
          {status && <p role="status" className="m-0">{status}</p>}
        </div>
      ) : <p>{isFa ? 'برای دریافت اعلان وزن‌کشی، یادآور را در اپ موبایل تنظیم کنید.' : 'Set up weigh-in notifications in the mobile app.'}</p>)}
    </div>
  )
}

