import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import TextToRoutineTab from './TextToRoutineTab.jsx'

export default function TextToRoutineSheet({ close }) {
  return (
    <div className="flex flex-col max-h-[85vh] w-full p-4 sm:p-6 overflow-y-auto">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-black/8 dark:border-white/8">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center text-base">
            <IllustratedIcon name="sparkles" size={28} />
          </div>
          <div>
            <h2 className="text-sm font-black text-[var(--label)]">
              ساخت روتین تمرینی از روی متن
            </h2>
            <p className="text-[11px] text-[var(--label-2)] mt-0.5">
              تشخیص خودکار حرکات، ست‌ها و وزنه‌ها با هوش مصنوعی
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-[var(--label-2)] hover:text-[var(--label)] border-0 bg-transparent cursor-pointer transition-all"
          aria-label="بستن"
        >
          <Icon name="xmark" style={{ fontSize: 16 }} />
        </button>
      </div>

      <TextToRoutineTab onClose={close} />
    </div>
  )
}
