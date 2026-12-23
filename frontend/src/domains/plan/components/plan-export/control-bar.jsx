import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const DENSITY_LABELS = {
  compact: 'فشرده',
  standard: 'استاندارد',
  spacious: 'درشت',
}

export function renderControlBar({
  density,
  effectiveRoutinesCount,
  handlePrint,
  onClose,
}) {
  return (
    <header className="plan-export-toolbar print:hidden">
      <div className="plan-export-toolbar-inner">
        <button
          type="button"
          className="plan-export-icon-btn"
          onClick={onClose}
          aria-label="بستن"
          title="بستن (Esc)"
        >
          <Icon name="x" size={18} />
        </button>

        <div className="min-w-0 flex-1">
          <h3 id="plan-export-title" className="m-0 truncate text-sm font-black leading-tight text-[var(--label)]">
            خروجی برنامه
          </h3>
          <p className="m-0 truncate text-[11px] font-medium text-[var(--label-2)]">
            {effectiveRoutinesCount > 0 ? `${toPersianDigits(effectiveRoutinesCount)} جلسه تمرینی · ` : ''}
            صفحه‌بندی {DENSITY_LABELS[density] || 'استاندارد'} · A4
          </p>
        </div>

        <button
          type="button"
          className="plan-export-pdf-button"
          aria-label="چاپ / دانلود PDF"
          onClick={handlePrint}
        >
          <Icon name="printer" size={16} />
          <span>چاپ / PDF</span>
        </button>
      </div>
    </header>
  )
}
