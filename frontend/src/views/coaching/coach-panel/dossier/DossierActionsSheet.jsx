import Icon from '@shared/ui/Icon.jsx'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'

export default function DossierActionsSheet({
  onExportPdf,
  onFollowUp,
  onExtendPlan,
  onSolarProgram,
  onSolarAppointment,
  onPrescribeShop,
  onNavigate,
  close,
}) {
  const action = run => () => {
    run?.()
    close()
  }

  const rows = [
    { key: 'export', icon: 'download', label: 'خروجی PDF پرونده', run: onExportPdf },
    { key: 'prescribe-shop', icon: 'shoppingBag', label: 'پیشنهاد و تجویز کالا از فروشگاه', run: onPrescribeShop },
    { key: 'follow-up', icon: 'bell', label: 'پیگیری و فالوآپ', run: onFollowUp },
    { key: 'solar', icon: 'sun', label: 'برنامه سولار و لوسیون', run: onSolarProgram },
    { key: 'solar-apt', icon: 'calendar', label: 'نوبت‌دهی و وقت سولار', run: onSolarAppointment },
    { key: 'extend', icon: 'repeat', label: 'تمدید دوره (۴ هفته / ۱۲ جلسه)', run: onExtendPlan },
    { key: 'weigh-in', icon: 'scale', label: 'ثبت وزن و اندازه', run: () => onNavigate?.('body_analysis') },
    { key: 'note', icon: 'note', label: 'یادداشت مربی', run: () => onNavigate?.('feedback_chat') },
  ]

  return (
    <SheetShell title="کارهای پرونده" subtitle="کارهای جانبی این شاگرد" icon="list" onClose={close}>
      <div className="flex flex-col gap-1">
        {rows.map(row => (
          <button
            key={row.key}
            type="button"
            onClick={action(row.run)}
            className="dossier-sheet-row"
          >
            <span
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--amber)]"
            >
              <Icon name={row.icon} size={16} />
            </span>
            <span className="min-w-0 flex-1 text-[12.5px] font-extrabold">{row.label}</span>
            <Icon name="chevronLeft" size={14} className="shrink-0 text-[var(--label-4)]" />
          </button>
        ))}
      </div>
    </SheetShell>
  )
}
