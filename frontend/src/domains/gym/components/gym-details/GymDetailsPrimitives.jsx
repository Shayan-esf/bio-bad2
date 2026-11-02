import Icon from '@shared/ui/Icon.jsx'
import { TONES } from '@data/admin/admin-labels.js'

export function Block({ icon, title, hint, tone = 'blue', children }) {
  return (
    <section className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 overflow-hidden">
      <div className="flex items-center gap-2.5 px-3.5 pt-3.5">
        <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${TONES[tone]}`}>
          <Icon name={icon} size={15} />
        </span>
        <div className="min-w-0">
          <div className="text-xs font-black text-[var(--label)]">{title}</div>
          {hint && <div className="text-[10px] text-[var(--label-3)] font-medium mt-0.5">{hint}</div>}
        </div>
      </div>
      <div className="p-3.5 space-y-2.5">{children}</div>
    </section>
  )
}

export function ToggleRow({ checked, onChange, icon, title, hint, tone = 'blue' }) {
  const active = checked
    ? tone === 'amber'
      ? 'bg-amber-500/[0.08] border-amber-500/30'
      : 'bg-blue-500/[0.08] border-blue-500/30'
    : 'bg-[var(--surface-2)] border-[var(--sep)]'
  const knob = checked
    ? tone === 'amber' ? 'bg-amber-500' : 'bg-blue-500'
    : 'bg-[var(--surface-3)]'
  const iconTone = checked
    ? tone === 'amber'
      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
      : 'bg-blue-500/15 text-blue-600 dark:text-blue-300'
    : 'bg-[var(--surface-3)] text-[var(--label-3)]'

  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      className={`w-full flex items-center gap-2.5 p-2 rounded-xl border text-start transition-colors cursor-pointer ${active}`}
    >
      <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}>
        <Icon name={icon} size={13} />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-[11px] font-black text-[var(--label)]">{title}</span>
        {hint && <span className="block text-[9.5px] font-medium text-[var(--label-3)] mt-0.5">{hint}</span>}
      </span>
      <span className={`relative w-8 h-4 rounded-full shrink-0 transition-colors ${knob}`}>
        <span
          className="absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-all"
          style={{ insetInlineStart: checked ? '18px' : '2px' }}
        />
      </span>
    </button>
  )
}
