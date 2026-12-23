import React, { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import SubscriptionGem from './SubscriptionGem.jsx'
import { ComprehensiveBodyAnalysisSheet } from '../../weight/index.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { grantWelcomeTrial } from '../lib/subscription.js'
import { CHANGELOG_SHOWN_AT_KEY } from '@shared/ui/ChangelogModal.jsx'
import { isAppIntroPending } from '@domains/auth/lib/first-run.js'

export const WELCOME_MODAL_SEEN_KEY = 'biopod_welcome_modal_seen'
// A signed-in account is offered the gift after it has had a look around — a little time in the
// app and a few screens, or a while on one — rather than the moment it signs in. Someone who
// just arrived is reading the app, not shopping.
export const OFFER_MIN_DWELL_MS = 5 * 60 * 1000
export const OFFER_IDLE_DWELL_MS = 10 * 60 * 1000
export const OFFER_MIN_ROUTES = 3
// Ten quiet minutes after the changelog popup: two full-screen overlays in a row are the spam
// this offer is meant not to be.
const CHANGELOG_QUIET_MS = 10 * 60 * 1000
const BUSY_ROUTE = /^\/(workout|admin|coach|welcome|onboarding|companion\/onboarding|character-onboarding)(?:\/|$)/

export default function WelcomeSubscriptionModal({ forceOpen = false, onClose }) {
  const trialClaimed = useStore(s => !!s.S?.subscription?.trialGrantedAt)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const loc = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const [step, setStep] = useState(1) // 1 | 2
  const [offered, setOffered] = useState(false)
  // Count only time spent in the usable app, after the first-run flow has finished.
  const browse = useRef({ elapsed: 0, last: Date.now(), routes: new Set(), lastInteraction: 0 })

  useEffect(() => {
    browse.current = { elapsed: 0, last: Date.now(), routes: new Set(), lastInteraction: 0 }
    setOffered(false)
  }, [user?.id])

  useEffect(() => {
    const recordInteraction = () => { browse.current.lastInteraction = Date.now() }
    window.addEventListener('pointerdown', recordInteraction)
    window.addEventListener('keydown', recordInteraction)
    return () => {
      window.removeEventListener('pointerdown', recordInteraction)
      window.removeEventListener('keydown', recordInteraction)
    }
  }, [])

  useEffect(() => {
    if (forceOpen) {
      setIsOpen(true)
      return
    }
    if (!user || trialClaimed || offered || BUSY_ROUTE.test(loc.pathname)) return
    try {
      if (localStorage.getItem(WELCOME_MODAL_SEEN_KEY) === 'true') return
    } catch {}

    const offerWhenReady = () => {
      const now = Date.now()
      const state = browse.current
      const delta = Math.min(now - state.last, 2000)
      state.last = now
      const live = useStore.getState()
      const ui = useUI.getState()
      const editing = document.activeElement?.matches?.('input, textarea, select, [contenteditable="true"]')
      const blocked = BUSY_ROUTE.test(loc.pathname) || isAppIntroPending(user.id) || live.S?.active ||
        live.needsMobileOnboarding || ui.sheets?.length || editing || document.visibilityState === 'hidden'
      if (blocked) return
      state.elapsed += delta
      state.routes.add(loc.pathname)
      if (state.elapsed < OFFER_MIN_DWELL_MS ||
          (state.routes.size < OFFER_MIN_ROUTES && state.elapsed < OFFER_IDLE_DWELL_MS)) return
      // Do not interrupt someone who left the app open without interacting.
      if (!state.lastInteraction || now - state.lastInteraction > 60000) return
      try {
        const shown = Number(localStorage.getItem(CHANGELOG_SHOWN_AT_KEY))
        if (shown && now - shown < CHANGELOG_QUIET_MS) return
      } catch {}
      setOffered(true)
      setIsOpen(true)
    }

    let timer = null
    const startTimer = () => {
      if (timer || document.visibilityState === 'hidden') return
      browse.current.last = Date.now()
      timer = setInterval(offerWhenReady, 2000)
    }
    const stopTimer = () => {
      if (!timer) return
      clearInterval(timer)
      timer = null
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') stopTimer()
      else startTimer()
    }

    startTimer()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stopTimer()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [forceOpen, user, trialClaimed, offered, loc.pathname])

  const markSeen = () => {
    try {
      localStorage.setItem(WELCOME_MODAL_SEEN_KEY, 'true')
    } catch {}
  }

  // The only place the trial is written: someone pressed the offer's button. A dismiss writes
  // nothing at all, so the gift is still there the next time the app opens.
  const claimTrial = () => {
    if (useStore.getState().S?.subscription?.trialGrantedAt) return
    let granted = false
    update(draft => {
      if (!draft.subscription) draft.subscription = {}
      const updated = grantWelcomeTrial(draft.subscription, draft.profile)
      granted = !draft.subscription.trialGrantedAt && !!updated.trialGrantedAt
      Object.assign(draft.subscription, updated)
    })
    if (granted) toast('۱۰ روز اشتراک پلاس فعال شد')
  }

  // Dismissing without choosing activates nothing; the offer is still waiting next launch.
  const handleDismiss = () => {
    setIsOpen(false)
    if (onClose) onClose()
  }

  const handleAcceptAndClose = () => {
    claimTrial()
    markSeen()
    setIsOpen(false)
    if (onClose) onClose()
  }

  const handleGoToStep2 = () => {
    claimTrial()
    markSeen()
    setStep(2)
  }

  const handleStartProfileCompletion = () => {
    markSeen()
    setIsOpen(false)
    if (onClose) onClose()
    // Open 18-step comprehensive body analysis sheet
    useUI.getState().openSheet(closeSheet => (
      <ComprehensiveBodyAnalysisSheet
        S={useStore.getState().S}
        update={update}
        toast={toast}
        close={closeSheet}
        isFa={true}
      />
    ))
  }

  if (!isOpen) return null

  const modalContent = (
    <div
      dir="rtl"
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn"
      style={{ fontFamily: '"IRANYekanXFaNum", "IRANYekanX", sans-serif' }}
    >
      <div
        className="fixed inset-0"
        onClick={handleDismiss}
        aria-hidden="true"
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={`step-${step}`}
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: -16 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative w-full max-w-md bg-[var(--surface)] text-[var(--label)] rounded-3xl p-6 shadow-2xl border border-black/10 dark:border-white/10 overflow-hidden z-10"
          style={{
            background: 'linear-gradient(180deg, var(--surface) 0%, var(--surface-2) 100%)',
          }}
        >
          {/* Top Subtle Close Button */}
          <button
            type="button"
            onClick={handleDismiss}
            className="absolute top-4 left-4 w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 flex items-center justify-center text-[var(--label-2)] transition-colors cursor-pointer"
            aria-label="بستن"
          >
            <Icon name="xmark" style={{ fontSize: 16 }} />
          </button>

          {step === 1 ? (
            /* ================= STEP 1 ================= */
            <div className="flex flex-col items-center text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-600 dark:text-sky-400 text-xs font-black mb-3">
                <Icon name="sparkles" style={{ fontSize: 12 }} />
                <span>هدیه خوش‌آمدگویی بیوپاد</span>
              </div>

              {/* 3D Animated Subscription Gem */}
              <div className="my-2 relative flex items-center justify-center">
                <div className="absolute inset-0 bg-sky-500/20 blur-2xl rounded-full scale-125 pointer-events-none" />
                <SubscriptionGem
                  tier="plus"
                  color="#0284c7"
                  size={120}
                  interactive={true}
                  autoRotate={true}
                />
              </div>

              {/* Main Headline */}
              <h2 className="text-xl font-black text-[var(--label)] mt-2">
                هدیه ۱۰ روز اشتراک رایگان پلاس
              </h2>

              <p className="text-sm text-[var(--label-2)] mt-2 leading-relaxed px-2 font-medium">
                به جمع ورزشکاران بیوپاد خوش آمدید. با فعال‌سازی این هدیه، پلن <strong className="text-sky-500 font-black">پلاس</strong> شامل هوش مصنوعی ورزشی، آنالیز اختصاصی عضلات و تحلیل تمرین، ۱۰ روز رایگان در اختیار شماست.
              </p>

              {/* Special Offer Box */}
              <div className="w-full mt-4 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/15 to-amber-500/10 border border-amber-500/30 text-start flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 text-lg">
                  <IllustratedIcon name="subscriptionGift" size={25} />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-black text-amber-700 dark:text-amber-300">
                    فرصت هدیه: دریافت ۲۰ روز اشتراک بیشتر
                  </div>
                  <div className="text-[11.5px] text-[var(--label-2)] font-medium mt-0.5">
                    در مجموع ۳۰ روز اشتراک کامل بیوپاد پلاس با تکمیل پروفایل
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="w-full mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={handleGoToStep2}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-black text-sm shadow-lg shadow-sky-500/25 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>دریافت ۲۰ روز هدیه بیشتر</span>
                  <Icon name="arrowLeft" style={{ fontSize: 14 }} />
                </button>

                <button
                  type="button"
                  onClick={handleAcceptAndClose}
                  className="w-full py-2.5 px-4 text-xs font-bold text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
                >
                  فعال‌سازی همین حالا و شروع با ۱۰ روز رایگان
                </button>
              </div>
            </div>
          ) : (
            /* ================= STEP 2 ================= */
            <div className="flex flex-col items-center text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-black mb-3">
                <Icon name="checkCircle" style={{ fontSize: 12 }} />
                <span>گام دوم · ارتقا به ۳۰ روز رایگان</span>
              </div>

              {/* 3D Animated Gem with golden energy */}
              <div className="my-1 relative flex items-center justify-center">
                <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-full scale-125 pointer-events-none" />
                <SubscriptionGem
                  tier="plus"
                  color="#10b981"
                  size={110}
                  interactive={true}
                  autoRotate={true}
                />
              </div>

              {/* Step 2 Headline */}
              <h2 className="text-xl font-black text-[var(--label)] mt-2">
                تکمیل پروفایل و دریافت هدیه ۳۰ روزه
              </h2>

              <p className="text-xs text-[var(--label-2)] mt-1.5 leading-relaxed px-1 font-medium">
                با تکمیل مشخصات و آنالیز ۱۷ مرحله‌ای، تمام سرویس‌ها و هوش مصنوعی برای شما باز شده و <strong className="text-emerald-600 dark:text-emerald-400 font-black">۲۰ روز اشتراک رایگان دیگر</strong> هدیه می‌گیرید:
              </p>

              {/* Perks List */}
              <div className="w-full mt-3.5 space-y-2 text-start">
                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 text-xs font-black">
                    <Icon name="check" className="text-[12px]" />
                  </div>
                  <span className="text-[12px] font-bold text-[var(--label)]">
                    باز شدن کامل تمام سرویس‌ها و هوش مصنوعی ورزشی
                  </span>
                </div>

                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 text-xs font-black">
                    <Icon name="check" className="text-[12px]" />
                  </div>
                  <span className="text-[12px] font-bold text-[var(--label)]">
                    محاسبه دقیق متابولیسم BMR، کالری TDEE و عضلات هدف
                  </span>
                </div>

                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 text-xs font-black">
                    <IllustratedIcon name="subscriptionGift" size={19} />
                  </div>
                  <span className="text-[12px] font-black text-emerald-700 dark:text-emerald-300">
                    افزودن ۲۰ روز اشتراک بیشتر (مجموعاً ۳۰ روز رایگان)
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="w-full mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={handleStartProfileCompletion}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-sm shadow-lg shadow-emerald-500/25 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Icon name="user" style={{ fontSize: 15 }} />
                  <span>تکمیل پروفایل و دریافت ۲۰ روز هدیه</span>
                </button>

                <button
                  type="button"
                  onClick={handleDismiss}
                  className="w-full py-2.5 px-4 text-xs font-bold text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
                >
                  فعلاً با ۱۰ روز ادامه می‌دم
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null
}
