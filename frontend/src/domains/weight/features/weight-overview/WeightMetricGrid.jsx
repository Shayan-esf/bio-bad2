import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum, fmtDate } from '../../../../lib/i18n/format.js'
import { goalSheet } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'

export default function WeightMetricGrid({
  latest,
  isLoggedToday,
  latestWeekAvg,
  weekDelta,
  targetW,
  goalDelta,
  totalDelta,
  listLength,
  displayUnit,
  isFa,
}) {
  const cards = [
    {
      id: 'current',
      title: isFa ? 'آخرین ثبت' : 'Latest Weigh-in',
      subtitle: latest ? (isLoggedToday ? (isFa ? 'ثبت شده برای امروز' : 'Logged today') : fmtDate(latest.d)) : (isFa ? 'بدون رکورد' : 'No records'),
      val: latest ? (isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)) : '–',
      unit: displayUnit,
      icon: 'scale',
      iconTone: 'sky',
    },
    {
      id: 'rolling_avg',
      title: isFa ? 'میانگین ۷ روزه' : '7-Day Rolling Avg',
      subtitle: isFa ? 'فیلتر نوسان احتباس آب' : 'Smoothed body water',
      val: latestWeekAvg ? (isFa ? toPersianDigits(fmtNum(latestWeekAvg)) : fmtNum(latestWeekAvg)) : '–',
      unit: displayUnit,
      icon: 'activity',
      iconTone: 'emerald',
    },
    {
      id: 'target',
      title: isFa ? 'وزن هدف' : 'Target Weight',
      subtitle: targetW ? (goalDelta != null ? (
        goalDelta === 0 ? (isFa ? 'هدف محقق شد' : 'Goal reached') :
        goalDelta > 0 ? (isFa ? `${toPersianDigits(fmtNum(goalDelta))} ${displayUnit} تا هدف` : `${fmtNum(goalDelta)} ${displayUnit} to lose`) :
        (isFa ? `${toPersianDigits(fmtNum(Math.abs(goalDelta)))} ${displayUnit} تا هدف` : `${fmtNum(Math.abs(goalDelta))} ${displayUnit} to gain`)
      ) : '') : (isFa ? 'کلیک برای هدف‌گذاری' : 'Click to set goal'),
      val: targetW ? (isFa ? toPersianDigits(fmtNum(targetW)) : fmtNum(targetW)) : null,
      unit: targetW ? displayUnit : '',
      icon: 'target',
      iconTone: 'amber',
      onClick: () => goalSheet(),
    },
    {
      id: 'total_delta',
      title: isFa ? 'تغییر کل' : 'Total Course Delta',
      subtitle: listLength > 0 ? (isFa ? `از آغاز (${toPersianDigits(listLength)} بار ثبت)` : `Since start (${listLength} logs)`) : (isFa ? 'پایش تازه آغاز شده' : 'Tracking started'),
      val: totalDelta != null ? (
        (totalDelta < 0 ? '− ' : totalDelta > 0 ? '+ ' : '') +
        (isFa ? toPersianDigits(fmtNum(Math.abs(totalDelta))) : fmtNum(Math.abs(totalDelta)))
      ) : '–',
      unit: totalDelta != null ? displayUnit : '',
      icon: 'trendingUp',
      iconTone: 'purple',
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 mb-4"
    >
      {cards.map(c => (
        <motion.div
          key={c.id}
          variants={itemVariants}
          whileHover={{ y: -2, transition: { duration: 0.15 } }}
          whileTap={c.onClick ? { scale: 0.98 } : undefined}
          onClick={c.onClick}
          className={`p-3.5 sm:p-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-2xs flex flex-col justify-between transition-all ${
            c.onClick
              ? 'cursor-pointer hover:border-amber-500/40 hover:shadow-sm'
              : ''
          }`}
        >
          {/* Card Top: Icon & Title */}
          <div className="flex items-center gap-1.5 min-w-0 mb-2">
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                c.iconTone === 'emerald'
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : c.iconTone === 'sky'
                    ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400'
                    : c.iconTone === 'purple'
                      ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
                      : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
              }`}
            >
              <Icon name={c.icon} style={{ fontSize: 13 }} />
            </span>
            <span className="text-[12px] font-bold text-[var(--label)] truncate">
              {c.title}
            </span>
          </div>

          {/* Card Value & Unit */}
          <div className="my-1">
            {c.id === 'target' && !targetW ? (
              <div className="inline-flex items-center gap-1.5 my-0.5 px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 font-black text-[12px] border border-amber-500/30 hover:bg-amber-500/25 transition-colors">
                <Icon name="plus" style={{ fontSize: 12 }} />
                <span>{isFa ? 'تعیین هدف' : 'Set Goal'}</span>
              </div>
            ) : (
              <div className="flex items-baseline gap-1">
                <span className="text-xl sm:text-2xl font-black font-mono text-[var(--label)] tracking-tight">
                  {c.val}
                </span>
                {c.unit && (
                  <span className="text-[11px] font-bold text-[var(--label-3)]">
                    {c.unit}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Card Subtitle */}
          <p className="text-[11px] text-[var(--label-3)] m-0 leading-snug">
            {c.subtitle}
          </p>
        </motion.div>
      ))}
    </motion.div>
  )
}
