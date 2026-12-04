import { Link } from 'react-router-dom'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { isoOf, toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { Glp1TrendChart } from './Glp1Trends.jsx'

const dateLabel = day => new Date(day + 'T12:00:00').toLocaleDateString('fa-IR', { day: 'numeric', month: 'long' })
const weightSeries = [{ key: 'weight', color: 'bg-blue-600 dark:bg-blue-400' }]

export default function Glp1WeightCard({ injections, weights = [], unit, date }) {
  const firstDay = injections.map(shot => new Date(shot.date))
    .filter(time => Number.isFinite(+time)).map(isoOf).sort()[0]
  const readings = new Map()
  for (const entry of weights) {
    const day = entry.d ?? entry.date
    const weight = Number(entry.w)
    if (firstDay && day >= firstDay && day <= date && Number.isFinite(weight) && weight > 0) readings.set(day, weight)
  }
  const ordered = [...readings].sort(([a], [b]) => a.localeCompare(b))
  const first = ordered[0]
  const last = ordered.at(-1)
  const diff = ordered.length > 1 ? Math.round((last[1] - first[1]) * 10) / 10 : null
  const unitLabel = unit === 'lb' ? 'پوند' : 'کیلوگرم'
  const amount = value => `${fa(Math.round(value * 10) / 10)} ${unitLabel}`
  const rows = ordered.slice(-8).map(([day, weight]) => ({ start: day, end: day, weight }))

  return (
    <section className="card blue space-y-3 p-4" aria-labelledby="glp1-weight-title">
      <header className="flex items-center gap-2.5">
        <CardIcon name="scale" tone="blue" size="md" />
        <div>
          <h2 id="glp1-weight-title" className="text-sm font-black">روند وزن از اولین تزریق</h2>
          {firstDay && <p className="mt-0.5 text-xs text-(--label-2)">اولین تزریق ثبت‌شده · {dateLabel(firstDay)}</p>}
        </div>
      </header>
      {diff === null ? (
        <p className="text-sm leading-relaxed text-(--label-2)">
          {firstDay ? (first ? `وزن ثبت‌شده در ${dateLabel(first[0])}، ${amount(first[1])}. برای دیدن تغییر وزن، یک روز دیگر هم وزن ثبت کن.` : 'هنوز وزنی از روز اولین تزریق به بعد ثبت نشده.') : 'با ثبت اولین تزریق و وزن، روند این دوره اینجا نمایش داده می‌شود.'}
        </p>
      ) : (
        <>
          <p className="text-lg font-black text-blue-800 dark:text-blue-200">
            {diff === 0 ? 'بدون تغییر وزن' : `${amount(Math.abs(diff))} ${diff < 0 ? 'کاهش' : 'افزایش'} وزن`}
          </p>
          <dl className="grid grid-cols-2 gap-2 text-xs">
            {[[first, 'اولین وزن دوره'], [last, 'آخرین وزن دوره']].map(([reading, label]) => (
              <div key={label} className="rounded-xl bg-(--surface-card) p-2.5">
                <dt className="text-(--label-2)">{label}</dt>
                <dd className="mt-1 font-bold">{amount(reading[1])}</dd>
                <dd className="mt-1 text-(--label-2)">{dateLabel(reading[0])}</dd>
              </div>
            ))}
          </dl>
          <Glp1TrendChart title="وزن‌های اخیر این دوره" rows={rows} series={weightSeries}
            floor={Math.max(0, Math.floor(Math.min(...rows.map(row => row.weight))) - 1)}
            describe={row => amount(row.weight)} />
          <p className="text-xs leading-relaxed text-(--label-2)">این روند فقط تغییر وزن ثبت‌شده در این دوره را نشان می‌دهد. عوامل دیگری مثل تغذیه و فعالیت هم ممکن است در تغییر وزن نقش داشته باشند.</p>
        </>
      )}
      <Link to="/weight-trend" className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-black/[0.045] px-3 text-xs font-bold hover:bg-black/[0.07] dark:bg-white/[0.07] dark:hover:bg-white/10">
        ثبت وزن و گزارش کامل <Icon name="chevronLeft" size={15} />
      </Link>
    </section>
  )
}
