import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum, fmtDate } from '../../../../lib/i18n/format.js'
import { bwSheet, goalSheet } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import WeightScale3dSvg from '../../components/WeightScale3dSvg.jsx'

export default function WeightHeroCard({
  latest,
  prev,
  targetW,
  displayUnit,
  isFa,
  isLoggedToday,
  goalDelta,
  goalProgressPct,
  rateAnalysis = null,
}) {
  const currentWeightFormatted = latest
    ? (isFa ? toPersianDigits(fmtNum(latest.w)) : fmtNum(latest.w))
    : '–'

  const targetWeightFormatted = targetW
    ? (isFa ? toPersianDigits(fmtNum(targetW)) : fmtNum(targetW))
    : null

  const goalDeltaFormatted = goalDelta != null
    ? (isFa ? toPersianDigits(fmtNum(Math.abs(goalDelta))) : fmtNum(Math.abs(goalDelta)))
    : null

  // Estimated weeks to goal forecast
  const estimatedWeeksToGoal = (() => {
    if (!goalDelta || !rateAnalysis?.avgWeeklyDelta) return null
    const weeklyRate = Math.abs(rateAnalysis.avgWeeklyDelta)
    if (weeklyRate < 0.05) return null
    const isMovingCloser =
      (goalDelta > 0 && rateAnalysis.isLoss) || (goalDelta < 0 && rateAnalysis.isGain)
    if (!isMovingCloser) return null
    const rawWeeks = Math.abs(goalDelta) / weeklyRate
    const roundedWeeks = Math.max(1, Math.round(rawWeeks))
    return roundedWeeks
  })()

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-[28px] p-5 sm:p-6 bg-gradient-to-br from-amber-500/10 via-[var(--surface)] to-orange-500/5 dark:from-amber-950/30 dark:via-[var(--surface)] dark:to-orange-950/20 border border-amber-500/25 shadow-sm mb-4"
    >
      {/* Background ambient radial glow */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 dark:bg-amber-400/5 rounded-full blur-3xl pointer-events-none -mr-24 -mt-24" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
        {/* Left: 3D Visual + Hero Weight Readout */}
        <div className="flex items-center gap-4 sm:gap-5">
          <motion.div
            whileHover={{ scale: 1.05, rotate: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="cursor-pointer"
            onClick={() => bwSheet()}
            title={isFa ? 'برای ثبت یا ویرایش وزن کلیک کنید' : 'Click to log weight'}
          >
            <WeightScale3dSvg
              size={84}
              weight={latest ? fmtNum(latest.w) : '0.0'}
              unit={displayUnit}
              isLoggedToday={isLoggedToday}
            />
          </motion.div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--label-3)]">
                {isFa ? 'وزن کنونی' : 'Current Weight'}
              </span>
              {isLoggedToday ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {isFa ? 'ثبت امروز' : 'Logged Today'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
                  {isFa ? 'امروز ثبت نشده' : 'Not Logged Today'}
                </span>
              )}
            </div>

            {/* Big Numeric Display */}
            <div className="flex items-baseline gap-1.5 font-mono">
              <span className="text-3xl sm:text-4xl font-black tracking-tight text-[var(--label)]">
                {currentWeightFormatted}
              </span>
              <span className="text-sm sm:text-base font-bold text-[var(--label-2)]">
                {displayUnit}
              </span>

              {/* Delta from previous entry */}
              {prev && latest && (
                <div
                  className={`ms-2 inline-flex items-center text-xs font-black px-1.5 py-0.5 rounded-md ${
                    latest.w < prev.w
                      ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                      : latest.w > prev.w
                        ? 'text-rose-600 dark:text-rose-400 bg-rose-500/10'
                        : 'text-[var(--label-3)] bg-black/5 dark:bg-white/5'
                  }`}
                >
                  {latest.w < prev.w ? '↓ ' : latest.w > prev.w ? '↑ ' : ''}
                  {isFa
                    ? toPersianDigits(fmtNum(Math.abs(latest.w - prev.w)))
                    : fmtNum(Math.abs(latest.w - prev.w))}
                </div>
              )}
            </div>

            {latest && (
              <p className="text-[11px] text-[var(--label-3)] m-0">
                {isFa ? `آخرین پایش: ${fmtDate(latest.d)}` : `Last recorded: ${fmtDate(latest.d)}`}
              </p>
            )}
          </div>
        </div>

        {/* Right: Target & Quick Action CTA */}
        <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end justify-between gap-3 border-t md:border-t-0 border-[var(--sep)] pt-3 md:pt-0">
          {/* Target Progress Meter */}
          {targetW ? (
            <div className="w-full sm:w-auto md:w-52 space-y-1.5 text-start md:text-end">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--label-3)] font-medium">
                  {isFa ? 'فاصله تا هدف:' : 'To Goal:'}
                </span>
                <span className="font-extrabold text-[var(--label)] font-mono">
                  {goalDeltaFormatted} {displayUnit}
                  {goalDelta !== 0 && (
                    <span className="text-[10px] text-[var(--label-3)] ms-1">
                      ({goalDelta > 0 ? (isFa ? 'کاهش' : 'loss') : (isFa ? 'افزایش' : 'gain')})
                    </span>
                  )}
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-2 w-full bg-black/10 dark:bg-white/10 rounded-full overflow-hidden p-0.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, Math.max(5, goalProgressPct || 0))}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                />
              </div>

              <div className="flex items-center justify-between text-[10.5px] text-[var(--label-3)]">
                <span>{isFa ? 'هدف:' : 'Target:'} {targetWeightFormatted} {displayUnit}</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">
                  {isFa ? `${toPersianDigits(goalProgressPct || 0)}٪` : `${goalProgressPct || 0}%`}
                </span>
              </div>

              {/* Smart Goal Forecast Badge */}
              {estimatedWeeksToGoal != null && (
                <div className="pt-1 flex items-center justify-end gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-extrabold">
                  <Icon name="clock" size={11} />
                  <span>
                    {isFa
                      ? `با این سرعت: حدود ${toPersianDigits(estimatedWeeksToGoal)} هفته تا هدف`
                      : `At this pace: ~${estimatedWeeksToGoal} wks to goal`}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-xs text-[var(--label-3)]">
              {isFa ? 'هدف وزنی تعریف نشده است.' : 'No target weight set yet.'}
            </div>
          )}

          {/* Quick Buttons */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => bwSheet()}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold text-white bg-amber-600 hover:bg-amber-500 shadow-sm cursor-pointer transition-colors"
            >
              <Icon name="plus" size={14} />
              <span>{isLoggedToday ? (isFa ? 'ویرایش وزن امروز' : 'Edit Today') : (isFa ? 'ثبت وزن امروز' : 'Log Today')}</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => goalSheet()}
              className="inline-flex items-center justify-center p-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer transition-colors"
              title={isFa ? 'تنظیم هدف وزنی' : 'Set weight goal'}
            >
              <Icon name="target" size={15} />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
