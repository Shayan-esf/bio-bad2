import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function DietDayEditorHeader({ isFa, formData, dayTotals, onClose, onSave }) {
  const plannedKcal = Math.round(dayTotals?.kcal || 0)
  const targetKcal = Math.round(formData?.targetKcal || 2000)
  const plannedProtein = Math.round(dayTotals?.protein || 0)
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  return (
    <header className="flex flex-none items-center justify-between gap-3 border-b border-[var(--sep)] bg-[var(--surface-1)] px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onClose}
          aria-label={t("Close without saving")}
          className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
        >
          <Icon name="xmark" size={17} />
        </button>
        <div className="min-w-0">
          <h1 className="m-0 truncate text-sm font-black text-[var(--label)] sm:text-base">
            {isFa ? `ویرایش برنامهٔ ${formData.dayName || ''}` : `Edit ${formData.dayName || 'day'}`}
          </h1>
          <p className="m-0 mt-0.5 truncate text-[11px] font-semibold tabular-nums text-[var(--label-2)]">
            {isFa
              ? `${fmt(plannedKcal)} از ${fmt(targetKcal)} کالری · ${fmt(plannedProtein)} گرم پروتئین`
              : `${plannedKcal} / ${targetKcal} kcal · ${plannedProtein}g protein`}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onSave}
        className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-black text-white shadow-xs transition-colors hover:bg-emerald-700 active:scale-[0.98]"
      >
        <Icon name="check" size={14} />
        <span>{t("Save")}</span>
      </button>
    </header>
  )
}
