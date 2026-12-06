import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

const RING_TONES = {
  blue: {
    bg: 'bg-blue-500/[0.045]',
    track: 'stroke-blue-500/15 dark:stroke-blue-300/15',
    stroke: 'stroke-blue-600 dark:stroke-blue-300',
    completeText: 'text-blue-700 dark:text-blue-200',
    badge: 'bg-blue-600 text-white',
    shadow: 'drop-shadow(0 1px 3px rgb(37 99 235 / 0.3))',
  },
  amber: {
    bg: 'bg-amber-500/[0.06]',
    track: 'stroke-amber-500/15 dark:stroke-amber-300/15',
    stroke: 'stroke-amber-500 dark:stroke-amber-300',
    completeText: 'text-amber-800 dark:text-amber-200',
    badge: 'bg-amber-500 text-white',
    shadow: 'drop-shadow(0 1px 3px rgb(245 158 11 / 0.3))',
  },
  rose: {
    bg: 'bg-rose-500/[0.06]',
    track: 'stroke-rose-500/15 dark:stroke-rose-300/15',
    stroke: 'stroke-rose-500 dark:stroke-rose-300',
    completeText: 'text-rose-700 dark:text-rose-200',
    badge: 'bg-rose-600 text-white',
    shadow: 'drop-shadow(0 1px 3px rgb(225 29 72 / 0.3))',
  },
  mint: {
    bg: 'bg-emerald-500/[0.06]',
    track: 'stroke-emerald-500/15 dark:stroke-emerald-300/15',
    stroke: 'stroke-emerald-600 dark:stroke-emerald-300',
    completeText: 'text-emerald-800 dark:text-emerald-200',
    badge: 'bg-emerald-600 text-white',
    shadow: 'drop-shadow(0 1px 3px rgb(5 150 105 / 0.3))',
  },
  slate: {
    bg: 'bg-black/[0.04] dark:bg-white/[0.06]',
    track: 'stroke-slate-500/20 dark:stroke-slate-300/20',
    stroke: 'stroke-slate-500 dark:stroke-slate-300',
    completeText: 'text-[var(--label)]',
    badge: 'bg-slate-600 text-white dark:bg-slate-400 dark:text-slate-950',
    shadow: undefined,
  },
}

export default function FastingProgressRing({ value, label, isFa, tone = 'blue', size = 'md', className = '' }) {
  const progress = Math.max(0, Math.min(100, Math.round(Number(value) || 0)))
  const percent = isFa ? `${toPersianDigits(progress)}٪` : `${progress}%`
  const complete = progress >= 100
  const palette = RING_TONES[tone] || RING_TONES.blue
  const boxSize = size === 'sm' ? 'size-[68px]' : 'size-[82px]'
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm'

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
      className={`relative grid ${boxSize} shrink-0 place-items-center rounded-full ${palette.bg} ${className}`}
    >
      <svg viewBox="0 0 82 82" aria-hidden="true" className="absolute inset-0 size-full -rotate-90 fill-none">
        <circle cx="41" cy="41" r="35" stroke="currentColor" strokeWidth="1" opacity=".08" />
        <circle cx="41" cy="41" r="31" className={palette.track} strokeWidth="6" />
        <circle
          cx="41"
          cy="41"
          r="31"
          pathLength="100"
          className={`${palette.stroke} transition-[stroke-dashoffset] duration-700 ease-out`}
          strokeWidth="6"
          strokeDasharray="100"
          strokeDashoffset={100 - progress}
          strokeLinecap="round"
          style={{ filter: progress > 0 ? palette.shadow : undefined }}
        />
      </svg>
      <bdi dir="ltr" className={`${textSize} font-black tabular-nums ${complete ? palette.completeText : 'text-[var(--label)]'}`}>{percent}</bdi>
      {complete && (
        <span aria-hidden="true" className={`absolute -end-0.5 -top-0.5 grid size-5 place-items-center rounded-full border-2 border-[var(--surface)] text-[10px] font-black shadow-sm ${palette.badge}`}>
          <Icon name="check" size={11} />
        </span>
      )}
    </div>
  )
}
