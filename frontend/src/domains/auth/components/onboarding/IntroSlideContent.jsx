import IntroHero from './IntroHero.jsx'
import IntroFeatureList from './IntroFeatureList.jsx'
import { introTone } from './introTones.js'

// One tab of the tour, worded the same in the full page and in the sheet. Presentational only:
// the navigation, the referral step and what "done" means belong to the callers.
//
// `wide` is for the full page on a desktop canvas: hero and features side by side. The sheet
// passes nothing, so its narrow column never picks up the two-column breakpoint.
// `children` sits under the hero — the page drops the referral panel there, next to the copy
// that promises the discount, instead of burying the field under four feature rows.
export default function IntroSlideContent({ slide, compact = false, wide = false, children }) {
  const tone = introTone(slide.tone)

  return (
    <div
      className={
        wide
          ? 'lg:grid lg:grid-cols-2 lg:items-center lg:gap-14'
          : ''
      }
    >
      <div className="min-w-0">
        <IntroHero slide={slide} tone={tone} compact={compact} />
        {slide.prompt ? (
          <p className="mt-3 text-[12px] leading-6 text-[var(--label-2)]" aria-live="polite">
            {slide.prompt}
          </p>
        ) : null}
        {children ? <div className="mt-4">{children}</div> : null}
      </div>

      <div className="mt-5 min-w-0 lg:mt-0">
        <IntroFeatureList slide={slide} tone={tone} compact={compact} />
      </div>
    </div>
  )
}
