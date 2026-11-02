import { motion, AnimatePresence } from 'framer-motion'

/**
 * ChartTooltip - Floating positioned tooltip with bottom pointer caret
 * Clamps within chart container boundaries and animates smoothly on change.
 */
export default function ChartTooltip({
  visible = true,
  leftPct = null,
  leftPx = null,
  topPx = 0,
  content = null,
  color = '#1F1F1F',
  caretWidth = 8,
  caretHeight = 5,
  className = ''
}) {
  const leftStyle = leftPx != null ? `${leftPx}px` : `${leftPct ?? 50}%`

  return (
    <AnimatePresence>
      {visible && content && (
        <motion.div
          initial={{ opacity: 0, y: 3, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.14, ease: 'easeOut' }}
          className={`absolute -translate-x-1/2 px-2.5 py-1.5 rounded-lg text-white text-[10px] font-bold shadow-md z-30 pointer-events-none flex flex-col items-center justify-center font-mono whitespace-nowrap ${className}`}
          style={{
            left: leftStyle,
            top: `${topPx}px`,
            backgroundColor: color
          }}
        >
          {content}
          {/* Bottom pointer arrow */}
          <div
            className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-solid"
            style={{
              borderLeftWidth: `${caretWidth / 2}px`,
              borderRightWidth: `${caretWidth / 2}px`,
              borderTopWidth: `${caretHeight}px`,
              borderBottomWidth: '0px',
              borderLeftColor: 'transparent',
              borderRightColor: 'transparent',
              borderTopColor: color,
              borderBottomColor: 'transparent'
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
