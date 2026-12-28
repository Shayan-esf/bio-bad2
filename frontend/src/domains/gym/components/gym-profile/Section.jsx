import { CardHeader } from '@shared/ui'

// The card shell every gym profile section is drawn in: Core UI CardHeader + body.
export function Section({ icon, title, hint, children, tone = 'blue' }) {
  const resolvedTone = tone === 'sky' ? 'blue' : tone

  return (
    <section className="relative rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
      <div className="px-4 sm:px-5 pt-4">
        <CardHeader
          title={title}
          subtitle={hint}
          showSubtitle={Boolean(hint)}
          icon={icon}
          tone={resolvedTone}
          showOpen={false}
          className="!mb-0"
        />
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3">{children}</div>
    </section>
  )
}
