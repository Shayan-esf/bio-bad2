import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum, fmtDate } from '@shared/lib/i18n/format.js'
import { bwSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function WeightHistoryList({
  weeks,
  displayUnit,
  isFa,
  onConfirmDelete,
}) {
  const [showAll, setShowAll] = useState(false)
  const visibleWeeks = showAll ? weeks : weeks.slice(0, 1)
  const faNum = n => (isFa ? toPersianDigits(fmtNum(n)) : fmtNum(n))

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.2 }}
      className="card card-energy"
    >
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="history" tone="peach" size="md" />
          <div className="min-w-0">
            <h2 className="text-[13.5px] font-black m-0 text-[var(--label)] leading-tight">
              {isFa ? 'تاریخچه ثبت وزن' : 'Weigh-ins Log History'}
            </h2>
            <p className="text-[10.5px] text-[var(--label-3)] m-0 mt-0.5">
              {isFa ? 'دسته‌بندی خودکار به تفکیک هفته' : 'Grouped by training weeks'}
            </p>
          </div>
        </div>
        <span className="text-[10.5px] font-bold px-2 py-1 rounded-full bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label-2)] whitespace-nowrap shrink-0">
          {isFa ? `${toPersianDigits(weeks.length)} هفته` : `${weeks.length} weeks`}
        </span>
      </div>

      {weeks.length > 0 && (
        <button type="button" className="weight-detail-secondary mb-3 text-xs" onClick={() => bwSheet({ allowPastDate: true })}>
          {isFa ? 'ثبت وزن در تاریخ دلخواه' : 'Log weight for a date'}
        </button>
      )}

      {weeks.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          {visibleWeeks.map((week, idx) => {
            const weekDate = week.key || week.weekStart || (week.entries?.[0]?.d)
            const delta = week.delta

            return (
              <div
                key={weekDate || idx}
                className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] overflow-hidden"
              >
                {/* Week Header Summary Strip */}
                <div className="px-3 py-2.5 flex items-center justify-between gap-2 text-xs border-b border-[var(--sep)]">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-extrabold text-[var(--label)] text-[11px] truncate">
                      {isFa
                        ? `هفته ${weekDate ? fmtDate(weekDate) : '—'}`
                        : `Week of ${weekDate ? fmtDate(weekDate) : '—'}`}
                    </span>
                    <span className="text-[9.5px] px-1.5 py-0.5 rounded-md bg-[var(--surface-3)] text-[var(--label-3)] font-bold whitespace-nowrap shrink-0">
                      {isFa ? `${toPersianDigits(week.entries.length)} ثبت` : `${week.entries.length} logs`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-baseline gap-1 whitespace-nowrap">
                      <span className="text-[10px] text-[var(--label-3)]">
                        {isFa ? 'میانگین:' : 'Avg:'}
                      </span>
                      <span className="font-black tabular-nums text-[var(--label)] text-[11.5px]">
                        {faNum(week.avg)} <span className="text-[9.5px] text-[var(--label-3)] font-normal">{displayUnit}</span>
                      </span>
                    </div>

                    {delta != null && (
                      <span
                        dir="ltr"
                        className="text-[9.5px] font-black tabular-nums px-1.5 py-0.5 rounded-md whitespace-nowrap bg-[var(--surface-3)] text-[var(--label-2)]"
                      >
                        {delta > 0 ? '+' : ''}
                        {faNum(delta)}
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
                        className="ps-3 pe-1.5 py-1 flex items-center justify-between hover:bg-[var(--surface-3)] transition-colors text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--weight-accent)] shrink-0" />
                          <div className="min-w-0">
                            <span className="block font-semibold">{fmtDate(entry.d)}</span>
                            <span className="block text-[var(--label-2)]">
                              {({
                                manual: isFa ? 'دستی' : 'Manual',
                                scale: isFa ? 'ترازو' : 'Scale',
                                health_connect: 'Health Connect',
                                apple_health: 'Apple Health',
                                hevy: 'Hevy',
                                import: isFa ? 'واردشده' : 'Imported',
                              })[entry.source] || (isFa ? 'منبع ثبت نشده' : 'Source not recorded')}
                            </span>
                            {entry.note && <p className="m-0 break-words text-[var(--label-2)]">{entry.note}</p>}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="font-black tabular-nums text-[13px] text-[var(--label)] whitespace-nowrap">
                            {faNum(entry.w)}{' '}
                            <span className="text-[9.5px] text-[var(--label-3)] font-normal">{displayUnit}</span>
                          </span>

                          <button type="button" onClick={() => bwSheet({ entryDate: entry.d })}
                            className="w-10 h-10 rounded-xl inline-flex items-center justify-center"
                            aria-label={isFa ? 'ویرایش ثبت' : 'Edit weigh-in'}>
                            <Icon name="pencil" size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => onConfirmDelete(entry.d)}
                            className="w-10 h-10 rounded-xl text-[var(--label-3)] hover:text-rose-500 hover:bg-rose-500/10 inline-flex items-center justify-center cursor-pointer transition-colors active:scale-95"
                            title={isFa ? 'حذف این ثبت' : 'Delete log'}
                            aria-label={isFa ? 'حذف این ثبت' : 'Delete log'}
                          >
                            <Icon name="trash" size={15} />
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
        <div className="py-8 flex flex-col items-center text-center gap-3">
          <CardIcon name="scale" tone="peach" size="lg" />
          <p className="text-[var(--label-3)] text-xs m-0">
            {isFa ? 'هنوز وزنی ثبت نشده است.' : 'No weigh-ins recorded yet.'}
          </p>
          <button
            type="button"
            onClick={() => bwSheet({ allowPastDate: true })}
            className="h-11 px-5 rounded-xl bg-[var(--primary-action)] text-[var(--on-primary)] font-black text-[12px] inline-flex items-center gap-1.5 cursor-pointer transition-transform active:scale-[0.98]"
          >
            <Icon name="plus" size={14} />
            {isFa ? 'ثبت اولین وزن' : 'Log First Weight'}
          </button>
        </div>
      )}
      {weeks.length > 1 && (
        <button
          type="button"
          className="weight-detail-secondary mt-3 w-full text-xs font-bold"
          aria-expanded={showAll}
          onClick={() => setShowAll(value => !value)}
        >
          {showAll ? (isFa ? 'نمایش آخرین هفته' : 'Show latest week') : (isFa ? 'نمایش همهٔ هفته‌ها' : 'Show all weeks')}
        </button>
      )}
    </motion.section>
  )
}
