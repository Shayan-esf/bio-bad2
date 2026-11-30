import { useMemo, useState } from 'react'
import { recordTime } from '../model/provider-records.js'

const PAGE_SIZE = 20

function sourceLabel(record, isFa) {
  if (record?.originName) return record.originName
  const origin = record?.originPackage
  if (origin) return origin
  return isFa ? 'تجمیع‌شده در Health Connect' : 'Aggregated by Health Connect'
}

export default function HealthConnectReadings({ records, fields, isFa, title, sourceNames = [] }) {
  const [limit, setLimit] = useState(PAGE_SIZE)
  const locale = isFa ? 'fa-IR' : 'en'
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  const clock = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })
  const readings = useMemo(() => [...(records ?? [])].sort((a, b) => recordTime(a) - recordTime(b)), [records])
  if (!readings.length) return null

  const latest = readings.at(-1)
  const latestTime = recordTime(latest)

  return (
    <details className="card space-y-3 p-4">
      <summary className="cursor-pointer font-semibold">
        {title ?? (isFa ? 'داده‌های خام Health Connect' : 'Health Connect readings')} · {number.format(readings.length)}
      </summary>
      <p className="m-0 text-xs text-[var(--label-2)]">
        {isFa ? 'آخرین ثبت' : 'Latest reading'}: {latestTime > 0 ? clock.format(latestTime) : '—'}
        {' · '}{isFa ? 'منبع' : 'Source'}: <b dir="ltr">
          {sourceNames.length ? sourceNames.join('، ') : sourceLabel(latest, isFa)}
        </b>
      </p>
      <ul className="divide-y divide-[var(--border)]">
        {readings.slice(-limit).reverse().map((record, index) => {
          const start = record.start ?? recordTime(record)
          return (
            <li key={`${start}-${index}`} className="flex flex-wrap justify-between gap-2 py-2">
              <span className="muted" dir="ltr">
                {start > 0 && clock.format(start)}
                {record.end > start && ` – ${clock.format(record.end)}`}
              </span>
              <span className="flex flex-wrap gap-x-3">
                {fields.filter(([key]) => record[key] != null).map(([key, fa, en, unit]) => (
                  <span key={key}>
                    {(isFa ? fa : en) && <span className="muted me-1">{isFa ? fa : en}</span>}
                    <strong dir="ltr">{typeof record[key] === 'number' ? number.format(record[key]) : record[key]} {unit}</strong>
                  </span>
                ))}
              </span>
              <span className="w-full text-[11px] text-[var(--label-2)]">
                {isFa ? 'منبع داده' : 'Data source'}: <b dir="ltr">{sourceLabel(record, isFa)}</b>
              </span>
            </li>
          )
        })}
      </ul>
      {readings.length > limit && (
        <button type="button" className="btn" onClick={() => setLimit(value => value + PAGE_SIZE)}>
          {isFa ? 'نمایش داده‌های بیشتر' : 'Show more readings'}
        </button>
      )}
    </details>
  )
}
