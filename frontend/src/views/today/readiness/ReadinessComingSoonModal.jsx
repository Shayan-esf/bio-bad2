import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { t, useLang, baseLang, getLang } from '../../../lib/i18n/i18n.js'
import Icon from '../../../components/ui/Icon.jsx'

export default function ReadinessComingSoonModal({ isOpen, onClose, onBack }) {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'

  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md select-none"
        style={{ direction: isFa ? 'rtl' : 'ltr' }}
        onClick={e => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 16 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="w-full max-w-md bg-[var(--surface)] border border-emerald-500/25 dark:border-emerald-400/20 rounded-[28px] p-5 sm:p-6 shadow-2xl flex flex-col text-start relative overflow-hidden"
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-16 -right-16 w-36 h-36 bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

          {/* Header Row */}
          <div className="flex items-start justify-between gap-3 mb-4 relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/25">
                <Icon name="bolt" size={24} className="animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.2 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10.5px] font-black border border-amber-500/25">
                    {isFa ? 'در حال آماده‌سازی • نسخه آزمایشی' : t('Under Development • Preview')}
                  </span>
                </div>
                <h3 className="text-[17px] font-black text-[var(--label)] m-0 mt-1 leading-tight tracking-tight">
                  {isFa ? 'بخش ریکاوری بیولوژیک' : t('Biological Recovery System')}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-all cursor-pointer shrink-0"
              aria-label={t('Close')}
            >
              <Icon name="xmark" size={16} />
            </button>
          </div>

          {/* Core Announcement Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/[0.08] via-sky-500/[0.04] to-transparent border border-emerald-500/20 mb-4 relative z-10">
            <div className="flex items-center gap-2 mb-1.5 text-emerald-700 dark:text-emerald-300 font-black text-[13px]">
              <Icon name="sparkles" size={15} />
              <span>{isFa ? 'این بخش به‌زودی آماده می‌شود' : t('Coming Soon with Full Capabilities')}</span>
            </div>
            <p className="text-[12px] text-[var(--label-2)] leading-relaxed m-0 font-medium">
              {isFa
                ? 'سامانه ارزیابی بیومتریک و شارژ باتری سیستم عصبی (CNS) در حال توسعه و آماده‌سازی نهایی است. در حال اتصال الگوریتم‌های دقیق بازیابی عضلانی، اتصال سنسورهای سلامتی و کالیبراسیون ساعت فیزیولوژیک ریکاوری هستیم.'
                : t('The biometric assessment and CNS biological battery system is currently undergoing final calibration. We are refining physiological recovery countdown algorithms and wearable sensor integration.')}
            </p>
          </div>

          {/* What's Coming Highlights */}
          <div className="space-y-2 mb-5 relative z-10 text-[12px] font-medium text-[var(--label)]">
            <div className="flex items-center gap-2 p-2 rounded-xl bg-black/[0.02] dark:bg-white/[0.03]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>{isFa ? 'ساعت دقیق و لحظه‌ای ریکاوری با حسگر ساعت هوشمند' : t('Real-time recovery countdown with wearable sensors')}</span>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-xl bg-black/[0.02] dark:bg-white/[0.03]">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
              <span>{isFa ? 'نقشه حرارتی کوفتگی و خستگی عضلانی ۴۸ ساعته' : t('48-hour muscle soreness & fatigue anatomical heatmap')}</span>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-xl bg-black/[0.02] dark:bg-white/[0.03]">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
              <span>{isFa ? 'تنظیم هوشمند حجم و سنگینی ست‌های تمرین (Autoregulation)' : t('Smart training volume and load auto-regulation')}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 pt-2 border-t border-black/5 dark:border-white/5 relative z-10 flex-col sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-black shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 transition-all"
            >
              <Icon name="check" size={15} />
              <span>{isFa ? 'متوجه شدم (مشاهده پیش‌نمایش)' : t('Got It (View Preview)')}</span>
            </button>

            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] text-xs font-black border border-black/5 dark:border-white/5 flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 transition-all"
              >
                <span>{isFa ? 'بازگشت به خانه' : t('Back to Today')}</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
