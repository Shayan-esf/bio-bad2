import Icon from '@shared/ui/Icon.jsx'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'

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
    { key: 'export', icon: 'download', label: 'خروجی PDF پرونده', run: onExportPdf },
    { key: 'follow-up', icon: 'bell', label: 'پیگیری و فالوآپ', run: onFollowUp },
    { key: 'extend', icon: 'repeat', label: 'تمدید دوره (۴ هفته / ۱۲ جلسه)', run: onExtendPlan },
    { key: 'weigh-in', icon: 'scale', label: 'ثبت وزن و اندازه', run: () => onNavigate?.('body_analysis') },
    { key: 'note', icon: 'note', label: 'یادداشت مربی', run: () => onNavigate?.('feedback_chat') },
  ]

  return (
    <SheetShell title="کارهای پرونده" icon="list" onClose={close}>
      <div className="flex flex-col gap-1">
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
    </SheetShell>
  )
}
