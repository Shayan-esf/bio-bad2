import { useState, useMemo, useRef } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import {
  caffeineRemaining,
  calcBedtime,
  calcCaffeineCutoff,
  SLEEP_THRESHOLD_MG,
  DEFAULT_CAFFEINE_SETTINGS,
  formatTime24,
} from '../../../../lib/caffeine/caffeine.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'

export default function CaffeineTraceChart({
  entries = [],
  settings = DEFAULT_CAFFEINE_SETTINGS,
  dayDate = new Date(),
  now = new Date(),
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const svgRef = useRef(null)
  const [scrubFraction, setScrubFraction] = useState(null)

  const d = dayDate instanceof Date ? dayDate : new Date(dayDate)
  const bed = useMemo(() => calcBedtime(d, settings), [d, settings])
  const cutoff = useMemo(() => calcCaffeineCutoff(d, settings), [d, settings])

  // Window starts at 06:00 on the day and ends 1 hour after bedtime
  const start = useMemo(() => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 6, 0, 0), [d])
  const end = useMemo(() => new Date(bed.getTime() + 60 * 60 * 1000), [bed])
  const totalMinutes = Math.max(60, (end.getTime() - start.getTime()) / (1000 * 60))

  const nowMs = now.getTime()
  const nowFraction = Math.max(0, Math.min(1, (nowMs - start.getTime()) / (totalMinutes * 60 * 1000)))
  const cutoffFrac = Math.max(0, Math.min(1, (cutoff.getTime() - start.getTime()) / (totalMinutes * 60 * 1000)))
  const bedFrac = Math.max(0, Math.min(1, (bed.getTime() - start.getTime()) / (totalMinutes * 60 * 1000)))

  // Sample points along the curve
  const SAMPLES = 80
  const points = useMemo(() => {
    const list = []
    const halfLife = settings.halfLifeHours || 5.5
    for (let i = 0; i <= SAMPLES; i++) {
      const frac = i / SAMPLES
      const t = new Date(start.getTime() + frac * totalMinutes * 60 * 1000)
      const val = caffeineRemaining(entries, t, halfLife)
      list.push({ frac, val, time: t })
    }
    return list
  }, [entries, settings, start, totalMinutes])

  const workoutTargetMg = settings.preWorkoutTarget || 200

  const maxVal = useMemo(() => {
    const highest = points.reduce((m, p) => Math.max(m, p.val), 0)
    return Math.max(80, Math.max(highest, workoutTargetMg, SLEEP_THRESHOLD_MG) * 1.25)
  }, [points, workoutTargetMg])

  // Chart dimensions inside SVG
  const width = 360
  const height = 150
  const padTop = 16
  const padBottom = 22
  const padLeft = 32
  const padRight = 14
  const plotWidth = width - padLeft - padRight
  const plotHeight = height - padTop - padBottom

  const getX = frac => padLeft + frac * plotWidth
  const getY = val => padTop + (1 - val / maxVal) * plotHeight
  const thresholdY = getY(SLEEP_THRESHOLD_MG)
  const workoutTargetY = getY(workoutTargetMg)

  // Path generator
  const areaPath = useMemo(() => {
    if (points.length < 2) return ''
    let p = `M ${getX(0)} ${getY(0)}`
    for (const pt of points) {
      p += ` L ${getX(pt.frac).toFixed(1)} ${getY(pt.val).toFixed(1)}`
    }
    p += ` L ${getX(1)} ${padTop + plotHeight} L ${getX(0)} ${padTop + plotHeight} Z`
    return p
  }, [points, maxVal])

  const pastPath = useMemo(() => {
    if (points.length < 2) return ''
    const pastPts = points.filter(p => p.frac <= nowFraction)
    if (pastPts.length === 0) return ''
    let p = `M ${getX(pastPts[0].frac).toFixed(1)} ${getY(pastPts[0].val).toFixed(1)}`
    for (let i = 1; i < pastPts.length; i++) {
      p += ` L ${getX(pastPts[i].frac).toFixed(1)} ${getY(pastPts[i].val).toFixed(1)}`
    }
    const nowVal = caffeineRemaining(entries, now, settings.halfLifeHours)
    p += ` L ${getX(nowFraction).toFixed(1)} ${getY(nowVal).toFixed(1)}`
    return p
  }, [points, nowFraction, entries, now, settings, maxVal])

  const futurePath = useMemo(() => {
    if (points.length < 2) return ''
    const nowVal = caffeineRemaining(entries, now, settings.halfLifeHours)
    let p = `M ${getX(nowFraction).toFixed(1)} ${getY(nowVal).toFixed(1)}`
    const futurePts = points.filter(p => p.frac > nowFraction)
    for (const pt of futurePts) {
      p += ` L ${getX(pt.frac).toFixed(1)} ${getY(pt.val).toFixed(1)}`
    }
    return p
  }, [points, nowFraction, entries, now, settings, maxVal])

  // Calculation 1: When does caffeine effect end? (sub-perceptual threshold <= 20mg)
  const currentMg = useMemo(() => {
    return Math.round(caffeineRemaining(entries, now, settings.halfLifeHours))
  }, [entries, now, settings.halfLifeHours])

  const clearedTime = useMemo(() => {
    if (!entries.length || currentMg <= 20) return null
    const halfLife = settings.halfLifeHours || 5.5
    // currentMg * 0.5^(dt/halfLife) = 20 => dt = halfLife * log2(currentMg/20)
    const hoursToClear = halfLife * Math.log2(currentMg / 20)
    return new Date(now.getTime() + hoursToClear * 3600 * 1000)
  }, [entries.length, currentMg, now, settings.halfLifeHours])

  const clearedFrac = useMemo(() => {
    if (!clearedTime) return null
    const frac = (clearedTime.getTime() - start.getTime()) / (totalMinutes * 60 * 1000)
    return Math.max(0, Math.min(1, frac))
  }, [clearedTime, start, totalMinutes])

  // Interaction Handler
  const handlePointer = e => {
    if (!svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const clientX = e.clientX || (e.touches && e.touches[0]?.clientX) || 0
    const localX = clientX - rect.left
    const frac = Math.max(0, Math.min(1, (localX - padLeft) / plotWidth))
    setScrubFraction(frac)
  }

  const activeFrac = scrubFraction !== null ? scrubFraction : nowFraction
  const activeTime = new Date(start.getTime() + activeFrac * totalMinutes * 60 * 1000)
  const activeMg = Math.round(caffeineRemaining(entries, activeTime, settings.halfLifeHours))
  const bedtimeMg = Math.round(caffeineRemaining(entries, bed, settings.halfLifeHours))

  // Markers for consumed drinks
  const drinkMarkers = useMemo(() => {
    return entries.map(e => {
      const entryTime = new Date(e.at).getTime()
      const frac = (entryTime - start.getTime()) / (totalMinutes * 60 * 1000)
      if (frac < 0 || frac > 1) return null
      const val = caffeineRemaining(entries, new Date(entryTime), settings.halfLifeHours)
      return {
        id: e.id,
        name: e.name,
        mg: e.mg,
        frac,
        x: getX(frac),
        y: getY(val),
      }
    }).filter(Boolean)
  }, [entries, start, totalMinutes, settings, maxVal])

  // Time ticks along axis
  const timeTicks = [0, 0.25, 0.5, 0.75, 1].map(frac => {
    const t = new Date(start.getTime() + frac * totalMinutes * 60 * 1000)
    return {
      frac,
      x: getX(frac),
      label: formatTime24(t, isFa),
    }
  })

  const isNowInDangerZone = now.getTime() >= cutoff.getTime()
  const cutoffStr = formatTime24(cutoff, isFa)
  const clearedStr = clearedTime ? formatTime24(clearedTime, isFa) : null

  return (
    <div
      className="card coffee"
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CardIcon name="chart" tone="coffee" size="md" />
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? 'رد کافئین در بدنت' : 'Caffeine Elimination Curve'}
            </h3>
            <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
              {isFa
                ? `نیمه‌عمر ${toPersianDigits(settings.halfLifeHours || 5.5)} ساعت · مدل پاکسازی بدن`
                : `Half-life ${settings.halfLifeHours || 5.5}h · CDC Clearance Model`}
            </div>
          </div>
        </div>
      </div>

      {/* Direct Answers to User Needs: 1) Effect End Time & 2) Sleep Danger Zone */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 8,
          marginBottom: 12,
        }}
      >
        {/* Answer 1: When effect ends */}
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 12,
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, color: '#A77450' }}>
            <Icon name="bolt" style={{ fontSize: 12 }} />
            <span>{isFa ? 'پایان اثر دوز فعلی' : 'Caffeine Effect Ends'}</span>
          </div>
          <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)', marginTop: 3 }}>
            {clearedStr
              ? (isFa ? `حدود ساعت ${clearedStr}` : `~${clearedStr}`)
              : (isFa ? 'هم‌اکنون پاکسازی شده' : 'Already Cleared')}
          </div>
          <div className="muted small" style={{ fontSize: 10, marginTop: 2, lineHeight: 1.4 }}>
            {clearedStr
              ? (isFa
                  ? (clearedTime.getTime() < cutoff.getTime()
                      ? 'بعد از این ساعت اگر خواستی می‌توانی دوباره بنوشی.'
                      : 'اما چون بعد از ساعت کات‌آف است، مصرف نکن!')
                  : 'Stimulant drops below 20mg.')
              : (isFa ? 'کافئین فعالی در خونت نمانده است.' : 'No active caffeine in blood.')}
          </div>
        </div>

        {/* Answer 2: Where NOT to drink (Sleep Danger Cutoff) */}
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 12,
            background: isNowInDangerZone ? 'rgba(239, 68, 68, 0.08)' : 'rgba(16, 185, 129, 0.08)',
            border: `1px solid ${isNowInDangerZone ? '#ef4444' : '#059669'}33`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, color: isNowInDangerZone ? '#ef4444' : '#059669' }}>
            <Icon name={isNowInDangerZone ? 'xmark' : 'moon'} style={{ fontSize: 12 }} />
            <span>{isFa ? 'مرز تداخل با خواب' : 'Sleep Danger Cutoff'}</span>
          </div>
          <div style={{ fontSize: 15, fontWeight: 800, color: isNowInDangerZone ? '#ef4444' : '#059669', marginTop: 3 }}>
            {isFa ? `از ساعت ${cutoffStr} به بعد` : `After ${cutoffStr}`}
          </div>
          <div className="muted small" style={{ fontSize: 10, marginTop: 2, lineHeight: 1.4, color: isNowInDangerZone ? '#ef4444' : 'var(--label-2)' }}>
            {isFa
              ? (isNowInDangerZone
                  ? '⛔ اکنون در محدودهٔ خطری؛ هر مصرفی خواب را مختل می‌کند.'
                  : '✓ قبل از این ساعت بخور تا شب زیر ۵۰mg پاکسازی شود.')
              : 'Keep under 50mg for deep sleep.'}
          </div>
        </div>
      </div>

      {/* Numerical Figures Row (Scrub / Live vs Bedtime) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1px 1fr',
          alignItems: 'center',
          gap: 12,
          padding: '8px 12px',
          background: 'var(--surface-2)',
          borderRadius: 12,
          marginBottom: 12,
          border: '1px solid var(--sep)',
        }}
      >
        <div>
          <div className="muted small" style={{ fontSize: 10.5 }}>
            {scrubFraction !== null
              ? (isFa ? `ساعت ${formatTime24(activeTime, isFa)}` : formatTime24(activeTime, isFa))
              : (isFa ? 'همین حالا' : 'Right Now')}
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#A77450', letterSpacing: '-0.02em', marginTop: 1 }}>
            {toPersianDigits(activeMg)} <span style={{ fontSize: 11, fontWeight: 600 }}>mg</span>
          </div>
        </div>

        <div style={{ background: 'var(--sep)', height: 32 }} />

        <div>
          <div className="muted small" style={{ fontSize: 10.5 }}>
            {isFa ? `هنگام خواب (${formatTime24(bed, isFa)})` : `At Bedtime (${formatTime24(bed, isFa)})`}
          </div>
          <div
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: bedtimeMg > SLEEP_THRESHOLD_MG ? '#d97706' : '#059669',
              letterSpacing: '-0.02em',
              marginTop: 1,
            }}
          >
            {toPersianDigits(bedtimeMg)} <span style={{ fontSize: 11, fontWeight: 600 }}>mg</span>
          </div>
        </div>
      </div>

      {/* SVG Interactive Chart with Danger Sleep Zone */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          touchAction: 'none',
          userSelect: 'none',
          cursor: 'crosshair',
        }}
        onPointerDown={handlePointer}
        onPointerMove={e => {
          if (e.buttons === 1) handlePointer(e)
        }}
        onPointerUp={() => {}}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id="traceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A77450" stopOpacity="0.28" />
              <stop offset="85%" stopColor="#A77450" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#A77450" stopOpacity="0" />
            </linearGradient>

            {/* Pattern for Sleep Danger Zone */}
            <pattern id="sleepDangerStripes" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#ef4444" strokeWidth="1.5" strokeOpacity="0.12" />
            </pattern>
          </defs>

          {/* Shaded Sleep Danger Zone (From Cutoff to Chart End) */}
          {cutoffFrac < 1 && (
            <g>
              <rect
                x={getX(cutoffFrac)}
                y={padTop}
                width={Math.max(10, getX(1) - getX(cutoffFrac))}
                height={plotHeight}
                fill="url(#sleepDangerStripes)"
              />
              <rect
                x={getX(cutoffFrac)}
                y={padTop}
                width={Math.max(10, getX(1) - getX(cutoffFrac))}
                height={plotHeight}
                fill="#ef4444"
                fillOpacity="0.04"
              />
            </g>
          )}

          {/* Background Area Fill */}
          <path d={areaPath} fill="url(#traceGrad)" />

          {/* Pre-Workout Optimal Caffeine Threshold Line (e.g. 200mg) */}
          {workoutTargetY >= padTop && workoutTargetY <= padTop + plotHeight && (
            <g>
              <line
                x1={padLeft}
                y1={workoutTargetY}
                x2={width - padRight}
                y2={workoutTargetY}
                stroke="#D97706"
                strokeWidth="1.2"
                strokeDasharray="4 4"
                strokeOpacity="0.85"
              />
              <text
                x={width - padRight - 2}
                y={workoutTargetY - 4}
                textAnchor="end"
                fontSize="8.5"
                fill="#D97706"
                fontWeight="800"
              >
                {isFa ? `کافئین بهینه تمرین (${toPersianDigits(workoutTargetMg)} mg)` : `Workout Target (${workoutTargetMg}mg)`}
              </text>
            </g>
          )}

          {/* 50mg Sleep Safe Threshold Line */}
          <line
            x1={padLeft}
            y1={thresholdY}
            x2={width - padRight}
            y2={thresholdY}
            stroke="#8C73CC"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            strokeOpacity="0.75"
          />
          <text
            x={width - padRight - 2}
            y={thresholdY - 4}
            textAnchor="end"
            fontSize="8.5"
            fill="#8C73CC"
            fontWeight="700"
          >
            {isFa ? 'مرز خواب (۵۰ mg)' : 'Sleep Line 50mg'}
          </text>

          {/* Cutoff Vertical Line (Where NOT to drink) */}
          {cutoffFrac > 0 && cutoffFrac <= 1 && (
            <g>
              <line
                x1={getX(cutoffFrac)}
                y1={padTop}
                x2={getX(cutoffFrac)}
                y2={padTop + plotHeight}
                stroke="#dc2626"
                strokeWidth="1.4"
                strokeDasharray="3 3"
              />
              <rect
                x={getX(cutoffFrac) - 28}
                y={padTop - 13}
                width="56"
                height="12"
                rx="4"
                fill="#dc2626"
                fillOpacity="0.15"
              />
              <text
                x={getX(cutoffFrac)}
                y={padTop - 4}
                textAnchor="middle"
                fontSize="8"
                fill="#dc2626"
                fontWeight="800"
              >
                {isFa ? `کات‌آف (${cutoffStr})` : `Cutoff (${cutoffStr})`}
              </text>
            </g>
          )}

          {/* Bedtime Vertical Marker */}
          {bedFrac <= 1 && (
            <g>
              <line
                x1={getX(bedFrac)}
                y1={padTop}
                x2={getX(bedFrac)}
                y2={padTop + plotHeight}
                stroke="#8C73CC"
                strokeWidth="1.2"
                strokeDasharray="2 2"
                strokeOpacity="0.8"
              />
              <text
                x={getX(bedFrac)}
                y={padTop - 4}
                textAnchor="middle"
                fontSize="8"
                fill="#8C73CC"
                fontWeight="700"
              >
                {isFa ? 'خواب' : 'Bed'}
              </text>
            </g>
          )}

          {/* Past Curve (Solid Line) */}
          {pastPath && (
            <path
              d={pastPath}
              fill="none"
              stroke="#A77450"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          )}

          {/* Future Curve (Dashed Line) */}
          {futurePath && (
            <path
              d={futurePath}
              fill="none"
              stroke="#A77450"
              strokeWidth="2"
              strokeDasharray="4 3"
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
          )}

          {/* Consumption Marks */}
          {drinkMarkers.map(m => (
            <g key={m.id}>
              <line
                x1={m.x}
                y1={m.y}
                x2={m.x}
                y2={padTop + plotHeight}
                stroke="#A77450"
                strokeWidth="1"
                strokeOpacity="0.25"
              />
              <circle cx={m.x} cy={m.y} r="5" fill="#fff" stroke="#A77450" strokeWidth="2" />
              <circle cx={m.x} cy={m.y} r="2.5" fill="#A77450" />
              {m.mg >= 60 && (
                <text
                  x={m.x}
                  y={m.y - 7}
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="700"
                  fill="#A77450"
                >
                  +{toPersianDigits(m.mg)}
                </text>
              )}
            </g>
          ))}

          {/* Cleared Point Indicator (Where effect ends) */}
          {clearedFrac !== null && clearedFrac <= 1 && (
            <g>
              <line
                x1={getX(clearedFrac)}
                y1={getY(20)}
                x2={getX(clearedFrac)}
                y2={padTop + plotHeight}
                stroke="#059669"
                strokeWidth="1"
                strokeDasharray="2 2"
                strokeOpacity="0.5"
              />
              <circle cx={getX(clearedFrac)} cy={getY(20)} r="3.5" fill="#059669" />
              <text
                x={getX(clearedFrac)}
                y={padTop + plotHeight - 4}
                textAnchor="middle"
                fontSize="7.5"
                fill="#059669"
                fontWeight="700"
              >
                {isFa ? 'پایان اثر' : 'Cleared'}
              </text>
            </g>
          )}

          {/* Interactive Scrubber Indicator */}
          {activeFrac >= 0 && activeFrac <= 1 && (
            <g>
              <line
                x1={getX(activeFrac)}
                y1={padTop}
                x2={getX(activeFrac)}
                y2={padTop + plotHeight}
                stroke="#A77450"
                strokeWidth="1.5"
              />
              <circle
                cx={getX(activeFrac)}
                cy={getY(activeMg)}
                r="4.5"
                fill="#A77450"
                stroke="#fff"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Bottom Time Axis Ticks */}
          <line
            x1={padLeft}
            y1={padTop + plotHeight}
            x2={width - padRight}
            y2={padTop + plotHeight}
            stroke="var(--sep)"
            strokeWidth="1"
          />
          {timeTicks.map(t => (
            <text
              key={t.frac}
              x={t.x}
              y={padTop + plotHeight + 13}
              textAnchor="middle"
              fontSize="8"
              fill="var(--label-3)"
              fontWeight="600"
            >
              {toPersianDigits(t.label)}
            </text>
          ))}
        </svg>
      </div>

      {/* Chart Legend */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, flexWrap: 'wrap', marginTop: 10, fontSize: 10.5 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 14, height: 2, borderBottom: '2px dashed #D97706', display: 'inline-block' }} />
          <span style={{ color: '#D97706', fontWeight: 700 }}>
            {isFa ? `دوز بهینه تمرین (${toPersianDigits(workoutTargetMg)} mg)` : `Workout Target (${workoutTargetMg}mg)`}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 14, height: 2, borderBottom: '2px dashed #8C73CC', display: 'inline-block' }} />
          <span style={{ color: '#8C73CC', fontWeight: 700 }}>
            {isFa ? 'مرز خواب (۵۰ mg)' : 'Sleep Line (50mg)'}
          </span>
        </div>
      </div>

      {/* Scrub Tip / Scrubber guide */}
      <div style={{ textAlign: 'center', marginTop: 6 }}>
        <span className="muted small" style={{ fontSize: 9.5 }}>
          {isFa
            ? 'انگشتت را روی نمودار بکش تا غلظت کافئین در هر ساعت را ببینی'
            : 'Drag along chart to preview plasma level at any hour'}
        </span>
      </div>
    </div>
  )
}
