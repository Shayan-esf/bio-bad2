import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { isoOf, toPersianDigits as fa } from '@shared/lib/i18n/format.js'

const panel = 'card p-4'
const short = day => new Date(day + 'T12:00').toLocaleDateString('fa-IR', { day: 'numeric', month: 'short' })
const levels = ['بدون علامت', 'خفیف', 'متوسط', 'شدید']
const rounded = value => fa(Number(value.toFixed(1)))
const shift = (date, offset) => {
  const day = new Date(date + 'T12:00')
  day.setDate(day.getDate() + offset)
  return isoOf(day)
}

export function Glp1TrendChart({ title, rows, series, describe, floor = 0 }) {
  const [picked, setPicked] = useState(null)
  const selected = rows.find(row => row.end === picked) || rows.at(-1)
  const values = rows.flatMap(row => series.map(metric => row[metric.key])).filter(value => value != null)
  const ceiling = Math.max(floor + 1, ...values)
  return <section className={panel} aria-label={title}>
    <h3 className="flex items-center gap-2 text-sm font-extrabold"><Icon name="chart" size={18} className="text-blue-600 dark:text-blue-300" />{title}</h3>
    {series.length > 1 && <div className="mt-2 flex gap-3 text-xs text-(--label-2)">{series.map(metric => <span key={metric.key} className="flex items-center gap-1"><span className={'size-2 rounded-full ' + metric.color} />{metric.label}</span>)}</div>}
    {values.length ? <>
      <div className="mt-3 grid gap-1 rounded-xl bg-(--surface-2) px-1 pt-2" style={{ gridTemplateColumns: 'repeat(' + rows.length + ', minmax(0, 1fr))' }}>
        {rows.map(row => <button key={row.end} type="button" onClick={() => setPicked(row.end)} aria-pressed={selected === row}
          aria-label={short(row.start) + ' تا ' + short(row.end) + '، ' + describe(row)}
          className="min-w-0 rounded-lg px-0.5 pb-2 text-[10px] text-(--label-2) aria-pressed:bg-blue-500/15 focus-visible:outline-2 focus-visible:outline-blue-500">
          <span aria-hidden="true" className="flex h-24 items-end justify-center gap-0.5 border-b border-(--sep) p-1">
            {series.map(metric => <span key={metric.key} className={'w-1/3 max-w-7 rounded-t-md ' + (row[metric.key] == null ? 'bg-(--sep)' : metric.color)}
              style={{ height: row[metric.key] == null ? '2px' : Math.max(4, (row[metric.key] - floor) * 100 / (ceiling - floor)) + '%' }} />)}
          </span>
          <span className="mt-1 block truncate">{short(row.end)}</span>
        </button>)}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-(--label-2)" aria-live="polite">{short(selected.start)} تا {short(selected.end)} · {describe(selected)}</p>
    </> : <p className="mt-3 text-xs text-(--label-2)">برای این بازه داده‌ای برای رسم نمودار وجود ندارد.</p>}
  </section>
}

const activity = [{ key: 'shots', label: 'تزریق', color: 'bg-blue-600' }, { key: 'logs', label: 'ثبت حال', color: 'bg-sky-400' }]

