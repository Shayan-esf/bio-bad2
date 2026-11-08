import Icon from '@shared/ui/Icon.jsx'

const TONES = {
  neutral: 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]',
  amber: 'border-[var(--amber)]/30 bg-[var(--amber)]/10 text-[var(--amber)]',
  rose: 'border-[var(--red)]/30 bg-[var(--red)]/10 text-[var(--red)]',
  ok: 'border-[var(--green)]/30 bg-[var(--green)]/10 text-[var(--green)]',
  accent: 'border-[var(--acc)]/30 bg-[var(--acc)]/10 text-[var(--acc)]',
}

export default function StatusPill({ tone = 'neutral', icon, className = '', children, ...rest }) {
  return (
    <span
      className={`status-pill inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10.5px] font-extrabold leading-5 ${TONES[tone] || TONES.neutral} ${className}`}
      {...rest}
    >
      {icon ? <Icon name={icon} size={12} /> : null}
      {children}
    </span>
  )
}
