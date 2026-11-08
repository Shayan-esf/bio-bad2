import Icon from '@shared/ui/Icon.jsx'
import { dossierSignalLine } from './dossier-signals.js'

export default function DossierContextStrip({ trainee, onOpenSummary }) {
  if (!trainee) return null

  const line = dossierSignalLine(trainee)
  if (!line) return null

  return (
    <button
      type="button"
      onClick={onOpenSummary}
      title="خلاصه پرونده"
      className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-start transition-colors active:bg-[var(--surface-3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]"
    >
      <Icon name="info" size={14} className="shrink-0 text-[var(--label-3)]" />
      <span className="min-w-0 flex-1 truncate text-[11.5px] font-bold text-[var(--label-2)]">{line}</span>
      <Icon name="chevronLeft" size={14} className="shrink-0 text-[var(--label-3)]" />
    </button>
  )
}
