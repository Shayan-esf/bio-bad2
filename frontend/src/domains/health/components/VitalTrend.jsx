import { useId } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const HOUR_MS = 60 * 60 * 1000

function sampleTimestamp(sample) {
  if (!sample || typeof sample !== 'object') return null
  const raw =
    sample.time ??
    sample.timestamp ??
    sample.measuredAt ??
    sample.recordedAt ??
    sample.endTime ??
    sample.startTime ??
    sample.date
  if (raw == null) return null
  const ms = typeof raw === 'number' ? raw : Date.parse(raw)
  return Number.isFinite(ms) && ms > 0 ? ms : null
}

// Ordered samples, not evenly timed measurements. Keep the most recent ones at mobile width.
function chartReadings(samples, oxygen, fallback) {
  const items = []
  const limit = oxygen ? 24 : 80
  if (Array.isArray(samples)) {
    for (let i = samples.length - 1; i >= 0 && items.length < limit; i--) {
      const s = samples[i]
      const value = Number(
        oxygen ? s?.value ?? s?.percentage ?? s?.spo2 ?? s : s?.bpm ?? s?.averageBpm ?? s
      )
      if (Number.isFinite(value) && value > 0 && (!oxygen || value <= 100)) {
        items.push({ value, time: sampleTimestamp(s) })
      }
    }
  }
  return items.length ? items.reverse() : [{ value: fallback, time: null }]
}

// Horizontal tangents keep each segment inside its two actual readings.
function trace(points) {
  return points.reduce((path, { x, y }, i) => {
    if (!i) return 'M' + x + ' ' + y
    const prev = points[i - 1]
    const bend = (x - prev.x) * 0.36
    return path + ' C' + (prev.x + bend) + ' ' + prev.y + ' ' + (x - bend) + ' ' + y + ' ' + x + ' ' + y
  }, '')
}

function formatHourTick(ms, isFa) {
  const d = new Date(ms)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const text = `${hh}:${mm}`
  return isFa ? toPersianDigits(text) : text
}

export default function VitalTrend({
  samples,
  fallback,
  isFa,
  oxygen = false,
  measuredAt = null,
}) {
  const id = useId().replace(/:/g, '')
  const fmt = (n) => (isFa ? toPersianDigits(String(n)) : String(n))
  const readings = chartReadings(samples, oxygen, fallback)
  const values = readings.map((r) => r.value)
  const n = values.length
  const low = oxygen
    ? Math.max(0, Math.min(90, Math.floor((Math.min(...values) - 1) / 5) * 5))
    : Math.max(0, Math.floor((Math.min(...values) - 3) / 10) * 10)
  const high = oxygen ? 100 : Math.ceil((Math.max(...values) + 3) / 10) * 10

  const plotLeft = 34
  const plotRight = 318
  const plotWidth = plotRight - plotLeft
  const space = plotWidth / n
  const width = Math.min(19, space * 0.64)
  const points = readings.map(({ value, time }, i) => ({
    x: oxygen || n === 1 ? plotLeft + (i + 0.5) * space : plotLeft + (i * plotWidth) / (n - 1),
    y: 86 - ((value - low) * 76) / (high - low),
    value,
    time,
  }))
  const line = trace(points)
  const last = points.at(-1)
  const unit = oxygen ? (isFa ? '٪' : '%') : ''
  const label = oxygen ? (isFa ? 'اکسیژن خون' : 'SpO₂') : isFa ? 'ضربان قلب' : 'Heart rate'

  // Anchor the 6-hour X-axis to the latest measurement time (or now as fallback)
  const latestMs =
    last.time ?? (Number.isFinite(measuredAt) && measuredAt > 0 ? measuredAt : Date.now())
  const endHourMs = Math.floor(latestMs / HOUR_MS) * HOUR_MS
  const hourTicks = Array.from({ length: 7 }, (_, i) => {
    const ms = endHourMs - (6 - i) * HOUR_MS
    const x = plotLeft + (i * plotWidth) / 6
    const isLast = i === 6
    return {
      x,
      label: formatHourTick(isLast ? latestMs : ms, isFa),
      anchor: i === 0 ? 'start' : isLast ? 'end' : 'middle',
      isLast,
    }
  })

  return (
    <figure className="vital-trend" dir="ltr">
      <svg
        viewBox="0 0 320 112"
        role="img"
        aria-label={label + ' · ' + fmt(values.join('، '))}
      >
        <defs>
          <linearGradient id={id + 'fill'} x2="0" y2="1">
            <stop stopColor={oxygen ? '#a6fff7' : '#ff446c'} stopOpacity={oxygen ? 1 : 0.65} />
            <stop
              offset="1"
              stopColor={oxygen ? '#33b5ec' : '#ff446c'}
              stopOpacity={oxygen ? 0.58 : 0}
            />
          </linearGradient>
          <linearGradient
            id={id + 'ink'}
            gradientUnits="userSpaceOnUse"
            x1={plotLeft}
            x2={plotRight}
          >
            <stop stopColor="#ff7caf" />
            <stop offset=".6" stopColor="#ff5364" />
            <stop offset="1" stopColor="#ffc48d" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines & Y-axis ticks */}
        {[high, (low + high) / 2, low].map((tick, i) => (
          <g key={i}>
            <text x="1" y={14 + i * 38} fontSize="10.5" fill="currentColor" opacity="0.88">
              {fmt(tick)}
              {unit}
            </text>
            <path
              d={`M${plotLeft} ${10 + i * 38}H${plotRight}`}
              stroke="currentColor"
              strokeOpacity=".22"
              strokeDasharray="3 4"
            />
          </g>
        ))}

        {/* Data bars (SpO2) or smooth curve (Heart rate) */}
        {oxygen ? (
          points.map(({ x, y, value }, i) => (
            <rect
              key={i}
              x={x - width / 2}
              y={y}
              width={width}
              height={86 - y}
              rx={Math.min(4, width / 2)}
              fill={i === n - 1 ? '#fff' : 'url(#' + id + 'fill)'}
            >
              <title>
                {fmt(value)}
                {unit}
              </title>
            </rect>
          ))
        ) : (
          <>
            {n > 1 && (
              <>
                <path
                  d={line + ` V86 H${plotLeft} Z`}
                  fill={'url(#' + id + 'fill)'}
                />
                <path
                  d={line}
                  className="pulse-trace"
                  stroke={'url(#' + id + 'ink)'}
                  strokeWidth="3.3"
                  strokeLinecap="round"
                  fill="none"
                />
              </>
            )}
            <circle cx={last.x} cy={last.y} r="9" fill="#ff8475" opacity=".35" />
            <circle cx={last.x} cy={last.y} r="4.5" fill="#ff8569" stroke="white" strokeWidth="2" />
          </>
        )}

        {/* Bottom 6-hour timeline axis */}
        <g className="vital-trend-hours">
          {hourTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={tick.x}
                y1="88"
                x2={tick.x}
                y2="92"
                stroke="currentColor"
                strokeOpacity={tick.isLast ? '0.65' : '0.28'}
                strokeWidth="1"
              />
              <text
                x={tick.x}
                y="104"
                textAnchor={tick.anchor}
                fontSize="9.5"
                fontWeight={tick.isLast ? '700' : '500'}
                fill="currentColor"
                opacity={tick.isLast ? '0.96' : '0.72'}
              >
                {tick.label}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </figure>
  )
}
