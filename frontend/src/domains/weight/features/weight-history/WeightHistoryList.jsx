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
        <div className="flex flex-col gap-3.5">
          {weeks.map((week, idx) => {
            const avgFormatted = isFa
              ? toPersianDigits(fmtNum(week.avg))
              : fmtNum(week.avg)
            const delta = week.delta
            const deltaColor = delta != null ? bwDeltaColor(delta) : null

            return (
              <div
                key={week.weekStart || idx}
                className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] overflow-hidden"
              >
                {/* Week Header Summary Strip */}
                <div className="p-3 bg-black/3 dark:bg-white/3 flex items-center justify-between text-xs border-b border-[var(--sep)]">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[var(--label)]">
                      {isFa
                        ? `هفته شروع: ${fmtDate(week.weekStart)}`
                        : `Week of ${fmtDate(week.weekStart)}`}
                    </span>
                    <span className="text-[10.5px] px-1.5 py-0.2 rounded bg-black/5 dark:bg-white/5 text-[var(--label-3)]">
                      {isFa ? `${toPersianDigits(week.entries.length)} ثبت` : `${week.entries.length} logs`}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-start sm:text-end">
                      <span className="text-[11px] text-[var(--label-3)] me-1">
                        {isFa ? 'میانگین هفتگی:' : 'Weekly avg:'}
                      </span>
                      <span className="font-black font-mono text-[var(--label)] text-xs">
                        {avgFormatted} {displayUnit}
                      </span>
                    </div>

                    {delta != null && (
                      <span
                        className="text-[10px] font-black px-1.5 py-0.5 rounded"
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
                        className="px-3.5 py-2.5 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                          <span className="font-semibold text-[var(--label)]">
                            {fmtDate(entry.d)}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-mono font-black text-sm text-[var(--label)]">
                            {isFa ? toPersianDigits(fmtNum(entry.w)) : fmtNum(entry.w)}{' '}
                            <span className="text-[11px] text-[var(--label-3)] font-normal">{displayUnit}</span>
                          </span>

                          <button
                            type="button"
                            onClick={() => onConfirmDelete(entry.d)}
                            className="p-1 rounded-md text-[var(--label-3)] hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors"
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
