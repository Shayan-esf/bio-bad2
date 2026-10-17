import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import Icon from '../../../components/ui/Icon.jsx'

export default function CoachBioPadBanner({ selectedTrainee, onTriggerDeload }) {
  if (!selectedTrainee?.biopadSync) return null

  return (
    <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-[var(--surface)] to-transparent border border-emerald-500/25 shadow-xs space-y-2.5 sm:space-y-3">
      <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5 flex-wrap gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Icon name="batteryCharging" size={15} />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0 truncate">
              تلمتری سلامت و ریکاوری (BioPad)
            </h3>
            <p className="hidden sm:block text-[11px] sm:text-xs text-[var(--label-3)] m-0 mt-0.5 truncate">
              پایش بلادرنگ خواب، آب مصرفی، استرین و خستگی تجمعی شاگرد
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onTriggerDeload}
          className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors shrink-0"
        >
          <Icon name="zap" size={12} className="text-amber-500" />
          <span>تجویز دی‌لود<span className="hidden sm:inline"> (Deload)</span></span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2.5 text-center text-xs">
        <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
          <div className="text-[9.5px] sm:text-[10.5px] text-[var(--label-3)] truncate">خواب شبانه</div>
          <div className="text-xs sm:text-base font-black font-mono text-[var(--label)] mt-0.5">
            {toPersianDigits(selectedTrainee.biopadSync.sleepAvgHours)} <span className="text-[10px] font-normal text-[var(--label-3)]">ساعت</span>
          </div>
        </div>

        <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
          <div className="text-[9.5px] sm:text-[10.5px] text-[var(--label-3)] truncate">آب مصرفی روزانه</div>
          <div className="text-xs sm:text-base font-black font-mono text-[var(--label)] mt-0.5">
            {toPersianDigits(selectedTrainee.biopadSync.waterAvgLiters)} <span className="text-[10px] font-normal text-[var(--label-3)]">لیتر</span>
          </div>
        </div>

        <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
          <div className="text-[9.5px] sm:text-[10.5px] text-[var(--label-3)] truncate">باتری ریکاوری</div>
          <div className="text-xs sm:text-base font-black font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
            ٪{toPersianDigits(selectedTrainee.biopadSync.recoveryBattery)}
          </div>
        </div>

        <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
          <div className="text-[9.5px] sm:text-[10.5px] text-[var(--label-3)] truncate">خستگی تجمعی RPE</div>
          <div className="text-xs sm:text-base font-black font-mono text-amber-600 dark:text-amber-400 mt-0.5">
            {toPersianDigits(selectedTrainee.biopadSync.strainAvgRpe)}/۱۰
          </div>
        </div>
      </div>
    </div>
  )
}
