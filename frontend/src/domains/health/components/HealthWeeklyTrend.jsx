import { SATURDAY, SUNDAY } from '@shared/lib/i18n/format.js'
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
    <section className="card space-y-3 p-4" aria-label={title}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="m-0 font-semibold">{title}</h3>
          <p className="m-0 mt-1 text-xs text-[var(--label-2)]">
            {isFa ? 'میانگین روزهای دارای داده' : 'Average of days with data'}: {format.format(average)} {unit}
          </p>
        </div>
        {selectedValue != null && (
          <div className="text-end">
            <div className="text-lg font-bold" dir="ltr">{format.format(selectedValue)} {unit}</div>
            <div className="text-[11px] text-[var(--label-2)]">{isFa ? 'روز انتخاب‌شده' : 'Selected day'}</div>
          </div>
        )}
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
