import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtDate } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'

export default function WeekStreakCard({ isFa, expanded, onToggle, streak }) {
  const {
    sessionStreak = 0,
    streakWeeks = 0,
    streakMonths = 0,
    freezesRemainingThisMonth = 2,
    freezeShieldActive = false,
    recentSessionChain = [],
  } = streak || {}

  if (!sessionStreak) {
    return (
      <div className="mb-3.5 flex items-center gap-2 rounded-2xl bg-[var(--surface-2)] px-3 py-2.5 text-xs text-[var(--label-2)]">
        <Icon name="flame" className="shrink-0 text-[var(--label-3)]" />
        <span>{isFa ? 'هنوز پیوستگی تمرینی را شروع نکرده‌اید' : 'You haven’t started a session streak yet'}</span>
      </div>
    )
  }

  const sessions = isFa ? toPersianDigits(sessionStreak) : sessionStreak
  const freezes = isFa ? toPersianDigits(freezesRemainingThisMonth) : freezesRemainingThisMonth
  const duration = streakMonths || streakWeeks
  const durationUnit = streakMonths
    ? (isFa ? 'ماه' : 'mo.')
    : (isFa ? 'هفته' : 'wk.')

  return (
    <div className="mb-3.5 overflow-hidden rounded-2xl bg-[var(--surface-2)]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="group flex min-h-12 w-full cursor-pointer items-center gap-2 rounded-2xl px-2.5 py-2 text-start hover:bg-amber-500/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-500"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-amber-500/12 text-amber-700 dark:text-amber-300">
          <Icon name="flame" style={{ fontSize: 16 }} />
        </span>
        <span className="min-w-0 flex-1 text-xs font-bold leading-snug text-[var(--label)] sm:text-sm">
          {isFa ? `${sessions} جلسه پیوسته` : `${sessions} ${sessionStreak === 1 ? 'session' : 'sessions'} in a row`}
        </span>
        {freezeShieldActive && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-cyan-500/10 px-2 py-1 text-[10px] font-semibold text-cyan-800 dark:text-cyan-200">
            <Icon name="shield" style={{ fontSize: 12 }} />
            {isFa ? 'سپر فعال' : 'Protected'}
          </span>
        )}
        <Icon
          name="chevronDown"
          className={`shrink-0 text-[var(--label-2)] transition-transform motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`}
          style={{ fontSize: 13 }}
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mx-3 space-y-2 border-t border-[var(--sep)] py-2.5 text-xs text-[var(--label-2)]">
              <dl className="m-0 flex flex-wrap gap-x-4 gap-y-1">
                {duration > 0 && (
                  <div className="flex items-baseline gap-1.5">
                    <dt>{isFa ? 'مدت پیوستگی' : 'Streak duration'}</dt>
                    <dd className="m-0 font-bold text-[var(--label)]">
                      {isFa ? toPersianDigits(duration) : duration} {durationUnit}
                    </dd>
                  </div>
                )}
                <div className="flex items-baseline gap-1.5">
                  <dt>{isFa ? 'فریز باقی‌مانده این ماه' : 'Freezes left this month'}</dt>
                  <dd className="m-0 font-bold text-[var(--label)]">{freezes}</dd>
                </div>
              </dl>
              <p className="m-0 leading-relaxed">
                {freezeShieldActive
                  ? (isFa ? 'سپر پیوستگی تمرینت را در وقفهٔ فعلی حفظ می‌کند.' : 'Your streak is protected during this break.')
                  : (isFa ? 'فریز از پیوستگی‌ات در صورت جا افتادن یک جلسه محافظت می‌کند.' : 'A freeze protects your streak when you miss a session.')}
              </p>
              {recentSessionChain.length > 0 && (
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span>{isFa ? 'جلسه‌های اخیر' : 'Recent sessions'}</span>
                  {recentSessionChain.slice(0, 4).map((session, index) => (
                    <span key={session.d || index} className="font-semibold tabular-nums text-[var(--label)]">
                      {fmtDate(session.d)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
