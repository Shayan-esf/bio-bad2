import React, { useRef, useState, useCallback, useEffect, useId } from 'react'
import { motion } from 'framer-motion'
import { getTier } from './stat-widgets/widget-tiers.js'
import Routines3dWidget from './stat-widgets/Routines3dWidget.jsx'
import Exercises3dWidget from './stat-widgets/Exercises3dWidget.jsx'
import Sets3dWidget from './stat-widgets/Sets3dWidget.jsx'
import Duration3dWidget from './stat-widgets/Duration3dWidget.jsx'
import TotalWorkouts3dWidget from './stat-widgets/TotalWorkouts3dWidget.jsx'
import MonthWorkouts3dWidget from './stat-widgets/MonthWorkouts3dWidget.jsx'
import Adherence3dWidget from './stat-widgets/Adherence3dWidget.jsx'
import Weight3dWidget from './stat-widgets/Weight3dWidget.jsx'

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

const SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315]

function TierEffect({ tier, size }) {
  if (tier.effect === 'shimmer') {
    return (
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background: `conic-gradient(from 0deg, transparent 0%, ${tier.primaryLight}66 10%, transparent 26%, transparent 60%, ${tier.secondaryLight}55 72%, transparent 88%)`,
          mixBlendMode: 'screen',
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
      />
    )
  }
  if (tier.effect === 'hologram') {
    return (
      <>
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background: 'conic-gradient(from 0deg, #22D3EE55, #818CF855, #F0ABFC55, #34D39955, #22D3EE55)',
            mixBlendMode: 'screen',
            opacity: 0.55,
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          aria-hidden="true"
          className="absolute inset-2 rounded-full pointer-events-none"
          style={{
            background: 'conic-gradient(from 180deg, transparent 0%, #FFFFFF66 18%, transparent 40%)',
            mixBlendMode: 'screen',
          }}
          animate={{ rotate: -360 }}
          transition={{ duration: 13, repeat: Infinity, ease: 'linear' }}
        />
      </>
    )
  }
  if (tier.effect === 'sheen') {
    return (
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 rounded-full overflow-hidden pointer-events-none"
        style={{ mixBlendMode: 'screen' }}
      >
        <motion.div
          className="absolute inset-y-0"
          style={{
            width: size * 0.45,
            background: 'linear-gradient(100deg, transparent, rgba(255,255,255,0.5), transparent)',
          }}
          animate={{ x: [-size * 0.6, size * 1.1] }}
          transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' }}
        />
      </motion.div>
    )
  }
  return (
    <motion.div
      aria-hidden="true"
      className="absolute inset-0 rounded-full pointer-events-none"
      style={{ background: `radial-gradient(circle at 50% 45%, ${tier.glow}, transparent 68%)` }}
      animate={tier.effect === 'emboss' ? { opacity: [0.45, 0.8, 0.45], scale: [1, 1.05, 1] } : { opacity: 0.4 }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
    />
  )
}

export default function StatAction3dWidget({
  type = 'routines',
  tier: tierId = 'iron',
  progress = 0,
  size = 160,
  onTap,
  interactive = true,
  className = '',
  burstKey = '',
  title,
}) {
  const containerRef = useRef(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const [burstAt, setBurstAt] = useState(0)
  const rawId = useId()
  const prefix = `w3d_${type}_${tierId}_${rawId.replace(/[^a-zA-Z0-9]/g, '')}`
  const tier = getTier(tierId)
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0))

  const radius = 46
  const circumference = 2 * Math.PI * radius

  useEffect(() => {
    if (!burstKey) return
    setBurstAt(Date.now())
  }, [burstKey])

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
    setBurstAt(Date.now())
    onTap?.()
  }, [interactive, onTap])

  useEffect(() => {
    if (!burstAt) return undefined
    const timer = setTimeout(() => setBurstAt(0), 1100)
    return () => clearTimeout(timer)
  }, [burstAt])

  const SpecificWidget = WIDGET_COMPONENTS[type] || Routines3dWidget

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
      {/* Stage progress ring: how far this metric has climbed inside its current stage */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="absolute inset-0 -rotate-90 pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${prefix}_ring`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={tier.primaryLight} />
            <stop offset="55%" stopColor={tier.primary} />
            <stop offset="100%" stopColor={tier.secondary} />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={radius} fill="none" stroke={tier.glowSoft} strokeWidth="3.5" />
        <motion.circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={`url(#${prefix}_ring)`}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={false}
          animate={{ strokeDashoffset: circumference * (1 - clamped) }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
        />
      </svg>

      <TierEffect tier={tier} size={size} />

      {/* One-shot unlock burst — replayed by a new key so a repeat unlock still moves */}
      {burstAt > 0 && (
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <motion.div
            key={`ring-${burstAt}`}
            className="absolute inset-0 rounded-full"
            style={{ border: `2px solid ${tier.primaryLight}` }}
            initial={{ scale: 0.62, opacity: 0.9 }}
            animate={{ scale: 1.28, opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
          />
          {SPARK_ANGLES.map((angle, i) => {
            const rad = (angle * Math.PI) / 180
            return (
              <motion.span
                key={`spark-${burstAt}-${angle}`}
                className="absolute rounded-full"
                style={{
                  width: 5,
                  height: 5,
                  left: '50%',
                  top: '50%',
                  marginLeft: -2.5,
                  marginTop: -2.5,
                  background: i % 2 ? tier.secondaryLight : tier.primaryLight,
                  boxShadow: `0 0 8px ${tier.glow}`,
                }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{
                  x: Math.cos(rad) * size * 0.52,
                  y: Math.sin(rad) * size * 0.52,
                  opacity: 0,
                  scale: 0.3,
                }}
                transition={{ duration: 0.9, ease: 'easeOut', delay: i * 0.02 }}
              />
            )
          })}
        </div>
      )}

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
        <SpecificWidget theme={tier} prefix={prefix} size={size} />
      </motion.div>
    </div>
  )
}