import { useState } from 'react'
import { FASTING_PROTOCOLS, protocolById } from '@domains/nutrition/lib/fasting/fasting.js'
import { fastingDay } from '@domains/nutrition/lib/fasting/fasting-plan.js'
import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function FastingPlanner({ isFa, now, sessions, protocolId, onSave, onStart }) {
  const today = fastingDay(now)
  const [when, setWhen] = useState('')
  const [protocol, setProtocol] = useState(null)
  const [error, setError] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteDay, setDeleteDay] = useState(null)
  const date = new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en', { weekday: 'short', month: 'short', day: 'numeric' })
  const clock = new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  const upcoming = sessions.filter(session => session.day >= today)

  function submit(event) {
    event.preventDefault()
    const [day, time] = when.split('T')
    const start = new Date(when).getTime()
    if (!Number.isFinite(start) || start <= Date.now() || (day !== editing && sessions.some(session => session.day === day))) {
      setError(true)
      return
    }
    onSave(day, { time, protocol: protocol || protocolId })
    setWhen('')
    setEditing(null)
    setProtocol(null)
    setError(false)
  }

  return (
    <section className="card mb-4 p-4">
      <div className="flex items-center gap-2">
        <CardIcon name="calendar" tone="blue" size="sm" />
        <h2 className="m-0 text-sm font-black">{isFa ? 'برنامه‌ریزی ناشتایی' : 'Fasting planner'}</h2>
      </div>
      {upcoming.length ? (
        <ul className="my-3 grid list-none gap-2 p-0">
          {upcoming.map(session => {
            const canEdit = session.status === 'pending' && session.start > now
            return (
              <li key={session.day} className="rounded-xl bg-blue-500/10 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong>{date.format(session.start)} · <bdi>{clock.format(session.start)}</bdi></strong>
                    <div className="mt-1 text-[var(--label-2)]">{isFa ? protocolById(session.protocol).labelFa : session.protocol.replace('_', ':')}</div>
                  </div>
                  {session.day === today && session.status === 'pending' && onStart && (
                    <button type="button" className="min-h-11 rounded-lg bg-blue-700 px-3 font-bold text-white" onClick={() => onStart(session.protocol)}>
                      {isFa ? 'شروع این ناشتایی' : 'Start this fast'}
                    </button>
                  )}
                </div>
                {canEdit && (
                  <div className="mt-1 flex flex-wrap gap-3 text-blue-700 dark:text-blue-300">
                    <button type="button" className="min-h-11" onClick={() => { setEditing(session.day); setWhen(session.day + 'T' + session.time); setProtocol(session.protocol); setError(false) }}>
                      {isFa ? 'ویرایش' : 'Edit'}
                    </button>
                    <button type="button" className="min-h-11" onClick={() => setDeleteDay(session.day)}>{isFa ? 'لغو برنامه' : 'Cancel plan'}</button>
                  </div>
                )}
                {deleteDay === session.day && canEdit && (
                  <div className="flex flex-wrap gap-3">
                    <button type="button" className="min-h-11 font-bold" onClick={() => { onSave(session.day, null); setDeleteDay(null); if (editing === session.day) { setEditing(null); setWhen(''); setProtocol(null) } }}>
                      {isFa ? 'تأیید لغو' : 'Confirm cancellation'}
                    </button>
                    <button type="button" className="min-h-11" onClick={() => setDeleteDay(null)}>{isFa ? 'بازگشت' : 'Back'}</button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      ) : <p className="text-xs text-[var(--label-2)]">{isFa ? 'برای ناشتایی بعدی یک زمان و پروتکل انتخاب کن.' : 'Pick a time and protocol for your next fast.'}</p>}
      <form className="mt-3 grid gap-2" onSubmit={submit}>
        <PersianDateField key={editing || 'new'} withTime required min={editing || today} max={editing || undefined} value={when}
          aria-label={isFa ? 'تاریخ شروع ناشتایی' : 'Fasting start date'}
          className="min-h-11 rounded-lg bg-blue-500/10 px-2 text-xs"
          onChange={event => { setWhen(event.target.value); setError(false) }} />
        <label className="grid gap-1 text-xs font-bold">
          {isFa ? 'پروتکل برنامه' : 'Planned protocol'}
          <select value={protocol || protocolId} onChange={event => setProtocol(event.target.value)} className="min-h-11 rounded-lg bg-blue-500/10 px-2">
            {FASTING_PROTOCOLS.map(item => <option key={item.id} value={item.id}>{isFa ? item.labelFa : item.id.replace('_', ':')}</option>)}
          </select>
        </label>
        {error && <p role="alert" className="m-0 text-xs text-rose-700 dark:text-rose-300">
          {isFa ? 'زمانی در آینده انتخاب کن. هر روز یک برنامه دارد.' : 'Choose a future time. Each day can have one plan.'}
        </p>}
        <button type="submit" className="min-h-11 rounded-lg bg-blue-700 text-xs font-black text-white">
          {editing ? (isFa ? 'ذخیره تغییرات' : 'Save changes') : (isFa ? 'افزودن به برنامه' : 'Add to plan')}
        </button>
        {editing && <button type="button" className="min-h-11 text-xs" onClick={() => { setEditing(null); setWhen(''); setProtocol(null); setError(false) }}>{isFa ? 'انصراف از ویرایش' : 'Cancel editing'}</button>}
      </form>
    </section>
  )
}
