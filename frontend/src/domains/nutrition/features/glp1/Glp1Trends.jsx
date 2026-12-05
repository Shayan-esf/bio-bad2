import { useId, useState } from 'react'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { isoOf, toPersianDigits as fa } from '@shared/lib/i18n/format.js'

const panel = 'card p-4 sm:p-5'
const short = day => new Date(day + 'T12:00').toLocaleDateString('fa-IR', { day: 'numeric', month: 'short' })
const levels = ['بدون علامت', 'خفیف', 'متوسط', 'شدید']
const rounded = value => fa(Number(value.toFixed(1)))
const shift = (date, offset) => {
  const day = new Date(date + 'T12:00')
  day.setDate(day.getDate() + offset)
  return isoOf(day)
}
const avg = values => (values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null)

export function Glp1TrendChart({ title, subtitle, rows, series, describe, floor = 0 }) {
  const [picked, setPicked] = useState(null)
  const selected = rows.find(row => row.end === picked) || rows.at(-1)
  const values = rows.flatMap(row => series.map(metric => row[metric.key])).filter(value => value != null)
  const ceiling = Math.max(floor + 1, ...values)

  return (
    <section className={panel} aria-label={title}>
      <header className="flex items-start gap-2.5">
        <CardIcon name="chart" tone="blue" size="sm" />
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-sm font-black text-(--label)">{title}</h3>
          {subtitle && <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">{subtitle}</p>}
        </div>
      </header>

      {series.length > 1 && (
        <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-(--label-2)">
          {series.map(metric => (
            <span key={metric.key} className="flex items-center gap-1.5">
              <span className={'size-2.5 rounded-full ' + metric.color} />
              {metric.label}
            </span>
          ))}
        </div>
      )}

      {values.length ? (
        <>
          <div
            className="mt-3 grid gap-1 rounded-2xl bg-blue-500/[0.06] px-1.5 pt-2.5"
            style={{ gridTemplateColumns: 'repeat(' + rows.length + ', minmax(0, 1fr))' }}
          >
            {rows.map(row => (
              <button
                key={row.end}
                type="button"
                onClick={() => setPicked(row.end)}
                aria-pressed={selected === row}
                aria-label={short(row.start) + ' تا ' + short(row.end) + '، ' + describe(row)}
                className="min-w-0 rounded-xl px-0.5 pb-2 text-[10px] text-(--label-2) transition-colors aria-pressed:bg-blue-500/15 focus-visible:outline-2 focus-visible:outline-blue-500"
              >
                <span aria-hidden="true" className="flex h-24 items-end justify-center gap-0.5 border-b border-(--sep) p-1">
                  {series.map(metric => (
                    <span
                      key={metric.key}
                      className={'w-1/3 max-w-6 rounded-t-md transition-[height] ' + (row[metric.key] == null ? 'bg-(--sep)' : metric.color)}
                      style={{ height: row[metric.key] == null ? '2px' : Math.max(6, (row[metric.key] - floor) * 100 / (ceiling - floor)) + '%' }}
                    />
                  ))}
                </span>
                <span className="mt-1 block truncate font-medium">{short(row.end)}</span>
              </button>
            ))}
          </div>
          <p className="mb-0 mt-2.5 rounded-xl bg-blue-500/[0.07] px-3 py-2 text-xs leading-relaxed text-(--label)" aria-live="polite">
            <strong className="text-blue-700 dark:text-blue-300">{short(selected.start)} تا {short(selected.end)}</strong>
            {' · '}
            {describe(selected)}
          </p>
        </>
      ) : (
        <p className="mb-0 mt-3 rounded-xl bg-blue-500/[0.06] p-3 text-xs text-(--label-2)">
          برای این بازه داده‌ای برای رسم نمودار وجود ندارد.
        </p>
      )}
    </section>
  )
}

function Glp1MetricAreaChart({ title, subtitle, rows, metricKey, maxScale, describe }) {
  const gradId = useId()
  const [picked, setPicked] = useState(null)
  const selected = rows.find(row => row.end === picked) || rows.at(-1)
  const validPoints = rows
    .map((row, idx) => ({ row, idx, value: row[metricKey] }))
    .filter(item => item.value != null)

  const W = 320
  const H = 104
  const padX = 18
  const topY = 12
  const bottomY = 84

  const plotted = validPoints.map(item => {
    const x = rows.length <= 1 ? W / 2 : padX + (item.idx / (rows.length - 1)) * (W - padX * 2)
    const ratio = maxScale > 0 ? Math.min(1, Math.max(0, item.value / maxScale)) : 0
    const y = bottomY - ratio * (bottomY - topY)
    return { ...item, x, y }
  })

  const linePath = plotted.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ')
  const areaPath = plotted.length > 1
    ? `${linePath} L ${plotted.at(-1).x.toFixed(1)} ${bottomY} L ${plotted[0].x.toFixed(1)} ${bottomY} Z`
    : ''

  return (
    <section className={panel} aria-label={title}>
      <header className="flex items-start gap-2.5">
        <CardIcon name="sparkles" tone="blue" size="sm" />
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-sm font-black text-(--label)">{title}</h3>
          {subtitle && <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">{subtitle}</p>}
        </div>
      </header>

      {plotted.length > 0 ? (
        <>
          <div className="mt-3 rounded-2xl bg-blue-500/[0.06] p-3">
            <svg role="img" aria-label={title} viewBox={`0 0 ${W} ${H}`} className="h-28 w-full overflow-visible">
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgb(37, 99, 235)" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="rgb(37, 99, 235)" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[0, 0.5, 1].map(step => {
                const y = topY + step * (bottomY - topY)
                return <line key={step} x1={padX} x2={W - padX} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 3" />
              })}
              {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
              {linePath && <path d={linePath} fill="none" stroke="rgb(37, 99, 235)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
              {plotted.map(pt => {
                const isSelected = selected?.end === pt.row.end
                return (
                  <g
                    key={pt.row.end}
                    role="button"
                    tabIndex={0}
                    aria-label={`${short(pt.row.start)} تا ${short(pt.row.end)}، ${describe(pt.row)}`}
                    onClick={() => setPicked(pt.row.end)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPicked(pt.row.end) } }}
                    className="cursor-pointer outline-none"
                  >
                    <circle cx={pt.x} cy={pt.y} r="12" fill="transparent" />
                    {isSelected && <circle cx={pt.x} cy={pt.y} r="7" fill="rgb(37, 99, 235)" fillOpacity="0.2" />}
                    <circle cx={pt.x} cy={pt.y} r={isSelected ? 4.5 : 3.5} fill="rgb(37, 99, 235)" stroke="white" strokeWidth="1.5" />
                  </g>
                )
              })}
              {rows.length > 0 && (
                <>
                  <text x={padX} y={H - 2} textAnchor="start" className="fill-(--label-2) text-[9px]">{short(rows[0].end)}</text>
                  {rows.length > 1 && <text x={W - padX} y={H - 2} textAnchor="end" className="fill-(--label-2) text-[9px]">{short(rows.at(-1).end)}</text>}
                </>
              )}
            </svg>
          </div>
          <p className="mb-0 mt-2.5 rounded-xl bg-blue-500/[0.07] px-3 py-2 text-xs text-(--label)" aria-live="polite">
            <strong className="text-blue-700 dark:text-blue-300">{short(selected.start)} تا {short(selected.end)}</strong>
            {' · '}
            {describe(selected)}
          </p>
        </>
      ) : (
        <p className="mb-0 mt-3 rounded-xl bg-blue-500/[0.06] p-3 text-xs text-(--label-2)">
          با ثبت حال روزانه در تب امروز، روند هفتگی این شاخص به‌صورت نمودار رسم می‌شود.
        </p>
      )}
    </section>
  )
}

