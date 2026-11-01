import Icon from '@shared/ui/Icon.jsx'

// The card shell every gym profile section is drawn in: icon + title + hint, one accent tone.
export function Section({ icon, title, hint, children, tone = 'blue' }) {
  const toneClass = {
    blue: 'bg-gradient-to-br from-blue-500/20 to-blue-500/5 text-blue-600 dark:text-blue-300 ring-blue-500/20',
    amber: 'bg-gradient-to-br from-amber-500/20 to-amber-500/5 text-amber-600 dark:text-amber-300 ring-amber-500/20',
    sky: 'bg-gradient-to-br from-sky-500/20 to-sky-500/5 text-sky-600 dark:text-sky-300 ring-sky-500/20',
    rose: 'bg-gradient-to-br from-rose-500/20 to-rose-500/5 text-rose-600 dark:text-rose-300 ring-rose-500/20',
    emerald: 'bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 text-emerald-600 dark:text-emerald-300 ring-emerald-500/20',
  }[tone]
  const accentClass = {
    blue: 'from-blue-500/50 via-blue-500/15',
    amber: 'from-amber-500/50 via-amber-500/15',
    sky: 'from-sky-500/50 via-sky-500/15',
    rose: 'from-rose-500/50 via-rose-500/15',
    emerald: 'from-emerald-500/50 via-emerald-500/15',
  }[tone]

  return (
    <section className="relative rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
      <span className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-l to-transparent ${accentClass}`} />
      <div className="flex items-center justify-between gap-3 px-4 sm:px-5 pt-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ring-1 ring-inset ${toneClass}`}>
            <Icon name={icon} size={16} />
          </span>
          <div className="min-w-0">
            <h3 className="text-[13.5px] sm:text-sm font-black text-[var(--label)] m-0 truncate">{title}</h3>
            {hint && <p className="text-[10.5px] text-[var(--label-3)] font-medium mt-0.5 m-0 truncate">{hint}</p>}
          </div>
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3">{children}</div>
    </section>
  )
}
