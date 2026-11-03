import React, { useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { WIDGET_THEMES, WIDGET_STATES } from './stat-widgets/widget-themes.js'
import Routines3dWidget from './stat-widgets/Routines3dWidget.jsx'
import Exercises3dWidget from './stat-widgets/Exercises3dWidget.jsx'
import Sets3dWidget from './stat-widgets/Sets3dWidget.jsx'
import Duration3dWidget from './stat-widgets/Duration3dWidget.jsx'
import TotalWorkouts3dWidget from './stat-widgets/TotalWorkouts3dWidget.jsx'
import MonthWorkouts3dWidget from './stat-widgets/MonthWorkouts3dWidget.jsx'
import Adherence3dWidget from './stat-widgets/Adherence3dWidget.jsx'
import Weight3dWidget from './stat-widgets/Weight3dWidget.jsx'

export { WIDGET_STATES, WIDGET_THEMES }

const WIDGET_COMPONENTS = {
  routines: Routines3dWidget,
  exercises: Exercises3dWidget,
  sets: Sets3dWidget,
  duration: Duration3dWidget,
  total: TotalWorkouts3dWidget,
  month: MonthWorkouts3dWidget,
  adherence: Adherence3dWidget,
  weight: Weight3dWidget,
}

export default function StatAction3dWidget({
  type = 'routines',
  state = 'optimal',
  size = 160,
  onTap,
  interactive = true,
  className = '',
}) {
  const containerRef = useRef(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const theme = WIDGET_THEMES[state] || WIDGET_THEMES.optimal
  const prefix = `w3d_${type}_${state}`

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

  const SpecificWidget = WIDGET_COMPONENTS[type] || Routines3dWidget

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onTap}
      style={{ width: size, height: size, perspective: 900 }}
      className={`relative inline-flex items-center justify-center select-none cursor-pointer ${className}`}
      title="برای تغییر وضعیت ضربه بزنید"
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
        <SpecificWidget theme={theme} prefix={prefix} size={size} />
      </motion.div>
    </div>
  )
}
