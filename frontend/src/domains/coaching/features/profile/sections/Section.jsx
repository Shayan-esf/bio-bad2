import Icon from '@shared/ui/Icon.jsx'

export function Section({ icon, title, hint, children, tone = 'amber' }) {
  const toneClass = {
    amber: 'bg-amber-500/12 text-amber-600 dark:text-amber-300',
    sky: 'bg-sky-500/12 text-sky-600 dark:text-sky-300',
    emerald: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300',
  }[tone]

  return (
    <section className="rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
      <div className="flex items-center gap-2.5 px-4 sm:px-5 pt-4">
        <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${toneClass}`}>
          <Icon name={icon} size={16} />
        </span>
        <div className="min-w-0">
          <h3 className="text-[13.5px] sm:text-sm font-black text-[var(--label)] m-0 truncate">{title}</h3>
          {hint && <p className="text-[10.5px] text-[var(--label-3)] font-medium mt-0.5 m-0 truncate">{hint}</p>}
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3">{children}</div>
    </section>
  )
}
