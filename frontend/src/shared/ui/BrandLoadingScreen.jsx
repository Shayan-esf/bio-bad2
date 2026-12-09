import { useState, useCallback, useId } from 'react'
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
import BioPodLogo from './BioPodLogo.jsx'

/**
 * BrandLoadingScreen
 * Official BioPod animated & interactive brand loading state.
 * Keeps visual focus squarely on the brand mark with an integrated orbital
 * activity ring, pointer-reactive 3D tilt, and tap-to-pulse ripple feedback.
 *
 * @param {boolean} fullscreen - Render as full-page overlay (default: true)
 * @param {string} message - Custom loading text or status message
 * @param {number} size - Logo diameter size in px (default: 84)
 * @param {boolean} showGlow - Show soft ambient colored glow behind logo
 * @param {string} className - Additional CSS classes
 */
export default function BrandLoadingScreen({
  fullscreen = true,
  message = 'در حال بارگذاری و آماده‌سازی...',
  size = 84,
  showGlow = true,
  className = '',
}) {
  const shouldReduceMotion = useReducedMotion()
  const [ripples, setRipples] = useState([])
  const gradientId = useId()

  // Pointer-reactive motion values (zero React re-renders during pointer move)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)

  const springConfig = { stiffness: 170, damping: 22, mass: 0.6 }
  const smoothX = useSpring(pointerX, springConfig)
  const smoothY = useSpring(pointerY, springConfig)

  const rotateY = useTransform(smoothX, [-1, 1], [-10, 10])
  const rotateX = useTransform(smoothY, [-1, 1], [10, -10])
  const glowX = useTransform(smoothX, [-1, 1], [-18, 18])
  const glowY = useTransform(smoothY, [-1, 1], [-18, 18])

  const handlePointerMove = useCallback(
    (e) => {
      if (shouldReduceMotion) return
      const rect = e.currentTarget.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
      pointerX.set(Math.max(-1, Math.min(1, nx)))
      pointerY.set(Math.max(-1, Math.min(1, ny)))
    },
    [pointerX, pointerY, shouldReduceMotion],
  )

  const handlePointerLeave = useCallback(() => {
    pointerX.set(0)
    pointerY.set(0)
  }, [pointerX, pointerY])

  const triggerRipple = useCallback(() => {
    if (shouldReduceMotion) return
    const id = Date.now() + Math.random()
    setRipples((prev) => [...prev.slice(-2), id])
  }, [shouldReduceMotion])

  const removeRipple = useCallback((id) => {
    setRipples((prev) => prev.filter((item) => item !== id))
  }, [])

  const ringSize = size + 36

  const content = (
    <div className="flex flex-col items-center justify-center text-center select-none font-sans">
      {/* Interactive Logo Stage */}
      <div
        className="relative flex items-center justify-center"
        style={{ width: ringSize, height: ringSize, perspective: 600 }}
      >
        {/* Magnetic Ambient Glow */}
        {showGlow && (
          <motion.div
            style={shouldReduceMotion ? undefined : { x: glowX, y: glowY }}
            animate={
              shouldReduceMotion
                ? { opacity: 0.4 }
                : {
                    scale: [1, 1.16, 1],
                    opacity: [0.35, 0.62, 0.35],
                  }
            }
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#155DFC]/25 via-[#6796FE]/20 to-sky-400/20 blur-2xl pointer-events-none"
          />
        )}

        {/* Tap / Click Pulse Ripples */}
        <AnimatePresence>
          {ripples.map((id) => (
            <motion.span
              key={id}
              initial={{ scale: 0.72, opacity: 0.55 }}
              animate={{ scale: 1.75, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              onAnimationComplete={() => removeRipple(id)}
              className="absolute inset-2 rounded-full border-2 border-[#155DFC]/45 dark:border-[#6796FE]/45 pointer-events-none"
            />
          ))}
        </AnimatePresence>

        {/* Precision Orbital Activity Ring (hugs the logo directly) */}
        <motion.svg
          width={ringSize}
          height={ringSize}
          viewBox={`0 0 ${ringSize} ${ringSize}`}
          className="absolute inset-0 pointer-events-none"
          animate={{ rotate: 360 }}
          transition={{
            duration: shouldReduceMotion ? 12 : 2.6,
            repeat: Infinity,
            ease: 'linear',
          }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#155DFC" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#6796FE" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#6796FE" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subtle hairline track */}
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={ringSize / 2 - 3}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-blue-600/10 dark:text-blue-400/10"
          />

          {/* Smooth orbital arc */}
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={ringSize / 2 - 3}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={`${Math.PI * (ringSize - 6) * 0.34} ${Math.PI * (ringSize - 6)}`}
          />
        </motion.svg>

        {/* 3D-Tilting Brand Mark */}
        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : { rotateX, rotateY, transformStyle: 'preserve-3d' }
          }
          initial={{ scale: 0.86, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#155DFC]"
          tabIndex={0}
          role="button"
          aria-label="بازپخش انیمیشن لوگو بیوپاد"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              e.currentTarget.querySelector('[role="img"]')?.click()
            }
          }}
        >
          <BioPodLogo
            size={size}
            interactive={true}
            loading={true}
            onInteract={triggerRipple}
          />
        </motion.div>
      </div>

      {/* Minimal Brand Title & Status */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.45 }}
        className="mt-5 space-y-1.5"
      >
        <div className="flex items-center justify-center gap-1.5">
          <span className="text-lg sm:text-xl font-black tracking-tight text-[var(--label)]">
            بیوپاد
          </span>
          <span className="text-xs font-mono font-bold text-[#155DFC] dark:text-[#6796FE]">
            BioPod
          </span>
        </div>

        {message && (
          <motion.p
            animate={shouldReduceMotion ? undefined : { opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="text-xs font-medium text-[var(--label-3)] max-w-xs px-4 m-0 leading-relaxed"
          >
            {message}
          </motion.p>
        )}
      </motion.div>
    </div>
  )

  if (fullscreen) {
    return (
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`fixed inset-0 z-50 flex items-center justify-center bg-[var(--surface)]/95 backdrop-blur-md p-4 ${className}`}
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        {content}
      </div>
    )
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`py-8 sm:py-12 flex items-center justify-center w-full ${className}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      {content}
    </div>
  )
}
