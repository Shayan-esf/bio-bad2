import React, { useState, useRef, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { vibrate } from '@app/lib/sound.js'
import ChallengeWorkoutSettingsSheet from './ChallengeWorkoutSettingsSheet.jsx'
import { startFlow } from '@app/sheets.jsx'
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
}) {
  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const S = useStore(s => s.S)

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

  const currentSub = effectiveSubscription(S?.subscription)
  const isPremium = currentSub.tier === 'premium'

  // Start workout routine
  const handleStartWorkout = () => {
    if (!isPremium) {
      toast('چالش‌های ۳۰ روزه ویژه کاربران پلن پریمیوم است.')
      nav('/settings/subscription')
      close?.()
      return
    }
    vibrate?.(40)
    toast(`شروع جلسه روز ${toPersianDigits(selectedDay)} چالش «${plan.challengeTitle}»`)
    if (typeof startFlow === 'function') {
      try {
        startFlow(null) // start freestyle or custom flow
      } catch {
        nav('/workout')
      }
    } else {
      nav('/workout')
    }
    close?.()
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] overflow-y-auto bg-[#F4F4F6] dark:bg-black text-[var(--label)] select-none"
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
      <main className="max-w-md mx-auto px-4 pb-28 pt-1">
        {/* Hero Section: Mascot & Day Titles */}
        <ChallengeHeroSection
          plan={plan}
          selectedDay={selectedDay}
          intensity={intensity}
          handleIntensityChange={handleIntensityChange}
        />

        {/* 30-Day Horizontal Schedule Selector */}
        <ChallengeDaySchedule
          plan={plan}
          selectedDay={selectedDay}
          handleDaySelect={handleDaySelect}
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
      />

      {/* Settings Bottom Sheet Modal */}
      <AnimatePresence>
        {settingsOpen && (
          <ChallengeWorkoutSettingsSheet close={() => setSettingsOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}