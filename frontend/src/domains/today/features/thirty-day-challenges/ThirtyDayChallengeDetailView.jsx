import React, { useState, useRef, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { profileOf } from '@shared/lib/profile/profile-model.js'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { vibrate } from '@app/lib/sound.js'
import { CoachRequestModal } from '@domains/coaching/index.js'
import ChallengeWorkoutSettingsSheet from './ChallengeWorkoutSettingsSheet.jsx'
import { startFlow } from '@app/sheets.jsx'
import { buildChallengeWorkoutEntries } from '@domains/challenges/lib/challenge-workout.js'
import { useChallengeDayPlan } from './useChallengeDayPlan.js'
import { effectiveSubscription } from '@domains/subscription/index.js'
import ChallengeDetailHeader from './ChallengeDetailHeader.jsx'
import ChallengeHeroSection from './ChallengeHeroSection.jsx'
import ChallengeDaySchedule from './ChallengeDaySchedule.jsx'
import ChallengeStatsBar from './ChallengeStatsBar.jsx'
import ChallengeExerciseSections from './ChallengeExerciseSections.jsx'
import ChallengeBottomAction from './ChallengeBottomAction.jsx'

export default function ThirtyDayChallengeDetailView({
  challenge,
  dayNum = 1,
  close,
  onWorkoutStart = close,
}) {
  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const user = useStore(s => s.user)
  const profile = useMemo(() => profileOf(S, user), [S, user])

  // A coach programme can put rest days anywhere in the week, so the calendar must read the same
  // cycle the day generator uses instead of assuming every seventh day is recovery.
  const programRestDays = useMemo(() => {
    const days = Array.isArray(challenge?.program?.days) ? challenge.program.days : []
    if (days.length === 0) return null
    const total = Math.max(1, Number(challenge?.durationDays) || 30)
    const rest = new Set()
    for (let day = 1; day <= total; day += 1) {
      const template = days.length === total ? days[day - 1] : days[(day - 1) % days.length]
      if (template?.rest) rest.add(day)
    }
    return rest
  }, [challenge])

  const {
    selectedDay,
    plan,
    intensity,
    warmupEnabled,
    setWarmupEnabled,
    cooldownEnabled,
    setCooldownEnabled,
    isEditMode,
    setIsEditMode,
    settingsOpen,
    setSettingsOpen,
    stats,
    handleDaySelect,
    handleIntensityChange,
    moveExercise,
    handleSwap,
  } = useChallengeDayPlan({ challenge, dayNum, toast })

  const [isScrolled, setIsScrolled] = useState(false)
  const [purchaseOpen, setPurchaseOpen] = useState(false)

  const containerRef = useRef(null)

  // Track scroll for sticky compact header
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const handleScroll = () => {
      setIsScrolled(el.scrollTop > 120)
    }
    el.addEventListener('scroll', handleScroll, { passive: true })
    return () => el.removeEventListener('scroll', handleScroll)
  }, [])

  // Escape closes the plan, the way any full-screen dialog does on a desktop keyboard.
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') close?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])

  const currentSub = effectiveSubscription(S?.subscription)
  const isPremium = currentSub.tier === 'premium'

  // A coach-sourced card with a price is sold as the coach's own package: the CTA sends a
  // coaching request carrying this challenge, instead of the membership gate below.
  const purchasePrice = challenge?.coachId ? Math.max(0, Number(challenge?.price) || 0) : 0
  const isPaidPackage = purchasePrice > 0
  const purchasePackages = useMemo(() => (
    isPaidPackage
      ? [{
        id: `challenge_${challenge.id}`,
        title: challenge.title,
        price: purchasePrice,
        desc: challenge.subtitle || challenge.categoryLabel || '',
        category: 'online',
      }]
      : []
  ), [challenge?.id, challenge?.title, challenge?.subtitle, challenge?.categoryLabel, purchasePrice, isPaidPackage])
  const purchaseCoach = useMemo(() => (
    isPaidPackage
      ? {
        id: challenge.coachId,
        name: challenge.coachName || 'مربی',
        photoUrl: challenge.coachPhoto || '',
        specialty: challenge.categoryLabel || 'چالش ۳۰ روزه',
      }
      : null
  ), [challenge?.coachId, challenge?.coachName, challenge?.coachPhoto, challenge?.categoryLabel, isPaidPackage])

  // Start workout routine
  const handleStartWorkout = () => {
    if (isPaidPackage) {
      vibrate?.(20)
      setPurchaseOpen(true)
      return
    }
    if (!isPremium) {
      toast('چالش‌های ۳۰ روزه ویژه کاربران پلن پریمیوم است.')
      nav('/settings/subscription')
      close?.()
      return
    }
    if (useStore.getState().S.active) {
      toast('ابتدا جلسهٔ تمرین فعال را تمام کنید.')
      return
    }
    const entries = buildChallengeWorkoutEntries(useStore.getState().S, plan, { warmupEnabled, cooldownEnabled })
    if (!entries.length) {
      toast('برای این روز حرکت معتبری در کاتالوگ پیدا نشد.')
      return
    }
    vibrate?.(40)
    onWorkoutStart?.()
    startFlow(null, () => entries)
  }

  return (
    <motion.div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`برنامه روز ${toPersianDigits(selectedDay)}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
      className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-[var(--bg)] text-[var(--label)] select-none"
      dir="rtl"
    >
      {/* Top Floating / Sticky Navigation Bar */}
      <ChallengeDetailHeader
        isScrolled={isScrolled}
        selectedDay={selectedDay}
        plan={plan}
        setSettingsOpen={setSettingsOpen}
        close={close}
      />

      {/* Main Scrollable Content */}
      <main className="max-w-md mx-auto px-4 pb-32 pt-1">
        {/* Hero Section: Mascot, day title & intensity */}
        <ChallengeHeroSection
          plan={plan}
          challenge={challenge}
          selectedDay={selectedDay}
          intensity={intensity}
          handleIntensityChange={handleIntensityChange}
        />

        {/* 30-Day Horizontal Schedule Selector */}
        <ChallengeDaySchedule
          plan={plan}
          selectedDay={selectedDay}
          handleDaySelect={handleDaySelect}
          durationDays={challenge?.durationDays || 30}
          restDays={programRestDays}
        />

        {/* Dynamic Quick Stats Bar (3 Cards) */}
        <ChallengeStatsBar stats={stats} />

        <ChallengeExerciseSections
          plan={plan}
          isEditMode={isEditMode}
          setIsEditMode={setIsEditMode}
          warmupEnabled={warmupEnabled}
          setWarmupEnabled={setWarmupEnabled}
          cooldownEnabled={cooldownEnabled}
          setCooldownEnabled={setCooldownEnabled}
          moveExercise={moveExercise}
          handleSwap={handleSwap}
        />
      </main>

      {/* Sticky Bottom Action Button */}
      <ChallengeBottomAction
        plan={plan}
        selectedDay={selectedDay}
        handleStartWorkout={handleStartWorkout}
        isPremium={isPremium}
        purchasePrice={purchasePrice}
      />

      {purchaseOpen && purchaseCoach && createPortal(
        <CoachRequestModal
          coach={purchaseCoach}
          packages={purchasePackages}
          initialPackageId={purchasePackages[0]?.id}
          user={user}
          profile={profile}
          update={update}
          toast={toast}
          onClose={() => setPurchaseOpen(false)}
        />,
        document.body
      )}

      {/* Settings Bottom Sheet Modal */}
      <AnimatePresence>
        {settingsOpen && (
          <ChallengeWorkoutSettingsSheet close={() => setSettingsOpen(false)} />
        )}
      </AnimatePresence>
    </motion.div>
  )
}
