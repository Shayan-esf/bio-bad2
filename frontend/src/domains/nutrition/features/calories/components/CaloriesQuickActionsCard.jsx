import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function CaloriesQuickActionsCard({
  onOpenScan,
  onOpenManualEntry,
}) {
  return (
    <section
      className="card mint select-none flex flex-col gap-3 p-4 sm:p-5"
      data-tone="mint"
      aria-label="ثبت سریع وعده"
    >
      <header className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="plus" tone="emerald" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">
              ثبت سریع وعده
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              جست‌وجو در بانک غذا یا اسکن با دوربین
            </p>
          </div>
        </div>
      </header>

      <div className="flex items-center gap-2">
        <motion.button
          whileTap={{ scale: 0.985 }}
          onClick={onOpenManualEntry}
          type="button"
          aria-label="ثبت دستی غذا و جست‌وجو در بانک غذاها"
          className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-1)] px-3.5 text-right transition-colors hover:border-emerald-500/45 hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
        >
          <Icon
            name="search"
            size={16}
            className="shrink-0 text-emerald-600 dark:text-emerald-400"
          />
          <span className="truncate text-xs font-bold text-[var(--label-2)]">
            جست‌وجو و ثبت غذا...
          </span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onOpenScan}
          type="button"
          aria-label="اسکن غذا با دوربین یا بارکد"
          title="اسکن غذا با دوربین یا بارکد"
          className="flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-4 text-xs font-black text-white shadow-2xs transition-colors hover:bg-emerald-700 active:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
        >
          <Icon name="camera" size={17} />
          <span>اسکن</span>
        </motion.button>
      </div>
    </section>
  )
}
