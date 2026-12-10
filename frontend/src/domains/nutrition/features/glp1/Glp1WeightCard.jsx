import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { isoOf, toPersianDigits as fa } from '@shared/lib/i18n/format.js'

const dateLabel = day => new Date(day + 'T12:00:00').toLocaleDateString('fa-IR', { day: 'numeric', month: 'long' })
const shortDate = day => new Date(day + 'T12:00:00').toLocaleDateString('fa-IR', { day: 'numeric', month: 'short' })

export default function Glp1WeightCard({ injections, weights = [], unit, date }) {
  const gradId = useId()
  const [selectedDay, setSelectedDay] = useState(null)

  const shotsByDay = new Map()
  for (const shot of injections) {
    const time = new Date(shot.date)
    if (!shot.date || !Number.isFinite(+time)) continue
    const day = isoOf(time)
    if (day > date) continue
    const doses = shotsByDay.get(day) || []
    if (Number.isFinite(Number(shot.doseMg)) && Number(shot.doseMg) > 0) doses.push(Number(shot.doseMg))
    shotsByDay.set(day, doses)
  }
  const shotDays = [...shotsByDay.keys()].sort()
  const firstDay = shotDays[0]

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
  const pctChange = diff !== null && first[1] > 0 ? Math.round((Math.abs(diff) / first[1]) * 1000) / 10 : null
  const elapsedDays = ordered.length > 1
    ? Math.max(1, Math.round((Date.parse(last[0] + 'T12:00:00') - Date.parse(first[0] + 'T12:00:00')) / 86400000))
    : 0
  const weeklyRate = diff !== null && elapsedDays >= 7
    ? Math.round((diff / (elapsedDays / 7)) * 10) / 10
    : null
  const unitLabel = unit === 'lb' ? 'پوند' : 'کیلوگرم'
  const amount = value => `${fa(Math.round(value * 10) / 10)} ${unitLabel}`

  // Build SVG area/line plot for up to 12 most recent points
  const chartPoints = ordered.slice(-12)
  const minW = chartPoints.length ? Math.min(...chartPoints.map(([, w]) => w)) : 0
  const maxW = chartPoints.length ? Math.max(...chartPoints.map(([, w]) => w)) : 1
  const padY = Math.max(0.5, (maxW - minW) * 0.18)
  const yMin = minW - padY
  const yMax = maxW + padY
  const W = 320
  const H = 126
  const padX = 20
  const topY = 12
  const bottomY = 92

  const visibleShotDays = shotDays.slice(-12).filter(day => ordered.length <= 12 || day >= chartPoints[0][0])
  const timeline = [...visibleShotDays, ...chartPoints.map(([day]) => day)].sort()
  const start = Date.parse(timeline[0])
  const end = Date.parse(timeline.at(-1))
  const xFor = day => start === end ? W / 2 : padX + (Date.parse(day) - start) / (end - start) * (W - padX * 2)
  const doseLabel = day => shotsByDay.get(day).map(dose => dose.toLocaleString('fa-IR')).join('، ')

  const plotted = chartPoints.map(([day, weight]) => {
    const y = yMax === yMin
      ? (topY + bottomY) / 2
      : bottomY - ((weight - yMin) / (yMax - yMin)) * (bottomY - topY)
    return { day, weight, x: xFor(day), y, hasShot: shotsByDay.has(day) }
  })

  const linePath = plotted.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ')
  const areaPath = plotted.length > 1
    ? `${linePath} L ${plotted.at(-1).x.toFixed(1)} ${bottomY} L ${plotted[0].x.toFixed(1)} ${bottomY} Z`
    : ''
  const activePoint = plotted.find(pt => pt.day === selectedDay) || plotted.at(-1)

  return (
    <section className="card blue flex flex-col gap-3 p-4 sm:p-5" aria-labelledby="glp1-weight-title">
      <header className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="scale" tone="blue" size="sm" />
          <div className="min-w-0">
            <h2 id="glp1-weight-title" className="m-0 text-sm font-black text-(--label)">روند وزن و دوز ثبت‌شده</h2>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {firstDay ? `از ${dateLabel(firstDay)} · همگام با کارت وزن` : 'مقایسه وزن‌های ثبت‌شده با تزریق‌ها'}
            </p>
          </div>
        </div>
        {pctChange !== null && diff !== 0 && (
          <span className="shrink-0 rounded-full bg-blue-500/15 px-2.5 py-1 text-[11px] font-black text-blue-800 dark:text-blue-200">
            {fa(pctChange)}٪ {diff < 0 ? 'کاهش' : 'افزایش'}
          </span>
        )}
      </header>

      {diff === null ? (
        <p className="m-0 rounded-xl bg-blue-500/[0.07] p-3 text-xs leading-relaxed text-(--label-2)">
          {firstDay
            ? (first ? `وزن ثبت‌شده در ${dateLabel(first[0])}، ${amount(first[1])}. برای رسم نمودار تغییر وزن، یک روز دیگر هم وزن ثبت کن.` : 'هنوز وزنی از روز اولین تزریق به بعد ثبت نشده.')
            : 'با ثبت اولین تزریق و وزن، نمودار کاهش وزن این دوره اینجا نمایش داده می‌شود.'}
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="m-0 text-xl font-black text-blue-800 dark:text-blue-200">
              {diff === 0 ? 'بدون تغییر وزن' : `${amount(Math.abs(diff))} ${diff < 0 ? 'کاهش' : 'افزایش'} وزن`}
            </p>
            {weeklyRate !== null && (
              <span className="rounded-lg bg-blue-500/10 px-2 py-1 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                میانگین هفتگی: {weeklyRate > 0 ? '+' : ''}{amount(weeklyRate)}
              </span>
            )}
          </div>

          <dl className="m-0 grid grid-cols-2 gap-2 text-xs">
            {[[first, 'اولین وزن دوره'], [last, 'آخرین وزن دوره']].map(([reading, label]) => (
              <div key={label} className="rounded-xl bg-(--surface-card) p-2.5">
                <dt className="text-[11px] text-(--label-2)">{label}</dt>
                <dd className="m-0 mt-1 text-sm font-black">{amount(reading[1])}</dd>
                <dd className="m-0 mt-0.5 text-[11px] text-(--label-2)">{dateLabel(reading[0])}</dd>
              </div>
            ))}
          </dl>

        </>
      )}

      {plotted.length > 0 && (
          <div className="rounded-2xl bg-(--surface-card) p-3" aria-label="نمودار روند وزن دوره">
            <div className="mb-1 flex items-center justify-between text-[11px] text-(--label-2)">
              <span className="font-bold text-(--label)">نمودار تغییرات وزن</span>
              <span className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1">
                  <span className="size-2 rounded-full bg-blue-600" />وزن
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="size-2 rotate-45 bg-indigo-500" />روز تزریق
                </span>
              </span>
            </div>

            <svg
              role="img"
              aria-label="نمودار خطی وزن‌های ثبت‌شده در دوره GLP-1"
              viewBox={`0 0 ${W} ${H}`}
              className="h-32 w-full overflow-visible"
            >
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgb(37, 99, 235)" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="rgb(37, 99, 235)" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0, 0.5, 1].map(step => {
                const y = topY + step * (bottomY - topY)
                return (
                  <line
                    key={step}
                    x1={padX}
                    x2={W - padX}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.08"
                    strokeDasharray="3 3"
                  />
                )
              })}

              {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
              {visibleShotDays.map((day, idx) => {
                const x = xFor(day)
                const rawDoses = shotsByDay.get(day) || []
                const pillText = rawDoses.length > 0 ? `${fa(String(rawDoses.at(-1)).replace('.', '/'))}mg` : null
                const showPill = pillText && (visibleShotDays.length <= 5 || idx === 0 || idx === visibleShotDays.length - 1 || idx % 2 === 0)
                const pillX = Math.max(22, Math.min(W - 22, x))
                return (
                  <g key={day}>
                    <line x1={x} x2={x} y1={topY} y2={bottomY} stroke="rgb(79, 70, 229)" strokeOpacity="0.55" strokeDasharray="3 3">
                      <title>{dateLabel(day)}، {doseLabel(day) || 'دوز ثبت نشده'}</title>
                    </line>
                    {showPill && (
                      <g transform={`translate(${pillX}, ${bottomY + 12})`}>
                        <rect x="-18" y="-8" width="36" height="15" rx="7.5" fill="rgb(79, 70, 229)" fillOpacity="0.14" />
                        <text x="0" y="2.5" textAnchor="middle" dir="ltr" className="fill-indigo-700 text-[8.5px] font-black dark:fill-indigo-300">
                          {pillText}
                        </text>
                      </g>
                    )}
                  </g>
                )
              })}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="rgb(37, 99, 235)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {plotted.map(pt => {
                const isSelected = activePoint?.day === pt.day
                return (
                  <g
                    key={pt.day}
                    role="button"
                    tabIndex={0}
                    aria-label={`${dateLabel(pt.day)}، ${amount(pt.weight)}`}
                    onClick={() => setSelectedDay(pt.day)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedDay(pt.day) } }}
                    className="cursor-pointer outline-none"
                  >
                    <circle cx={pt.x} cy={pt.y} r="12" fill="transparent" />
                    {isSelected && <circle cx={pt.x} cy={pt.y} r="7" fill="rgb(37, 99, 235)" fillOpacity="0.2" />}
                    {pt.hasShot ? (
                      <rect
                        x={pt.x - 4}
                        y={pt.y - 4}
                        width="8"
                        height="8"
                        rx="1.5"
                        transform={`rotate(45 ${pt.x} ${pt.y})`}
                        fill="rgb(79, 70, 229)"
                        stroke="white"
                        strokeWidth="1.5"
                      />
                    ) : (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? 4.5 : 3.5}
                        fill="rgb(37, 99, 235)"
                        stroke="white"
                        strokeWidth="1.5"
                      />
                    )}
                  </g>
                )
              })}

              {/* X-axis edge labels */}
              {plotted.length > 0 && (
                <>
                  <text x={plotted[0].x} y={H - 2} textAnchor="start" className="fill-(--label-2) text-[9px]">
                    {shortDate(plotted[0].day)}
                  </text>
                  {plotted.length > 1 && (
                    <text x={plotted.at(-1).x} y={H - 2} textAnchor="end" className="fill-(--label-2) text-[9px]">
                      {shortDate(plotted.at(-1).day)}
                    </text>
                  )}
                </>
              )}
            </svg>

            {activePoint && (
              <div className="mt-1 flex items-center justify-between rounded-xl bg-blue-500/[0.07] px-3 py-2 text-xs" aria-live="polite">
                <span className="font-bold text-(--label)">
                  {dateLabel(activePoint.day)}
                  {activePoint.hasShot && (
                    <span className="ms-1.5 rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                      {doseLabel(activePoint.day) ? `${doseLabel(activePoint.day)} میلی‌گرم` : 'روز تزریق'}
                    </span>
                  )}
                </span>
                <strong className="font-black text-blue-700 dark:text-blue-300">{amount(activePoint.weight)}</strong>
              </div>
            )}
          </div>
      )}

      {visibleShotDays.length > 0 && (
        <details className="rounded-xl bg-(--surface-2) px-3 py-2 text-xs">
          <summary className="cursor-pointer font-bold">دوزهای اخیر روی خط زمان</summary>
          <dl className="m-0 mt-2 grid gap-2">
            {[...visibleShotDays].reverse().map(day => (
              <div className="flex justify-between gap-2" key={day}>
                <dt>{dateLabel(day)}</dt>
                <dd className="m-0 font-bold">{doseLabel(day) ? `${doseLabel(day)} میلی‌گرم` : 'دوز ثبت نشده'}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}

      <Link to="/weight-trend" className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-blue-500/10 px-3 text-xs font-bold text-blue-700 transition-colors hover:bg-blue-500/15 dark:text-blue-300">
        ثبت وزن و گزارش کامل <Icon name="chevronLeft" size={15} />
      </Link>
    </section>
  )
}
