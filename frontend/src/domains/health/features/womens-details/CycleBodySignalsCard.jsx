import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import WomensIllustratedIcon from './WomensIllustratedIcon.jsx'
import {
  CYCLE_SIGNALS_DATA,
  CYCLE_PHASES,
  calculateCyclePhase,
  OVULATION_SHIFT_DAY
} from '../../lib/womens/womens-model.js'

const SIGNALS = [
  {
    id: 'temperature',
    icon: 'thermometer',
    labelFa: 'دمای پوست',
    labelEn: 'Skin Temp',
    unitFa: 'درجه نسبت به پایه',
    unitEn: '°C vs baseline',
    color: '#FF4D6D',
    style: 'baseline',
    valueOf: (d) => d.tempDelta,
    format: (v, isFa) => {
      const sign = v > 0 ? '+' : v < 0 ? '−' : ''
      const num = Math.abs(v).toFixed(2)
      return isFa
        ? `${toPersianDigits(num).replace('.', '٫')}${sign}°`
        : `${sign}${num}°`
    },
    noteFa: 'پرش حدود ۰٫۳ درجه‌ای بعد از تخمک‌گذاری، نشانه‌ی وقوع آن است — نه پیش‌بینی‌اش.',
    noteEn: 'A ~0.3°C rise after ovulation confirms it occurred rather than predicting it.'
  },
  {
    id: 'hrv',
    icon: 'heartPulse',
    labelFa: 'HRV',
    labelEn: 'HRV',
    unitFa: 'میلی‌ثانیه',
    unitEn: 'ms',
    color: '#00B4D8',
    style: 'band',
    valueOf: (d) => d.hrv,
    format: (v, isFa) => (isFa ? toPersianDigits(Math.round(v)) : String(Math.round(v))),
    noteFa: 'افت HRV در فاز لوتئال یعنی بدن ظرفیت ریکاوری کمتری دارد؛ شدت تمرین را با آن تنظیم کن.',
    noteEn: 'Lower luteal HRV signals reduced recovery headroom; adjust training strain accordingly.'
  },
  {
    id: 'sleep',
    icon: 'moon',
    labelFa: 'خواب',
    labelEn: 'Sleep',
    unitFa: 'ساعت',
    unitEn: 'hours',
    color: '#8B5CF6',
    style: 'bars',
    valueOf: (d) => d.sleepHours,
    format: (v, isFa) =>
      isFa ? toPersianDigits(v.toFixed(1)).replace('.', '٫') : v.toFixed(1),
    noteFa: 'کیفیت خواب در روزهای PMS معمولاً افت می‌کند؛ همین یک عامل شدت علائم را تغییر می‌دهد.',
    noteEn: 'Sleep quality often dips during PMS days and directly affects symptom intensity.'
  }
]

const PHASE_ORDER = ['period', 'follicular', 'ovulation', 'luteal', 'pms']

/**
 * CycleBodySignalsCard («سیگنال‌های بدن در این چرخه»)
 * 1:1 port of Delband's 4-signal cycle telemetry card (`CycleSignal` in `cycle_dataset.dart`),
 * merging live Health Connect vitals for today when available.
 */
