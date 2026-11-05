import Icon from '@shared/ui/Icon.jsx'

export default function DossierActionsSheet({
  onExportPdf,
  onFollowUp,
  onExtendPlan,
  onNavigate,
  close,
}) {
  const action = run => () => {
    run?.()
    close()
  }

  const rows = [
    { key: 'export', icon: 'filePdf', label: 'خروجی PDF پرونده', run: onExportPdf },
    { key: 'follow-up', icon: 'bell', label: 'پیگیری و فالوآپ', run: onFollowUp },
    { key: 'extend', icon: 'refreshCw', label: 'تمدید دوره (۴ هفته / ۱۲ جلسه)', run: onExtendPlan },
    { key: 'weigh-in', icon: 'scale', label: 'ثبت وزن و اندازه', run: () => onNavigate?.('body_analysis') },
    { key: 'note', icon: 'note', label: 'یادداشت مربی', run: () => onNavigate?.('feedback_chat') },
  ]

  return (
    <div className="text-start">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--sep)] pb-3">
        <h2 className="m-0 text-sm font-extrabold text-[var(--label)]">کارهای پرونده</h2>
        <button
          type="button"
          onClick={close}
          aria-label="بستن"
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--surface-2)] text-[var(--label-2)]"
        >
          <Icon name="xmark" size={13} />
        </button>
      </div>

      <div className="mt-2 flex flex-col gap-1">
        {rows.map(row => (
          <button
            key={row.key}
            type="button"
            onClick={action(row.run)}
            className="dossier-sheet-row"
          >
            <Icon name={row.icon} size={15} className="shrink-0 text-[var(--label-3)]" />
            <span className="min-w-0 flex-1">{row.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
