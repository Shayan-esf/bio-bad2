import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum, fmtDate } from '@shared/lib/i18n/format.js'
import { bwSheet, goalSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import WeightScale3dSvg from '../../components/WeightScale3dSvg.jsx'
import { weightDeltaTone, DELTA_TONE_CLASS } from '../../lib/delta-tone.js'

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
  const faNum = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))

  const lastDelta = latest && prev ? Math.round((latest.w - prev.w) * 10) / 10 : null
  const lastDeltaTone = weightDeltaTone(lastDelta, targetW, latest?.w)

  // Estimated weeks to goal forecast
  const estimatedWeeksToGoal = (() => {
    if (!goalDelta || !rateAnalysis?.avgWeeklyDelta) return null
    const weeklyRate = Math.abs(rateAnalysis.avgWeeklyDelta)
    if (weeklyRate < 0.05) return null
    const isMovingCloser =
      (goalDelta > 0 && rateAnalysis.isLoss) || (goalDelta < 0 && rateAnalysis.isGain)
    if (!isMovingCloser) return null
    return Math.max(1, Math.round(Math.abs(goalDelta) / weeklyRate))
  })()

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="card card-energy mb-4"
      aria-label={isFa ? 'وزن کنونی' : 'Current weight'}
    >
      {/* Header: domain icon + logged-today state */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="scale" tone="peach" size="sm" />
          <span className="text-[12px] font-extrabold text-[var(--label-2)] tracking-wide">
            {isFa ? 'وزن کنونی' : 'Current Weight'}
          </span>
        </div>
        {isLoggedToday ? (
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap bg-[var(--status-good-bg)] text-[var(--status-good-text)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)] animate-pulse" />
            {isFa ? 'ثبت امروز' : 'Logged Today'}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap bg-[var(--status-medium-bg)] text-[var(--status-medium-text)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--orange)]" />
            {isFa ? 'امروز ثبت نشده' : 'Not Logged Today'}
          </span>
        )}
      </div>

      {/* Hero readout: 3D scale + big value */}
      <div className="flex items-center gap-4 sm:gap-5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          onClick={() => bwSheet()}
          className="shrink-0 cursor-pointer bg-transparent border-0 p-0 rounded-3xl"
          title={isFa ? 'برای ثبت یا ویرایش وزن کلیک کنید' : 'Click to log weight'}
          aria-label={isFa ? 'ثبت وزن' : 'Log weight'}
        >
          <WeightScale3dSvg
            size={92}
            weight={latest ? fmtNum(latest.w) : '0.0'}
            unit={displayUnit}
            isLoggedToday={isLoggedToday}
          />
        </motion.button>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[42px] sm:text-[48px] leading-none font-black tracking-tight text-[var(--label)] tabular-nums">
              {latest ? faNum(latest.w) : '–'}
            </span>
            <span className="text-[15px] font-bold text-[var(--label-2)]">{displayUnit}</span>
            {lastDelta != null && (
              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-black px-2 py-1 rounded-full tabular-nums ${DELTA_TONE_CLASS[lastDeltaTone]}`}
                dir="ltr"
              >
                <Icon
                  name={lastDelta > 0 ? 'arrowUp' : lastDelta < 0 ? 'arrowDown' : 'minus'}
                  style={{ fontSize: 10 }}
                />
                {faNum(Math.abs(lastDelta))}
              </span>
            )}
          </div>
          <p className="text-[11px] text-[var(--label-3)] font-medium m-0 mt-2">
            {latest
              ? (isFa ? `آخرین پایش: ${fmtDate(latest.d)}` : `Last recorded: ${fmtDate(latest.d)}`)
              : (isFa ? 'برای شروع، اولین وزن‌کشی را ثبت کنید' : 'Log your first weigh-in to begin')}
          </p>
        </div>
      </div>

      {/* Goal meter */}
      {targetW ? (
        <div className="mt-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] p-3.5">
          <div className="flex items-center justify-between gap-2 text-[11.5px] mb-2">
            <span className="text-[var(--label-2)] font-bold flex items-center gap-1.5">
              <Icon name="target" style={{ fontSize: 13 }} className="text-[var(--brand-blue)]" />
              {isFa ? 'فاصله تا هدف' : 'To Goal'}
            </span>
            <span className="font-black text-[var(--label)] tabular-nums whitespace-nowrap">
              {goalDelta != null ? faNum(Math.abs(goalDelta)) : '–'} {displayUnit}
              {goalDelta != null && goalDelta !== 0 && (
                <span className="text-[10px] text-[var(--label-3)] font-bold ms-1">
                  ({goalDelta > 0 ? (isFa ? 'کاهش' : 'loss') : (isFa ? 'افزایش' : 'gain')})
                </span>
              )}
            </span>
          </div>

          <div
            className="h-2.5 w-full rounded-full bg-black/8 dark:bg-white/10 overflow-hidden"
            role="progressbar"
            aria-valuenow={goalProgressPct || 0}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, Math.max(goalProgressPct ? 4 : 0, goalProgressPct || 0))}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-[#ff9f0a] to-[#f97316]"
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-[10.5px] text-[var(--label-3)] font-bold mt-2">
            <span className="whitespace-nowrap">
              {isFa ? 'هدف:' : 'Target:'}{' '}
              <span className="text-[var(--brand-blue)] font-black tabular-nums">{faNum(targetW)} {displayUnit}</span>
            </span>
            <span className="text-[var(--label)] font-black tabular-nums">
              {isFa ? `${toPersianDigits(goalProgressPct || 0)}٪` : `${goalProgressPct || 0}%`}
            </span>
          </div>

          {estimatedWeeksToGoal != null && (
            <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold text-[var(--status-good-text)] mt-2 pt-2 border-t border-[var(--sep)]">
              <Icon name="clock" size={12} />
              <span>
                {isFa
                  ? `با این سرعت: حدود ${toPersianDigits(estimatedWeeksToGoal)} هفته تا هدف`
                  : `At this pace: ~${estimatedWeeksToGoal} wks to goal`}
              </span>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => goalSheet()}
          className="mt-4 w-full rounded-2xl border border-dashed border-[var(--acc-line)] bg-[var(--surface-2)] px-3.5 py-3 flex items-center justify-between gap-2 cursor-pointer transition-colors hover:bg-[var(--surface-3)] active:scale-[0.99]"
        >
          <span className="flex items-center gap-2 text-[11.5px] font-bold text-[var(--label-2)]">
            <Icon name="target" style={{ fontSize: 14 }} className="text-[var(--brand-blue)]" />
            {isFa ? 'هدف وزنی تعریف نشده است' : 'No target weight set yet'}
          </span>
          <span className="text-[11px] font-black text-[var(--brand-blue)] whitespace-nowrap">
            {isFa ? 'تعیین هدف' : 'Set goal'}
          </span>
        </button>
      )}

      {/* Actions: primary black CTA + goal shortcut */}
      <div className="flex items-center gap-2.5 mt-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => bwSheet()}
          className="flex-1 h-12 inline-flex items-center justify-center gap-2 rounded-2xl text-[13px] font-extrabold bg-[var(--primary-action)] text-[var(--on-primary)] shadow-sm cursor-pointer transition-opacity hover:opacity-90"
        >
          <Icon name={isLoggedToday ? 'pencil' : 'plus'} size={15} />
          <span>{isLoggedToday ? (isFa ? 'ویرایش وزن امروز' : 'Edit Today') : (isFa ? 'ثبت وزن امروز' : 'Log Today')}</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => goalSheet()}
          className="w-12 h-12 shrink-0 inline-flex items-center justify-center rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] cursor-pointer transition-colors"
          title={isFa ? 'تنظیم هدف وزنی' : 'Set weight goal'}
          aria-label={isFa ? 'تنظیم هدف وزنی' : 'Set weight goal'}
        >
          <Icon name="target" size={18} />
        </motion.button>
      </div>
    </motion.section>
  )
}
