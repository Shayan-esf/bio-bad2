import { Link } from 'react-router-dom'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { fastingDay } from '@domains/nutrition/lib/fasting/fasting-plan.js'

export default function FastingWeightTrend({ weights, unit, from, to, days, isFa, hasFasts }) {
  const firstDay = fastingDay(from)
  const lastDay = fastingDay(to)
  const points = (weights || [])
    .filter(row => row?.d >= firstDay && row.d <= lastDay && Number(row.w) > 0 && Number.isFinite(Number(row.w)))
    .sort((a, b) => a.d.localeCompare(b.d))
  const first = points.at(0)
  const last = points.at(-1)
  const delta = points.length > 1 ? Number(last.w) - Number(first.w) : null
  const displayFactor = unit === 'lb' ? 2.2046226218 : 1
  const locale = isFa ? 'fa-IR' : 'en'
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
  const signed = new Intl.NumberFormat(locale, { maximumFractionDigits: 1, signDisplay: 'exceptZero' })
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
  const min = Math.min(...points.map(row => Number(row.w)))
  const max = Math.max(...points.map(row => Number(row.w)))
  const epochDay = value => Date.parse(value + 'T00:00:00Z') / 86400000
  const plot = points.map(row => ({
    row,
    x: 8 + (epochDay(row.d) - epochDay(firstDay)) / (days - 1) * 304,
    y: max === min ? 40 : 72 - (Number(row.w) - min) / (max - min) * 64,
  }))
  const unitLabel = unit === 'lb' ? (isFa ? 'پوند' : 'lb') : (isFa ? 'کیلوگرم' : 'kg')

  return (
    <section className="card mb-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CardIcon name="scale" tone="blue" size="sm" />
          <h2 className="m-0 text-sm font-black">{hasFasts ? (isFa ? 'تغییر وزن در بازه ناشتایی' : 'Weight in the fasting period') : (isFa ? 'روند وزن در بازه انتخابی' : 'Weight in the selected period')}</h2>
        </div>
        <Link to="/weight-trend" className="flex min-h-11 items-center text-xs font-bold text-blue-700 dark:text-blue-300">
          {isFa ? 'گزارش وزن' : 'Weight report'}
        </Link>
      </div>
      <p className="mb-2 mt-1 text-xs text-[var(--label-2)]">{date.format(from)} – {date.format(to)}</p>
      {!first ? (
        <p className="mb-0 rounded-xl bg-blue-500/10 p-3 text-xs text-[var(--label-2)]">
          {isFa ? 'در این بازه وزنی ثبت نشده است.' : 'No weigh-ins in this period.'}
        </p>
      ) : (
        <>
          {!hasFasts && <p className="mb-2 rounded-xl bg-blue-500/10 p-2.5 text-xs text-[var(--label-2)]">{isFa ? 'روند وزن از کارت وزن خوانده شده است. در این بازه ناشتایی ثبت نشده تا ارتباط آن‌ها بررسی شود.' : 'Weight comes from your weight log. No fast was logged in this period to compare alongside it.'}</p>}
          <div className="grid grid-cols-3 gap-2 rounded-xl bg-blue-500/10 p-3 text-xs">
            {[
              [isFa ? 'اولین ثبت' : 'First', number.format(first.w * displayFactor)],
              [isFa ? 'آخرین ثبت' : 'Latest', number.format(last.w * displayFactor)],
              [isFa ? 'تغییر وزن' : 'Change', delta === null ? '—' : signed.format(delta * displayFactor)],
            ].map(([label, value]) => (
              <div key={label}>
                <span className="block text-[var(--label-2)]">{label}</span>
                <strong className="mt-1 block text-sm text-blue-700 dark:text-blue-300"><bdi>{value}</bdi></strong>
                <span>{unitLabel}</span>
              </div>
            ))}
          </div>
          {delta === null ? (
            <p className="mb-0 mt-2 text-xs text-[var(--label-2)]">{isFa ? 'برای محاسبه تغییر وزن، یک ثبت دیگر در این بازه لازم است.' : 'One more weigh-in in this period is needed to show the change.'}</p>
          ) : (
            <>
              <svg role="img" aria-label={isFa ? 'نمودار وزن‌های ثبت‌شده' : 'Logged weight trend'} viewBox="0 0 320 80"
                preserveAspectRatio="none" className="mt-2 h-24 w-full text-blue-600 dark:text-blue-400">
                <polyline points={plot.map(({ x, y }) => x + ',' + y).join(' ')} fill="none" stroke="currentColor"
                  strokeWidth="2" vectorEffect="non-scaling-stroke" />
                {plot.map(({ row, x, y }, index) => <circle key={row.d + index} cx={x} cy={y} r="2" fill="currentColor" />)}
              </svg>
              <p className="mb-0 mt-1 text-xs text-[var(--label-2)]">
                {isFa ? 'این تغییر از وزن‌های ثبت‌شده در همین بازه محاسبه شده است. عوامل دیگری هم می‌توانند بر وزن اثر بگذارند.'
                  : 'This change uses weigh-ins in the selected period. Other factors can also affect weight.'}
              </p>
            </>
          )}
        </>
      )}
    </section>
  )
}
