import { motion } from 'framer-motion'
import { fmtDate, todayISO } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'

export default function CaloriesQuickActionsCard({
  selectedDate,
  onOpenScan,
  onOpenManualEntry,
}) {
  return (
    <section
      className="select-none rounded-3xl bg-linear-to-bl from-emerald-700 to-teal-900 p-3 text-white shadow-md shadow-emerald-900/15 sm:p-4"
      aria-label="ثبت سریع وعده"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
        <h2 className="flex items-center gap-2 text-sm font-black">
          <span className="grid size-6 place-items-center rounded-full bg-emerald-200 text-emerald-950">
            <Icon name="plus" size={16} />
          </span>
          ثبت سریع وعده
        </h2>
        {selectedDate && (
          <time dateTime={selectedDate} className="flex items-center gap-1.5 text-xs font-bold text-emerald-50">
            <Icon name="calendar" size={14} />
            {selectedDate === todayISO() ? 'امروز' : fmtDate(selectedDate, true)}
          </time>
        )}
      </div>

      <div className="flex items-stretch gap-2">
        <motion.button
          whileTap={{ scale: 0.985 }}
          onClick={onOpenManualEntry}
          type="button"
          aria-label="جست‌وجو و ثبت غذا در بانک غذاها"
          className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-2xl bg-white px-3 py-2 text-right text-[13px] font-bold text-emerald-950 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm"
        >
          <Icon name="search" size={19} className="shrink-0 text-emerald-700" />
          <span>جست‌وجو و ثبت غذا</span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onOpenScan}
          type="button"
          aria-label="اسکن غذا با دوربین یا بارکد"
          title="اسکن غذا با دوربین یا بارکد"
          className="flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-emerald-200 px-3 text-[13px] font-black text-emerald-950 transition-colors hover:bg-emerald-100 active:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5"
        >
          <Icon name="camera" size={19} />
          <span>اسکن</span>
        </motion.button>
      </div>
    </section>
  )
}
