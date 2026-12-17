import { SATURDAY, SUNDAY } from '@shared/lib/i18n/format.js'
import CardHeader from '@shared/ui/CardHeader.jsx'
import { healthWeekDates } from '../lib/health-week.js'

const weekDay = (iso, locale) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(`${iso}T12:00:00`))

export default function HealthWeeklyTrend({ history = [], selectedDate, isFa, title, valueKey = 'average', unit }) {
  const byDate = new Map(history.map(item => [item.date, item]))
  const days = healthWeekDates(selectedDate, isFa ? SATURDAY : SUNDAY).map(date => ({ date, ...byDate.get(date) }))
  const valid = days.filter(day => Number.isFinite(Number(day[valueKey])) && day[valueKey] != null)
  if (!valid.length) return null

  const locale = isFa ? 'fa-IR' : 'en'
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
  const average = valid.reduce((sum, day) => sum + Number(day[valueKey]), 0) / valid.length
  const selected = byDate.get(selectedDate)
  const selectedValue = selected?.[valueKey]
  const max = Math.max(...valid.map(day => Number(day[valueKey])), 1)

  return (
    <section className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs space-y-3.5 text-start" aria-label={title}>
      <CardHeader
        title={title}
        icon="chart"
        tone="rose"
        showOpen={false}
        showSubtitle={false}
        className="mb-0!"
        actions={
          selectedValue != null ? (
            <div className="text-end shrink-0">
              <div className="text-base font-black text-[var(--label)] leading-tight" dir="ltr">{format.format(selectedValue)} {unit}</div>
              <div className="text-[10.5px] font-medium text-slate-400 dark:text-slate-500">{isFa ? 'روز انتخاب‌شده' : 'Selected day'}</div>
            </div>
          ) : null
        }
      />
      <div className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
        {isFa ? 'میانگین روزهای دارای داده' : 'Average of days with data'}: <strong className="text-[var(--label)]" dir="ltr">{format.format(average)} {unit}</strong>
      </div>
      <div dir={isFa ? "rtl" : "ltr"} className="grid grid-cols-7 items-end gap-2" role="img" aria-label={isFa ? 'مقایسهٔ هفت‌روزه با سابقهٔ خود کاربر' : 'Seven-day comparison against personal history'}>
        {days.map(day => {
          const value = Number(day[valueKey])
          const hasValue = day[valueKey] != null && Number.isFinite(value)
          return (
            <div key={day.date} className="flex min-w-0 flex-col items-center gap-1" title={hasValue ? `${day.date}: ${format.format(value)} ${unit}` : day.date}>
              <span className="h-4 text-[10px] text-[var(--label-2)]" dir="ltr">{hasValue ? format.format(value) : '—'}</span>
              <div className="flex h-20 w-full items-end rounded-lg bg-[var(--surface-2)] p-1">
                <div className={`w-full rounded-md ${day.date === selectedDate ? 'bg-rose-500' : 'bg-rose-300 dark:bg-rose-400/70'}`} style={{ height: hasValue ? `${Math.max(8, Math.round(value / max * 100))}%` : '3px', opacity: hasValue ? 1 : 0.25 }} />
              </div>
              <span className="text-[10px] text-[var(--label-2)]">{weekDay(day.date, locale)}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
