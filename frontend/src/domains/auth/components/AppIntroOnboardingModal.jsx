import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import BioPodLogo from '@shared/ui/BioPodLogo.jsx'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { INTRO_SLIDES } from './onboarding/introSlides.jsx'
import IntroSlideContent from './onboarding/IntroSlideContent.jsx'
import IntroProgress from './onboarding/IntroProgress.jsx'
import IntroReferralPanel from './onboarding/IntroReferralPanel.jsx'
import { introTone } from './onboarding/introTones.js'
import { useReferralCode } from './onboarding/useReferralCode.js'
import { markAppIntroSeen } from '../lib/first-run.js'
import OnboardingQuestionnaireView from './OnboardingQuestionnaireView.jsx'

/**
 * The same tour as a sheet. The first run after registration is the page (`/welcome`,
 * IntroOnboardingView); this sheet is the replay from Settings, and it keeps the
 * finish-into-the-questionnaire path for a caller that opens it directly.
 */
export function openAppIntroOnboardingSheet({ isReplay = false, onComplete } = {}) {
  useUI.getState().openSheet(
    close => (
      <AppIntroOnboardingModal
        close={close}
        isReplay={isReplay}
        onComplete={onComplete}
      />
    ),
    { kind: 'center' }
  )
}

export default function AppIntroOnboardingModal({
  close,
  onComplete,
  isReplay = false,
}) {
  const [tabIndex, setTabIndex] = useState(0)
  const [finishing, setFinishing] = useState(false)
  const user = useStore(s => s.user)
  // A replay never sends a code by itself; the field is there if someone wants it.
  const referral = useReferralCode({ autoApply: !isReplay })

  const slide = INTRO_SLIDES[tabIndex]
  const last = tabIndex === INTRO_SLIDES.length - 1
  const tone = introTone(slide.tone)

  const finish = async () => {
    if (finishing) return
    setFinishing(true)
    const accepted = await referral.applyIfNeeded()
    if (accepted) {
      if (!isReplay) markAppIntroSeen(user?.id)
      if (onComplete) {
        onComplete()
      } else {
        close?.()
        if (!isReplay) {
          // Automatically transition into the profile intake questionnaire.
          useUI.getState().openSheet(qClose => (
            <OnboardingQuestionnaireView
              isSheet
              close={qClose}
              onComplete={() => {
                qClose()
                useUI.getState().toast('پروفایل با موفقیت تکمیل شد')
              }}
              onSkip={() => qClose()}
            />
          ))
        }
      }
    }
    setFinishing(false)
  }

  return (
    <div
      className="w-full max-w-lg mx-auto bg-[var(--surface-1)] rounded-[28px] overflow-hidden shadow-2xl border border-black/[0.06] dark:border-white/10 flex flex-col text-right select-none"
      dir="rtl"
      data-testid="app-intro-modal"
    >
      {/* Top Header Bar */}
      <div className="px-5 pt-5 pb-3 flex items-center justify-between border-b border-slate-100 dark:border-white/5">
        <div className="flex items-center gap-2.5">
          <BioPodLogo size={26} />
          <div className="leading-tight">
            <div className="font-black text-[15px] tracking-tight text-[var(--label)]">بیوپاد</div>
            <div className="mt-0.5 text-[10.5px] font-bold text-[var(--label-3)]">
              {isReplay ? 'مرور قابلیت‌ها' : 'راهنمای شروع'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10.5px] font-extrabold px-2.5 py-1 rounded-full bg-black/[0.04] dark:bg-white/10 text-[var(--label-2)]">
            مرحله {toPersianDigits(tabIndex + 1)} از {toPersianDigits(INTRO_SLIDES.length)}
          </span>
          {isReplay && (
            <button
              type="button"
              onClick={close}
              className="p-1.5 rounded-full hover:bg-black/[0.04] dark:hover:bg-white/10 text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
              aria-label="بستن"
            >
              <Icon name="xmark" size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="px-5 pt-3">
        <IntroProgress
          count={INTRO_SLIDES.length}
          index={tabIndex}
          tone={tone}
          onSelect={next => setTabIndex(next)}
        />
      </div>

      {/* Slide Content Area */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between overflow-y-auto max-h-[75vh]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <IntroSlideContent slide={slide} compact>
              {slide.id === 'referral' && <IntroReferralPanel referral={referral} />}
            </IntroSlideContent>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Navigation Controls */}
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-white/5">
          <div className="flex items-center justify-between gap-3">
            {tabIndex > 0 ? (
              <button
                type="button"
                onClick={() => setTabIndex(i => Math.max(0, i - 1))}
                className="px-4 py-3 rounded-2xl border border-black/[0.06] bg-black/[0.03] hover:bg-black/[0.06] dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-[var(--label)] font-extrabold text-[12.5px] transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Icon name="chevronRight" size={14} />
                <span>قبلی</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { if (isReplay) close?.(); else finish() }}
                className="px-2 py-2 text-[12px] font-bold text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
              >
                {isReplay ? 'بستن' : 'رد شدن'}
              </button>
            )}

            <button
              type="button"
              onClick={last ? finish : () => setTabIndex(i => Math.min(INTRO_SLIDES.length - 1, i + 1))}
              disabled={finishing}
              className="flex-1 py-3 px-5 rounded-2xl bg-[var(--primary-action)] text-[var(--on-primary)] font-black text-[13px] shadow-[0_16px_30px_-18px_rgba(10,9,10,0.6)] transition-all hover:opacity-90 active:scale-[0.985] disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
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
          </div>
        </div>
      </div>
    </div>
  )
}
