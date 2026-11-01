import Icon from '@shared/ui/Icon.jsx'

export default function DietDayEditorHeader({ isFa, formData, onClose, onUpdateField, onSave }) {
  return (
    <header className="flex-none px-4 py-3 bg-[var(--surface-1)] border-b border-black/10 dark:border-white/10 flex items-center justify-between gap-3 shadow-sm">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors"
          title="بستن بدون ذخیره"
        >
          <Icon name="xmark" style={{ fontSize: 16 }} />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-black text-[var(--label)] m-0 truncate">
              {isFa ? `تنظیم رژیم: ${formData.dayName}` : `Edit: ${formData.dayName}`}
            </h1>
            <button
              type="button"
              onClick={() => onUpdateField('isRestDay', !formData.isRestDay)}
              className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold cursor-pointer transition-colors ${
                formData.isRestDay
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {formData.isRestDay ? 'روز استراحت' : 'روز تمرین'}
            </button>
          </div>
          <p className="text-[11.5px] text-[var(--label-2)] m-0 mt-0.5 truncate">
            {formData.targetKcal || 2000} kcal • {formData.proteinGrams || 150}g پروتئین
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onSave}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
        >
          <Icon name="check" style={{ fontSize: 13 }} />
          <span>ذخیره تغییرات</span>
        </button>
      </div>
    </header>
  )
}
