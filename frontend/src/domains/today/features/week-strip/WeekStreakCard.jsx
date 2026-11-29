import { motion, AnimatePresence } from 'framer-motion'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtDate } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'

// The consistency/streak card and its expandable freeze drawer.
// `streak` carries already-computed numbers from calculateTargetStreak (see streak-calc.js).
export default function WeekStreakCard({ isFa, expanded, onToggle, streak }) {
  const {
    sessionStreak = 0,
    streakWeeks = 0,
    streakMonths = 0,
    freezesRemainingThisMonth = 2,
    freezeShieldActive = false,
    recentSessionChain = [],
  } = streak || {}
  const hasStartedStreak = sessionStreak > 0 || freezeShieldActive

  return (
    <>
      <div
        onClick={onToggle}
        className="mb-3.5 p-3 rounded-2xl bg-gradient-to-r from-amber-500/[0.09] via-[var(--surface-2)] to-cyan-500/[0.07] border border-amber-500/20 hover:border-amber-500/40 transition-all cursor-pointer flex items-center justify-between gap-3 select-none group shadow-2xs"
      >
        {/* Left: Flame & Session Continuity Metrics */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/25 to-orange-500/25 text-amber-600 dark:text-amber-400 border border-amber-500/35 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
            <Icon name="flame" style={{ fontSize: 18 }} />
          </div>
          <div className="min-w-0 text-start">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs sm:text-sm font-black text-[var(--label)] leading-snug truncate">
                {sessionStreak > 0
                  ? (isFa ? `${toPersianDigits(sessionStreak)} جلسه پیوسته منظم` : `${sessionStreak} Session Streak`)
                  : (isFa ? 'پیوستگی را شروع نکرده‌اید' : 'Streak not started')}
              </span>
              {sessionStreak > 0 && streakMonths > 0 ? (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                  {isFa ? `${toPersianDigits(streakMonths)} ماه` : `${streakMonths}m`}
                </span>
              ) : sessionStreak > 0 && streakWeeks > 0 ? (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                  {isFa ? `${toPersianDigits(streakWeeks)} هفته` : `${streakWeeks}w`}
                </span>
              ) : null}
            </div>
            <p className="hidden md:block text-[10.5px] text-[var(--label-3)] font-medium m-0 truncate mt-0.5">
              {sessionStreak > 0
                ? (isFa ? 'جلسات متوالی منظم · مشاهده جزئیات و تقویم' : 'Consistent regular sessions · View details')
                : (isFa ? 'با انجام یک جلسه، پیوستگی ورزشی‌تان را شروع کنید' : 'Complete a workout to start your streak')}
            </p>
          </div>
        </div>

        {/* Right: Functional Streak Freeze Shield Badge & Accordion Toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          {hasStartedStreak && <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10.5px] font-black border transition-all ${
              freezeShieldActive
                ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.35)] animate-pulse'
                : 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/25'
            }`}
            title={isFa ? 'سپر محافظتی فریز استریک این ماه' : 'Monthly streak freeze shield'}
          >
            <Icon name="shield" style={{ fontSize: 11 }} className="text-cyan-500" />
            <span className=''>
              {freezeShieldActive
                ? (isFa ? 'سپر فعال ❄️' : 'Protected ❄️')
                : (isFa ? `${toPersianDigits(freezesRemainingThisMonth)} فریز فعال` : `${freezesRemainingThisMonth} freeze left`)}
            </span>
          </span>}

          <span className="w-6 h-6 rounded-lg bg-[var(--surface-3)]/60 text-[var(--label-3)] group-hover:text-[var(--label)] flex items-center justify-center transition-colors">
            <Icon
              name="chevronDown"
              style={{
                fontSize: 10,
                transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.22s ease-out',
              }}
            />
          </span>
        </div>
      </div>

      {/* Expandable Minimal Streak & Freeze Drawer */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
            className="overflow-hidden mb-3.5"
          >
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/80 border border-amber-500/20 flex flex-col gap-2.5 select-none shadow-2xs">
              {/* 1. Quick Stats Grid */}
              {hasStartedStreak && <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5">
                  <span className="text-[10px] text-[var(--label-3)] font-semibold block mb-0.5">
                    {isFa ? 'پیوستگی جلسات' : 'Sessions'}
                  </span>
                  <span className="text-base font-black text-amber-600 dark:text-amber-400 tabular-nums leading-none">
                    {isFa ? toPersianDigits(sessionStreak) : sessionStreak}
                  </span>
                  <span className="text-[9.5px] text-[var(--label-3)] block mt-1 font-medium">
                    {sessionStreak > 0
                      ? (isFa ? 'جلسه متوالی' : 'consecutive')
                      : (isFa ? 'شروع نشده' : 'not started')}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5">
                  <span className="text-[10px] text-[var(--label-3)] font-semibold block mb-0.5">
                    {isFa ? 'پایداری ماهانه' : 'Monthly'}
                  </span>
                  <span className="text-base font-black text-amber-600 dark:text-amber-400 tabular-nums leading-none">
                    {isFa ? toPersianDigits(streakMonths || streakWeeks) : (streakMonths || streakWeeks)}
                  </span>
                  <span className="text-[9.5px] text-[var(--label-3)] block mt-1 font-medium">
                    {streakMonths > 0
                      ? (isFa ? 'ماه متوالی' : 'months')
                      : streakWeeks > 0
                        ? (isFa ? 'هفته متوالی' : 'weeks')
                        : (isFa ? 'شروع نشده' : 'not started')}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5">
                  <span className="text-[10px] text-[var(--label-3)] font-semibold block mb-0.5">
                    {isFa ? 'سپر فریز ماه' : 'Freeze'}
                  </span>
                  <span className="text-base font-black text-cyan-600 dark:text-cyan-400 tabular-nums leading-none">
                    {isFa ? toPersianDigits(freezesRemainingThisMonth) : freezesRemainingThisMonth}
                  </span>
                  <span className="text-[9.5px] text-[var(--label-3)] block mt-1 font-medium">
                    {isFa ? 'از ۲ سهمیه ماهانه' : 'of 2 monthly'}
                  </span>
                </div>
              </div>}

              {/* 2. Freeze Status Banner */}
              {!hasStartedStreak ? (
                <div className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 flex items-center gap-2 text-[10.5px] text-[var(--label-2)]">
                  <Icon name="flame" style={{ fontSize: 12 }} className="text-amber-500 shrink-0" />
                  <span className="leading-snug">
                    {isFa ? 'برای فعال شدن فریز، ابتدا یک جلسه تمرین را شروع کنید.' : 'Start a workout to make streak freezes available.'}
                  </span>
                </div>
              ) : freezeShieldActive ? (
                <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/25 flex items-center gap-2 text-[11px] text-cyan-800 dark:text-cyan-200">
                  <Icon name="shield" style={{ fontSize: 13 }} className="text-cyan-500 shrink-0" />
                  <span className="leading-snug">
                    {isFa
                      ? 'سپر فریز اکنون فعال است: زنجیره جلسات شما در این وقفه استراحت محافظت می‌شود.'
                      : 'Streak freeze is active: your chain is protected during this rest period.'}
                  </span>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 flex items-center gap-2 text-[10.5px] text-[var(--label-2)]">
                  <Icon name="shield" style={{ fontSize: 12 }} className="text-cyan-500 shrink-0" />
                  <span className="leading-snug">
                    {isFa
                      ? `بازه پیوستگی و فریز ماهانه است: ${toPersianDigits(freezesRemainingThisMonth)} سهمیه فعال (اول هر ماه ۲ سهمیه فریز ریست و فول می‌شود).`
                      : `Monthly streak & freeze: ${freezesRemainingThisMonth} active freezes (resets to full 2 each month).`}
                  </span>
                </div>
              )}

              {/* 3. Recent Chain Chips */}
              {recentSessionChain.length > 0 && (
                <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[10.5px] text-[var(--label-3)] flex-wrap gap-1.5">
                  <span className="font-semibold">{isFa ? 'آخرین جلسات ثبت‌شده:' : 'Recent sessions:'}</span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {recentSessionChain.slice(0, 4).map((s, idx) => (
                      <span
                        key={s.d || idx}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-1)] border border-black/5 dark:border-white/5 text-[10px] font-bold text-[var(--label)] tabular-nums shadow-2xs"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        <span>{fmtDate(s.d)}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
