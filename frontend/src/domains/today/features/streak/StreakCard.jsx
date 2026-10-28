import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { calculateTargetStreak } from './streak-calc.js'
import StreakDetailSheet from './StreakDetailSheet.jsx'

export default function StreakCard({ S, today = new Date(), plannedPerWeek = 0 }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [sheetOpen, setSheetOpen] = useState(false)

  const streakData = useMemo(() => {
    return calculateTargetStreak({ S, today, plannedPerWeek })
  }, [S, today, plannedPerWeek])

  const {
    sessionStreak = 0,
    streakWeeks = 0,
    streakMonths = 0,
    target = 3,
    targetMonth = 12,
    doneThisWeek = 0,
    doneThisMonth = 0,
    freezesRemainingThisMonth = 2,
    freezeShieldActive = false,
    isThisWeekDone,
    isThisMonthDone,
  } = streakData

  const weekProgressPct = Math.min(100, Math.round((doneThisWeek / target) * 100))

  return (
    <>
      <section
        onClick={() => setSheetOpen(true)}
        data-tone="peach"
        className="card peach mb-4 p-4 rounded-2xl bg-[var(--surface-1)] border border-amber-500/20 dark:border-amber-400/20 shadow-xs relative overflow-hidden backdrop-blur-xs transition-all cursor-pointer hover:border-amber-500/35 group select-none"
      >
        {/* 1. Header Bar: Icon, Title & Freeze Chip */}
        <div className="flex items-center justify-between gap-2.5 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <CardIcon
              name="flame"
              tone="peach"
              size="md"
            />
            <div className="min-w-0 text-start">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-[var(--label)] m-0 truncate group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {isFa ? 'پیوستگی و تعهد ورزشی (Streak)' : t('Consistency Streak')}
                </h3>
              </div>
              <p className="text-[11px] text-[var(--label-3)] font-semibold m-0 truncate mt-0.5">
                {isFa
                  ? `بازه ماهانه · هدف: ${toPersianDigits(targetMonth)} جلسه در ماه`
                  : `Monthly cycle · Target: ${targetMonth} sessions / mo`}
              </p>
            </div>
          </div>

          {/* Freeze Shield Badge */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10.5px] font-black bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20 shadow-2xs"
              title={isFa ? 'سپر فریز استریک این ماه' : t('Monthly streak freeze')}
            >
              <Icon name="shield" style={{ fontSize: 11 }} className="text-cyan-500" />
              <span>
                {isFa
                  ? `${toPersianDigits(freezesRemainingThisMonth)} فریز فعال`
                  : `${freezesRemainingThisMonth} freeze left`}
              </span>
            </span>

            <span className="w-6 h-6 rounded-lg bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-3)] group-hover:text-[var(--label)] transition-colors">
              <Icon name="chevronLeft" style={{ fontSize: 11 }} />
            </span>
          </div>
        </div>

        {/* 2. Hero Streak Metrics & Weekly Progress Bar */}
        <div className="p-3 rounded-xl bg-[var(--surface-2)]/60 dark:bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5 flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-xs">
            {/* Streak Counter */}
            <div className="flex items-baseline gap-1.5" dir="rtl">
              <span className="text-2xl font-black tabular-nums tracking-tight text-amber-600 dark:text-amber-400 leading-none">
                {isFa ? toPersianDigits(sessionStreak || streakMonths || streakWeeks) : (sessionStreak || streakMonths || streakWeeks)}
              </span>
              <span className="text-xs font-bold text-[var(--label-2)]">
                {sessionStreak > 0
                  ? (isFa ? 'جلسه پیوسته' : 'sessions')
                  : streakMonths > 0
                    ? (isFa ? 'ماه متوالی' : 'months')
                    : (isFa ? 'هفته متوالی' : t('weeks'))}
              </span>
              {streakMonths > 0 ? (
                <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full me-1">
                  {isFa ? `${toPersianDigits(streakMonths)} ماه` : `${streakMonths}m`}
                </span>
              ) : streakWeeks > 0 && sessionStreak > 0 ? (
                <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full me-1">
                  {isFa ? `${toPersianDigits(streakWeeks)} هفته` : `${streakWeeks}w`}
                </span>
              ) : sessionStreak === 0 && streakMonths === 0 ? (
                <span className="text-[10px] font-bold text-[var(--label-3)] bg-[var(--surface-3)] px-2 py-0.5 rounded-full me-1 border border-black/5 dark:border-white/5">
                  {isFa ? 'شروع نشده' : 'Not started'}
                </span>
              ) : null}
            </div>

            {/* Current Week Status */}
            <div className="text-[11px] font-bold text-[var(--label-2)] tabular-nums">
              {isThisWeekDone ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-black flex items-center gap-1">
                  <Icon name="check" style={{ fontSize: 11 }} />
                  <span>{isFa ? 'هدف این هفته تکمیل شد' : t('Target met this week')}</span>
                </span>
              ) : (
                <span>
                  {isFa
                    ? `${toPersianDigits(doneThisWeek)} از ${toPersianDigits(target)} جلسه (${toPersianDigits(weekProgressPct)}٪)`
                    : `${doneThisWeek}/${target} sessions (${weekProgressPct}%)`}
                </span>
              )}
            </div>
          </div>

          {/* Progress Bar for Current Week */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${weekProgressPct}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className={`h-full rounded-full transition-all ${
                isThisWeekDone
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.35)]'
                  : 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-[0_0_8px_rgba(245,158,11,0.35)]'
              }`}
            />
          </div>
        </div>
      </section>

      {/* Comprehensive Streak Details Sheet */}
      <StreakDetailSheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        streakData={streakData}
      />
    </>
  )
}
