import { useMemo, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import CycleDialHeader from './CycleDialHeader.jsx'
import CycleDialCenterReadout from './CycleDialCenterReadout.jsx'
import CycleDialFooterActions from './CycleDialFooterActions.jsx'
import {
  calculateCyclePhase,
  calculateDaysToPeriod,
  CYCLE_PHASES
} from '../../lib/womens/womens-model.js'

/**
 * CycleDialRingCard
 * Interactive 28-day circular dial ring with phase arc segments,
 * day tick indicators, breathing today marker, center readout, and rotary drag scrubbing.
 */
export default function CycleDialRingCard({
  today = 14,
  selectedDay = 14,
  cycleLength = 28,
  periodLength = 5,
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

  // Dial geometry constants
  const size = 320
  const center = size / 2
  const outerRadius = 138
  const innerRadius = 114
  const tickRadius = 104

  // Phase ranges for arcs
  const phaseRanges = useMemo(() => {
    return [
      { id: 'period', startDay: 1, endDay: periodLength, color: '#FF4D6D' },
      { id: 'follicular', startDay: periodLength + 1, endDay: 11, color: '#10B981' },
      { id: 'ovulation', startDay: 12, endDay: 16, color: '#00B4D8' },
      { id: 'luteal', startDay: 17, endDay: 23, color: '#8B5CF6' },
      { id: 'pms', startDay: 24, endDay: cycleLength, color: '#FFB703' }
    ]
  }, [cycleLength, periodLength])

  // Convert day number to angle in radians (Day 1 starts at top - 12 o'clock)
  const dayToAngle = useCallback((d) => {
    return ((d - 1) / cycleLength) * 2 * Math.PI - Math.PI / 2
  }, [cycleLength])

  // Generate SVG path for an arc between day start & day end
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
    if (dist < 60) return null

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
    <div className="rounded-[28px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_16px_rgba(0,0,0,0.04)] p-4 relative overflow-hidden text-center mb-4">
      {/* 1. Header with quick step navigators */}
      <CycleDialHeader
        selectedDay={selectedDay}
        cycleLength={cycleLength}
        onSelectDay={onSelectDay}
      />

      {/* 2. Circular Dial Graphic with rotary drag & scrub */}
      <div className="relative mx-auto flex items-center justify-center my-1 select-none" style={{ width: size, height: size }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full cursor-pointer touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <circle
            cx={center}
            cy={center}
            r={(outerRadius + innerRadius) / 2}
            fill="none"
            stroke="#ECECEE"
            strokeWidth={outerRadius - innerRadius}
            className="dark:stroke-slate-800 opacity-60"
          />

          {phaseRanges.map((phase) => (
            <path
              key={phase.id}
              d={getArcPath(phase.startDay, phase.endDay)}
              fill={phase.color}
              opacity={selectedPhaseKey === phase.id ? 0.95 : 0.65}
              className="transition-opacity duration-300"
            />
          ))}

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

          <motion.circle
            cx={selectedCoords.x}
            cy={selectedCoords.y}
            r={13}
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
            r={6}
            fill="#FFFFFF"
            stroke={selectedPhase.color}
            strokeWidth={2}
          />

          {!isTodaySelected && (
            <g>
              <circle
                cx={todayCoords.x}
                cy={todayCoords.y}
                r={8}
                fill="#FF4D6D"
                opacity={0.3}
                className="animate-ping"
              />
              <circle
                cx={todayCoords.x}
                cy={todayCoords.y}
                r={4}
                fill="#FF4D6D"
              />
            </g>
          )}
        </svg>

        <CycleDialCenterReadout
          selectedDay={selectedDay}
          cycleLength={cycleLength}
          selectedPhase={selectedPhase}
          daysToPeriod={daysToPeriod}
          isTodaySelected={isTodaySelected}
        />
      </div>

      {/* 3. Sub-controls (Back to today & Log period start) */}
      <CycleDialFooterActions
        isTodaySelected={isTodaySelected}
        today={today}
        onSelectDay={onSelectDay}
        onStartPeriod={onStartPeriod}
        isFa={isFa}
      />
    </div>
  )
}
