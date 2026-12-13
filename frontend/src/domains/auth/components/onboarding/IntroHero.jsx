import Icon from '@shared/ui/Icon.jsx'
import '@shared/ui/card-header.css'

export default function IntroHero({ slide, tone, compact = false }) {
  return (
    <div className="flex flex-col items-center text-center lg:items-start lg:text-start">
      <div className={`card-header-core !mb-0 ${compact ? 'h-28' : 'h-32 sm:h-40 lg:h-48'}`} data-tone={slide.tone === 'violet' ? 'purple' : slide.tone === 'emerald' ? 'mint' : slide.tone}>
        <span className="card-header-squircle" aria-hidden="true" style={{ width: compact ? 72 : 88, height: compact ? 72 : 88, borderRadius: compact ? 24 : 28 }}>
          <Icon name={slide.heroIcon} className="card-header-glyph" style={{ width: compact ? 38 : 46, height: compact ? 38 : 46 }} />
        </span>
      </div>

      <span
        className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-black lg:px-3.5 lg:text-[11px] ${tone.pill}`}
      >
        <Icon name="sparkles" size={11} />
        <span>{slide.tag}</span>
      </span>

      <h2 className="mt-2.5 text-[20px] font-black leading-[1.4] tracking-tight text-[var(--label)] sm:text-[24px] lg:text-[28px] lg:leading-[1.35]">
        {slide.title}
      </h2>
      <p className="mt-1.5 max-w-md text-[12px] font-medium leading-[1.85] text-[var(--label-2)] sm:text-[13.5px] lg:max-w-[520px] lg:text-[14px] lg:leading-[2]">
        {slide.description}
      </p>
    </div>
  )
}
