import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

// The weekly-shortfall warning. The parent owns whether it shows (AnimatePresence) and whether the
// user dismissed this particular week's shape of it.
export default function WeekDeficitBanner({ info, isFa, onDismiss }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
      transition={{ duration: 0.2 }}
      className="mb-3.5 p-3 rounded-2xl bg-gradient-to-r from-rose-500/[0.12] via-amber-500/[0.08] to-rose-500/[0.06] border border-rose-500/25 shadow-2xs flex items-start gap-2.5 relative"
    >
      <span className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
        <Icon name="alertTriangle" style={{ fontSize: 16 }} />
      </span>
      <div className="min-w-0 flex-1 text-start">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h4 className="text-[12px] font-black text-rose-700 dark:text-rose-300 m-0">
            {info.title}
          </h4>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20 tabular-nums">
              {isFa
                ? `${toPersianDigits(info.done)} از ${toPersianDigits(info.planned)} جلسه`
                : `${info.done}/${info.planned} sessions`}
            </span>
            <button
              type="button"
              onClick={onDismiss}
              className="w-6 h-6 rounded-lg text-rose-500/70 hover:text-rose-700 dark:text-rose-400/70 dark:hover:text-rose-200 hover:bg-rose-500/15 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title={isFa ? 'بستن هشدار' : 'Dismiss'}
              aria-label={isFa ? 'بستن هشدار' : 'Dismiss'}
            >
              <Icon name="xmark" size={13} />
            </button>
          </div>
        </div>
        <p className="text-[11px] text-[var(--label-2)] font-medium mt-1 leading-relaxed m-0">
          {info.message}
        </p>
        {/* {info.firstMissedIso && (
          <div className="mt-2.5 pt-2 border-t border-rose-500/20 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[10.5px] font-semibold text-rose-800 dark:text-rose-200">
              {isFa ? 'تمرین این روز را انجام داده‌اید؟' : t('Did you complete this missed session?')}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onSelectDay(info.firstMissedIso)
                  logPastWorkoutSheet({
                    iso: info.firstMissedIso,
                    routineIds: effectiveRoutineIds(S, info.firstMissedIso),
                  })
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-black text-white bg-rose-600 hover:bg-rose-500 transition-all cursor-pointer shadow-2xs border-0 active:scale-95"
              >
                <Icon name="plusCircle" style={{ fontSize: 11 }} />
                <span>{isFa ? 'ثبت دستی جلسه' : t('Log missed workout')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectDay(info.firstMissedIso)
                  dayOverrideSheet(info.firstMissedIso)
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-bold text-[var(--label)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-rose-500/30 transition-all cursor-pointer active:scale-95"
              >
                <Icon name="pencil" style={{ fontSize: 10 }} />
                <span>{isFa ? 'ادیت برنامه' : t('Edit plan')}</span>
              </button>
            </div>
          </div>
        )} */}
      </div>
    </motion.div>
  )
}
