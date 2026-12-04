import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function FastingProgressRing({ value, label, isFa, className = '' }) {
  const progress = Math.max(0, Math.min(100, Math.round(Number(value) || 0)))
  const percent = isFa ? `${toPersianDigits(progress)}٪` : `${progress}%`
  const complete = progress >= 100

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
      className={`relative grid size-[82px] shrink-0 place-items-center rounded-full bg-blue-500/[0.045] ${className}`}
    >
      <svg viewBox="0 0 82 82" aria-hidden="true" className="absolute inset-0 size-full -rotate-90 fill-none">
        <circle cx="41" cy="41" r="35" stroke="currentColor" strokeWidth="1" opacity=".08" />
        <circle cx="41" cy="41" r="31" className="stroke-blue-500/15 dark:stroke-blue-300/15" strokeWidth="6" />
        <circle
          cx="41"
          cy="41"
          r="31"
          pathLength="100"
          className="stroke-blue-600 dark:stroke-blue-300 transition-[stroke-dashoffset] duration-700 ease-out"
          strokeWidth="6"
          strokeDasharray="100"
          strokeDashoffset={100 - progress}
          strokeLinecap="round"
          style={{ filter: progress > 0 ? 'drop-shadow(0 1px 3px rgb(37 99 235 / 0.3))' : undefined }}
        />
      </svg>
      <bdi dir="ltr" className={`text-sm font-black tabular-nums ${complete ? 'text-blue-700 dark:text-blue-200' : 'text-[var(--label)]'}`}>{percent}</bdi>
      {complete && (
        <span aria-hidden="true" className="absolute -end-0.5 -top-0.5 grid size-5 place-items-center rounded-full border-2 border-[var(--surface)] bg-blue-600 text-[10px] font-black text-white shadow-sm">
          <Icon name="check" size={11} />
        </span>
      )}
    </div>
  )
}