export default function Glp1Trends({ injections, symptoms, weights = [], unit, date, compact = false }) {
  const [weeks, setWeeks] = useState(4)
  const [metric, setMetric] = useState('nausea')
  const shotDays = new Map()
  for (const shot of injections) {
    const time = new Date(shot.date)
    if (!shot.date || !Number.isFinite(+time)) continue
    const day = isoOf(time)
    shotDays.set(day, (shotDays.get(day) || 0) + 1)
  }
  const logs = new Map(symptoms.map(entry => [entry.date, entry]))
  const byWeight = new Map(weights.filter(entry => Number(entry.w) > 0).map(entry => [entry.d ?? entry.date, Number(entry.w)]))
  const days = Array.from({ length: weeks * 7 }, (_, index) => shift(date, index - weeks * 7 + 1))
  const rows = Array.from({ length: weeks }, (_, index) => {
    const group = days.slice(index * 7, index * 7 + 7)
    const recorded = group.map(day => logs.get(day)).filter(Boolean)
    const nausea = recorded.map(entry => entry.nausea).filter(value => levels[value] != null)
    const average = key => {
      const values = recorded.map(entry => entry[key]).filter(value => Number.isFinite(value) && value >= 1 && value <= 3)
      return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null
    }
    return {
      appetite: average('appetite'), energy: average('energy'),
      start: group[0], end: group.at(-1),
      shots: group.reduce((sum, day) => sum + (shotDays.get(day) || 0), 0),
      logs: recorded.length,
      weight: group.map(day => byWeight.get(day)).filter(value => value != null).at(-1),
      nausea: nausea.length ? Math.max(...nausea) : null,
    }
  })
  const measures = days.map(day => byWeight.get(day)).filter(value => value != null)
  const change = measures.length > 1 ? measures.at(-1) - measures[0] : null
  const nextDayLogs = days.filter(day => shotDays.has(shift(day, -1))).map(day => logs.get(day)?.nausea).filter(value => levels[value] != null)
  const totalShots = rows.reduce((sum, row) => sum + row.shots, 0)
  const totalLogs = rows.reduce((sum, row) => sum + row.logs, 0)
  const labels = { nausea: 'تهوع', appetite: 'اشتها', energy: 'انرژی' }
  const weightUnit = unit === 'lb' ? 'پوند' : 'کیلوگرم'

  return <section className="space-y-3" aria-label="روند و بینش">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-base font-black">{compact ? 'خلاصهٔ ۴ هفتهٔ اخیر' : 'روند و بینش'}</h2>
      {!compact && <div className="flex rounded-xl bg-(--surface-2) p-1">{[4, 8].map(value => <button key={value} type="button" aria-pressed={weeks === value} onClick={() => setWeeks(value)} className="min-h-10 rounded-lg px-3 text-xs font-bold aria-pressed:bg-(--surface-card) aria-pressed:text-blue-700 dark:aria-pressed:text-blue-300">{fa(value)} هفته</button>)}</div>}
    </div>
    <div className="grid grid-cols-3 gap-2">
      {[[fa(totalShots), 'تزریق ثبت‌شده'], [fa(totalLogs), 'روز ثبت حال'], [change == null ? '—' : (change > 0 ? '+' : '') + rounded(change), 'تغییر وزن · ' + weightUnit]].map(([value, label]) => <div key={label} className="min-w-0 rounded-2xl bg-blue-500/8 px-2 py-3 text-center">
        <strong dir="ltr" className="block text-lg font-black tabular-nums text-blue-700 dark:text-blue-300">{value}</strong>
        <span className="text-[11px] leading-relaxed text-(--label-2)">{label}</span>
      </div>)}
    </div>
    {!compact && <div className="grid gap-2 sm:grid-cols-2">
      <article className={panel}>
        <h3 className="text-sm font-extrabold">حال در روز بعد از تزریق</h3>
        <p className="mt-2 text-xs leading-relaxed text-(--label-2)">{nextDayLogs.length ? 'در ' + fa(nextDayLogs.filter(value => value > 0).length) + ' روز از ' + fa(nextDayLogs.length) + ' روزِ بعد از تزریق که وضعیت تهوع را ثبت کردی، تهوع گزارش شده است.' : 'برای روز بعد از تزریق هنوز ثبت تهوع در این بازه وجود ندارد.'}</p>
      </article>
      <article className={panel}>
        <h3 className="text-sm font-extrabold">پوشش ثبت حال</h3>
        <p className="mt-2 text-xs leading-relaxed text-(--label-2)">{fa(totalLogs)} روز از {fa(days.length)} روز این بازه، اطلاعات حال یا علائم دارد. تغییر وزن بر اساس {fa(measures.length)} روزِ دارای ثبت وزن است.</p>
      </article>
    </div>}
    {totalShots + totalLogs > 0 ? <Glp1TrendChart title="تزریق و پیگیری حال" rows={rows} series={activity} describe={row => fa(row.shots) + ' تزریق · ' + fa(row.logs) + ' روز ثبت حال'} /> : <p className={panel + ' text-xs text-(--label-2)'}>با ثبت اولین تزریق یا حال روزانه، نمودار اینجا نمایش داده می‌شود.</p>}
    {!compact && <>
      <div className="flex flex-wrap gap-2" aria-label="شاخص حال">
        {Object.entries(labels).map(([key, label]) => <button key={key} type="button" aria-pressed={metric === key} onClick={() => setMetric(key)}
          className="min-h-11 rounded-xl bg-(--surface-2) px-3 text-xs font-bold aria-pressed:bg-blue-500/15">{label}</button>)}
      </div>
      <Glp1TrendChart key={metric} title={metric === 'nausea' ? 'بیشترین شدت تهوع در هر هفته' : 'میانگین ' + labels[metric] + ' در هر هفته'}
        rows={rows} series={[{ key: metric, color: 'bg-blue-600' }]}
        describe={row => row[metric] == null ? labels[metric] + ' ثبت نشده' : metric === 'nausea' ? levels[row.nausea] : rounded(row[metric]) + ' از ۳'} />
    </>}
  </section>
}
