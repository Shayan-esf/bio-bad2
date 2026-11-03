import { MEAL_SLOTS } from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'

export default function PortionSheetFooter({ slotKey, handleConfirm }) {
  return (
    <div className="p-4 border-t border-black/5 dark:border-white/5 bg-[var(--surface)] shrink-0">
      <button
        type="button"
        onClick={handleConfirm}
        className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition-all cursor-pointer active:scale-98"
      >
        <Icon name="check" size={18} />
        <span>ثبت در {MEAL_SLOTS[slotKey]?.labelFa || 'وعده'}</span>
      </button>
    </div>
  )
}