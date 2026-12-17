import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

export default function PeriodWeek({ start }) {
  const isFa = baseLang(getLang()) === 'fa'
  const locale = isFa ? 'fa-IR' : 'en'
  // A date-only record belongs to a local calendar day, regardless of UTC offset.
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(start) ? start + 'T12:00:00' : start)
  if (start == null || !Number.isFinite(date.getTime())) {
    return (
      <div className="hc-empty">
        {isFa
          ? 'برای مشاهده دوره‌ها، سوابق چرخه را باز کن'
          : 'Open your cycle history to view recorded periods'}
      </div>
    )
  }
  const index = (date.getDay() + (isFa ? 1 : 0)) % 7
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric' })
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'narrow' })
  return (
    <div className="period-week">
      <p>
        {isFa ? 'شروع آخرین دوره' : 'Latest start'}{' '}
        <strong>{date.toLocaleDateString(locale, { dateStyle: 'long' })}</strong>
      </p>
      <div aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => {
          const cell = new Date(date)
          cell.setDate(date.getDate() + i - index)
          return (
            <span key={i} data-start={i === index}>
              {weekday.format(cell)}
              <b>{day.format(cell)}</b>
            </span>
          )
        })}
      </div>
    </div>
  )
}
