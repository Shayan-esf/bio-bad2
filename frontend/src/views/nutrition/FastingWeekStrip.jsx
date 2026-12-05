import { useState } from 'react'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { fmtHM } from '@domains/nutrition/lib/fasting/fasting.js'
import { fastingDay } from '@domains/nutrition/lib/fasting/fasting-plan.js'

export default function FastingWeekStrip({ entries, sessions, now, isFa }) {
  const [selected, setSelected] = useState(null)
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const weekStart = new Date(today)
  weekStart.setDate(today.getDate() - ((today.getDay() + 1) % 7))
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + index)
    const id = fastingDay(date.getTime())
    const logged = entries.filter(entry => entry.endMs <= now && fastingDay(entry.startMs) === id)
    const plan = sessions.find(session => session.day === id)
    return { id, date, logged, plan }
  })
  const active = days.find(day => day.id === selected) || days.find(day => day.id === fastingDay(now))
  const number = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en')
  const weekday = new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en', { weekday: 'short' })
  const dayNumber = new Intl.DateTimeFormat(isFa ? 'fa-IR-u-ca-persian' : 'en', { day: 'numeric' })
  const dateLabel = new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en', { weekday: 'long', month: 'long', day: 'numeric' })
  const statusOf = day => day.logged.length
    ? day.logged.some(entry => entry.metGoal) ? 'met' : 'logged'
    : day.plan?.status === 'unlogged' ? 'missed'
      : day.plan?.status === 'pending' ? 'planned' : 'none'
  const statusLabel = day => {
    const status = statusOf(day)
    return {
      met: isFa ? 'هدف تکمیل شد' : 'Goal reached',
      logged: isFa ? 'ناشتایی ثبت شد' : 'Fast logged',
      missed: isFa ? 'برنامه بدون ثبت' : 'Planned fast not logged',
      planned: isFa ? 'در برنامه' : 'Planned',
      none: isFa ? 'ثبت نشده' : 'No entry',
    }[status]
  }

  return (
    <section className="card mb-4 p-4" aria-label={isFa ? 'تقویم هفتگی ناشتایی' : 'Fasting week'}>
      <div className="flex items-center gap-2">
        <CardIcon name="calendar" tone="blue" size="sm" />
        <div>
          <h2 className="m-0 text-sm font-black text-[var(--label)]">{isFa ? 'این هفته' : 'This week'}</h2>
          <p className="m-0 mt-0.5 text-[10px] text-[var(--label-3)]">{isFa ? 'شنبه تا جمعه · بر اساس ثبت‌ها و برنامهٔ واقعی' : 'Saturday to Friday · logged and planned fasts'}</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1" role="group" aria-label={isFa ? 'روزهای هفته' : 'Days of the week'}>
        {days.map(day => {
          const status = statusOf(day)
          const chosen = active.id === day.id
          return <button key={day.id} type="button" aria-pressed={chosen} aria-label={`${dateLabel.format(day.date)}، ${statusLabel(day)}`} onClick={() => setSelected(day.id)} className={`flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border text-[10px] transition-colors ${chosen ? 'border-blue-600 bg-blue-500/15 text-blue-800 dark:text-blue-200' : 'border-transparent bg-blue-500/[0.05] text-[var(--label-2)] hover:bg-blue-500/10'}`}>
            <span className="truncate">{weekday.format(day.date)}</span>
            <strong className="text-xs">{dayNumber.format(day.date)}</strong>
            <span aria-hidden="true" className={`size-1.5 rounded-full ${status === 'met' ? 'bg-blue-700' : status === 'logged' || status === 'planned' ? 'bg-blue-400' : status === 'missed' ? 'bg-rose-400' : 'bg-black/10 dark:bg-white/15'}`} />
          </button>
        })}
      </div>
      <p className="mb-0 mt-3 rounded-xl bg-blue-500/[0.07] p-2.5 text-xs text-[var(--label-2)]" aria-live="polite">
        <strong className="text-[var(--label)]">{dateLabel.format(active.date)}:</strong>{' '}{statusLabel(active)}
        {active.logged.length > 0 && ` · ${number.format(active.logged.length)} ${isFa ? 'جلسه' : 'fasts'} · ${fmtHM(active.logged.reduce((sum, entry) => sum + entry.duration, 0), isFa)}`}
      </p>
    </section>
  )
}
