import ProteinWheyShakerSvg from './components/ProteinWheyShakerSvg.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function NutritionProteinTile({ isFa, proteinPct, proteinConsumed, targetProtein }) {
  const format = value => isFa ? toPersianDigits(value) : String(value)
  const hasTarget = targetProtein > 0
  const label = isFa ? 'پروتئین' : 'Protein'
  const unit = isFa ? 'گرم' : 'g'
  const amount = format(proteinConsumed)
  const goal = format(targetProtein)
  const progress = Math.max(0, Math.min(100, proteinPct))
  const complete = hasTarget && proteinConsumed >= targetProtein
  const status = proteinConsumed === 0
    ? (isFa ? 'هنوز ثبت نشده' : 'Nothing logged yet')
    : complete
      ? (isFa ? 'هدف تکمیل شد' : 'Goal reached')
      : null

  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-xl bg-[var(--surface-2)] p-2.5 sm:p-3">
      <div className="flex items-center justify-between gap-1">
        <span className="text-xs font-bold text-[var(--label)]">{label}</span>
        <div className="shrink-0" aria-hidden="true">
          <ProteinWheyShakerSvg size={42} fillPct={progress} />
        </div>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-1 text-[var(--label-2)]">
        <strong className="text-xl tabular-nums leading-none text-[var(--label)]">{amount}</strong>
        <span className="text-xs">
          {hasTarget ? (isFa ? `از ${goal} ${unit}` : `of ${goal} ${unit}`) : unit}
        </span>
      </div>
      {hasTarget && (
        <div
          className="h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
          role="progressbar"
          aria-label={label}
          aria-valuenow={progress}
        >
          <div className="h-full rounded-full bg-amber-500 motion-safe:transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      )}
      {status && <span className="text-[11px] leading-snug text-[var(--label-2)]">{status}</span>}
    </div>
  )
}
