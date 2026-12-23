import React, { useRef, useState, useCallback, useId } from 'react'
import { motion } from 'framer-motion'
import { getTier } from './stat-widgets/widget-tiers.js'
import TotalWorkouts3dWidget from './stat-widgets/TotalWorkouts3dWidget.jsx'
import MonthWorkouts3dWidget from './stat-widgets/MonthWorkouts3dWidget.jsx'
import Adherence3dWidget from './stat-widgets/Adherence3dWidget.jsx'
import Weight3dWidget from './stat-widgets/Weight3dWidget.jsx'

const TIERED_BADGE_TYPES = new Set(['routines', 'exercises', 'sets', 'duration'])

const WIDGET_IMAGES = {
  routines: '/img/plan-3d/routines.webp',
  exercises: '/img/plan-3d/exercises.webp',
  sets: '/img/plan-3d/sets.webp',
  duration: '/img/plan-3d/duration.webp',
}

const WIDGET_COMPONENTS = {
  total: TotalWorkouts3dWidget,
  month: MonthWorkouts3dWidget,
  adherence: Adherence3dWidget,
  weight: Weight3dWidget,
}

export default function StatAction3dWidget({
  type = 'routines',
  tier: tierId = 'iron',
  size = 160,
  onTap,
  interactive = true,
  className = '',
  title,
}) {
  const containerRef = useRef(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const rawId = useId()
  const prefix = `w3d_${type}_${tierId}_${rawId.replace(/[^a-zA-Z0-9]/g, '')}`
  const tier = getTier(tierId)

  const handleMouseMove = useCallback((e) => {
    if (!interactive || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    setTilt({
      rx: -(y / (rect.height / 2)) * 15,
      ry: (x / (rect.width / 2)) * 18,
    })
  }, [interactive])

  const handleMouseLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 })
  }, [])

  const handleTap = useCallback(() => {
    if (!interactive) return
    onTap?.()
  }, [interactive, onTap])

  const widgetImageSrc = type === 'duration' && tier.id === 'diamond'
    ? '/img/plan-badges/duration-diamond-clean.webp'
    : TIERED_BADGE_TYPES.has(type)
    ? `/img/plan-badges/${type}-${tier.id}.webp`
    : WIDGET_IMAGES[type]
  const SpecificWidget = WIDGET_COMPONENTS[type] || TotalWorkouts3dWidget

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleTap}
      style={{ width: size, height: size, perspective: 900 }}
      className={`relative inline-flex items-center justify-center select-none ${interactive ? 'cursor-pointer' : ''} ${className}`}
      title={title}
    >
      <motion.div
        animate={{
          rotateX: tilt.rx,
          rotateY: tilt.ry,
          y: [0, -6, 0],
        }}
        transition={{
          rotateX: { type: 'spring', stiffness: 320, damping: 22 },
          rotateY: { type: 'spring', stiffness: 320, damping: 22 },
          y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
        }}
        whileTap={interactive ? { scale: 0.93 } : undefined}
        whileHover={interactive ? { scale: 1.04 } : undefined}
        className="w-full h-full flex items-center justify-center"
      >
        {widgetImageSrc ? (
          <img
            src={widgetImageSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            style={{
              width: Math.round(size * (TIERED_BADGE_TYPES.has(type) ? 0.8 : 0.72)),
              height: Math.round(size * (TIERED_BADGE_TYPES.has(type) ? 0.8 : 0.72)),
              filter: `drop-shadow(0 10px 18px ${tier.glow})`,
            }}
            className="object-contain pointer-events-none select-none"
          />
        ) : (
          <SpecificWidget theme={tier} prefix={prefix} size={size} />
        )}
      </motion.div>
    </div>
  )
}
