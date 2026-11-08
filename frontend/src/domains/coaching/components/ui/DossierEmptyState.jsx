import Icon from '@shared/ui/Icon.jsx'

export default function DossierEmptyState({
  icon = 'folder',
  title,
  hint,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 px-4 py-6 text-center ${className}`}
    >
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--surface-3)] text-[var(--label-3)]" aria-hidden="true">
        <Icon name={icon} size={18} />
      </span>
      {title ? (
        <p className="m-0 max-w-[38ch] text-[12px] font-extrabold leading-6 text-[var(--label-2)]">{title}</p>
      ) : null}
      {hint ? (
        <p className="m-0 max-w-[44ch] text-[11px] font-semibold leading-5 text-[var(--label-3)]">{hint}</p>
      ) : null}
      {action ? <div className="mt-1 flex w-full justify-center sm:w-auto">{action}</div> : null}
    </div>
  )
}