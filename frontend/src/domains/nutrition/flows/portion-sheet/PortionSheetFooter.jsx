import { MEAL_SLOTS } from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'

export default function PortionSheetFooter({ slotKey, handleConfirm }) {
  return (
    <div className="p-3 pb-[calc(12px+var(--sab))] border-t border-white/40 dark:border-white/10 bg-gradient-to-b from-[var(--surface)]/60 to-[var(--surface-2)]/70 backdrop-blur-md shrink-0">
      <button
        type="button"
        onClick={handleConfirm}
        className="w-full py-3 rounded-2xl bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition-all cursor-pointer active:scale-98"
      >
        <Icon name="check" size={18} />
        <span>ثبت در {MEAL_SLOTS[slotKey]?.labelFa || 'وعده'}</span>
      </button>
    </div>
  )
}