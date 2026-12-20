import { t } from '@shared/lib/i18n/i18n.js'
export default function NutritionGoalTile({ isFa, label, amount, target, children, tone }) {
  const format = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 1 })
  const unit = t("g")
  const percent = target > 0 ? Math.max(0, Math.min(100, amount * 100 / target)) : 0
  const goal = target > 0 ? `${t("of")} ${format.format(target)} ${unit}` : unit
  const value = format.format(amount)

  return (
    <div className={`@container flex min-w-0 items-center justify-between gap-1 rounded-[18px] border border-[var(--sep)] bg-linear-to-l from-current/10 to-current/2 px-2.5 py-3 ltr:bg-linear-to-r ${tone}`}>
      <div className="min-w-0 text-start text-[var(--label)]">
        <strong className="block text-xs font-bold leading-5 @min-[140px]:text-[13px]">{label}</strong>
        <div className="mt-0.5 flex flex-col items-start tabular-nums">
          <bdi dir="ltr" className="text-[clamp(1.375rem,17cqi,2rem)] font-black leading-tight [overflow-wrap:anywhere]">{value}</bdi>{' '}
          <span className="text-[11px] font-medium leading-5 text-[var(--label-2)] @min-[140px]:text-xs">{goal}</span>
        </div>
      </div>
      <div
        className="relative grid size-[clamp(2.5rem,41cqi,4rem)] shrink-0 place-items-center rounded-full bg-[var(--surface)]"
        role={target > 0 ? 'progressbar' : undefined}
        aria-label={target > 0 ? label : undefined}
        aria-valuenow={target > 0 ? Math.floor(percent) : undefined}
        aria-valuetext={target > 0 ? `${value} ${goal}` : undefined}
      >
        {target > 0 && (
          <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="5" className="absolute inset-0 size-full -rotate-90">
            <circle cx="32" cy="32" r="29" opacity=".17" />
            <circle cx="32" cy="32" r="29" pathLength="100" strokeDasharray="100"
              strokeDashoffset={100 - percent} strokeLinecap={percent > 0 ? 'round' : 'butt'}
              className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-500" />
          </svg>
        )}
        {children}
        {percent === 100 && (
          <svg aria-hidden="true" viewBox="0 0 16 16" className="absolute -bottom-0.5 end-0 size-4 rounded-full bg-current ring-2 ring-[var(--surface)]">
            <path d="m4 8 2.5 2.5L12 5" stroke="var(--surface)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )}
      </div>
    </div>
  )
}
