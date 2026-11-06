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
      className="dossier-strip dossier-status-line"
      title="خلاصه پرونده"
    >
      <Icon name="info" size={13} className="shrink-0 text-[var(--label-3)]" />
      <span>{line}</span>
      <Icon name="chevronLeft" size={13} className="ms-auto shrink-0 text-[var(--label-3)]" />
    </button>
  )
}
