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
      title: isFa ? 'آخرین ثبت وزن' : 'Latest Weigh-in',
      subtitle: latest ? fmtDate(latest.d) : (isFa ? 'بدون ثبت' : 'No records'),
      val: latest ? (isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w)) : '–',
      unit: displayUnit,
      badge: isLoggedToday ? (isFa ? 'امروز' : 'Today') : (isFa ? 'آخرین رکورد' : 'Latest'),
      badgeTone: isLoggedToday ? 'emerald' : 'amber',
      icon: 'scale',
    },
    {
      id: 'rolling_avg',
      title: isFa ? 'میانگین متحرک ۷ روز' : '7-Day Rolling Avg',
      subtitle: isFa ? 'فیلتر نوسانات احتباس آب' : 'Smoothed body water',
      val: latestWeekAvg ? (isFa ? toPersianDigits(fmtNum(latestWeekAvg)) : fmtNum(latestWeekAvg)) : '–',
      unit: displayUnit,
      badge: weekDelta != null ? (
        weekDelta < 0 ? (isFa ? `↓ ${toPersianDigits(fmtNum(Math.abs(weekDelta)))}` : `↓ ${fmtNum(Math.abs(weekDelta))}`) :
        weekDelta > 0 ? (isFa ? `↑ ${toPersianDigits(fmtNum(weekDelta))}` : `↑ ${fmtNum(weekDelta)}`) :
        (isFa ? 'ثابت' : 'Stable')
      ) : null,
      badgeTone: weekDelta != null && weekDelta < 0 ? 'emerald' : weekDelta != null && weekDelta > 0 ? 'rose' : 'neutral',
      icon: 'activity',
    },
    {
      id: 'target',
      title: isFa ? 'وزن هدف' : 'Target Weight',
      subtitle: targetW ? (goalDelta != null ? (
        goalDelta === 0 ? (isFa ? 'هدف محقق شده' : 'Goal reached') :
        goalDelta > 0 ? (isFa ? `${toPersianDigits(fmtNum(goalDelta))} ${displayUnit} تا کاهش` : `${fmtNum(goalDelta)} ${displayUnit} to lose`) :
        (isFa ? `${toPersianDigits(fmtNum(Math.abs(goalDelta)))} ${displayUnit} تا افزایش` : `${fmtNum(Math.abs(goalDelta))} ${displayUnit} to gain`)
      ) : '') : (isFa ? 'تنظیم هدف' : 'Set goal'),
      val: targetW ? (isFa ? toPersianDigits(fmtNum(targetW)) : fmtNum(targetW)) : (isFa ? 'تعریف نشده' : 'Not set'),
      unit: targetW ? displayUnit : '',
      badge: targetW ? (isFa ? 'هدف' : 'Goal') : (isFa ? 'کلیک کنید' : 'Click'),
      badgeTone: targetW ? 'blue' : 'amber',
      icon: 'target',
      onClick: () => goalSheet(),
    },
    {
      id: 'total_delta',
      title: isFa ? 'تغییر کل دوره' : 'Total Course Delta',
      subtitle: listLength > 0 ? (isFa ? `از آغاز پایش (${toPersianDigits(listLength)} بار ثبت)` : `Since start (${listLength} logs)`) : '',
      val: totalDelta != null ? (
        (totalDelta < 0 ? '− ' : totalDelta > 0 ? '+ ' : '') +
        (isFa ? toPersianDigits(fmtNum(Math.abs(totalDelta))) : fmtNum(Math.abs(totalDelta)))
      ) : '–',
      unit: totalDelta != null ? displayUnit : '',
      badge: totalDelta != null ? (totalDelta < 0 ? (isFa ? 'کاهش کلی' : 'Net Loss') : totalDelta > 0 ? (isFa ? 'افزایش کلی' : 'Net Gain') : (isFa ? 'بدون تغییر' : 'No Change')) : null,
      badgeTone: totalDelta != null && totalDelta < 0 ? 'emerald' : totalDelta != null && totalDelta > 0 ? 'rose' : 'neutral',
      icon: 'trendingUp',
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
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
          whileHover={{ y: -3, transition: { duration: 0.2 } }}
          onClick={c.onClick}
          className={`p-3.5 sm:p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xs flex flex-col justify-between transition-colors ${
            c.onClick ? 'cursor-pointer hover:border-amber-500/40' : ''
          }`}
        >
          {/* Card Top: Title & Badge */}
          <div className="flex items-start justify-between gap-1.5 mb-2">
            <span className="text-xs font-bold text-[var(--label-2)] truncate">
              {c.title}
            </span>
            {c.badge && (
              <span
                className={`text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-md shrink-0 ${
                  c.badgeTone === 'emerald'
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    : c.badgeTone === 'rose'
                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                      : c.badgeTone === 'blue'
                        ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                }`}
              >
                {c.badge}
              </span>
            )}
          </div>

          {/* Card Value & Unit */}
          <div className="flex items-baseline gap-1 my-1">
            <span className="text-xl sm:text-2xl font-black font-mono text-[var(--label)] tracking-tight">
              {c.val}
            </span>
            {c.unit && (
              <span className="text-[11px] font-bold text-[var(--label-3)]">
                {c.unit}
              </span>
            )}
          </div>

          {/* Card Subtitle */}
          <p className="text-[10.5px] text-[var(--label-3)] m-0 truncate">
            {c.subtitle}
          </p>
        </motion.div>
      ))}
    </motion.div>
  )
}