export default function CycleBodySignalsCard({
  day = 14,
  cycleLength = 28,
  healthConnectVitals = null
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [activeId, setActiveId] = useState('temperature')
  const [inspectedDay, setInspectedDay] = useState(null)

  const activeSignal = SIGNALS.find((s) => s.id === activeId) || SIGNALS[0]
  const focusDay = inspectedDay ?? day

  // Merge live Health Connect reading into today's cycle day entry when present
  const series = useMemo(() => {
    return CYCLE_SIGNALS_DATA.map((entry) => {
      if (entry.day !== day || !healthConnectVitals) return entry
      return {
        ...entry,
        tempDelta: healthConnectVitals.tempDelta ?? entry.tempDelta,
        restingHr: healthConnectVitals.restingHr ?? entry.restingHr,
        hrv: healthConnectVitals.hrv ?? entry.hrv,
        sleepHours: healthConnectVitals.sleepHours ?? entry.sleepHours
      }
    })
  }, [day, healthConnectVitals])

  const hasLiveForSignal = Boolean(
    healthConnectVitals &&
      ((activeId === 'temperature' && healthConnectVitals.tempDelta != null) ||
        (activeId === 'hrv' && healthConnectVitals.hrv != null) ||
        (activeId === 'sleep' && healthConnectVitals.sleepHours != null))
  )

  const values = useMemo(() => series.map(activeSignal.valueOf), [series, activeSignal])

  // Usual band (mean +/- 1 std dev) matching Delband signalBand()
  const bandStats = useMemo(() => {
    const mean = values.reduce((a, b) => a + b, 0) / Math.max(1, values.length)
    const variance =
      values.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / Math.max(1, values.length)
    const sd = Math.sqrt(variance)
    return { low: mean - sd, mean, high: mean + sd }
  }, [values])

  const focusEntry = series.find((e) => e.day === focusDay) || series[0]
  const focusVal = activeSignal.valueOf(focusEntry)
  const focusPhaseKey = calculateCyclePhase(focusEntry.day, cycleLength)
  const focusPhase = CYCLE_PHASES[focusPhaseKey] || CYCLE_PHASES.period

  // Phase averages across the cycle
  const phaseAvgs = useMemo(() => {
    return PHASE_ORDER.map((pKey) => {
      const pts = series
        .filter((e) => calculateCyclePhase(e.day, cycleLength) === pKey)
        .map(activeSignal.valueOf)
      const avg = pts.length ? pts.reduce((a, b) => a + b, 0) / pts.length : 0
      return {
        key: pKey,
        phase: CYCLE_PHASES[pKey],
        avg
      }
    })
  }, [series, cycleLength, activeSignal])

  // SVG chart coordinates (RTL: Day 1 on the right, Day 28 on the left)
  const chartW = 320
  const chartH = 112
  const padX = 12
  const padY = 14
  const plotW = chartW - padX * 2
  const plotH = chartH - padY * 2

  const minVal = Math.min(...values, activeSignal.style === 'baseline' ? 0 : bandStats.low)
  const maxVal = Math.max(...values, activeSignal.style === 'baseline' ? 0 : bandStats.high)
  const span = Math.max(0.2, maxVal - minVal)
  const lowBound = minVal - span * 0.12
  const highBound = maxVal + span * 0.12
  const totalSpan = Math.max(0.2, highBound - lowBound)

  const xFor = (idx) => {
    if (series.length <= 1) return padX + plotW / 2
    return padX + plotW - (idx / (series.length - 1)) * plotW
  }
  const yFor = (val) => padY + plotH - ((val - lowBound) / totalSpan) * plotH

  const linePath = series
    .map((entry, idx) => `${idx === 0 ? 'M' : 'L'} ${xFor(idx).toFixed(1)} ${yFor(activeSignal.valueOf(entry)).toFixed(1)}`)
    .join(' ')

  const focusIndex = Math.max(0, series.findIndex((e) => e.day === focusEntry.day))
  const shiftIdx = series.findIndex((e) => e.day === OVULATION_SHIFT_DAY)

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-black/[0.04] dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'سیگنال‌های بدن در این چرخه' : 'Body Signals Across Cycle'}
        iconNode={<WomensIllustratedIcon name="heartPulse" size={23} />}
        tone="pink"
        showOpen={false}
        className="mb-3!"
        actions={
          hasLiveForSignal ? (
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 text-[8.5px] font-extrabold shrink-0">
              Health Connect
            </span>
          ) : null
        }
      />

      {/* 2. 3-Signal Selector Tabs */}
      <div
        role="tablist"
        aria-label={isFa ? 'انتخاب سیگنال بدن' : 'Select body signal'}
        className="grid grid-cols-3 gap-1.5 p-1.5 rounded-[16px] bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/70 dark:border-white/10 mb-3.5"
      >
        {SIGNALS.map((sig) => {
          const isSelected = sig.id === activeId
          return (
            <button
              key={sig.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setActiveId(sig.id)
                setInspectedDay(null)
              }}
              className={`h-[40px] px-2.5 rounded-[12px] text-[12px] flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98] ${
                isSelected
                  ? 'bg-white dark:bg-slate-700 font-extrabold shadow-[0_3px_10px_rgba(15,23,42,0.08)] border border-black/[0.05] dark:border-white/10'
                  : 'text-[#5E5D60] dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700/50 font-bold border border-transparent'
              }`}
              style={{ color: isSelected ? sig.color : undefined }}
            >
              <WomensIllustratedIcon name={sig.icon} size={18} />
              <span className="truncate">{isFa ? sig.labelFa : sig.labelEn}</span>
            </button>
          )
        })}
      </div>

      {/* 3. Focused Day Readout */}
      <div className="flex items-baseline justify-between gap-2 mb-2 px-0.5">
        <div className="flex items-baseline gap-1.5">
          <span
            className="text-[22px] font-black leading-none tabular-nums"
            style={{ color: activeSignal.color }}
          >
            {activeSignal.format(focusVal, isFa)}
          </span>
          <span className="text-[9.5px] text-[#777677] dark:text-slate-400">
            {isFa ? activeSignal.unitFa : activeSignal.unitEn}
          </span>
        </div>

        <span className="text-[9.5px] font-bold text-[#777677] dark:text-slate-400">
          {isFa
            ? `روز ${toPersianDigits(focusEntry.day)} • ${focusPhase.name}`
            : `Day ${focusEntry.day} • ${focusPhase.name}`}
        </span>
      </div>

      {/* 4. Adaptive Chart (baseline / band / bars) */}
      <div className="w-full rounded-[16px] bg-[#F7F7F7]/80 dark:bg-slate-800/40 p-1.5 mb-2.5 select-none">
        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-[116px] block overflow-visible">
          {/* Style 1: Zero baseline for temperature delta */}
          {activeSignal.style === 'baseline' && (
            <>
              <line
                x1={padX}
                y1={yFor(0)}
                x2={padX + plotW}
                y2={yFor(0)}
                stroke="#777677"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.45"
              />
              {shiftIdx >= 0 && (
                <line
                  x1={xFor(shiftIdx)}
                  y1={padY}
                  x2={xFor(shiftIdx)}
                  y2={padY + plotH}
                  stroke="#00B4D8"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  opacity="0.65"
                />
              )}
            </>
          )}

          {/* Style 2: Usual range band shading for Resting HR & HRV */}
          {activeSignal.style === 'band' && (
            <rect
              x={padX}
              y={yFor(bandStats.high)}
              width={plotW}
              height={Math.max(2, yFor(bandStats.low) - yFor(bandStats.high))}
              rx="4"
              fill={activeSignal.color}
              fillOpacity="0.10"
            />
          )}

          {/* Style 3: Bars for sleep hours */}
          {activeSignal.style === 'bars' ? (
            series.map((entry, idx) => {
              const cx = xFor(idx)
              const barW = Math.max(4, plotW / series.length - 3)
              const topY = yFor(activeSignal.valueOf(entry))
              const barH = Math.max(4, padY + plotH - topY)
              const isFocused = entry.day === focusEntry.day
              return (
                <rect
                  key={entry.day}
                  x={cx - barW / 2}
                  y={topY}
                  width={barW}
                  height={barH}
                  rx={barW / 2}
                  fill={activeSignal.color}
                  fillOpacity={isFocused ? 1 : 0.35}
                  className="cursor-pointer transition-opacity"
                  onClick={() => setInspectedDay(entry.day)}
                />
              )
            })
          ) : (
            <>
              <path
                d={linePath}
                fill="none"
                stroke={activeSignal.color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {series.map((entry, idx) => {
                const isFocused = entry.day === focusEntry.day
                return (
                  <g
                    key={entry.day}
                    className="cursor-pointer"
                    onClick={() => setInspectedDay(entry.day)}
                  >
                    <circle
                      cx={xFor(idx)}
                      cy={yFor(activeSignal.valueOf(entry))}
                      r={isFocused ? 5 : 2.3}
                      fill={isFocused ? '#FFFFFF' : activeSignal.color}
                      stroke={activeSignal.color}
                      strokeWidth={isFocused ? 2.2 : 0}
                    />
                    <rect
                      x={xFor(idx) - 5}
                      y={padY}
                      width={10}
                      height={plotH}
                      fill="transparent"
                    />
                  </g>
                )
              })}
            </>
          )}

          {/* Focused day guide line */}
          <line
            x1={xFor(focusIndex)}
            y1={padY}
            x2={xFor(focusIndex)}
            y2={padY + plotH}
            stroke={activeSignal.color}
            strokeWidth="1"
            strokeDasharray="2 2"
            opacity="0.35"
            className="pointer-events-none"
          />
        </svg>
      </div>

      {/* 5. Phase Averages Row */}
      <div className="grid grid-cols-5 gap-1 mb-2.5">
        {phaseAvgs.map(({ key, phase, avg }) => {
          const isCurrentPhase = key === focusPhaseKey
          return (
            <div
              key={key}
              className={`py-1.5 px-1 rounded-[11px] text-center border transition-colors ${
                isCurrentPhase
                  ? ''
                  : 'bg-[#F7F7F7] dark:bg-slate-800/60 border-transparent'
              }`}
              style={
                isCurrentPhase
                  ? {
                      backgroundColor: `${phase.color}18`,
                      borderColor: `${phase.color}40`
                    }
                  : undefined
              }
            >
              <span className="text-[7.5px] text-[#777677] dark:text-slate-400 block truncate">
                {phase.name}
              </span>
              <span
                className="text-[10px] font-extrabold block mt-0.5 tabular-nums"
                style={{ color: isCurrentPhase ? phase.color : undefined }}
              >
                {activeSignal.format(avg, isFa)}
              </span>
            </div>
          )
        })}
      </div>

      {/* 6. Clinical Signal Note */}
      <div className="p-2.5 rounded-[14px] bg-[#F7F7F7] dark:bg-slate-800/60 flex items-start gap-2">
        <div style={{ color: activeSignal.color }} className="shrink-0 mt-0.5">
          <Icon name="info" size={13} />
        </div>
        <p className="text-[9.5px] leading-[1.8] text-[#777677] dark:text-slate-300 m-0">
          {isFa ? activeSignal.noteFa : activeSignal.noteEn}
        </p>
      </div>
    </div>
  )
}
