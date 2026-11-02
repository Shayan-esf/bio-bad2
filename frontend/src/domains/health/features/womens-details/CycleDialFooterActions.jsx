import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'

/**
 * CycleDialFooterActions
 * Action buttons below the interactive rotary cycle dial.
 */
export default function CycleDialFooterActions({
  isTodaySelected = false,
  today = 14,
  onSelectDay = () => {},
  onStartPeriod = () => {},
  isFa = true
}) {
  return (
    <div className="flex items-center justify-center gap-2 mt-2 pt-2 border-t border-slate-100 dark:border-white/5">
      <AnimatePresence>
        {!isTodaySelected && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => onSelectDay(today)}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-bold text-[#0A090A] dark:text-white flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
          >
            <Icon name="rotateCcw" size={13} />
            <span>{isFa ? 'بازگشت به امروز' : 'Back to Today'}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={onStartPeriod}
        className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/60 text-rose-600 dark:text-rose-300 border border-rose-200/50 dark:border-rose-900/40 text-[11px] font-bold flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
      >
        <Icon name="droplet" size={13} />
        <span>{isFa ? 'ثبت شروع پریود' : 'Start Period Today'}</span>
      </button>
    </div>
  )
}
