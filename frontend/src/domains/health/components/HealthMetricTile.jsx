import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'

export default function HealthMetricTile({
  icon,
  label,
  value,
  unit,
  color = '#0284C7',
  bg = 'rgba(2, 132, 199, 0.1)',
  subtext,
  onClick
}) {
  return (
    <div
      onClick={onClick}
      className="p-3 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-2xs hover:border-[var(--border-strong)] transition-all flex flex-col justify-between cursor-pointer"
    >
      <div className="flex items-center justify-between mb-2">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: bg, color }}
        >
          <Icon name={icon} style={{ fontSize: 14 }} />
        </div>
        {subtext && (
          <span className="text-[10px] font-bold" style={{ color }}>
            {subtext}
          </span>
        )}
      </div>

      <div>
        <div className="flex items-baseline gap-1">
          <span className="text-[16px] font-black text-[var(--label)] leading-none tracking-tight">
            {typeof value === 'number' ? toPersianDigits(value.toLocaleString()) : toPersianDigits(value)}
          </span>
          {unit && (
            <span className="text-[10px] text-[var(--label-2)] font-medium">
              {unit}
            </span>
          )}
        </div>
        <span className="text-[10.5px] text-[var(--label-2)] block mt-0.5 font-medium truncate">
          {label}
        </span>
      </div>
    </div>
  )
}
