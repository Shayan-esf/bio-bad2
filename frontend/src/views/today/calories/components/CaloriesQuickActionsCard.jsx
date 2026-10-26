import { motion } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function CaloriesQuickActionsCard({
  onOpenScan,
  onOpenManualEntry,
  onOpenSuggest,
}) {
  return (
    <div className="card mint select-none" data-tone="mint">
      <div className="card-header flex items-center justify-between mb-3.5">
        <div className="card-title-wrap flex items-center gap-3">
          <CardIcon name="plus" tone="emerald" size="md" />
          <div>
            <h3 className="text-[15px] font-black text-[var(--label)] m-0 leading-tight">
              ثبت سریع وعده
            </h3>
            <p className="text-[11px] text-[var(--label-2)] leading-relaxed mt-0.5">
              عکس بگیر تا هوش مصنوعی اجزا را تفکیک کند، یا خودت دستی ثبت کن.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {/* 1. Food Scan (Filled primary card with Coming Soon badge) */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={onOpenScan}
          type="button"
          className="p-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20 flex flex-col justify-between text-right transition-all group cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between w-full mb-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white">
              <Icon name="camera" size={18} />
            </div>
            <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 shadow-xs flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
              به‌زودی
            </span>
          </div>
          <div>
            <div className="text-xs font-black tracking-tight">اسکن غذا با دوربین</div>
            <div className="text-[10.5px] text-white/80 mt-0.5 font-medium">
              تفکیک اجزا با هوش مصنوعی
            </div>
          </div>
        </motion.button>

        {/* 2. Manual Entry (Secondary card) */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={onOpenManualEntry}
          type="button"
          className="p-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 text-[var(--label)] flex flex-col justify-between text-right transition-all group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-3 shadow-2xs">
            <Icon name="search" size={17} />
          </div>
          <div>
            <div className="text-xs font-black text-[var(--label)]">ثبت دستی غذا</div>
            <div className="text-[10.5px] text-[var(--label-2)] mt-0.5 font-medium">
              جست‌وجو در پایگاه غذاهای ایرانی
            </div>
          </div>
        </motion.button>
      </div>
    </div>
  )
}
