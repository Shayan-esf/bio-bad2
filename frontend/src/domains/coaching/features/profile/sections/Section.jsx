import Icon from '@shared/ui/Icon.jsx'

export function Section({ icon, title, hint, children, tone = 'amber' }) {
  const toneClass = {
    amber: 'bg-amber-500/12 text-amber-600 dark:text-amber-300',
    sky: 'bg-sky-500/12 text-sky-600 dark:text-sky-300',
    emerald: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300',
  }[tone]

  return (
    <section className="rounded-2xl sm:rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
      <div className="flex items-center gap-2 sm:gap-2.5 px-3 sm:px-5 pt-3 sm:pt-4">
        <span className={`w-7 sm:w-8 h-7 sm:h-8 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${toneClass}`}>
          <Icon name={icon} size={15} />
        </span>
        <div className="min-w-0">
          <h3 className="text-[13px] sm:text-sm font-black text-[var(--label)] m-0 truncate">{title}</h3>
          {hint && <p className="text-[10px] sm:text-[10.5px] text-[var(--label-3)] font-medium mt-0.5 m-0 truncate">{hint}</p>}
        </div>
      </div>
      <div className="px-3 sm:px-5 pb-3 sm:pb-5 pt-2 sm:pt-3">{children}</div>
    </section>
  )
}
