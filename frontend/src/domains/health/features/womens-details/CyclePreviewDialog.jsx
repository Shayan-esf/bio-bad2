import { motion, AnimatePresence } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { womensAsset } from '../../lib/womens/womens-model.js'

/**
 * CyclePreviewDialog
 * 1:1 port of Flutter `_CyclePreviewDialog`.
 * Arrival notice explaining the interactive cycle preview.
 */
export default function CyclePreviewDialog({ isOpen = false, onClose = () => {} }) {
  const isFa = baseLang(getLang()) === 'fa'
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.94 }}
          className="w-full max-w-sm rounded-[28px] bg-gradient-to-b from-rose-50 to-white dark:from-slate-900 dark:to-slate-950 border border-rose-200/60 dark:border-white/10 shadow-2xl p-6 text-center select-none"
        >
          {/* Delband Lotus Icon with Glow */}
          <div className="mx-auto w-16 h-16 rounded-full bg-[#FFE4E8] dark:bg-rose-500/15 flex items-center justify-center mb-4 ring-8 ring-[#FFE4E8]/40">
            <img
              src={womensAsset('women-lotus.svg')}
              alt=""
              className="w-9 h-9 object-contain"
            />
          </div>

          {/* Title & Badge */}
          <div className="inline-block px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 text-[10.5px] font-extrabold mb-2">
            {isFa ? 'نسخه پیش‌نمایش' : 'Preview Edition'}
          </div>

          <h3 className="text-[17px] font-black text-slate-900 dark:text-white m-0 mb-2">
            {isFa ? 'سلامت و چرخه فیزیولوژیک بانوان' : "Women's Health & Cycle"}
          </h3>

          <p className="text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300 m-0 mb-6">
            {isFa
              ? 'اطلاعات، توصیه‌ها و تحلیل‌های این بخش منطبق بر فازهای چرخه زیستی و سیگنال‌های دریافتی دستبند تنظیم می‌شوند. تمام داده‌ها به‌صورت زنده با سرور همگام‌سازی می‌گردند.'
              : 'Cycle insights and recommendations sync seamlessly with your biometrics.'}
          </p>

          {/* Dismiss Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full h-12 rounded-[16px] bg-rose-500 hover:bg-rose-600 text-white text-[13px] font-black flex items-center justify-center gap-2 shadow-lg shadow-rose-500/25 active:scale-98 transition-all cursor-pointer"
          >
            <span>{isFa ? 'مشاهده نسخه آزمایشی بانوان' : 'Explore Preview'}</span>
            <Icon name="arrowLeft" size={16} />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
