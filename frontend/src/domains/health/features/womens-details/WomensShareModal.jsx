import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CycleBlossomBackground from './CycleBlossomBackground.jsx'
import { CYCLE_PHASES } from '../../lib/womens/womens-model.js'

/**
 * WomensShareModal
 * Shareable aesthetic graphic card summarizing current cycle state
 */
export default function WomensShareModal({
  isOpen = false,
  onClose = () => {},
  day = 14,
  cycleLength = 28,
  phase = 'ovulation'
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseData = CYCLE_PHASES[phase] || CYCLE_PHASES.ovulation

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
          className="w-full max-w-[360px] rounded-[32px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-2xl overflow-hidden text-center relative"
        >
          {/* Top visual graphic */}
          <div className="relative h-44 w-full overflow-hidden">
            <CycleBlossomBackground className="absolute inset-0" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white dark:to-slate-900" />
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 end-3 w-8 h-8 rounded-full bg-white/70 dark:bg-slate-800/70 backdrop-blur-md flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer shadow-xs"
            >
              <Icon name="x" size={16} />
            </button>
          </div>

          {/* Content summary */}
          <div className="p-5 pt-0 -mt-8 relative z-10">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-white dark:bg-slate-800 shadow-lg border border-slate-100 dark:border-white/10 flex flex-col items-center justify-center mb-3">
              <span className="text-[24px] font-black leading-none" style={{ color: phaseData.color }}>
                {toPersianDigits(day)}
              </span>
              <span className="text-[9px] font-bold text-slate-400 mt-0.5">
                {isFa ? 'روز چرخه' : 'Cycle Day'}
              </span>
            </div>

            <h3 className="text-[17px] font-black text-[#0A090A] dark:text-white m-0">
              {isFa ? phaseData.titleFa : phaseData.titleEn}
            </h3>
            <p className="text-[11px] text-[#777677] dark:text-slate-400 mt-1 mb-4 leading-relaxed px-2">
              {isFa ? phaseData.descriptionFa : phaseData.descriptionEn}
            </p>

            <div className="grid grid-cols-2 gap-2 mb-4 text-[11px]">
              <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-white/5">
                <span className="text-[#777677] dark:text-slate-400 block text-[9.5px]">
                  {isFa ? 'طول کل دوره' : 'Cycle Length'}
                </span>
                <span className="font-extrabold text-slate-800 dark:text-slate-200 mt-0.5 block">
                  {toPersianDigits(cycleLength)} {isFa ? 'روز' : 'days'}
                </span>
              </div>
              <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-white/5">
                <span className="text-[#777677] dark:text-slate-400 block text-[9.5px]">
                  {isFa ? 'پنجره ورزشی' : 'Training Focus'}
                </span>
                <span className="font-extrabold text-rose-500 mt-0.5 block">
                  {isFa ? phaseData.trainingStrategyFa : phaseData.trainingStrategyEn}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[12px] font-bold shadow-md active:scale-98 transition-transform cursor-pointer"
            >
              {isFa ? 'بستن خلاصه‌گزارش' : 'Close Summary'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
