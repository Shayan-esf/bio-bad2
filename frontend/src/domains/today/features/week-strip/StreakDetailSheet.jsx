import { motion, AnimatePresence } from 'framer-motion'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function StreakDetailSheet({ isOpen, onClose, streakInfo, totalWorkouts = 0 }) {
  if (!isOpen) return null
  const isFa = baseLang(getLang()) === 'fa'

  const { wkStreak = 0, dayStreak = 0, count = 0 } = streakInfo || {}

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
        {/* Backdrop click to close */}
        <div className="absolute inset-0" onClick={onClose} />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
          className="relative w-full max-w-md rounded-3xl bg-[var(--surface-1)] border border-amber-500/20 shadow-2xl p-5 sm:p-6 overflow-hidden z-10 text-start"
        >
          {/* Atmospheric Glow */}
          <div
            className="absolute -top-16 -right-16 w-48 h-48 rounded-full pointer-events-none blur-3xl opacity-40 bg-gradient-to-br from-amber-500 to-orange-600"
          />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 start-4 w-8 h-8 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
            aria-label={t('Close')}
          >
            <Icon name="xmark" style={{ fontSize: 13 }} />
          </button>

          {/* 1. Header with Flame Squircle */}
          <div className="flex flex-col items-center text-center mt-2 mb-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-orange-500/20 to-amber-400/10 border border-amber-500/30 flex items-center justify-center shadow-lg shadow-amber-500/15 mb-3 text-amber-500">
              <Icon name="flame" style={{ fontSize: 32 }} />
            </div>

            <h2 className="text-xl font-black text-[var(--label)] m-0 tracking-tight">
              {isFa ? 'پیوستگی و انگیزه تمرین' : t('Consistency & Streak')}
            </h2>
            <p className="text-xs text-[var(--label-2)] mt-1.5 max-w-xs leading-relaxed">
              {isFa
                ? 'پایبندی منظم به برنامه ورزشی و استراحت‌های هدفمند، مهم‌ترین عامل در رشد پایدار بدنی است.'
                : t('Consistency across workouts and planned rest days is the cornerstone of sustainable fitness.')}
            </p>
          </div>

          {/* 2. Key Metrics Grid */}
          <div className="grid grid-cols-3 gap-2.5 mb-4">
            {/* Week Streak */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/5 dark:border-white/5 flex flex-col items-center text-center">
              <span className="text-[11px] font-medium text-[var(--label-3)] mb-1">
                {isFa ? 'هفته متوالی' : t('Weeks')}
              </span>
              <span className="text-lg font-black text-amber-600 dark:text-amber-400 tabular-nums">
                {isFa ? toPersianDigits(wkStreak) : wkStreak}
              </span>
              <span className="text-[10px] text-[var(--label-3)] mt-0.5">
                {isFa ? 'تمرین هفتگی' : t('Active')}
              </span>
            </div>

            {/* Adherence Days */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/5 dark:border-white/5 flex flex-col items-center text-center">
              <span className="text-[11px] font-medium text-[var(--label-3)] mb-1">
                {isFa ? 'پایبندی روزانه' : t('Adherence')}
              </span>
              <span className="text-lg font-black text-[var(--label)] tabular-nums">
                {isFa ? toPersianDigits(dayStreak) : dayStreak}
              </span>
              <span className="text-[10px] text-[var(--label-3)] mt-0.5">
                {isFa ? 'روز به روز' : t('Days')}
              </span>
            </div>

            {/* Total Workouts */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/5 dark:border-white/5 flex flex-col items-center text-center">
              <span className="text-[11px] font-medium text-[var(--label-3)] mb-1">
                {isFa ? 'کل جلسات' : t('Workouts')}
              </span>
              <span className="text-lg font-black text-blue-600 dark:text-blue-400 tabular-nums">
                {isFa ? toPersianDigits(totalWorkouts) : totalWorkouts}
              </span>
              <span className="text-[10px] text-[var(--label-3)] mt-0.5">
                {isFa ? 'جلسه ثبت‌شده' : t('Sessions')}
              </span>
            </div>
          </div>

          {/* 3. Scientific Principle Callout */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/[0.07] via-[var(--surface-2)] to-[var(--surface-2)] border border-amber-500/20 mb-5 flex items-start gap-2.5">
            <span className="text-amber-500 mt-0.5 shrink-0">
              <Icon name="sparkles" style={{ fontSize: 15 }} />
            </span>
            <div className="text-xs text-[var(--label-2)] leading-relaxed">
              <span className="font-bold text-[var(--label)] block mb-0.5">
                {isFa ? 'راز ماندگاری عضلات و پیشرفت:' : t('Training Principle:')}
              </span>
              {isFa
                ? 'رشد عضلات و بازسازی بافت‌های پیوندی در روزهای استراحت رخ می‌دهد. انجام تمرین در روزهای مقرر و استراحت در روزهای بدون تمرین هر دو به یک اندازه ارزش دارند.'
                : t('Muscles recover and adapt during rest days. Adhering to both training sessions and planned recovery days guarantees long-term progress.')}
            </div>
          </div>

          {/* 4. Confirmation Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 px-4 rounded-xl font-black text-xs sm:text-sm bg-[var(--primary-action)] text-[var(--on-primary)] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 border-0 shadow-sm"
          >
            <span>{isFa ? 'ادامه مسیر با انگیزه' : t('Keep momentum')}</span>
            <Icon name="check" style={{ fontSize: 14 }} />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
