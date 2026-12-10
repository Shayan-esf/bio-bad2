import { CardHeader } from '@shared/ui'

export function Section({ icon, title, hint, children, tone = 'amber' }) {
  const resolvedTone = tone === 'sky' ? 'blue' : tone

  return (
    <section className="rounded-2xl sm:rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
      <div className="px-3 sm:px-5 pt-3.5 sm:pt-4">
        <CardHeader
          title={title}
          subtitle={hint}
          icon={icon}
          tone={resolvedTone}
          showOpen={false}
          className="!mb-0"
        />
      </div>
      <div className="px-3 sm:px-5 pb-3 sm:pb-5 pt-2.5 sm:pt-3">{children}</div>
    </section>
  )
}
