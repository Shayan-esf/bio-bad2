import Icon from '@shared/ui/Icon.jsx'

// The top half of a tour tab: the 3D object, what this tab is about, and the promise in one
// sentence. The glow is clipped to the illustration on purpose — the page itself keeps a single
// flat canvas, which is what stops the old white-panel-over-grey "two backgrounds" look.
export default function IntroHero({ slide, tone, compact = false }) {
  return (
    <div className="flex flex-col items-center text-center lg:items-start lg:text-start">
      <div className={`relative flex items-center justify-center ${compact ? 'h-28' : 'h-32 sm:h-40 lg:h-48'}`}>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute h-32 w-32 rounded-full blur-3xl ${tone.halo}`}
        />
        <div className="intro-float relative lg:scale-125">{slide.renderGraphic(compact ? slide.graphicSize - 16 : slide.graphicSize)}</div>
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
