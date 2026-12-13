import Icon from '@shared/ui/Icon.jsx'

// One unified feature card: the rows stay together while spacing and accent icons make them
// easier to scan on a phone.
export default function IntroFeatureList({ slide, tone, compact = false }) {
  return (
    <>
      <div className="overflow-hidden rounded-[24px] border border-slate-900/[0.07] bg-white/95 p-1 shadow-[0_16px_36px_-30px_rgba(15,23,42,0.38)] dark:border-white/10 dark:bg-white/[0.05] dark:shadow-none lg:p-1.5">
        {slide.features.map((feat, i) => (
          <div
            key={feat.title}
            className={`flex items-start gap-3 rounded-[18px] px-3 lg:gap-3.5 lg:px-3.5 ${
              compact ? 'py-2.5' : 'py-3 sm:py-3.5 lg:py-4'
            } ${i ? 'border-t border-slate-900/[0.06] dark:border-white/[0.08]' : ''}`}
          >
            <span className="card-header-core !mb-0 mt-0.5" data-tone={slide.tone === 'violet' ? 'purple' : slide.tone === 'emerald' ? 'mint' : slide.tone} aria-hidden="true">
              <span className="card-header-squircle">
                <Icon name={feat.icon} className="card-header-glyph" />
              </span>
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
              <p className="mt-1 text-[11px] font-medium leading-[1.75] text-[var(--label-2)] lg:text-[12px]">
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
