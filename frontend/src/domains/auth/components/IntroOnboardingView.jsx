import { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import BioPodLogo from '@shared/ui/BioPodLogo.jsx'
import { useStore } from '@store/core/useStore.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { INTRO_SLIDES } from './onboarding/introSlides.jsx'
import IntroSlideContent from './onboarding/IntroSlideContent.jsx'
import IntroProgress from './onboarding/IntroProgress.jsx'
import IntroReferralPanel from './onboarding/IntroReferralPanel.jsx'
import { introTone } from './onboarding/introTones.js'
import { useReferralCode } from './onboarding/useReferralCode.js'
import { markAppIntroSeen, markQuestionnairePending } from '../lib/first-run.js'

/**
 * The first-run tour, as a page: a freshly registered profile lands here before the profile
 * questionnaire (`/onboarding`), and Settings reopens the same page as a preview
 * (`/welcome?replay=1`). Four tabs: three present the app, the fourth takes the referral code.
 *
 * Layout note: the page paints no panel of its own. The shell's canvas (`--bg`) is the only
 * background, and the accent glow is clipped inside the hero illustration — a white sheet on
 * the grey canvas plus a top and a bottom blur was the "two backgrounds" this replaces.
 * Above 1024px `body.is-intro-route` lets the shell grow (app/styles/index.css) and the slide
 * becomes two columns: the promise on one side, the four capabilities on the other.
 */
export default function IntroOnboardingView({ onDone, replay, initialIndex = 0 }) {
  const navigate = useNavigate()
  const loc = useLocation()
  // `/welcome?replay=1` is the Settings preview: it has a close button and changes nothing about
  // what the next registration owes.
  const isReplay = replay ?? new URLSearchParams(loc.search).has('replay')
  const user = useStore(s => s.user)
  const [index, setIndex] = useState(() => Math.min(Math.max(0, Number(initialIndex) || 0), INTRO_SLIDES.length - 1))
  const [dir, setDir] = useState(1)
  const [finishing, setFinishing] = useState(false)
  const touchX = useRef(null)
  const referral = useReferralCode({ autoApply: !isReplay })

  const slide = INTRO_SLIDES[index]
  const last = index === INTRO_SLIDES.length - 1
  const tone = introTone(slide.tone)

  // The tour always opens at the top. The shell restores the previous scroll for a path, and
  // `/welcome` can be the path a rejected session was already sitting on.
  useEffect(() => {
    window.scrollTo(0, 0)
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
    touchX.current = e.touches?.[0] ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
  }
  const onTouchEnd = e => {
    const start = touchX.current
    touchX.current = null
    if (start == null) return
    const dx = (e.changedTouches?.[0]?.clientX ?? start.x) - start.x
    const dy = (e.changedTouches?.[0]?.clientY ?? start.y) - start.y
    if (Math.abs(dx) < 56 || Math.abs(dx) <= Math.abs(dy)) return
    goTo(dx < 0 ? index + 1 : index - 1)
  }

  return (
    <div dir="rtl" data-testid="intro-onboarding" className="relative w-full select-none">
      <div className="mx-auto flex min-h-[calc(100dvh_-_var(--sat)_-_var(--sab)_-_var(--conn)_-_var(--ghost)_-_38px)] w-full max-w-[520px] flex-col lg:max-w-[1040px]">
        <header className="flex items-center justify-between gap-3 pb-3 pt-1">
          <div className="flex items-center gap-2.5">
            <BioPodLogo size={30} />
            <div className="leading-tight">
              <div className="text-[15px] font-black tracking-tight text-[var(--label)]">بیوپاد</div>
              <div className="mt-0.5 text-[10.5px] font-bold text-[var(--label-3)]">
                {isReplay ? 'مرور قابلیت‌ها' : 'راهنمای شروع'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-black/[0.05] bg-white/70 px-2.5 py-1 text-[10.5px] font-extrabold text-[var(--label-2)] backdrop-blur dark:border-white/10 dark:bg-white/[0.06]">
              مرحله {toPersianDigits(index + 1)} از {toPersianDigits(INTRO_SLIDES.length)}
            </span>
            {isReplay && (
              <button
                type="button"
                onClick={() => leave()}
                aria-label="بستن"
                className="rounded-full p-1.5 text-[var(--label-3)] transition-colors hover:bg-black/[0.04] hover:text-[var(--label)] dark:hover:bg-white/10 cursor-pointer"
              >
                <Icon name="xmark" size={16} />
              </button>
            )}
          </div>
        </header>

        <IntroProgress
          count={INTRO_SLIDES.length}
          index={index}
          tone={tone}
          onSelect={next => goTo(next)}
        />
        <p className="mt-2 text-center text-[11px] font-semibold text-[var(--label-3)]" aria-live="polite">
          {slide.eyebrow}
        </p>

        <main
          className="flex flex-1 flex-col pt-4 lg:justify-center lg:py-8"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, x: dir * 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -28 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <IntroSlideContent slide={slide} wide>
                {slide.id === 'referral' && <IntroReferralPanel referral={referral} />}
              </IntroSlideContent>
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="sticky bottom-0 z-20 -mx-[var(--pad)] mt-auto flex items-center gap-2.5 border-t border-slate-900/[0.05] bg-[var(--bg)]/90 px-[var(--pad)] pb-[calc(var(--sab)_+_8px)] pt-2.5 backdrop-blur-xl lg:static lg:mx-0 lg:justify-center lg:border-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:pt-8 lg:backdrop-blur-none dark:border-white/[0.08]">
          {index > 0 ? (
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              className="flex items-center gap-1.5 rounded-2xl border border-black/[0.06] bg-white/70 px-4 py-3.5 text-[12.5px] font-extrabold text-[var(--label)] backdrop-blur transition-all hover:bg-white active:scale-[0.98] dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] cursor-pointer"
            >
              <Icon name="chevronRight" size={14} />
              <span>قبلی</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => leave()}
              className="px-2 py-2 text-[12px] font-bold text-[var(--label-3)] transition-colors hover:text-[var(--label)] cursor-pointer"
            >
              {isReplay ? 'بستن' : 'رد شدن'}
            </button>
          )}

          <button
            type="button"
            onClick={last ? finish : () => goTo(index + 1)}
            disabled={finishing}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--primary-action)] px-5 py-3.5 text-[13.5px] font-black text-[var(--on-primary)] shadow-[0_18px_36px_-18px_rgba(10,9,10,0.6)] transition-all hover:opacity-90 active:scale-[0.985] disabled:opacity-60 lg:max-w-[340px] cursor-pointer"
          >
            <span>
              {last
                ? finishing
                  ? 'در حال ثبت…'
                  : isReplay
                    ? 'پایان و بستن'
                    : 'تأیید و ساخت پروفایل'
                : 'مرحله بعدی'}
            </span>
            {!last && <Icon name="chevronLeft" size={14} />}
          </button>
        </footer>
      </div>
    </div>
  )
}
