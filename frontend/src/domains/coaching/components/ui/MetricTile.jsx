import Icon from '@shared/ui/Icon.jsx'

const TONES = {
  neutral: { frame: 'border-[var(--sep)] bg-[var(--surface-2)]', value: 'text-[var(--label)]', glyph: 'bg-[var(--surface-3)] text-[var(--label-2)]' },
  amber: { frame: 'border-[var(--amber)]/35 bg-[var(--amber)]/8', value: 'text-[var(--amber)]', glyph: 'bg-[var(--amber)]/15 text-[var(--amber)]' },
  ok: { frame: 'border-[var(--green)]/35 bg-[var(--green)]/8', value: 'text-[var(--green)]', glyph: 'bg-[var(--green)]/15 text-[var(--green)]' },
  danger: { frame: 'border-[var(--red)]/35 bg-[var(--red)]/8', value: 'text-[var(--red)]', glyph: 'bg-[var(--red)]/15 text-[var(--red)]' },
  accent: { frame: 'border-[var(--acc)]/30 bg-[var(--acc)]/8', value: 'text-[var(--acc)]', glyph: 'bg-[var(--acc)]/15 text-[var(--acc)]' },
}

const TREND_ICON = { up: 'trendingUp', down: 'trendingDown', flat: 'trendingFlat' }
const TREND_COLOR = { up: 'text-[var(--green)]', down: 'text-[var(--red)]', flat: 'text-[var(--label-3)]' }

export default function MetricTile({
  label,
  value,
  unit,
  hint,
  icon,
  tone,
  attention = false,
  trend,
  onClick,
  ariaLabel,
  valueClassName = '',
  className = '',
}) {
  const palette = TONES[tone || (attention ? 'amber' : 'neutral')] || TONES.neutral
  const Tag = onClick ? 'button' : 'div'

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`metric-tile flex min-w-0 flex-col gap-1 rounded-2xl border p-2.5 text-start transition-colors ${
        onClick ? 'cursor-pointer active:bg-[var(--surface-3)]' : ''
      } ${palette.frame} ${className}`}
    >
      <span className="flex items-center gap-1.5">
        {icon ? (
          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg ${palette.glyph}`} aria-hidden="true">
            <Icon name={icon} size={13} />
          </span>
        ) : null}
        <span className="min-w-0 text-[10.5px] font-extrabold leading-4 text-[var(--label-3)]">{label}</span>
      </span>

      <span className="flex items-baseline gap-1">
        <span
          className={`min-w-0 truncate text-[20px] font-black leading-none tracking-[-0.02em] tabular-nums ${palette.value} ${valueClassName}`}
        >
          {value}
        </span>
        {unit ? (
          <span className="shrink-0 text-[10px] font-bold tracking-normal text-[var(--label-3)]">{unit}</span>
        ) : null}
        {trend ? (
          <span className={`ms-auto inline-flex shrink-0 items-center gap-0.5 text-[10px] font-black ${TREND_COLOR[trend.dir] || TREND_COLOR.flat}`}>
            <Icon name={TREND_ICON[trend.dir] || TREND_ICON.flat} size={12} />
            {trend.label}
          </span>
        ) : null}
      </span>

      {hint ? (
        <span className="text-[10.5px] font-semibold leading-4 text-[var(--label-3)]">{hint}</span>
      ) : null}
    </Tag>
  )
}