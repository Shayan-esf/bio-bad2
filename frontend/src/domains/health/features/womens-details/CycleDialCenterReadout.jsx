import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * CycleDialCenterReadout
 * 1:1 port of Flutter `_DialCentre` from `cycle_ring_card.dart`.
 * Answers the essential cycle question (days to end of period, days to next period)
 * when on today, and reports the exact cycle day with a back-to-today action when browsing.
 */
export default function CycleDialCenterReadout({
  selectedDay = 14,
  cycleLength = 28,
  periodLength = 5,
  selectedPhase,
  daysToPeriod = 14,
  isTodaySelected = true,
  logged = false,
  onBackToToday = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = typeof selectedPhase === 'string' ? selectedPhase : (selectedPhase?.id || 'ovulation')
  const phaseColor = selectedPhase?.color || '#FF4D6D'
  const phaseLabel = isFa
    ? (selectedPhase?.name || selectedPhase?.titleFa || 'تخمک‌گذاری')
    : (selectedPhase?.titleEn || selectedPhase?.name || 'Ovulation')

  // The 3 clinical questions matching Flutter:
  // Period -> ('تا پایان پریود', remainingPeriodDays, 'روز')
  // PMS -> ('تا پریود', daysToPeriod, 'روز')
  // Default -> ('تا چرخه‌ی بعدی', daysToPeriod, 'روز')
  let readingTitle = isFa ? 'تا چرخه‌ی بعدی' : 'To next cycle'
  let readingCount = daysToPeriod
  let readingUnit = isFa ? 'روز' : 'days'

  if (phaseKey === 'period') {
    readingTitle = isFa ? 'تا پایان پریود' : 'To end of period'
    readingCount = Math.max(0, periodLength - selectedDay + 1)
    readingUnit = isFa ? 'روز' : 'days'
  } else if (phaseKey === 'pms') {
    readingTitle = isFa ? 'تا پریود' : 'To period'
    readingCount = daysToPeriod
    readingUnit = isFa ? 'روز' : 'days'
  }

  const caption = isTodaySelected ? readingTitle : (isFa ? 'روز چرخه' : 'Cycle Day')
  const displayCount = isTodaySelected ? readingCount : selectedDay
  const displayUnit = isTodaySelected ? readingUnit : (isFa ? `از ${toPersianDigits(cycleLength)}` : `of ${cycleLength}`)

  return (
    <div className="absolute inset-0 m-auto w-[156px] h-[156px] rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-100/80 dark:border-white/10 flex flex-col items-center justify-center p-2.5 text-center shadow-xs select-none pointer-events-auto">
      {/* 1. Top Question / Day caption */}
      <span className="text-[10px] text-[#777677] dark:text-slate-400 font-medium tracking-tight">
        {caption}
      </span>

      {/* 2. Main Large Number */}
      <motion.div
        key={`${selectedDay}-${isTodaySelected}`}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="flex items-baseline gap-1 my-[-2px]"
      >
        <span
          className="text-[40px] font-black tracking-tight leading-none text-[#0A090A] dark:text-white"
        >
          {toPersianDigits(displayCount)}
        </span>
      </motion.div>

      {/* 3. Subtitle / Unit */}
      <span className="text-[10px] font-medium text-[#777677] dark:text-slate-400 mb-1">
        {displayUnit}
      </span>

      {/* 4. Phase Chip with Icon */}
      <div
        className="px-2.5 py-0.5 rounded-full text-[9.5px] font-black flex items-center gap-1 border"
        style={{
          backgroundColor: `${phaseColor}1F`,
          borderColor: `${phaseColor}33`,
          color: phaseColor
        }}
      >
        <Icon name={selectedPhase?.icon || 'sun'} size={10} />
        <span>{phaseLabel}</span>
      </div>

      {/* 5. Bottom Status / Return to Today Action */}
      <div className="h-5 mt-1.5 flex items-center justify-center">
        {isTodaySelected ? (
          logged ? (
            <div className="flex items-center gap-1 text-[8.5px] font-bold text-[#777677] dark:text-slate-400">
              <Icon name="check" size={10} className="text-emerald-500" />
              <span>{isFa ? 'ثبت شده' : 'Logged'}</span>
            </div>
          ) : null
        ) : (
          <button
            type="button"
            onClick={onBackToToday}
            className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F7F7F7] dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[#0A090A] dark:text-white text-[8.5px] font-extrabold cursor-pointer transition-all active:scale-95 shadow-2xs"
          >
            <Icon name="target" size={9} />
            <span>{isFa ? 'بازگشت به امروز' : 'Back to Today'}</span>
          </button>
        )}
      </div>
    </div>
  )
}
