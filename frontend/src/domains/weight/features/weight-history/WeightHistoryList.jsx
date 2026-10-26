import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtNum, fmtDate } from '../../../../lib/i18n/format.js'
import { bwDeltaColor } from '../../../../sheets.jsx'
import Icon from '../../../../components/ui/Icon.jsx'

export default function WeightHistoryList({
  weeks,
  displayUnit,
  isFa,
  onConfirmDelete,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.2 }}
      className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs"
    >
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-[var(--sep)]">
        <div>
          <h2 className="text-base font-extrabold m-0 text-[var(--label)]">
            {isFa ? 'تاریخچه ثبت وزن و میانگین هفتگی' : 'Weigh-ins Log History'}
          </h2>
          <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
            {isFa ? 'دسته‌بندی خودکار به تفکیک هفته‌های تمرینی' : 'Grouped by training weeks'}
          </p>
        </div>
        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/5 text-[var(--label-2)]">
          {isFa ? `${toPersianDigits(weeks.length)} هفته پایش‌شده` : `${weeks.length} weeks`}
        </span>
      </div>

      {weeks.length > 0 ? (
        <div className="flex flex-col gap-3">
          {weeks.map((week, idx) => {
            const weekDate = week.key || week.weekStart || (week.entries?.[0]?.d)
            const avgFormatted = isFa
              ? toPersianDigits(fmtNum(week.avg))
              : fmtNum(week.avg)
            const delta = week.delta
            const deltaColor = delta != null ? bwDeltaColor(delta) : null

            return (
              <div
                key={weekDate || idx}
                className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] overflow-hidden"
              >
                {/* Week Header Summary Strip */}
                <div className="p-2.5 sm:p-3 bg-black/3 dark:bg-white/3 flex flex-wrap items-center justify-between gap-2 text-xs border-b border-[var(--sep)]">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <span className="font-extrabold text-[var(--label)] text-[11px] sm:text-xs">
                      {isFa
                        ? `هفته: ${weekDate ? fmtDate(weekDate) : '—'}`
                        : `Week of ${weekDate ? fmtDate(weekDate) : '—'}`}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/5 text-[var(--label-3)] font-bold">
                      {isFa ? `${toPersianDigits(week.entries.length)} ثبت` : `${week.entries.length} logs`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 ms-auto sm:ms-0">
                    <div className="flex items-baseline gap-1">
                      <span className="text-[10.5px] text-[var(--label-3)]">
                        {isFa ? 'میانگین:' : 'Avg:'}
                      </span>
                      <span className="font-black font-mono text-[var(--label)] text-[11.5px] sm:text-xs">
                        {avgFormatted} <span className="text-[10px] text-[var(--label-3)] font-normal">{displayUnit}</span>
                      </span>
                    </div>

                    {delta != null && (
                      <span
                        className="text-[9.5px] font-black font-mono px-1.5 py-0.5 rounded"
                        style={{
                          color: deltaColor,
                          backgroundColor: `${deltaColor}15`,
                        }}
                      >
                        {delta > 0 ? '+' : ''}
                        {isFa ? toPersianDigits(fmtNum(delta)) : fmtNum(delta)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Day-by-Day Entries in this Week */}
                <div className="divide-y divide-[var(--sep)]">
                  <AnimatePresence>
                    {week.entries.map(entry => (
                      <motion.div
                        key={entry.d}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, height: 0 }}
                        className="px-3 py-2 sm:px-3.5 sm:py-2.5 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                          <span className="font-semibold text-[var(--label)] text-[11.5px] sm:text-xs truncate">
                            {fmtDate(entry.d)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                          <span className="font-mono font-black text-xs sm:text-sm text-[var(--label)]">
                            {isFa ? toPersianDigits(fmtNum(entry.w)) : fmtNum(entry.w)}{' '}
                            <span className="text-[10px] text-[var(--label-3)] font-normal">{displayUnit}</span>
                          </span>

                          <button
                            type="button"
                            onClick={() => onConfirmDelete(entry.d)}
                            className="p-1.5 rounded-md text-[var(--label-3)] hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors"
                            title={isFa ? 'حذف این ثبت' : 'Delete log'}
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="p-8 text-center text-[var(--label-3)] text-xs">
          {isFa ? 'هنوز وزنی ثبت نشده است.' : 'No weigh-ins recorded yet.'}
        </div>
      )}
    </motion.div>
  )
}
