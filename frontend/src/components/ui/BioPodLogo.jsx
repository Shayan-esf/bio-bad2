import { useEffect } from 'react'
import { motion, useAnimation } from 'framer-motion'

/**
 * Animated BioPod vector mark.
 * - Draws smile arc from 0 to 100% (pathLength: 0 -> 1).
 * - Draws outer circle arc.
 * - Pops the top dot in after stroke drawing finishes.
 * - Replays smoothly on hover.
 */
export default function BioPodLogo({
  size = 72,
  interactive = true,
  className = '',
  outerColor = '#155DFC',
  smileColor = '#6796FE',
  dotColor = '#155DFC',
}) {
  const controls = useAnimation()

  const smileVariants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
        opacity: { duration: 0.2 },
      },
    },
  }

  const outerArcVariants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
        opacity: { duration: 0.2 },
      },
    },
  }

  const dotVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        delay: 0.72, // pops immediately after smile finishes drawing
        type: 'spring',
        stiffness: 420,
        damping: 15,
      },
    },
  }

  const playAnimation = () => {
    controls.set('hidden')
    controls.start('visible')
  }

  useEffect(() => {
    controls.start('visible')
  }, [controls])

  return (
    <motion.div
      className={`relative inline-flex items-center justify-center select-none ${interactive ? 'cursor-pointer' : ''} ${className}`}
      style={{ width: size, height: size }}
      whileHover={interactive ? { scale: 1.08 } : undefined}
      whileTap={interactive ? { scale: 0.94 } : undefined}
      onMouseEnter={interactive ? playAnimation : undefined}
      role="img"
      aria-label="BioPad Logo"
    >
      {/* Ambient background glow */}
      <motion.div
        className="absolute inset-0 rounded-full bg-blue-500/20 blur-xl pointer-events-none -z-10"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.75, scale: 1.2 }}
        transition={{ duration: 1 }}
        whileHover={interactive ? { opacity: 1, scale: 1.45, filter: 'blur(20px)' } : undefined}
      />

      <motion.svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="26.5 26.5 147 147"
        width={size}
        height={size}
        className="overflow-visible drop-shadow-md"
        initial="hidden"
        animate={controls}
      >
        <title>BioPad mark</title>

        {/* Outer Arc */}
        <motion.path
          d="M147.93,57.59 A64,64 0 1 1 90.65,36.69"
          fill="none"
          stroke={outerColor}
          strokeWidth="19"
          strokeLinecap="round"
          variants={outerArcVariants}
        />

        {/* Smile Arc (draws from 0% to 100%) */}
        <motion.path
          d="M133.98,101.19 A34,34 0 0 1 66.02,101.19"
          fill="none"
          stroke={smileColor}
          strokeWidth="17"
          strokeLinecap="round"
          variants={smileVariants}
        />

        {/* Top Dot (pops in with spring bounce after smile finishes) */}
        <motion.circle
          cx="121.89"
          cy="39.86"
          r="11"
          fill={dotColor}
          style={{ transformOrigin: '121.89px 39.86px', transformBox: 'fill-box' }}
          variants={dotVariants}
        />
      </motion.svg>
    </motion.div>
  )
}
