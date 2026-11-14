import Icon from './Icon.jsx'
import CardIcon from './CardIcon.jsx'

// Accent text colours for the active segment of the carousel/blog switcher.
const ACCENTS = {
  amber: 'text-amber-600 dark:text-amber-400',
  sky: 'text-sky-600 dark:text-sky-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
  purple: 'text-purple-600 dark:text-purple-400',
  rose: 'text-rose-600 dark:text-rose-400',
  blue: 'text-blue-600 dark:text-blue-400',
}

/**
 * Header of an educational "blog" section: icon + title + subtitle on one row,
 * carousel / blog-reader switcher on the other. On narrow screens the switcher
 * drops to its own full-width row so neither the title nor the pills wrap.
 */
export default function BlogSectionHeader({
  icon = 'note',
  tone = 'amber',
  accent = 'amber',
  title,
  subtitle,
  mode = 'carousel',
  onModeChange,
  carouselLabel = 'کاروسل',
  blogLabel = 'حالت وبلاگی',
  className = '',
}) {
  const activeAccent = ACCENTS[accent] || ACCENTS.amber
  const segmentClass = isActive =>
    `flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 transition-all cursor-pointer sm:flex-none sm:px-2.5 ${
      isActive
        ? `bg-[var(--surface)] ${activeAccent} font-black shadow-2xs`
        : 'text-[var(--label-2)] hover:text-[var(--label)]'
    }`

  return (
    <div className={`flex flex-col gap-2 px-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3 ${className}`}>
      <div className="flex min-w-0 items-center gap-2.5">
        <CardIcon name={icon} tone={tone} size="sm" />
        <div className="min-w-0">
          <h3 className="m-0 truncate text-[13px] leading-tight font-black text-[var(--label)] sm:text-sm">{title}</h3>
          {subtitle ? (
            <p className="m-0 mt-0.5 truncate text-[11px] font-medium text-[var(--label-2)]">{subtitle}</p>
          ) : null}
        </div>
      </div>

      <div
        role="group"
        aria-label={title}
        className="flex w-full shrink-0 items-center gap-0.5 rounded-xl border border-black/5 bg-[var(--surface-2)] p-0.5 text-xs font-bold sm:w-auto dark:border-white/5"
      >
        <button
          type="button"
          aria-pressed={mode === 'carousel'}
          onClick={() => onModeChange?.('carousel')}
          className={segmentClass(mode === 'carousel')}
        >
          <Icon name="grid" size={13} />
          <span>{carouselLabel}</span>
        </button>

        <button
          type="button"
          aria-pressed={mode === 'blog'}
          onClick={() => onModeChange?.('blog')}
          className={segmentClass(mode === 'blog')}
        >
          <Icon name="note" size={13} />
          <span>{blogLabel}</span>
        </button>
      </div>
    </div>
  )
}
