import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function FormSection({ icon, title, hint, children }) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/40 p-3.5">
      <div className="flex items-center gap-1.5 text-[11.5px] font-black text-[var(--label)]">
        <Icon name={icon} size={13} className="text-[var(--label-3)]" />
        <span>{title}</span>
      </div>
      {hint && <p className="mt-1 text-[10px] font-medium leading-relaxed text-[var(--label-3)]">{hint}</p>}
      <div className="mt-2.5 space-y-2.5">{children}</div>
    </section>
  )
}
