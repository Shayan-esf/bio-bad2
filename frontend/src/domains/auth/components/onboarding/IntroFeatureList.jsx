import Icon from '@shared/ui/Icon.jsx'

// The feature card of a tour tab. One white surface with hairline separators, the shape the
// design system uses for grouped lists — four rows stay as compact as a bullet list while each
// one keeps a title and a reason. An optional `badge` on a feature sits beside its title, not on
// its own line, so a tab that carries one keeps the height of the other tabs.
export default function IntroFeatureList({ slide, tone, compact = false }) {
  return (
    <>
      <div className="rounded-[24px] border border-black/[0.045] bg-white/95 p-1 shadow-[0_24px_60px_-42px_rgba(15,23,42,0.55)] backdrop-blur-xl lg:p-2 dark:border-white/10 dark:bg-white/[0.05] dark:shadow-none">
        {slide.features.map((feat, i) => (
          <div
            key={feat.title}
            className={`flex items-start gap-3 rounded-[18px] px-2.5 lg:gap-3.5 lg:px-3 ${
              compact ? 'py-2' : 'py-2 sm:py-2.5 lg:py-3.5'
            } ${i ? 'border-t border-slate-900/[0.045] dark:border-white/[0.07]' : ''}`}
          >
            <span
              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] text-[15px] lg:h-9 lg:w-9 lg:rounded-[12px] lg:text-[17px] ${tone.icon}`}
            >
              <Icon name={feat.icon} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[12.5px] font-extrabold leading-snug text-[var(--label)] lg:text-[13.5px]">
                  {feat.title}
                </span>
                {feat.badge ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border font-black leading-[1.5] ${
                      compact ? 'px-1.5 py-[3px] text-[9.5px]' : 'px-2 py-[3px] text-[10px] lg:text-[10.5px]'
                    } ${tone.pill}`}
                  >
                    {feat.badge.icon ? <Icon name={feat.badge.icon} size={compact ? 9 : 10} /> : null}
                    {feat.badge.label}
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-[11px] font-medium leading-[1.7] text-[var(--label-2)] lg:text-[12px]">
                {feat.text}
              </p>
            </div>
          </div>
        ))}
      </div>

      {slide.chips?.length ? (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 lg:justify-start">
          {slide.chips.map(chip => (
            <span
              key={chip.label}
              className="inline-flex items-center gap-1 rounded-full border border-black/[0.05] bg-white/70 px-2.5 py-1 text-[10px] font-bold text-[var(--label-2)] backdrop-blur dark:border-white/10 dark:bg-white/[0.05]"
            >
              <Icon name={chip.icon} size={11} />
              {chip.label}
            </span>
          ))}
        </div>
      ) : null}
    </>
  )
}
