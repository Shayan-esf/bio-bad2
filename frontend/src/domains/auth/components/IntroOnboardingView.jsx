import { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import BioPodLogo from '@shared/ui/BioPodLogo.jsx'
import { useStore } from '@store/core/useStore.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { getLang, RTL_LANGS, t, useLang } from '@shared/lib/i18n/i18n.js'
import { INTRO_SLIDES } from './onboarding/introSlides.jsx'
import IntroSlideContent from './onboarding/IntroSlideContent.jsx'
import IntroProgress from './onboarding/IntroProgress.jsx'
import IntroReferralPanel from './onboarding/IntroReferralPanel.jsx'
import { introTone } from './onboarding/introTones.js'
import { useReferralCode } from './onboarding/useReferralCode.js'
import { markAppIntroSeen, markQuestionnairePending } from '../lib/first-run.js'

export default function IntroOnboardingView({ onDone, replay, initialIndex = 0 }) {
  useLang()
  const isRtl = RTL_LANGS.has(getLang())
  const navigate = useNavigate()
  const loc = useLocation()
  // `/welcome?replay=1` is the Settings preview: it has a close button and changes nothing about
  // what the next registration owes.
  const isReplay = replay ?? new URLSearchParams(loc.search).has('replay')
  const user = useStore(s => s.user)
  const [index, setIndex] = useState(() => Math.min(Math.max(0, Number(initialIndex) || 0), INTRO_SLIDES.length - 1))
  const [dir, setDir] = useState(1)
  const [finishing, setFinishing] = useState(false)
  const tour = useRef(null)
  const touchX = useRef(null)
  const referral = useReferralCode({ autoApply: !isReplay })

  const slide = INTRO_SLIDES[index]
  const last = index === INTRO_SLIDES.length - 1
  const tone = introTone(slide.tone)

  // The tour always opens at the top. The shell restores the previous scroll for a path, and
  // `/welcome` can be the path a rejected session was already sitting on.
  useEffect(() => {
    window.scrollTo(0, 0)
    // Mobile browsers can shrink only the visual viewport when the keyboard opens.
    const viewport = window.visualViewport
    if (!viewport) return
    const resize = () => {
      if (viewport.scale !== 1) return
      tour.current?.style.setProperty('--visible-height', viewport.height + 'px')
    }
    resize()
    viewport.addEventListener('resize', resize)
    return () => viewport.removeEventListener('resize', resize)
  }, [])

  const goTo = next => {
    const target = Math.min(INTRO_SLIDES.length - 1, Math.max(0, next))
    if (target === index) return
    setDir(target > index ? 1 : -1)
    setIndex(target)
  }

  // Finished or skipped, the tour is not owed again on this device; the next stop is the mandatory questionnaire modal.
  const leave = () => {
    if (!isReplay) {
      markAppIntroSeen(user?.id)
      markQuestionnairePending(user?.id)
    }
    if (onDone) return onDone()
    if (isReplay) return navigate('/settings')
    navigate('/home', { replace: true })
  }

  // A code typed on the last tab but never sent would otherwise be lost on the way out. A wrong
  // one keeps the tab open with the server's reason under the field.
  const finish = async () => {
    if (finishing) return
    setFinishing(true)
    const accepted = await referral.applyIfNeeded()
    if (accepted) leave()
    setFinishing(false)
  }

  // Swipe is the gesture a tour is expected to take on a phone. In RTL the next tab lies to the
  // left, so a leftward drag advances; a vertical drag is left alone for scrolling.
  const onTouchStart = e => {
    touchX.current = e.touches?.length === 1 && e.target.tagName !== 'INPUT' ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
  }
  const onTouchEnd = e => {
    const start = touchX.current
    touchX.current = null
    if (start == null) return
    const dx = (e.changedTouches?.[0]?.clientX ?? start.x) - start.x
    const dy = (e.changedTouches?.[0]?.clientY ?? start.y) - start.y
    if (Math.abs(dx) < 56 || Math.abs(dx) <= Math.abs(dy)) return
    goTo(isRtl ? (dx < 0 ? index + 1 : index - 1) : (dx > 0 ? index + 1 : index - 1))
  }

  return (
    <div ref={tour} dir={isRtl ? 'rtl' : 'ltr'} data-testid="intro-onboarding" className="intro-tour">
      <header>
        <BioPodLogo size={30} />
        <b>{t('BioPad')}</b>
        <span className="sr-only" aria-live="polite">
          {t('Step {0} of {1}, {2}', fmtNum(index + 1), fmtNum(INTRO_SLIDES.length), t(slide.title))}
        </span>
        <button type="button" onClick={leave} disabled={finishing}>
          {isReplay ? t('Close') : t('Skip')}
        </button>
      </header>
      <IntroProgress count={INTRO_SLIDES.length} index={index} tone={tone} onSelect={goTo} />
      <main
        key={slide.id}
        data-direction={dir}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => { touchX.current = null }}
      >
        <IntroSlideContent slide={slide}>
          {last && <IntroReferralPanel referral={referral} />}
        </IntroSlideContent>
      </main>
      <footer>
        {index > 0 && (
          <button type="button" aria-label={t('Previous')} onClick={() => goTo(index - 1)} disabled={finishing}>
            <Icon name="chevronRight" size={20} className="ltr:rotate-180" />
          </button>
        )}
        <button
          type="button"
          className="tour-next"
          onClick={last ? finish : () => goTo(index + 1)}
          disabled={finishing || (last && referral.busy)}
        >
          {last ? (finishing ? t('Saving…') : isReplay ? t('Done & close') : t('Confirm & create profile')) : t('Next step')}
          {!last && <Icon name="chevronLeft" size={18} className="ltr:rotate-180" />}
        </button>
      </footer>
    </div>
  )
}
