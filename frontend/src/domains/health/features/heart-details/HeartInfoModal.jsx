import { motion, AnimatePresence } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function HeartInfoModal({ isOpen, onClose }) {
  const isFa = baseLang(getLang()) === 'fa'
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-2xl p-5 text-start relative overflow-hidden max-h-[85vh] flex flex-col"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 left-4 w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] flex items-center justify-center cursor-pointer hover:bg-[var(--surface-3)]"
            aria-label={isFa ? 'بستن' : 'Close'}
          >
            <Icon name="x" size={15} />
          </button>

          {/* Modal Header */}
          <div className="flex items-center gap-2.5 mb-4 shrink-0">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
              <Icon name="info" size={20} />
            </div>
            <div>
              <h3 className="text-base font-black text-[var(--label)] m-0">
                {isFa ? 'راهنمای علمی ضربان قلب و HRV' : 'Cardio & HRV Science Guide'}
              </h3>
              <p className="text-[11px] text-[var(--label-2)] m-0">
                {isFa ? 'استانداردهای فیزیولوژیک فدراسیون پزشکی ورزشی' : 'Sports cardiology baselines'}
              </p>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="overflow-y-auto space-y-3 pe-1 text-[12px] text-[var(--label)] leading-relaxed">
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--border)]/50">
              <h4 className="font-bold text-rose-600 dark:text-rose-400 m-0 mb-1 text-[12.5px]">
                {isFa ? 'ضربان قلب استراحت (Resting HR)' : 'Resting Heart Rate'}
              </h4>
              <p className="m-0 text-[11.5px] text-[var(--label-2)]">
                {isFa
                  ? 'ضربان قلب استراحت نشان‌دهنده تعداد ضربان‌ها در زمان آرامش کامل و بدون فعالیت بدنی است. محدوده معمول بین ۶۰ تا ۱۰۰ است. در ورزشکاران بدنسازی و استقامتی، افزایش حجم عضله بطن چپ باعث کاهش این عدد به ۴۰ الی ۵۵ می‌شود.'
                  : 'Resting HR represents minimal beats per minute at complete physical rest. Endurance training induces cardiac remodeling, decreasing baseline RHR.'}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--border)]/50">
              <h4 className="font-bold text-purple-600 dark:text-purple-400 m-0 mb-1 text-[12.5px]">
                {isFa ? 'تغییرپذیری ضربان قلب (HRV)' : 'Heart Rate Variability'}
              </h4>
              <p className="m-0 text-[11.5px] text-[var(--label-2)]">
                {isFa
                  ? 'شاخص RMSSD تفاوت میلی‌ثانیه‌ای بین فواصل ضربان‌ها را ثبت می‌کند. این شاخص پنجره مستقیم ما به سیستم عصبی خودکار (عصب واگ) است. بالا بودن آن نشانه ریکاوری عضلانی و روانی بالا و آمادگی کامل برای تمرین سخت است.'
                  : 'RMSSD measures beat-to-beat variability, serving as the gold standard non-invasive proxy for parasympathetic recovery and readiness.'}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--border)]/50">
              <h4 className="font-bold text-emerald-600 dark:text-emerald-400 m-0 mb-1 text-[12.5px]">
                {isFa ? 'نحوه محاسبه و هماهنگی سنسورها' : 'Sensor Telemetry Integration'}
              </h4>
              <p className="m-0 text-[11.5px] text-[var(--label-2)]">
                {isFa
                  ? 'داده‌ها به طور خودکار از طریق Google Health Connect و Apple HealthKit از ساعت‌های هوشمند (سامسونگ گلکسی واچ، اپل واچ، گارمین و شیائومی) در طول شب و روز دریافت و پردازش می‌شوند.'
                  : 'Readings are synchronized continuously via Health Connect & HealthKit from connected smart wearables.'}
              </p>
            </div>
          </div>

          {/* Action button */}
          <div className="mt-4 pt-3 border-t border-[var(--border)] shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-xs transition-colors cursor-pointer"
            >
              {isFa ? 'متوجه شدم' : 'Understood'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
