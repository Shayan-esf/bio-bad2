import { useMemo, useRef, useCallback, useId, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import CycleDialCenterReadout from './CycleDialCenterReadout.jsx'
import {
  calculateCyclePhase,
  calculateDaysToPeriod,
  CYCLE_PHASES,
  womensAsset
} from '../../lib/womens/womens-model.js'

const BOUNDARY_DAYS = [1, 6, 12, 17, 24]
const FERTILE_FROM = 10
const FERTILE_TO = 15

/**
 * CycleDialRingCard («چرخه‌ی من»)
 * 1:1 port of Delband's `CycleRingCard` (`cycle_ring_card.dart`).
 * Continuous soft-gradient phase bands, glowing fertile window with edge markers,
 * outer rim day ticks & boundary day numbers, elapsed thread, solid past / hollow future dots,
 * breathing today halo, logged-day inner pips, elastic selection collar, and phase legend.
 */
export default function CycleDialRingCard({
  today = 2,
  selectedDay = 2,
  cycleLength = 28,
  periodLength = 5,
  loggedDays = [],
  onSelectDay = () => {},
  onStartPeriod = () => {}
}) {
  const uid = useId().replace(/:/g, '')
  const isFa = baseLang(getLang()) === 'fa'
  const svgRef = useRef(null)
  const isDraggingRef = useRef(false)
  const [confirmStartPeriod, setConfirmStartPeriod] = useState(false)

  useEffect(() => {
    if (!confirmStartPeriod) return
    const timer = setTimeout(() => setConfirmStartPeriod(false), 4000)
    return () => clearTimeout(timer)
  }, [confirmStartPeriod])

  const handleStartPeriodClick = () => {
    if (!confirmStartPeriod) {
      setConfirmStartPeriod(true)
      return
    }
    setConfirmStartPeriod(false)
    onStartPeriod()
  }

  const safeLen = Math.max(21, Number(cycleLength) || 28)
  const isTodaySelected = selectedDay === today
  const selectedPhaseKey = calculateCyclePhase(selectedDay, safeLen)
  const selectedPhase = CYCLE_PHASES[selectedPhaseKey] || CYCLE_PHASES.period
  const todayPhaseKey = calculateCyclePhase(today, safeLen)
  const todayPhase = CYCLE_PHASES[todayPhaseKey] || CYCLE_PHASES.period
  const daysToPeriod = calculateDaysToPeriod(selectedDay, safeLen)
  const loggedSet = useMemo(() => new Set(Array.isArray(loggedDays) ? loggedDays : []), [loggedDays])
  const isLoggedSelected = loggedSet.has(selectedDay)

  // Exact Delband 276px dial geometry
  const size = 276
  const center = size / 2
  const radius = size / 2 - 34
  const band = 22

  const phaseRanges = useMemo(() => [
    { id: 'period', name: 'پریود', from: 1, to: Math.min(periodLength, safeLen), color: '#FF4D6D' },
    { id: 'follicular', name: 'فولیکولار', from: Math.min(periodLength + 1, safeLen), to: Math.min(11, safeLen), color: '#10B981' },
    { id: 'ovulation', name: 'تخمک‌گذاری', from: 12, to: Math.min(16, safeLen), color: '#00B4D8' },
    { id: 'luteal', name: 'لوتئال', from: 17, to: Math.min(23, safeLen), color: '#8B5CF6' },
    { id: 'pms', name: 'PMS', from: 24, to: safeLen, color: '#FFB703' }
  ], [safeLen, periodLength])

  const angleFor = useCallback((value) => {
    return -Math.PI / 2 + 2 * Math.PI * ((value - 1) / safeLen)
  }, [safeLen])

  const pointAt = useCallback((angle, r) => ({
    x: center + Math.cos(angle) * r,
    y: center + Math.sin(angle) * r
  }), [center])

  const strokeArcPath = useCallback((startAngle, endAngle, r = radius) => {
    const sweep = endAngle - startAngle
    if (sweep <= 0.001) return ''
    const safeEnd = sweep >= 2 * Math.PI ? startAngle + 2 * Math.PI - 0.001 : endAngle
    const p1 = pointAt(startAngle, r)
    const p2 = pointAt(safeEnd, r)
    const largeArc = safeEnd - startAngle > Math.PI ? 1 : 0
    return `M ${p1.x} ${p1.y} A ${r} ${r} 0 ${largeArc} 1 ${p2.x} ${p2.y}`
  }, [pointAt, radius])

  const resolveDayFromPointer = useCallback((e) => {
    if (!svgRef.current) return null
    const rect = svgRef.current.getBoundingClientRect()
    const dx = e.clientX - rect.left - rect.width / 2
    const dy = e.clientY - rect.top - rect.height / 2
    const dist = Math.sqrt(dx * dx + dy * dy)
    if (dist < rect.width * 0.27) return null

    let angle = Math.atan2(dx, -dy)
    if (angle < 0) angle += 2 * Math.PI
    const d = Math.round((angle / (2 * Math.PI)) * safeLen) + 1
    return Math.max(1, Math.min(safeLen, d))
  }, [safeLen])

  const handlePointerDown = (e) => {
    isDraggingRef.current = true
    try { e.currentTarget.setPointerCapture?.(e.pointerId) } catch {}
    const d = resolveDayFromPointer(e)
    if (d !== null) onSelectDay(d)
  }

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return
    const d = resolveDayFromPointer(e)
    if (d !== null && d !== selectedDay) onSelectDay(d)
  }

  const handlePointerUp = (e) => {
    isDraggingRef.current = false
    try { e.currentTarget.releasePointerCapture?.(e.pointerId) } catch {}
  }

  const fertileStart = angleFor(FERTILE_FROM)
  const fertileEnd = angleFor(Math.min(FERTILE_TO, safeLen) + 1)
  const elapsedPath = today > 1 ? strokeArcPath(angleFor(1), angleFor(today)) : ''
  const selectedCoords = pointAt(angleFor(selectedDay), radius)
  const filterId = `fertileGlow-${uid}`

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-black/[0.04] dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] px-4 pt-3.5 pb-4 text-start mb-4 select-none">
      {/* 1. Header Row («چرخه‌ی من» + «امروز پریود شدم») */}
      <CardHeader
        title={isFa ? 'چرخه‌ی من' : 'My Cycle'}
        tone="pink"
        iconNode={
          <img
            src={womensAsset('women-lotus.svg')}
            alt=""
            width="23"
            height="23"
            style={{ width: 23, height: 23, objectFit: 'contain' }}
          />
        }
        showOpen={false}
        className="mb-1.5!"
        actions={
          <button
            type="button"
            onClick={handleStartPeriodClick}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10.5px] font-extrabold cursor-pointer transition-all active:scale-95 ${
              confirmStartPeriod
                ? 'bg-[#FF4D6D] text-white shadow-[0_4px_12px_rgba(255,77,109,0.35)]'
                : 'bg-[#FFE4E8] dark:bg-rose-950/40 hover:bg-[#FFD4DC] dark:hover:bg-rose-900/50 text-[#FF4D6D]'
            }`}
          >
            <Icon name={confirmStartPeriod ? 'check' : 'droplet'} size={12} className={confirmStartPeriod ? 'text-white' : 'text-[#FF4D6D]'} />
            <span>
              {confirmStartPeriod
                ? (isFa ? 'تأیید شروع پریود؟' : 'Confirm Day 1?')
                : (isFa ? 'امروز پریود شدم' : 'Period started today')}
            </span>
          </button>
        }
      />

      {/* 2. Interactive 276×276 Dial */}
      <div className="relative mx-auto flex items-center justify-center my-1.5" style={{ width: size, height: size }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full cursor-pointer touch-none overflow-visible"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <defs>
            <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
          </defs>

          {/* Continuous translucent phase bands */}
          {phaseRanges.map((pr) => {
            if (pr.from > pr.to) return null
            const start = angleFor(pr.from)
            const end = angleFor(pr.to + 1)
            const d = strokeArcPath(start, end)
            return (
              <path
                key={pr.id}
                d={d}
                fill="none"
                stroke={pr.color}
                strokeOpacity={selectedPhaseKey === pr.id ? 0.25 : 0.16}
                strokeWidth={band}
                className="transition-opacity duration-200"
              />
            )
          })}

          {/* Lit fertile window (days 10-15) with glow & crisp boundary markers */}
          {FERTILE_FROM <= safeLen && (
            <g>
              <path
                d={strokeArcPath(fertileStart, fertileEnd)}
                fill="none"
                stroke="#00B4D8"
                strokeOpacity={0.18}
                strokeWidth={band}
                filter={`url(#${filterId})`}
              />
              {[fertileStart, fertileEnd].map((edge, idx) => {
                const pFrom = pointAt(edge, radius - band / 2)
                const pTo = pointAt(edge, radius + band / 2)
                return (
                  <line
                    key={idx}
                    x1={pFrom.x}
                    y1={pFrom.y}
                    x2={pTo.x}
                    y2={pTo.y}
                    stroke="#00B4D8"
                    strokeOpacity={0.45}
                    strokeWidth={1.4}
                  />
                )
              })}
            </g>
          )}

          {/* Outer dial ticks (per day; longer/bolder at phase boundaries) */}
          {Array.from({ length: safeLen }, (_, i) => i + 1).map((val) => {
            const angle = angleFor(val)
            const isBoundary = BOUNDARY_DAYS.includes(val)
            const pFrom = pointAt(angle, radius + band / 2 + 3)
            const pTo = pointAt(angle, radius + band / 2 + (isBoundary ? 9 : 6))
            const phaseCol = CYCLE_PHASES[calculateCyclePhase(val, safeLen)]?.color || '#777677'
            return (
              <line
                key={`tick-${val}`}
                x1={pFrom.x}
                y1={pFrom.y}
                x2={pTo.x}
                y2={pTo.y}
                stroke={phaseCol}
                strokeOpacity={isBoundary ? 0.72 : 0.3}
                strokeWidth={isBoundary ? 1.8 : 1}
                strokeLinecap="round"
              />
            )
          })}

          {/* Elapsed thread from Day 1 to today */}
          {elapsedPath && (
            <path
              d={elapsedPath}
              fill="none"
              stroke={todayPhase.color}
              strokeOpacity={0.5}
              strokeWidth={2.4}
              strokeLinecap="round"
            />
          )}

          {/* Day dots (today = breathing halo bullseye, past = solid, future = hollow) & logged pips */}
          {Array.from({ length: safeLen }, (_, i) => i + 1).map((val) => {
            const angle = angleFor(val)
            const pt = pointAt(angle, radius)
            const phaseCol = CYCLE_PHASES[calculateCyclePhase(val, safeLen)]?.color || '#FF4D6D'
            const isCur = val === today
            const isPast = val < today
            const pipPt = pointAt(angle, radius - band / 2 - 4)

            return (
              <g key={`day-${val}`}>
                {isCur ? (
                  <>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={14}
                      fill={phaseCol}
                      fillOpacity={0.2}
                      className="animate-pulse"
                    />
                    <circle cx={pt.x} cy={pt.y} r={9.5} fill="#FFFFFF" />
                    <circle cx={pt.x} cy={pt.y} r={7.5} fill={phaseCol} />
                    <circle cx={pt.x} cy={pt.y} r={2.8} fill="#FFFFFF" />
                  </>
                ) : isPast ? (
                  <circle cx={pt.x} cy={pt.y} r={5.5} fill={phaseCol} fillOpacity={0.9} />
                ) : (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={5}
                    className="fill-white dark:fill-slate-900"
                    stroke={phaseCol}
                    strokeOpacity={0.5}
                    strokeWidth={1.7}
                  />
                )}

                {loggedSet.has(val) && (
                  <circle cx={pipPt.x} cy={pipPt.y} r={2.3} fill="#BDBDBD" />
                )}
              </g>
            )
          })}

          {/* Selection collar when another day is picked */}
          {!isTodaySelected && (
            <g>
              <motion.circle
                cx={selectedCoords.x}
                cy={selectedCoords.y}
                r={13.5}
                fill={selectedPhase.color}
                fillOpacity={0.12}
                initial={false}
                animate={{ cx: selectedCoords.x, cy: selectedCoords.y }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
              />
              <motion.circle
                cx={selectedCoords.x}
                cy={selectedCoords.y}
                r={12.5}
                fill="none"
                stroke={selectedPhase.color}
                strokeWidth={2.2}
                initial={false}
                animate={{ cx: selectedCoords.x, cy: selectedCoords.y }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
              />
            </g>
          )}

          {/* Phase boundary Persian day numbers around outside of dial */}
          {BOUNDARY_DAYS.filter((m) => m <= safeLen).map((marker) => {
            const angle = angleFor(marker)
            const pt = pointAt(angle, radius + band / 2 + 18)
            const col = CYCLE_PHASES[calculateCyclePhase(marker, safeLen)]?.color || '#777677'
            return (
              <text
                key={`bnd-${marker}`}
                x={pt.x}
                y={pt.y + 0.5}
                textAnchor="middle"
                dominantBaseline="central"
                fill={col}
                fillOpacity={0.9}
                fontSize="9.5"
                fontWeight="800"
              >
                {isFa ? toPersianDigits(marker) : marker}
              </text>
            )
          })}
        </svg>

        {/* Center Readout matching Delband `_DialCentre` */}
        <CycleDialCenterReadout
          selectedDay={selectedDay}
          cycleLength={safeLen}
          periodLength={periodLength}
          selectedPhase={selectedPhase}
          daysToPeriod={daysToPeriod}
          isTodaySelected={isTodaySelected}
          logged={isLoggedSelected}
          onBackToToday={() => onSelectDay(today)}
        />
      </div>

      {/* 3. Interactive Bottom Phase Legend */}
      <div className="flex items-center justify-center gap-1.5 flex-wrap mt-2">
        {phaseRanges.map((p) => {
          const isActivePhase = selectedPhaseKey === p.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectDay(p.from)}
              className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer active:scale-95 ${
                isActivePhase
                  ? 'bg-slate-100 dark:bg-slate-800 text-[#0A090A] dark:text-white shadow-2xs'
                  : 'text-[#777677] dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
              <span>{isFa ? p.name : p.id}</span>
            </button>
          )
        })}
        <div className="flex items-center gap-1 px-1.5 py-1 text-[9.5px] font-bold text-[#777677] dark:text-slate-400">
          <span className="w-[7px] h-[7px] rounded-full bg-[#BDBDBD] shrink-0" />
          <span>{isFa ? 'روز ثبت‌شده' : 'Logged'}</span>
        </div>
      </div>
    </div>
  )
}
