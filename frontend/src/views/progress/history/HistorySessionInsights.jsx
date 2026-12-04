import '@shared/ui/chart-range-control.css'
import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { isoOf, weekOrder } from '@shared/lib/i18n/format.js'
import { effectiveRoutineIds } from '@domains/workout/lib/history/history.js'
import { scheduleModeOf } from '@domains/workout/lib/rotation.js'

const periods = [1, 3, 6]

export default function HistorySessionInsights({ workouts, isFa }) {
  const [months, setMonths] = useState(1)
  const plan = useStore(state => state.S)
  const locale = isFa ? 'fa-IR' : 'en'
  const number = new Intl.NumberFormat(locale)
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' })
  const today = new Date()
  const end = isoOf(today)
  const start = new Date(today.getFullYear(), today.getMonth() - months, 1, 12)
  const lastDay = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate()
  start.setDate(Math.min(today.getDate(), lastDay))
  const from = isoOf(start)

  const sessions = workouts.filter(({ d }) => d >= from && d <= end)
  const weekdayCounts = Array(7).fill(0)
  const doneByDate = new Map()
  const routines = new Map((plan.routines || []).map(r => [r.id, { name: r.name, logged: 0, planned: 0, done: 0 }]))

  for (const { d, w } of sessions) {
    weekdayCounts[new Date(d + 'T12:00:00').getDay()]++
    const done = doneByDate.get(d) || new Set()
    const ids = new Set(w.routineIds?.length ? w.routineIds : [w.routineId])
    for (const id of ids) {
      if (!id) continue
      done.add(id)
      const routine = routines.get(id) || { name: w.name, logged: 0, planned: 0, done: 0 }
      routine.logged++
      routines.set(id, routine)
    }
    doneByDate.set(d, done)
  }

  if (scheduleModeOf(plan) === 'week') {
    for (const day = new Date(start); isoOf(day) <= end; day.setDate(day.getDate() + 1)) {
      const date = isoOf(day)
      for (const id of effectiveRoutineIds(plan, date, end)) {
        const routine = routines.get(id)
        const done = doneByDate.get(date)?.has(id)
        if (!routine || (date === end && !done)) continue
        routine.planned++
        if (done) routine.done++
      }
    }
  }

  const peak = Math.max(...weekdayCounts)
  const days = weekOrder(isFa ? 6 : 1).map(day => ({
    day,
    name: weekday.format(new Date(2024, 0, 7 + day, 12)),
    count: weekdayCounts[day],
  }))
  const busiest = days.filter(day => day.count === peak).map(day => day.name)
  const routineRows = [...routines.entries()].filter(([, r]) => r.logged || r.planned)
    .sort(([, a], [, b]) => b.logged - a.logged || b.done - a.done)

  return (
    <>
      <div className="history-sessions-overview" dir={isFa ? 'rtl' : 'ltr'}>
        <div className="chart-range-header">
          <h2>{isFa ? 'روزهای تمرین' : 'Training days'}</h2>
          <div className="chart-range-control" role="group" aria-label={isFa ? 'بازه گزارش' : 'Report period'}>
            {periods.map(period => (
              <button type="button" key={period} aria-pressed={months === period} onClick={() => setMonths(period)}>
                {number.format(period)} {isFa ? 'ماهه' : period === 1 ? 'month' : 'months'}
              </button>
            ))}
          </div>

        </div>
        <p className="history-sessions-count">
          <strong>{number.format(sessions.length)}</strong>
          {isFa ? 'جلسه در این بازه' : 'workouts in this period'}
        </p>
        <p className="history-insight-caption">
          {peak
            ? `${isFa ? 'بیشترین تمرین در' : 'Most workouts on'} ${busiest.join(isFa ? '، ' : ', ')}`
            : isFa ? 'در این بازه جلسه‌ای ثبت نشده است.' : 'No workouts logged in this period.'}
        </p>
        <ul className="history-sessions-chart">
          {days.map(({ day, name, count }) => (
            <li key={day} aria-label={`${name} · ${number.format(count)}`}>
              <span>{number.format(count)}</span>
              <span className="history-sessions-track" aria-hidden="true">
                <span style={{ height: `${peak ? count / peak * 100 : 0}%` }} />
              </span>
              <span title={name}>{isFa ? ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'][day] : name.slice(0, 3)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="history-sessions-overview">
        <h2>{isFa ? 'پایبندی به روتین‌ها' : 'Routine adherence'}</h2>
        <p className="history-insight-caption">
          {isFa ? 'انجام در روز مقرر، برآوردشده با تقویم فعلی. برای روتین‌های بدون موعد، تعداد ثبت‌ها نمایش داده می‌شود.' : 'Completion on scheduled days, estimated using the current calendar. Unscheduled routines show logged counts.'}
        </p>
        {routineRows.length ? (
          <ul className="history-adherence">
            {routineRows.map(([id, { name, logged, planned, done }]) => (
              <li key={id}>
                <span>{name}</span>
                <span>{planned
                  ? isFa ? `${number.format(done)} از ${number.format(planned)} موعد` : `${number.format(done)} of ${number.format(planned)} scheduled`
                  : `${number.format(logged)} ${isFa ? 'ثبت' : 'logged'}`}</span>
                {planned > 0 && <progress aria-label={name} value={done} max={planned} />}
              </li>
            ))}
          </ul>
        ) : <p className="history-insight-caption">{isFa ? 'روتینی برای این بازه پیدا نشد.' : 'No routines in this period.'}</p>}
      </div>
    </>
  )
}
