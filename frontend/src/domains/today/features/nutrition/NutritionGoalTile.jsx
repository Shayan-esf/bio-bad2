export default function NutritionGoalTile({ isFa, label, amount, target, children, tone }) {
  const format = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 1 })
  const unit = isFa ? 'گرم' : 'g'
  const percent = target > 0 ? Math.max(0, Math.min(100, amount * 100 / target)) : 0
  const goal = target > 0 ? `${isFa ? 'از' : 'of'} ${format.format(target)} ${unit}` : unit

  return (
    <div className={`flex min-w-0 flex-col rounded-2xl bg-linear-to-b from-current/10 to-current/3 px-2.5 pt-1.5 pb-2.5 ${tone}`}>
      <div className="flex items-center justify-between gap-1">
        <strong className="text-[13px] font-extrabold text-[var(--label)]">{label}</strong>
        <span aria-hidden="true" className="shrink-0">{children}</span>
      </div>
      <div className="mb-1.5 flex flex-wrap items-baseline gap-x-1 tabular-nums">
        <bdi dir="ltr" className="text-xl font-black leading-tight text-[var(--label)]">{format.format(amount)}</bdi>{' '}
        <span className="text-xs font-medium text-[var(--label-2)]">{goal}</span>
      </div>
      {target > 0 && (
        <div className="mt-auto h-1.5 overflow-hidden rounded-full bg-current/15"
          role="progressbar" aria-label={label} aria-valuenow={Math.floor(percent)}
          aria-valuetext={`${format.format(amount)} ${goal}`}>
          <div className="h-full rounded-full bg-current motion-safe:transition-[width] motion-safe:duration-500"
            style={{ width: `${percent}%` }} />
        </div>
      )}
    </div>
  )
}
