import Icon from '@shared/ui/Icon.jsx'

export function renderControlBar({ handlePrint, onClose, setShowConfigPanel, showConfigPanel }) {
  const iconButton = 'grid size-11 shrink-0 place-items-center rounded-lg text-[var(--label-2)] hover:bg-[var(--surface-2)] hover:text-[var(--label)]'

  return (
    <header className="shrink-0 border-b border-[var(--sep)] bg-[var(--surface)] px-2.5 py-1 print:hidden">
      <div className="mx-auto flex max-w-[60rem] items-center gap-1">
        <button type="button" className={iconButton} onClick={onClose} aria-label="بستن">
          <Icon name="x" size={18} />
        </button>
        <h3 id="plan-export-title" className="m-0 min-w-0 flex-1 truncate text-sm font-bold">خروجی برنامه</h3>
        <button type="button" className="plan-export-settings-button inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold" aria-label="شخصی‌سازی سند" aria-expanded={showConfigPanel} aria-controls={showConfigPanel ? 'plan-export-settings' : undefined} onClick={() => setShowConfigPanel(prev => !prev)}>
          <Icon name="adjustments" size={17} />
          <span>تنظیمات</span>
        </button>
        <button type="button" className="plan-export-pdf-button inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-bold" aria-label="چاپ / دانلود PDF" onClick={handlePrint}>
          <Icon name="printer" size={16} />
          <span dir="ltr">PDF</span>
        </button>
      </div>
    </header>
  )
}
