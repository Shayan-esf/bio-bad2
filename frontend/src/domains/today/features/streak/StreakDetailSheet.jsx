import { motion, AnimatePresence } from 'framer-motion'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtDate } from '../../../../lib/i18n/format.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function StreakDetailSheet({ isOpen, onClose, streakData }) {
  if (!isOpen) return null
  const isFa = baseLang(getLang()) === 'fa'

  const {
    sessionStreak = 0,
    isSessionStreakActive = false,
    streakWeeks = 0,
    streakMonths = 0,
    totalStreakSessions = 0,
    target = 3,
    targetMonth = 12,
    doneThisWeek = 0,
    doneThisMonth = 0,
    freezesRemainingThisMonth = 2,
    freezesUsedThisMonth = 0,
    freezeShieldActive = false,
    daysSinceLastWorkout = null,
    history = [],
    recentSessionChain = [],
  } = streakData || {}

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs">
        {/* Backdrop click */}
        <div className="absolute inset-0" onClick={onClose} />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
          className="relative w-full max-w-md rounded-3xl bg-[var(--surface-1)] border border-amber-500/20 shadow-2xl p-5 sm:p-6 overflow-hidden z-10 text-start max-h-[90vh] overflow-y-auto no-scrollbar"
        >
          {/* Atmospheric Glow */}
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full pointer-events-none blur-3xl opacity-35 bg-gradient-to-br from-amber-500 to-orange-600" />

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
          <div className="flex flex-col items-center text-center mt-1 mb-4">
            <CardIcon name="flame" tone="peach" size="lg" className="mb-2.5" />

            <h2 className="text-lg sm:text-xl font-black text-[var(--label)] m-0 tracking-tight">
              {isFa ? 'پیوستگی و تعهد ورزشی (Streak)' : t('Consistency Streak')}
            </h2>
            <p className="text-xs text-[var(--label-2)] mt-1.5 max-w-xs leading-relaxed">
              {isFa
                ? 'پیوستگی شما بر اساس توالی جلسات منظم و پایبندی به هدف هفتگی محاسبه می‌شود.'
                : t('Streak is calculated from session continuity and your weekly target.')}
            </p>
          </div>

          {/* Active Freeze Shield Notice (if currently shielding) */}
          {freezeShieldActive && (
            <div className="mb-3.5 p-3 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-800 dark:text-cyan-200 flex items-center gap-2.5 shadow-2xs">
              <span className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 flex items-center justify-center shrink-0">
                <Icon name="shield" style={{ fontSize: 16 }} />
              </span>
              <div className="text-[11px] leading-relaxed">
                <span className="font-black block">
                  {isFa ? 'سپر فریز فعال است!' : 'Streak Freeze Active!'}
                </span>
                <span>
                  {isFa
                    ? 'به دلیل فاصله استراحت، سپر فریز این ماه فعال شده تا زنجیره پیشرفت شما نسوزد.'
                    : 'A monthly freeze is currently protecting your streak during your rest period.'}
                </span>
              </div>
            </div>
          )}

          {/* 2. Key Metrics Grid (4 items) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
            {/* Session Continuity */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/5 dark:border-white/5 flex flex-col items-center text-center">
              <span className="text-[10px] font-bold text-[var(--label-3)] mb-1">
                {isFa ? 'پیوستگی جلسات' : 'Sessions'}
              </span>
              <span className="text-lg font-black text-amber-600 dark:text-amber-400 tabular-nums">
                {isFa ? toPersianDigits(sessionStreak) : sessionStreak}
              </span>
              <span className="text-[9.5px] text-[var(--label-3)] mt-0.5">
                {sessionStreak > 0
                  ? (isFa ? 'جلسه منظم' : 'Sessions')
                  : (isFa ? 'شروع نشده' : 'Not started')}
              </span>
            </div>

            {/* Active Streak Months */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/5 dark:border-white/5 flex flex-col items-center text-center">
              <span className="text-[10px] font-bold text-[var(--label-3)] mb-1">
                {isFa ? 'پایداری ماهانه' : t('Streak')}
              </span>
              <span className="text-lg font-black text-amber-600 dark:text-amber-400 tabular-nums">
                {isFa ? toPersianDigits(streakMonths || streakWeeks) : (streakMonths || streakWeeks)}
              </span>
              <span className="text-[9.5px] text-[var(--label-3)] mt-0.5">
                {streakMonths > 0
                  ? (isFa ? 'ماه مداوم' : t('Months'))
                  : streakWeeks > 0
                    ? (isFa ? 'هفته مداوم' : t('Weeks'))
                    : (isFa ? 'شروع نشده' : 'Not started')}
              </span>
            </div>

            {/* Monthly Target Progress */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/5 dark:border-white/5 flex flex-col items-center text-center">
              <span className="text-[10px] font-bold text-[var(--label-3)] mb-1">
                {isFa ? 'هدف این ماه' : t('This Month')}
              </span>
              <span className="text-lg font-black text-blue-600 dark:text-blue-400 tabular-nums">
                {isFa ? `${toPersianDigits(doneThisMonth)}/${toPersianDigits(targetMonth)}` : `${doneThisMonth}/${targetMonth}`}
              </span>
              <span className="text-[9.5px] text-[var(--label-3)] mt-0.5">
                {isFa ? 'جلسه انجام‌شده' : t('Sessions')}
              </span>
            </div>

            {/* Monthly Freeze Balance */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-black/5 dark:border-white/5 flex flex-col items-center text-center">
              <span className="text-[10px] font-bold text-[var(--label-3)] mb-1">
                {isFa ? 'سپر فریز' : t('Freeze Shield')}
              </span>
              <span className="text-lg font-black text-cyan-600 dark:text-cyan-400 tabular-nums">
                {isFa ? toPersianDigits(freezesRemainingThisMonth) : freezesRemainingThisMonth}
              </span>
              <span className="text-[9.5px] text-[var(--label-3)] mt-0.5">
                {isFa ? 'از ۲ سهمیه ماهانه' : t('Available')}
              </span>
            </div>
          </div>

          {/* 3. Freeze Shield Explanation Banner */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-cyan-500/[0.08] via-[var(--surface-2)] to-[var(--surface-2)] border border-cyan-500/20 mb-4 flex items-start gap-2.5">
            <span className="text-cyan-500 mt-0.5 shrink-0">
              <Icon name="shield" style={{ fontSize: 16 }} />
            </span>
            <div className="text-xs text-[var(--label-2)] leading-relaxed">
              <span className="font-bold text-[var(--label)] block mb-0.5">
                {isFa ? 'مکانیزم بازه ماهانه و سپر فریز (Streak Freeze):' : t('Monthly Streak Freeze:')}
              </span>
              {isFa
                ? 'بازه پیوستگی و فریزها یک‌ماهه است. اول هر ماه ۲ سهمیه فریز ریست و فول می‌شود تا زنجیره پیشرفت شما در مواقع استراحت، سفر کاری یا بیماری به طور خودکار محافظت گردد.'
                : t('Streak continuity and freezes run on a 1-month cycle. Every month 2 freeze shields reset to full to protect your streak.')}
            </div>
          </div>

          {/* 4. Recent Session Continuity Chain */}
          {recentSessionChain.length > 0 && (
            <div className="mb-4 p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5">
              <span className="text-[11px] font-black text-[var(--label)] block mb-2">
                {isFa ? 'زنجیره جلسات اخیر:' : 'Recent Session Continuity:'}
              </span>
              <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto no-scrollbar">
                {recentSessionChain.slice(0, 6).map((item, idx) => (
                  <div
                    key={item.d || idx}
                    className="flex items-center justify-between p-2 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.7)]" />
                      <span className="font-bold text-[var(--label)]">
                        {fmtDate(item.d)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.gap > 0 && (
                        <span className="text-[10px] text-[var(--label-3)] font-semibold">
                          {isFa
                            ? `فاصله: ${toPersianDigits(item.gap)} روز`
                            : `${item.gap}d gap`}
                        </span>
                      )}
                      {item.status === 'frozen' ? (
                        <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-black bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
                          {isFa ? 'حفظ با فریز 🛡️' : 'Frozen'}
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                          {isFa ? 'پیوسته ✓' : 'Active'}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. Recent Weeks Status Timeline */}
          {history.length > 0 && (
            <div className="mb-5 p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5">
              <span className="text-[11px] font-black text-[var(--label)] block mb-2">
                {isFa ? 'وضعیت هفته‌های اخیر:' : t('Recent Weeks:')}
              </span>
              <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto no-scrollbar">
                {history.slice(0, 5).map((item, idx) => {
                  const isDone = item.status === 'completed'
                  const isFrozen = item.status === 'frozen'
                  const isInProgress = item.status === 'in_progress'

                  return (
                    <div
                      key={item.weekKey || idx}
                      className="flex items-center justify-between p-2 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isDone
                              ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]'
                              : isFrozen
                                ? 'bg-cyan-500 shadow-[0_0_6px_rgba(6,182,212,0.7)]'
                                : isInProgress
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                          }`}
                        />
                        <span className="font-bold text-[var(--label)]">
                          {item.isCurrentWeek
                            ? (isFa ? 'هفته جاری (در جریان)' : t('Current week'))
                            : (isFa ? `${toPersianDigits(idx)} هفته پیش` : `${idx} wks ago`)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-[var(--label-3)] font-semibold tabular-nums">
                          {isFa
                            ? `${toPersianDigits(item.count)} از ${toPersianDigits(item.target)} جلسه`
                            : `${item.count}/${item.target} sessions`}
                        </span>

                        {isFrozen && (
                          <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-black bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
                            {isFa ? 'فریز شده' : t('Frozen')}
                          </span>
                        )}
                        {isDone && (
                          <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                            {isFa ? 'تکمیل' : t('Complete')}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* 6. Confirmation Action Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 px-4 rounded-xl font-black text-xs sm:text-sm bg-[var(--primary-action)] text-[var(--on-primary)] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 border-0 shadow-sm"
          >
            <span>{isFa ? 'متوجه شدم' : t('Got it')}</span>
            <Icon name="check" style={{ fontSize: 14 }} />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
