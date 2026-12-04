export default function NutritionMetricTile({ label, visual, amount, unitLabel, progress, progressLabel = label, fillClass, status }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-xl bg-(--surface-2) p-2.5 sm:p-3">
      <div className="flex min-h-[42px] items-center justify-between gap-1">
        <span className="min-w-0 text-xs font-bold text-(--label)">{label}</span>
        <span className="shrink-0" aria-hidden="true">{visual}</span>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-1 gap-y-1 text-(--label-2)">
        <strong className="text-xl tabular-nums leading-none text-(--label)">{amount}</strong>{' '}
        <span className="text-xs">{unitLabel}</span>
      </div>
      {progress != null && (
        <div className="h-1.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
          role="progressbar" aria-label={progressLabel} aria-valuenow={progress}>
          <div className={`h-full rounded-full motion-safe:transition-[width] ${fillClass}`} style={{ width: `${progress}%` }} />
        </div>
      )}
      {status && <span className="text-[11px] leading-snug text-(--label-2)">{status}</span>}
    </div>
  )
}
