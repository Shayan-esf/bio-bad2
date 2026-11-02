import { motion, AnimatePresence } from 'framer-motion'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits, formatPersianDateLong } from '@shared/lib/i18n/persian-date.js'

/**
 * Floating Rich Glassmorphic Tooltip
 */
export function ChartTooltip({ tipRef, activePoint, showMa7, targetW, displayUnit, isFa }) {
  return (
    <AnimatePresence>
      {activePoint && (
        <motion.div
          ref={tipRef}
          initial={{ opacity: 0, y: 6, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.15 }}
          className="absolute z-30 pointer-events-none p-3 rounded-2xl bg-[var(--surface-card)]/92 dark:bg-stone-900/90 backdrop-blur-xl border border-black/10 dark:border-white/10 shadow-lg min-w-[150px] text-start"
        >
          {/* Tooltip Header: Formatted Date */}
          <div className="text-[10px] font-bold text-[var(--label-3)] mb-1 pb-1 border-b border-black/5 dark:border-white/10 flex items-center justify-between">
            <span>{isFa ? formatPersianDateLong(activePoint.d || activePoint.t) : new Date(activePoint.t).toLocaleDateString()}</span>
          </div>

          {/* Tooltip Body: Weight Value */}
          <div className="flex items-baseline justify-between gap-3 mb-1.5">
            <span className="text-[11px] font-bold text-[var(--label-2)]">
              {isFa ? 'وزن ثبت‌شده' : 'Weight'}:
            </span>
            <span className="text-base font-black font-mono text-[var(--label)] leading-none">
              {isFa ? toPersianDigits(fmtNum(activePoint.y)) : fmtNum(activePoint.y)}{' '}
              <span className="text-xs font-bold text-[var(--label-2)]">{displayUnit}</span>
            </span>
          </div>

          {/* Daily Delta vs Previous Record */}
          {activePoint.deltaPrev != null && (
            <div className="flex items-center justify-between text-[11px] font-mono font-bold py-0.5">
              <span className="text-[10px] text-[var(--label-3)]">
                {isFa ? 'تغییر روزانه:' : 'Daily change:'}
              </span>
              <span
                className={
                  activePoint.deltaPrev < 0
                    ? 'text-emerald-500 font-black'
                    : activePoint.deltaPrev > 0
                      ? 'text-rose-500 font-black'
                      : 'text-[var(--label-3)]'
                }
              >
                {activePoint.deltaPrev > 0 ? '+' : ''}
                {isFa ? toPersianDigits(fmtNum(activePoint.deltaPrev)) : fmtNum(activePoint.deltaPrev)}{' '}
                {displayUnit}
              </span>
            </div>
          )}

          {/* 7-Day Moving Average in Tooltip */}
          {showMa7 && (
            <div className="flex items-center justify-between text-[10.5px] font-mono font-bold py-0.5 border-t border-black/5 dark:border-white/10 mt-1 pt-1">
              <span className="text-[10px] text-purple-500 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                {isFa ? 'میانگین ۷ روزه:' : '7D Avg:'}
              </span>
              <span className="text-purple-600 dark:text-purple-400 font-black">
                {isFa ? toPersianDigits(fmtNum(activePoint.ma7)) : fmtNum(activePoint.ma7)} {displayUnit}
              </span>
            </div>
          )}

          {/* Goal Delta in Tooltip */}
          {targetW != null && activePoint.deltaGoal != null && (
            <div className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 mt-1 pt-0.5">
              {activePoint.deltaGoal === 0 ? (
                <span>🎯 {isFa ? 'تحقق دقیق وزن هدف!' : 'Goal reached!'}</span>
              ) : (
                <span>
                  {activePoint.deltaGoal > 0 ? '▲ ' : '▼ '}
                  {isFa ? toPersianDigits(fmtNum(Math.abs(activePoint.deltaGoal))) : fmtNum(Math.abs(activePoint.deltaGoal))}{' '}
                  {displayUnit} {isFa ? (activePoint.deltaGoal > 0 ? 'تا هدف' : 'فراتر از هدف') : 'to goal'}
                </span>
              )}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
