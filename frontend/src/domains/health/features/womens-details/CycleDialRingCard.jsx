import { useMemo, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CycleDialCenterReadout from './CycleDialCenterReadout.jsx'
import {
  calculateCyclePhase,
  calculateDaysToPeriod,
  CYCLE_PHASES
} from '../../lib/womens/womens-model.js'

/**
 * CycleDialRingCard («چرخه‌ی من»)
 * 1:1 port of Flutter `CycleRingCard` from `cycle_ring_card.dart`.
 * Continuous circular dial with 5 phase bands, rim day ticks, breathing today pulse,
 * rotary touch scrubbing, top-right «امروز پریود شدم» action button, and bottom phase legend.
 */
export default function CycleDialRingCard({
  today = 14,
  selectedDay = 14,
  cycleLength = 28,
  periodLength = 5,
  loggedDays = [],
  onSelectDay = () => {},
  onStartPeriod = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const svgRef = useRef(null)
  const isDraggingRef = useRef(false)

  const isTodaySelected = selectedDay === today
  const selectedPhaseKey = calculateCyclePhase(selectedDay, cycleLength)
  const selectedPhase = CYCLE_PHASES[selectedPhaseKey] || CYCLE_PHASES.ovulation
  const daysToPeriod = calculateDaysToPeriod(selectedDay, cycleLength)
  const isLoggedToday = Array.isArray(loggedDays) && loggedDays.includes(selectedDay)

  // Dial geometry constants matching Flutter 276px dial
  const size = 286
  const center = size / 2
  const outerRadius = 124
  const innerRadius = 104
  const tickRadius = 94

  // Phase ranges for arcs
  const phaseRanges = useMemo(() => {
    return [
      { id: 'period', name: 'پریود', startDay: 1, endDay: periodLength, color: '#FF4D6D' },
      { id: 'follicular', name: 'فولیکولار', startDay: periodLength + 1, endDay: 11, color: '#10B981' },
      { id: 'ovulation', name: 'تخمک‌گذاری', startDay: 12, endDay: 16, color: '#00B4D8' },
      { id: 'luteal', name: 'لوتئال', startDay: 17, endDay: 23, color: '#8B5CF6' },
      { id: 'pms', name: 'PMS', startDay: 24, endDay: cycleLength, color: '#FFB703' }
    ]
  }, [cycleLength, periodLength])

  // Convert day number to angle in radians (Day 1 starts at 12 o'clock top)
  const dayToAngle = useCallback((d) => {
    return ((d - 1) / cycleLength) * 2 * Math.PI - Math.PI / 2
  }, [cycleLength])

  // Generate SVG path for arc between startDay and endDay
  const getArcPath = useCallback((startDay, endDay) => {
    const startAngle = ((startDay - 1) / cycleLength) * 2 * Math.PI - Math.PI / 2 + 0.02
    const endAngle = (endDay / cycleLength) * 2 * Math.PI - Math.PI / 2 - 0.02

    const x1 = center + outerRadius * Math.cos(startAngle)
    const y1 = center + outerRadius * Math.sin(startAngle)
    const x2 = center + outerRadius * Math.cos(endAngle)
    const y2 = center + outerRadius * Math.sin(endAngle)

    const x3 = center + innerRadius * Math.cos(endAngle)
    const y3 = center + innerRadius * Math.sin(endAngle)
    const x4 = center + innerRadius * Math.cos(startAngle)
    const y4 = center + innerRadius * Math.sin(startAngle)

    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0

    return `M ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4} Z`
  }, [center, cycleLength, innerRadius, outerRadius])

  // Resolve day from pointer coordinates
  const resolveDayFromPointer = useCallback((e) => {
    if (!svgRef.current) return null
    const rect = svgRef.current.getBoundingClientRect()
    const clickX = e.clientX - rect.left - rect.width / 2
    const clickY = e.clientY - rect.top - rect.height / 2
    const dist = Math.sqrt(clickX * clickX + clickY * clickY)

    // Ignore clicks in deep center
    if (dist < 55) return null

    let angle = Math.atan2(clickY, clickX) + Math.PI / 2
    if (angle < 0) angle += 2 * Math.PI

    const day = Math.round((angle / (2 * Math.PI)) * cycleLength) + 1
    return Math.max(1, Math.min(cycleLength, day))
  }, [cycleLength])

  const handlePointerDown = (e) => {
    isDraggingRef.current = true
    try { e.currentTarget.setPointerCapture?.(e.pointerId) } catch {}
    const day = resolveDayFromPointer(e)
    if (day !== null) onSelectDay(day)
  }

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return
    const day = resolveDayFromPointer(e)
    if (day !== null && day !== selectedDay) onSelectDay(day)
  }

  const handlePointerUp = (e) => {
    isDraggingRef.current = false
    try { e.currentTarget.releasePointerCapture?.(e.pointerId) } catch {}
  }

  const getDayCoordinates = (day, r) => {
    const angle = dayToAngle(day)
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle)
    }
  }

  const selectedCoords = getDayCoordinates(selectedDay, (outerRadius + innerRadius) / 2)
  const todayCoords = getDayCoordinates(today, (outerRadius + innerRadius) / 2)

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4 select-none">
      {/* 1. Header Row (Matching Flutter: «چرخه‌ی من» + «امروز پریود شدم») */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
          {isFa ? 'چرخه‌ی من' : 'My Cycle'}
        </h4>

        {/* «امروز پریود شدم» button */}
        <button
          type="button"
          onClick={onStartPeriod}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFE4E8] dark:bg-rose-950/40 hover:bg-[#FFD4DC] dark:hover:bg-rose-900/50 text-[#FF4D6D] text-[10px] font-black cursor-pointer transition-all active:scale-95 shadow-2xs"
        >
          <Icon name="droplet" size={12} className="text-[#FF4D6D]" />
          <span>{isFa ? 'امروز پریود شدم' : 'Period started today'}</span>
        </button>
      </div>

      {/* 2. Circular Dial Graphic */}
      <div className="relative mx-auto flex items-center justify-center my-1" style={{ width: size, height: size }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full cursor-pointer touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* Track background */}
          <circle
            cx={center}
            cy={center}
            r={(outerRadius + innerRadius) / 2}
            fill="none"
            stroke="#ECECEE"
            strokeWidth={outerRadius - innerRadius}
            className="dark:stroke-slate-800 opacity-60"
          />

          {/* Phase arcs */}
          {phaseRanges.map((phase) => (
            <path
              key={phase.id}
              d={getArcPath(phase.startDay, phase.endDay)}
              fill={phase.color}
              opacity={selectedPhaseKey === phase.id ? 0.95 : 0.65}
              className="transition-opacity duration-300"
            />
          ))}

          {/* Day tick dots */}
          {Array.from({ length: cycleLength }, (_, i) => i + 1).map((d) => {
            const { x, y } = getDayCoordinates(d, tickRadius)
            const isPassed = d <= today
            const isSel = d === selectedDay
            const isCur = d === today

            return (
              <circle
                key={`tick-${d}`}
                cx={x}
                cy={y}
                r={isCur ? 3.5 : isSel ? 3 : isPassed ? 2 : 1.5}
                fill={isCur ? '#FF4D6D' : isSel ? '#0A090A' : isPassed ? '#777677' : '#D1D5DB'}
                className="transition-all duration-200"
              />
            )
          })}

          {/* Selected day collar indicator */}
          <motion.circle
            cx={selectedCoords.x}
            cy={selectedCoords.y}
            r={12}
            fill="none"
            stroke={selectedPhase.color}
            strokeWidth={3}
            initial={false}
            animate={{ cx: selectedCoords.x, cy: selectedCoords.y }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          />
          <circle
            cx={selectedCoords.x}
            cy={selectedCoords.y}
            r={5}
            fill="#FFFFFF"
            stroke={selectedPhase.color}
            strokeWidth={2}
          />

          {/* Today breathing beacon when another day is selected */}
          {!isTodaySelected && (
            <g>
              <circle
                cx={todayCoords.x}
                cy={todayCoords.y}
                r={7}
                fill="#FF4D6D"
                opacity={0.3}
                className="animate-ping"
              />
              <circle
                cx={todayCoords.x}
                cy={todayCoords.y}
                r={3.5}
                fill="#FF4D6D"
              />
            </g>
          )}
        </svg>

        {/* Center Readout matching Flutter `_DialCentre` */}
        <CycleDialCenterReadout
          selectedDay={selectedDay}
          cycleLength={cycleLength}
          periodLength={periodLength}
          selectedPhase={selectedPhase}
          daysToPeriod={daysToPeriod}
          isTodaySelected={isTodaySelected}
          logged={isLoggedToday}
          onBackToToday={() => onSelectDay(today)}
        />
      </div>

      {/* 3. Bottom Phase Legend matching Flutter `_PhaseLegend` */}
      <div className="flex items-center justify-center gap-3 flex-wrap mt-2 pt-2 border-t border-slate-100 dark:border-white/5">
        {phaseRanges.map((p) => (
          <div key={p.id} className="flex items-center gap-1.5 text-[10px] font-bold text-[#777677] dark:text-slate-400">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            <span>{isFa ? p.name : p.id}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
