import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

const TONE_MAP = {
  red: {
    iconBg: 'bg-rose-500/12',
    cta: 'bg-rose-500/12 text-rose-600 hover:bg-rose-500/18 dark:text-rose-400',
    dot: 'bg-rose-500',
  },
  amber: {
    iconBg: 'bg-amber-500/12',
    cta: 'bg-amber-500/12 text-amber-700 hover:bg-amber-500/18 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  purple: {
    iconBg: 'bg-indigo-500/12',
    cta: 'bg-indigo-500/12 text-indigo-600 hover:bg-indigo-500/18 dark:text-indigo-400',
    dot: 'bg-indigo-500',
  },
  blue: {
    iconBg: 'bg-blue-500/12',
    cta: 'bg-blue-500/12 text-blue-600 hover:bg-blue-500/18 dark:text-blue-400',
    dot: 'bg-blue-500',
  },
  cyan: {
    iconBg: 'bg-sky-500/12',
    cta: 'bg-sky-500/12 text-sky-700 hover:bg-sky-500/18 dark:text-sky-300',
    dot: 'bg-sky-500',
  },
  green: {
    iconBg: 'bg-emerald-500/12',
    cta: 'bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/18 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
}

export default function NotificationRow({
  tone = 'blue',
  icon = 'bell',
  categoryLabel,
  title,
  desc,
  meta,
  actionLabel,
  onAction,
  onDismiss,
  urgent = false,
  isFa,
}) {
  const styles = TONE_MAP[tone] || TONE_MAP.blue

  return (
    <article className="px-4 py-3.5 transition-colors hover:bg-[var(--surface-2)]/40">
      <div className="flex items-center gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${styles.iconBg}`}>
          <IllustratedIcon name={icon} size={28} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            {urgent && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${styles.dot}`} aria-hidden="true" />}
            <h3 className="m-0 truncate text-[13.5px] font-extrabold text-[var(--label-1)]">{title}</h3>
          </div>
          {(categoryLabel || meta) && (
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--label-3)]">
              {categoryLabel && <span>{categoryLabel}</span>}
              {categoryLabel && meta && <span aria-hidden="true">·</span>}
              {meta && <span className="tabular-nums">{meta}</span>}
            </div>
          )}
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-0 bg-transparent text-[var(--label-3)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--label-1)] cursor-pointer"
            aria-label={t('Dismiss')}
          >
            <Icon name="xmark" size={14} />
          </button>
        )}
      </div>

      {desc && (
        <p className="m-0 mt-2.5 text-[12.5px] leading-relaxed text-[var(--label-2)] whitespace-pre-line">{desc}</p>
      )}

      {actionLabel && onAction && (
        <div className="mt-2.5">
          <button
            type="button"
            onClick={onAction}
            className={`inline-flex items-center gap-1 rounded-xl border-0 px-3 py-1.5 text-[12px] font-bold transition-all active:scale-95 cursor-pointer ${styles.cta}`}
          >
            <span>{actionLabel}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
          </button>
        </div>
      )}
    </article>
  )
}
