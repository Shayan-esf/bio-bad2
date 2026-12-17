import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CycleBlossomBackground from './CycleBlossomBackground.jsx'
import { CYCLE_PHASES } from '../../lib/womens/womens-model.js'

/**
 * WomensShareModal («خلاصه‌ی چرخه»)
 * 1:1 port of Delband `_shareSummary` in `womens_health_screen.dart`:
 * blossom banner, 3 metric pills (روز چرخه / فاز / تا پریود بعدی), and phase body insight.
 */
export default function WomensShareModal({
  isOpen = false,
  onClose = () => {},
  day = 14,
  cycleLength = 28,
  phase = 'ovulation'
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = typeof phase === 'string' ? phase : (phase?.id || 'ovulation')
  const phaseData = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.ovulation
  const daysToPeriod = Math.max(0, cycleLength - day + 1)

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          dir={isFa ? 'rtl' : 'ltr'}
          className="w-full max-w-[360px] rounded-[32px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-2xl overflow-hidden text-center relative"
        >
          {/* Top blossom visual */}
          <div className="relative h-44 w-full overflow-hidden bg-[#FFE4E8] dark:bg-rose-950/30">
            <CycleBlossomBackground className="absolute inset-0" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white dark:to-slate-900" />
            <button
              type="button"
              onClick={onClose}
              aria-label={isFa ? 'بستن' : 'Close'}
              className="absolute top-3 end-3 w-8 h-8 rounded-full bg-white/75 dark:bg-slate-800/80 backdrop-blur-md flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer shadow-xs"
            >
              <Icon name="x" size={16} />
            </button>
          </div>

          {/* Content summary matching Delband _shareSummary */}
          <div className="p-5 pt-0 -mt-8 relative z-10">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-white dark:bg-slate-800 shadow-lg border border-slate-100 dark:border-white/10 flex flex-col items-center justify-center mb-3">
              <span className="text-[24px] font-black leading-none" style={{ color: phaseData.color }}>
                {toPersianDigits(day)}
              </span>
              <span className="text-[9px] font-bold text-[#777677] dark:text-slate-400 mt-0.5">
                {isFa ? 'روز چرخه' : 'Cycle Day'}
              </span>
            </div>

            <span className="text-[10px] font-bold text-[#777677] dark:text-slate-400 block">
              {isFa ? 'سلامت بانوان • خلاصه‌ی چرخه' : "Women's Health • Cycle Summary"}
            </span>
            <h3 className="text-[17px] font-black text-[#0A090A] dark:text-white m-0 mt-0.5">
              {isFa ? `فاز ${phaseData.name}` : phaseData.name}
            </h3>
            <p className="text-[11px] text-[#777677] dark:text-slate-300 mt-1.5 mb-4 leading-[1.85] px-2">
              {phaseData.bodyNote}
            </p>

            {/* 3 Delband metrics: روز چرخه / فاز / تا پریود بعدی */}
            <div className="grid grid-cols-3 gap-2 mb-4 text-[11px]">
              <div className="p-2.5 rounded-2xl bg-[#F7F7F7] dark:bg-slate-800/70">
                <span className="text-[#777677] dark:text-slate-400 block text-[9px]">
                  {isFa ? 'روز چرخه' : 'Cycle Day'}
                </span>
                <span className="font-extrabold text-[#FF4D6D] mt-0.5 block">
                  {toPersianDigits(day)}
                </span>
              </div>

              <div className="p-2.5 rounded-2xl bg-[#F7F7F7] dark:bg-slate-800/70">
                <span className="text-[#777677] dark:text-slate-400 block text-[9px]">
                  {isFa ? 'فاز' : 'Phase'}
                </span>
                <span
                  className="font-extrabold mt-0.5 block truncate"
                  style={{ color: phaseData.color }}
                >
                  {phaseData.name}
                </span>
              </div>

              <div className="p-2.5 rounded-2xl bg-[#F7F7F7] dark:bg-slate-800/70">
                <span className="text-[#777677] dark:text-slate-400 block text-[9px]">
                  {isFa ? 'تا پریود بعدی' : 'Next Period'}
                </span>
                <span className="font-extrabold text-[#8B5CF6] mt-0.5 block">
                  {isFa ? `${toPersianDigits(daysToPeriod)} روز` : `${daysToPeriod}d`}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-2xl bg-[#FF4D6D] hover:bg-[#f23f60] text-white text-[12px] font-extrabold shadow-sm active:scale-[0.98] transition-all cursor-pointer"
            >
              {isFa ? 'بستن خلاصه‌ی چرخه' : 'Close Summary'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
