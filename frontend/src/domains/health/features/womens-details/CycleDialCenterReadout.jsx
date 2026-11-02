import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

/**
 * CycleDialCenterReadout
 * Center circular bio-readout display for current day, phase badge, and days to period
 */
export default function CycleDialCenterReadout({
  selectedDay = 14,
  cycleLength = 28,
  selectedPhase,
  daysToPeriod = 14,
  isTodaySelected = true
}) {
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <div className="absolute inset-0 m-auto w-40 h-40 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-inner border border-slate-100 dark:border-white/10 flex flex-col items-center justify-center p-3 pointer-events-none">
      <span className="text-[10px] text-[#777677] dark:text-slate-400 font-semibold uppercase tracking-wider">
        {isTodaySelected ? (isFa ? 'امروز' : 'Today') : (isFa ? 'روز انتخابی' : 'Selected Day')}
      </span>

      <motion.div
        key={selectedDay}
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex items-baseline gap-1 my-0.5"
      >
        <span
          className="text-[38px] font-black tracking-tight leading-none"
          style={{ color: selectedPhase.color }}
        >
          {toPersianDigits(selectedDay)}
        </span>
        <span className="text-[12px] font-bold text-slate-400 dark:text-slate-500">
          /{toPersianDigits(cycleLength)}
        </span>
      </motion.div>

      <div
        className="px-2 py-0.5 rounded-full text-[10px] font-extrabold"
        style={{ backgroundColor: selectedPhase.bg, color: selectedPhase.color }}
      >
        {isFa ? selectedPhase.titleFa : selectedPhase.titleEn}
      </div>

      <span className="text-[9.5px] text-[#777677] dark:text-slate-400 mt-1 font-medium">
        {daysToPeriod === 0
          ? (isFa ? 'شروع پریود بعدی امروز' : 'Period expected today')
          : (isFa ? `${toPersianDigits(daysToPeriod)} روز تا پریود بعدی` : `${daysToPeriod} days to period`)}
      </span>
    </div>
  )
}