const activity = [{ key: 'shots', label: 'تزریق', color: 'bg-blue-600' }, { key: 'logs', label: 'ثبت حال', color: 'bg-sky-400' }]

export default function Glp1Trends({ injections, symptoms, weights = [], unit, date, compact = false }) {
  const [weeks, setWeeks] = useState(4)
  const [metric, setMetric] = useState('foodNoiseScore')
  const shotDays = new Map()
  const sortedShots = [...injections]
    .filter(shot => shot?.date && Number.isFinite(Date.parse(shot.date)))
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
  for (const shot of sortedShots) {
    const day = isoOf(new Date(shot.date))
    shotDays.set(day, (shotDays.get(day) || 0) + 1)
  }
  const logs = new Map(symptoms.map(entry => [entry.date, entry]))
  const byWeight = new Map(weights.filter(entry => Number(entry.w) > 0).map(entry => [entry.d ?? entry.date, Number(entry.w)]))
  const days = Array.from({ length: weeks * 7 }, (_, index) => shift(date, index - weeks * 7 + 1))
  const rows = Array.from({ length: weeks }, (_, index) => {
    const group = days.slice(index * 7, index * 7 + 7)
    const recorded = group.map(day => logs.get(day)).filter(Boolean)
    const nausea = recorded.map(entry => entry.nausea).filter(value => levels[value] != null)
    const average = (key, max = 3) => avg(
      recorded.map(entry => entry[key]).filter(value => Number.isFinite(value) && value >= 1 && value <= max)
    )
    return {
      appetite: average('appetite', 3),
      energy: average('energy', 3),
      foodNoiseScore: average('foodNoiseScore', 10),
      start: group[0],
      end: group.at(-1),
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

  // Effectiveness analysis: Peak window (1-2 days post-shot) vs Late window (5-7 days post-shot)
  const peakLogs = []
  const lateLogs = []
  for (const day of days) {
    const entry = logs.get(day)
    if (!entry) continue
    const isPeak = shotDays.has(shift(day, -1)) || shotDays.has(shift(day, -2))
    const isLate = !isPeak && (shotDays.has(shift(day, -5)) || shotDays.has(shift(day, -6)) || shotDays.has(shift(day, -7)))
    if (isPeak) peakLogs.push(entry)
    else if (isLate) lateLogs.push(entry)
  }
  const peakFoodNoise = avg(peakLogs.map(e => e.foodNoiseScore).filter(v => Number.isFinite(v)))
  const lateFoodNoise = avg(lateLogs.map(e => e.foodNoiseScore).filter(v => Number.isFinite(v)))
  const peakAppetite = avg(peakLogs.map(e => e.appetite).filter(v => Number.isFinite(v)))
  const lateAppetite = avg(lateLogs.map(e => e.appetite).filter(v => Number.isFinite(v)))

  // Dose breakdown across all logged injections (with weight & symptom impact per dose)
  const doseMap = new Map()
  for (const shot of sortedShots) {
    const doseKey = Number(shot.doseMg)
    if (!Number.isFinite(doseKey) || doseKey <= 0) continue
    const shotDay = isoOf(new Date(shot.date))
    const item = doseMap.get(doseKey) || { doseMg: doseKey, count: 0, firstDay: shotDay, lastDay: shotDay }
    item.count += 1
    if (shotDay < item.firstDay) item.firstDay = shotDay
    if (shotDay > item.lastDay) item.lastDay = shotDay
    doseMap.set(doseKey, item)
  }
  const allWeightEntries = [...byWeight.entries()].sort(([a], [b]) => a.localeCompare(b))
  const doseBreakdown = [...doseMap.values()]
    .sort((a, b) => a.doseMg - b.doseMg)
    .map(item => {
      const endWindow = shift(item.lastDay, 7)
      const doseWeights = allWeightEntries.filter(([d]) => d >= item.firstDay && d <= endWindow)
      const weightDiff = doseWeights.length > 1
        ? Math.round((doseWeights.at(-1)[1] - doseWeights[0][1]) * 10) / 10
        : null
      const doseSymptoms = symptoms.filter(s => s?.date >= item.firstDay && s.date <= endWindow)
      const doseFoodNoise = avg(doseSymptoms.map(s => s.foodNoiseScore).filter(v => Number.isFinite(Number(v))))
      return { ...item, weightDiff, doseFoodNoise }
    })
  const maxDoseCount = Math.max(1, ...doseBreakdown.map(d => d.count))

  const labels = {
    foodNoiseScore: { label: 'هوس غذایی', max: 10, subtitle: 'میانگین امتیاز هوس غذایی (از ۱۰) در هر هفته' },
    appetite: { label: 'اشتها', max: 3, subtitle: 'میانگین سطح اشتها (کم=۱ تا زیاد=۳) در هر هفته' },
    energy: { label: 'انرژی', max: 3, subtitle: 'میانگین سطح انرژی روزانه (از ۳) در هر هفته' },
    nausea: { label: 'تهوع', max: 3, subtitle: 'بیشترین شدت تهوع گزارش‌شده در هر هفته' },
  }
  const weightUnit = unit === 'lb' ? 'پوند' : 'کیلوگرم'

  return (
    <section className="flex flex-col gap-4" aria-label="روند و بینش">
      {/* Period Selector & Summary KPIs Card */}
      <section className={panel + ' flex flex-col gap-3'}>
        <header className="flex items-start gap-2.5">
          <CardIcon name="chart" tone="blue" size="sm" />
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-sm font-black text-(--label)">
              {compact ? 'خلاصهٔ ۴ هفتهٔ اخیر' : 'روند تزریق و اثرگذاری'}
            </h2>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              تزریق‌ها، پیگیری حال و تغییر وزن در بازه انتخابی
            </p>
          </div>
        </header>

        {!compact && (
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-blue-500/[0.08] p-1" role="group" aria-label="بازه زمانی گزارش">
            {[4, 8, 12].map(value => (
              <button
                key={value}
                type="button"
                aria-pressed={weeks === value}
                onClick={() => setWeeks(value)}
                className="min-h-9 rounded-lg px-2 text-xs font-bold text-(--label-2) transition-colors aria-pressed:bg-(--surface-card) aria-pressed:text-blue-700 aria-pressed:shadow-xs dark:aria-pressed:text-blue-300"
              >
                {fa(value)} هفته
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          {[
            [fa(totalShots), 'تزریق ثبت‌شده'],
            [fa(totalLogs), 'روز ثبت حال'],
            [change == null ? '—' : (change > 0 ? '+' : '') + rounded(change), 'تغییر وزن · ' + weightUnit],
          ].map(([value, label]) => (
            <div key={label} className="min-w-0 rounded-2xl bg-blue-500/[0.08] px-2 py-3 text-center">
              <strong dir="ltr" className="block text-lg font-black tabular-nums text-blue-700 dark:text-blue-300">{value}</strong>
              <span className="text-[11px] leading-relaxed text-(--label-2)">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Medication Effectiveness Card */}
      {!compact && (
        <section className={panel + ' flex flex-col gap-3'} aria-label="تحلیل اثرگذاری دارو">
          <header className="flex items-start gap-2.5">
            <CardIcon name="sparkles" tone="blue" size="sm" />
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-black text-(--label)">تحلیل اثرگذاری دارو</h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
                مقایسه کنترل اشتها و هوس غذایی در روزهای اوج اثر نسبت به پایان هفته
              </p>
            </div>
          </header>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="rounded-2xl bg-blue-500/[0.06] p-3">
              <div className="text-xs font-extrabold text-(--label)">اثر روی هوس غذایی و اشتها</div>
              {peakFoodNoise !== null || lateFoodNoise !== null || peakAppetite !== null || lateAppetite !== null ? (
                <div className="mt-2.5 space-y-2.5">
                  {[
                    {
                      label: 'روز ۱ تا ۲ بعد از تزریق (اوج اثر)',
                      val: peakFoodNoise ?? peakAppetite,
                      max: peakFoodNoise != null ? 10 : 3,
                      text: peakFoodNoise != null ? `${rounded(peakFoodNoise)} از ۱۰` : peakAppetite != null ? `${rounded(peakAppetite)} از ۳` : 'ثبت نشده',
                      barClass: 'bg-blue-600',
                    },
                    {
                      label: 'روز ۵ تا ۷ (پایان بازه)',
                      val: lateFoodNoise ?? lateAppetite,
                      max: lateFoodNoise != null ? 10 : 3,
                      text: lateFoodNoise != null ? `${rounded(lateFoodNoise)} از ۱۰` : lateAppetite != null ? `${rounded(lateAppetite)} از ۳` : 'ثبت نشده',
                      barClass: 'bg-sky-400',
                    },
                  ].map(item => (
                    <div key={item.label}>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-(--label-2)">{item.label}</span>
                        <strong className="font-bold text-blue-700 dark:text-blue-300">{item.text}</strong>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-blue-500/15">
                        <div
                          className={`h-full rounded-full ${item.barClass}`}
                          style={{ width: item.val != null ? `${Math.max(8, (item.val / item.max) * 100)}%` : '0%' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mb-0 mt-1.5 text-xs leading-relaxed text-(--label-2)">
                  با ثبت «اشتها» و «هوس غذایی» در تب امروز، نمودار مقایسه اوج اثر و پایان هفته اینجا فعال می‌شود.
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-blue-500/[0.06] p-3">
              <div className="text-xs font-extrabold text-(--label)">تحمل گوارشی پس از تزریق</div>
              <p className="mb-0 mt-1.5 text-xs leading-relaxed text-(--label-2)">
                {nextDayLogs.length
                  ? `در ${fa(nextDayLogs.filter(value => value > 0).length)} روز از ${fa(nextDayLogs.length)} روزِ بعد از تزریق، تهوع گزارش شده است.`
                  : 'برای روز بعد از تزریق هنوز ثبت تهوع در این بازه وجود ندارد.'}
              </p>
              <p className="mb-0 mt-2 text-[11px] font-medium text-(--label-2)">
                پوشش ثبت حال: {fa(totalLogs)} روز از {fa(days.length)} روز ({fa(measures.length)} ثبت وزن).
              </p>
            </div>
          </div>

          {doseBreakdown.length > 0 && (
            <div className="border-t border-(--sep) pt-3">
              <div className="mb-2 text-xs font-bold text-(--label-2)">مقایسه تزریق و اثرگذاری به تفکیک دوز</div>
              <div className="space-y-2">
                {doseBreakdown.map(item => (
                  <div key={item.doseMg} className="rounded-xl bg-blue-500/[0.06] p-2.5 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-20 shrink-0 font-black text-blue-700 dark:text-blue-300">{fa(item.doseMg)} میلی‌گرم</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-blue-500/15">
                        <div
                          className="h-full rounded-full bg-blue-600 dark:bg-blue-400"
                          style={{ width: `${Math.max(12, (item.count / maxDoseCount) * 100)}%` }}
                        />
                      </div>
                      <span className="w-16 shrink-0 text-end font-bold text-(--label-2)">{fa(item.count)} تزریق</span>
                    </div>
                    {(item.weightDiff != null || item.doseFoodNoise != null) && (
                      <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] text-(--label-2)">
                        {item.weightDiff != null && (
                          <span>
                            تغییر وزن: <strong className="text-blue-700 dark:text-blue-300">{item.weightDiff > 0 ? '+' : ''}{fa(item.weightDiff)} {weightUnit}</strong>
                          </span>
                        )}
                        {item.doseFoodNoise != null && (
                          <span>
                            میانگین هوس: <strong className="text-(--label)">{rounded(item.doseFoodNoise)} از ۱۰</strong>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Dual-series Bar Chart: Injections & Daily Check-ins */}
      {totalShots + totalLogs > 0 ? (
        <Glp1TrendChart
          title="تزریق و پیگیری حال"
          subtitle="مقایسه هفتگی تعداد تزریق‌های انجام‌شده و روزهای ثبت حال"
          rows={rows}
          series={activity}
          describe={row => fa(row.shots) + ' تزریق · ' + fa(row.logs) + ' روز ثبت حال'}
        />
      ) : (
        <section className={panel}>
          <header className="flex items-start gap-2.5">
            <CardIcon name="chart" tone="blue" size="sm" />
            <div>
              <h3 className="m-0 text-sm font-black">تزریق و پیگیری حال</h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">نمودار هفتگی فعالیت و پایبندی</p>
            </div>
          </header>
          <p className="mb-0 mt-3 text-xs text-(--label-2)">با ثبت اولین تزریق یا حال روزانه، نمودار اینجا نمایش داده می‌شود.</p>
        </section>
      )}

      {/* Interactive SVG Area Chart for Symptom / Effectiveness Metrics */}
      {!compact && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5" aria-label="شاخص حال">
            {Object.entries(labels).map(([key, meta]) => (
              <button
                key={key}
                type="button"
                aria-pressed={metric === key}
                onClick={() => setMetric(key)}
                className="min-h-10 rounded-xl bg-blue-500/[0.08] px-3 text-xs font-bold text-(--label-2) transition-colors aria-pressed:bg-blue-700 aria-pressed:text-white"
              >
                {meta.label}
              </button>
            ))}
          </div>
          <Glp1MetricAreaChart
            key={metric}
            title={metric === 'nausea' ? 'روند شدت تهوع در هر هفته' : 'روند هفتگی ' + labels[metric].label}
            subtitle={labels[metric].subtitle}
            rows={rows}
            metricKey={metric}
            maxScale={labels[metric].max}
            describe={row => (
              row[metric] == null
                ? labels[metric].label + ' ثبت نشده'
                : metric === 'nausea'
                  ? levels[row.nausea]
                  : metric === 'foodNoiseScore'
                    ? rounded(row[metric]) + ' از ۱۰'
                    : rounded(row[metric]) + ' از ۳'
            )}
          />
        </div>
      )}
    </section>
  )
}
