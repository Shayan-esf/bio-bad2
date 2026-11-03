import { useState, useMemo, useRef } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  PREGNANCY_TEMPERATURE,
  pregnancyBriefFor
} from '../../lib/womens/womens-model.js'

/**
 * PregnancyBriefCard («خوب است بدانی»)
 * 1:1 port of Flutter `PregnancyBriefCard` from `pregnancy_cards.dart`.
 * Collapsed to one line by default, expandable to read full clinical body
 * and focus target for the current gestational week.
 */
export function PregnancyBriefCard({ week = 22, trimester = 2 }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [isOpen, setIsOpen] = useState(false)
  const brief = useMemo(() => pregnancyBriefFor(week, trimester), [week, trimester])

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2.5">
        <div className="text-[#FF4D6D] shrink-0">
          <Icon name="menuBook" size={15} />
        </div>
        <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
          {isFa
            ? `خوب است بدانی — هفته‌ی ${toPersianDigits(week)}`
            : `Good to know — Week ${week}`}
        </h4>
      </div>

      {/* Headline */}
      <p className="text-[11.5px] font-semibold leading-[1.95] text-[#0A090A] dark:text-slate-100 m-0">
        {brief.headline}
      </p>

      {/* Collapsible Body & Tracking target */}
      {isOpen && (
        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-white/5 space-y-3 transition-all">
          <p className="text-[11px] leading-[2] text-[#777677] dark:text-slate-400 m-0">
            {brief.body}
          </p>

          {brief.tracking && (
            <div className="p-3 rounded-[14px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800 flex items-center gap-2">
              <div className="text-[#8B5CF6] shrink-0">
                <Icon name="trackChanges" size={13} />
              </div>
              <p className="text-[10px] font-bold leading-[1.8] text-[#0A090A] dark:text-slate-200 m-0">
                {isFa
                  ? `این هفته دنبال این باش: ${brief.tracking}`
                  : `Focus this week: ${brief.tracking}`}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Expand/Collapse Toggle Button */}
      <div className="mt-1.5 flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center gap-1 py-1 text-[10.5px] font-extrabold text-[#FF4D6D] cursor-pointer focus:outline-none hover:opacity-85 transition-opacity"
        >
          <span>
            {isOpen
              ? (isFa ? 'کمتر' : 'Show less')
              : (isFa ? 'بیشتر بخوان' : 'Read more')}
          </span>
          <Icon name={isOpen ? 'chevronUp' : 'chevronDown'} size={15} />
        </button>
      </div>
    </div>
  )
}

/**
 * PregnancyTemperatureCard («دمای پوست در بارداری»)
 * 1:1 port of Flutter `PregnancyTemperatureCard` from `pregnancy_cards.dart`.
 * Forty-week gestational skin temperature chart with reference band,
 * whole vs trimester switcher, interactive week scrubber, and verdict badge.
 */
export function PregnancyTemperatureCard({ week = 22, trimester = 2 }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [wholePregnancy, setWholePregnancy] = useState(true)
  const [pickedIndex, setPickedIndex] = useState(null)
  const svgRef = useRef(null)

  const weeks = useMemo(() => {
    if (wholePregnancy) return PREGNANCY_TEMPERATURE
    const [from, to] =
      trimester === 1 ? [1, 13] : trimester === 2 ? [14, 27] : [28, 40]
    return PREGNANCY_TEMPERATURE.filter((e) => e.week >= from && e.week <= to)
  }, [wholePregnancy, trimester])

  const reading = useMemo(() => {
    if (weeks.length === 0) return null
    if (pickedIndex !== null && pickedIndex >= 0 && pickedIndex < weeks.length) {
      return weeks[pickedIndex]
    }
    for (let i = weeks.length - 1; i >= 0; i--) {
      if (weeks[i].average !== null) return weeks[i]
    }
    return weeks[weeks.length - 1]
  }, [weeks, pickedIndex])

  // Chart dimensions & math
  const width = 340
  const height = 168
  const gutter = 30.0
  const top = 6.0
  const bottom = height - 22
  const plotWidth = width - gutter
  const step = plotWidth / (weeks.length || 1)
  const minDeg = -0.2
  const maxDeg = 0.6

  const getY = (degrees) =>
    bottom - ((degrees - minDeg) / (maxDeg - minDeg)) * (bottom - top)
  const getX = (index) => width - (index + 0.5) * step

  const handlePointerPick = (e) => {
    if (!svgRef.current || weeks.length === 0) return
    const rect = svgRef.current.getBoundingClientRect()
    const clientX = e.clientX ?? (e.touches && e.touches[0]?.clientX) ?? 0
    const localX = clientX - rect.left
    const normalizedSvgX = (localX / rect.width) * width
    const clampedX = Math.max(gutter, Math.min(width, normalizedSvgX))
    const offsetFromRight = width - clampedX
    const index = Math.floor(offsetFromRight / Math.max(step, 1))
    const clampedIndex = Math.max(0, Math.min(weeks.length - 1, index))
    setPickedIndex(clampedIndex)
  }

  // Band verdict calculation
  const verdict = useMemo(() => {
    if (!reading || reading.average === null) {
      return { label: isFa ? 'داده‌ی کافی نیست' : 'No data', color: '#777677' }
    }
    if (reading.average < reading.low) {
      return { label: isFa ? 'پایین‌تر از محدوده' : 'Below range', color: '#8B5CF6' }
    }
    if (reading.average > reading.high) {
      return { label: isFa ? 'بالاتر از محدوده' : 'Above range', color: '#FF4D6D' }
    }
    return { label: isFa ? 'در محدوده‌ی مرجع' : 'In reference range', color: '#10B981' }
  }, [reading, isFa])

  // Reference band path
  const bandPath = useMemo(() => {
    if (weeks.length === 0) return ''
    let p = `M ${getX(0)} ${getY(weeks[0].high)}`
    for (let i = 1; i < weeks.length; i++) {
      p += ` L ${getX(i)} ${getY(weeks[i].high)}`
    }
    for (let i = weeks.length - 1; i >= 0; i--) {
      p += ` L ${getX(i)} ${getY(weeks[i].low)}`
    }
    p += ' Z'
    return p
  }, [weeks, step])

  // User line paths (segmented on null)
  const lineRuns = useMemo(() => {
    const runs = []
    let currentRun = []
    for (let i = 0; i < weeks.length; i++) {
      const avg = weeks[i].average
      if (avg === null) {
        if (currentRun.length > 0) {
          runs.push(currentRun)
          currentRun = []
        }
      } else {
        currentRun.push({ x: getX(i), y: getY(avg) })
      }
    }
    if (currentRun.length > 0) runs.push(currentRun)
    return runs
  }, [weeks, step])

  // Mark index for selected or active current week
  const activeMarkIndex = useMemo(() => {
    if (pickedIndex !== null) return pickedIndex
    const found = weeks.findIndex((e) => e.week === week)
    return found >= 0 ? found : weeks.length - 1
  }, [pickedIndex, weeks, week])

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header with Range Toggle */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
          {isFa ? 'دمای پوست در بارداری' : 'Pregnancy Skin Temperature'}
        </h4>

        <div className="p-[3px] rounded-[11px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800 flex items-center">
          <button
            type="button"
            onClick={() => {
              setWholePregnancy(false)
              setPickedIndex(null)
            }}
            className={`px-2.5 py-1 rounded-[9px] text-[9.5px] font-extrabold transition-all cursor-pointer focus:outline-none ${
              !wholePregnancy
                ? 'bg-white dark:bg-slate-700 text-[#0A090A] dark:text-white shadow-2xs'
                : 'text-[#777677] dark:text-slate-400'
            }`}
          >
            {isFa ? 'سه‌ماهه' : 'Trimester'}
          </button>

          <button
            type="button"
            onClick={() => {
              setWholePregnancy(true)
              setPickedIndex(null)
            }}
            className={`px-2.5 py-1 rounded-[9px] text-[9.5px] font-extrabold transition-all cursor-pointer focus:outline-none ${
              wholePregnancy
                ? 'bg-white dark:bg-slate-700 text-[#0A090A] dark:text-white shadow-2xs'
                : 'text-[#777677] dark:text-slate-400'
            }`}
          >
            {isFa ? 'کل بارداری' : 'Full Term'}
          </button>
        </div>
      </div>

      {/* 2. Reading Display & Verdict Chip */}
      {reading && (
        <div className="mb-2">
          <div className="flex items-end justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-[26px] font-black leading-none text-[#0A090A] dark:text-white tracking-tight">
                {reading.average === null
                  ? '—'
                  : `${reading.average >= 0 ? '+' : '−'}${toPersianDigits(
                      Math.abs(reading.average).toFixed(2)
                    )}°`}
              </span>
              <span className="text-[10.5px] font-bold text-[#777677] dark:text-slate-400">
                {isFa
                  ? `هفته‌ی ${toPersianDigits(reading.week)}`
                  : `Week ${reading.week}`}
              </span>
            </div>

            <div
              className="px-2.5 py-1 rounded-full text-[9px] font-extrabold mb-1"
              style={{
                backgroundColor: `${verdict.color}1C`,
                color: verdict.color
              }}
            >
              {verdict.label}
            </div>
          </div>

          <p className="text-[9.5px] text-[#777677] dark:text-slate-400 m-0 mt-1">
            {isFa
              ? `محدوده‌ی مرجع این هفته: ${toPersianDigits(
                  reading.low.toFixed(2)
                )} تا ${toPersianDigits(reading.high.toFixed(2))} درجه`
              : `Reference range: ${reading.low.toFixed(2)} to ${reading.high.toFixed(2)}°`}
          </p>
        </div>
      )}

      {/* 3. Interactive SVG Chart */}
      <div
        className="w-full relative touch-none select-none my-2"
        onPointerDown={handlePointerPick}
        onPointerMove={(e) => {
          if (e.buttons > 0) handlePointerPick(e)
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-[168px] overflow-visible"
        >
          <defs>
            <linearGradient id="pregBandGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.10" />
            </linearGradient>
          </defs>

          {/* Grid lines & degree labels */}
          {[-0.2, 0.0, 0.2, 0.4, 0.6].map((deg) => {
            const gy = getY(deg)
            const isZero = deg === 0.0
            return (
              <g key={deg}>
                <line
                  x1={gutter}
                  y1={gy}
                  x2={width}
                  y2={gy}
                  stroke={isZero ? '#DDDDE3' : 'var(--track, #ECECEE)'}
                  strokeWidth={isZero ? 1.2 : 1}
                />
                <text
                  x={2}
                  y={gy + 3}
                  fontSize="8.5"
                  fill="#777677"
                  className="font-bold select-none"
                >
                  {deg > 0 ? '+' : deg < 0 ? '−' : ''}
                  {toPersianDigits(Math.abs(deg).toFixed(1))}
                </text>
              </g>
            )
          })}

          {/* Trimester Boundaries (Weeks 13 and 27) */}
          {[13, 27].map((bWeek) => {
            const idx = weeks.findIndex((e) => e.week === bWeek)
            if (idx < 0) return null
            const bx = getX(idx) - step / 2
            return (
              <line
                key={bWeek}
                x1={bx}
                y1={top}
                x2={bx}
                y2={bottom}
                stroke="#E3E3E8"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
            )
          })}

          {/* Reference Band Polygon */}
          {bandPath && (
            <path
              d={bandPath}
              fill="url(#pregBandGrad)"
              stroke="#8B5CF6"
              strokeWidth={1}
              strokeOpacity={0.35}
            />
          )}

          {/* Reader's line with gaps */}
          {lineRuns.map((pts, rIdx) => {
            if (pts.length === 0) return null
            let d = `M ${pts[0].x} ${pts[0].y}`
            for (let i = 1; i < pts.length; i++) {
              d += ` L ${pts[i].x} ${pts[i].y}`
            }
            return (
              <g key={rIdx}>
                {/* Glow/white halo */}
                <path
                  d={d}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={3.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="dark:stroke-slate-900"
                />
                {/* Period rose line */}
                <path
                  d={d}
                  fill="none"
                  stroke="#FF4D6D"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )
          })}

          {/* Week markers along bottom */}
          {weeks.map((item, idx) => {
            const isSmall = weeks.length <= 14
            const show = isSmall
              ? item.week % 2 === 0
              : item.week % 8 === 0 || idx === weeks.length - 1
            if (!show) return null
            return (
              <text
                key={item.week}
                x={getX(idx)}
                y={bottom + 14}
                textAnchor="middle"
                fontSize="8.5"
                fill="#777677"
                className="font-bold select-none"
              >
                {toPersianDigits(item.week)}
              </text>
            )
          })}

          {/* Active / Picked Week Indicator */}
          {activeMarkIndex >= 0 && activeMarkIndex < weeks.length && (
            <g>
              <line
                x1={getX(activeMarkIndex)}
                y1={top}
                x2={getX(activeMarkIndex)}
                y2={bottom}
                stroke="rgba(10, 9, 10, 0.35)"
                strokeWidth={1}
                strokeDasharray="2 2"
                className="dark:stroke-white/40"
              />
              {weeks[activeMarkIndex].average !== null && (
                <>
                  <circle
                    cx={getX(activeMarkIndex)}
                    cy={getY(weeks[activeMarkIndex].average)}
                    r={5.5}
                    fill="#FFFFFF"
                    className="dark:fill-slate-900"
                  />
                  <circle
                    cx={getX(activeMarkIndex)}
                    cy={getY(weeks[activeMarkIndex].average)}
                    r={3.6}
                    fill="#FF4D6D"
                  />
                </>
              )}
            </g>
          )}
        </svg>
      </div>

      {/* 4. Legend */}
      <div className="flex items-center gap-4 text-[9px] text-[#777677] dark:text-slate-400 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[#FF4D6D]" />
          <span>{isFa ? 'میانگین تو' : 'Your Average'}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[#8B5CF6]/35" />
          <span>{isFa ? 'محدوده‌ی مرجع' : 'Reference Band'}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[var(--track,#ECECEE)] dark:bg-slate-700" />
          <span>{isFa ? 'بدون داده' : 'No Data'}</span>
        </div>
      </div>
    </div>
  )
}

/**
 * Composite export for PregnancyDetailedCards:
 * Bundles PregnancyBriefCard and PregnancyTemperatureCard together.
 */
export default function PregnancyDetailedCards({ week = 22, trimester = 2 }) {
  return (
    <>
      <PregnancyBriefCard week={week} trimester={trimester} />
      <PregnancyTemperatureCard week={week} trimester={trimester} />
    </>
  )
}
