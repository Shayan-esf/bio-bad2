import { motion, AnimatePresence } from 'framer-motion'
import { WEEK_DAYS_FA } from '../../../../nutrition/lib/diet/diet-service.js'

export default function CopyDayPlanModal({
  isOpen,
  onClose,
  activeDayIdx,
  copyTargetDays,
  setCopyTargetDays,
  onExecuteCopyDay,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-text">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-3xl p-5 w-full max-w-md space-y-3.5 text-start font-sans"
          >
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
              <h3 className="text-sm font-black text-[var(--label)] m-0">
                کپی وعده‌های روز {WEEK_DAYS_FA[activeDayIdx]?.name}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)]"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[var(--label-3)] m-0">
              روزهایی را که مایلید تمام وعده‌ها، ماکروها و یادداشت‌های روز {WEEK_DAYS_FA[activeDayIdx]?.name} در آن‌ها کپی شود، انتخاب کنید:
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {WEEK_DAYS_FA.filter(d => d.idx !== activeDayIdx).map(day => {
                const isChecked = copyTargetDays.includes(day.idx)
                return (
                  <button
                    key={day.idx}
                    type="button"
                    onClick={() => {
                      if (isChecked) {
                        setCopyTargetDays(copyTargetDays.filter(i => i !== day.idx))
                      } else {
                        setCopyTargetDays([...copyTargetDays, day.idx])
                      }
                    }}
                    className={`p-2.5 rounded-xl border text-start cursor-pointer transition-all flex items-center justify-between ${
                      isChecked
                        ? 'bg-blue-500/15 border-blue-500 text-blue-900 dark:text-blue-200 font-bold'
                        : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)]'
                    }`}
                  >
                    <span>روز {day.name}</span>
                    <span>{isChecked ? '✓' : '+'}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--sep)]">
              <button
                type="button"
                onClick={() => {
                  const allOther = WEEK_DAYS_FA.filter(d => d.idx !== activeDayIdx).map(d => d.idx)
                  setCopyTargetDays(allOther)
                }}
                className="text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
              >
                انتخاب تمام روزها
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] text-[var(--label-2)] text-xs font-bold"
                >
                  انصراف
                </button>
                <button
                  type="button"
                  disabled={!copyTargetDays.length}
                  onClick={onExecuteCopyDay}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-black shadow-xs cursor-pointer"
                >
                  کپی برنامه به روزهای انتخاب‌شده
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
