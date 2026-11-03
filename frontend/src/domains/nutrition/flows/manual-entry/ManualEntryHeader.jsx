import { MEAL_SLOTS, toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'

export default function ManualEntryHeader({
  onClose,
  isDatabaseConnected,
  totalDatabaseCount,
  selectedSlot,
  setSelectedSlot,
}) {
  return (
    <>
      {/* Mobile Drag Handle */}
      <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mt-2.5 mb-1 shrink-0 md:hidden" />

      {/* Header */}
      <div className="px-3.5 sm:px-4 py-2.5 sm:py-3 border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20 shadow-2xs">
            <Icon name="search" size={17} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
              <h2 className="text-sm sm:text-[15px] font-black text-[var(--label)] m-0 leading-tight truncate">
                پایگاه غذاهای ایرانی و فیتنس
              </h2>
              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9.5px] font-black border font-mono shrink-0 ${
                isDatabaseConnected
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isDatabaseConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                {toFaNum(totalDatabaseCount)} غذا
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-[var(--label-2)] font-medium mt-0.5 truncate">
              جستجوی لحظه‌ای در پایگاه جامع غذاها، ماکروها و ریزمغذی‌ها
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center shrink-0 cursor-pointer border border-black/5 dark:border-white/10 active:scale-95 transition-all"
          title="بستن"
          aria-label="بستن"
        >
          <Icon name="xmark" size={14} />
        </button>
      </div>

      {/* Slot Selector Strip */}
      <div className="px-3.5 sm:px-4 py-2 bg-[var(--surface-2)] border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
        <span className="text-[11px] sm:text-xs font-black text-[var(--label-2)] shrink-0">ثبت در وعده:</span>
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-0.5 flex-1 justify-end">
          {['breakfast', 'lunch', 'dinner', 'snack'].map(s => {
            const info = MEAL_SLOTS[s]
            const active = selectedSlot === s
            return (
              <button
                key={s}
                type="button"
                onClick={() => setSelectedSlot(s)}
                className={`px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-black transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                  active
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5'
                }`}
              >
                {info.labelFa}
              </button>
            )
          })}
        </div>
      </div>
    </>
  )
}