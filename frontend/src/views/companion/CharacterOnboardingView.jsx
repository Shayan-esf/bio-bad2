import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import OnboardingProgressBar from './OnboardingProgressBar.jsx'
import { CompanionVisual, useCompanion } from '@domains/companion/index.js'
import { useStore } from '@store/core/useStore.js'
import { beep } from '@app/lib/sound.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import {
  totalStepsFor,
  isSplashStep as isSplashStepFor,
  characterPoseFor,
  visualSizeFor,
  nextStepAfter,
  prevStepBefore,
} from '@domains/companion/lib/onboarding-steps.js'
import { useOnboardingBridge } from './hooks/useOnboardingBridge.js'
import OnboardingSteps from './onboarding/OnboardingSteps.jsx'
import OnboardingControls from './onboarding/OnboardingControls.jsx'

export default function CharacterOnboardingView() {
  const navigate = useNavigate()
  const user = useStore(s => s.user)

  // Character onboarding experimental: admin/dev access only
  useEffect(() => {
    if (!user?.admin && !isLocalhost()) {
      navigate('/today', { replace: true })
    }
  }, [user?.admin, navigate])

  const companion = useCompanion()
  const {
    name,
    colorKey,
    age,
    gender,
    occupation,
    workoutDuration,
    voiceEnabled,
    palette,
    setAge,
    setGender,
    setMaternalStatus,
    setGoal,
    setOccupation,
    setWorkoutDuration,
    setVoiceEnabled,
  } = companion

  const { handleFinishOnboarding } = useOnboardingBridge(companion)

  // Step order (1 → 56) is documented in @domains/companion/lib/onboarding-steps.js.
  const totalSteps = totalStepsFor(gender)
  const [step, setStep] = useState(() => {
    const q = parseInt(new URLSearchParams(window.location.search).get('step'), 10)
    if (!Number.isFinite(q) || q < 1) return 1
    return Math.min(q, 56)
  })

  const headerTitle = useMemo(() => {
    return `${name || 'همراه'} · روز اول`
  }, [name])

  // Guarantee onboarding character always defaults to canonical blue before color theme step
  const activeColorKey = useMemo(() => {
    return step >= 50 ? colorKey : 'blue'
  }, [step, colorKey])

  const characterPose = useMemo(() => characterPoseFor(step, occupation), [step, occupation])

  const isSplashStep = isSplashStepFor(step)

  const visualSize = useMemo(() => visualSizeFor(step), [step])

  const handleNext = () => {
    const next = nextStepAfter(step, gender)
    if (next === null) handleFinishOnboarding()
    else if (next !== step) setStep(next)
  }

  const handleBack = () => {
    const prev = prevStepBefore(step, gender)
    if (prev === null) navigate(-1)
    else setStep(prev)
  }

  const handleSelectGender = (val) => {
    setGender(val)
    setTimeout(() => {
      if (val === 'female') {
        setStep(6)
      } else {
        setStep(7)
      }
    }, 450)
  }

  const handleSelectStatus = (val) => {
    setMaternalStatus(val)
    setStep(7)
  }

  const handleSelectGoal = (val) => {
    setGoal(val)
    setStep(8)
  }

  const handleToggleVoice = () => {
    const next = !voiceEnabled
    setVoiceEnabled(next)
    if (next) {
      try {
        beep(true, 880, 0.08, 0)
        beep(true, 1320, 0.1, 0.08)
      } catch (e) {
        /* audio blocked or silent mode */
      }
    }
  }

  const handleSelectOccupation = (val) => {
    setOccupation(val)
    setStep(49)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between bg-white dark:bg-[#0c0d14] text-gray-900 dark:text-gray-100 select-none overflow-y-auto overflow-x-hidden pt-[env(safe-area-inset-top,0px)] pb-[max(1rem,env(safe-area-inset-bottom,0px))]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Top Bar & Step Progress */}
      <OnboardingProgressBar
        step={step}
        totalSteps={totalSteps}
        title={headerTitle}
        voiceEnabled={voiceEnabled}
        onToggleVoice={handleToggleVoice}
        onBack={handleBack}
        canGoBack={true}
      />

      {/* 2. Central Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-2 max-w-md mx-auto w-full">
        {/* Companion Visual (Hidden on custom visual steps) */}
        {!isSplashStep && (
          <div className="relative flex items-center justify-center my-1">
            <CompanionVisual
              name={name}
              colorKey={activeColorKey}
              gender={gender}
              occupation={occupation}
              size={visualSize}
              pose={characterPose}
              interactive={true}
              prefer3D={true}
            />
          </div>
        )}

        {/* Wizard Steps */}
        <div className="w-full flex flex-col items-center justify-center min-h-[190px]">
          <OnboardingSteps
            step={step}
            companion={companion}
            palette={palette}
            onNext={handleNext}
            onSelectGender={handleSelectGender}
            onSelectStatus={handleSelectStatus}
            onSelectGoal={handleSelectGoal}
            onSelectOccupation={handleSelectOccupation}
            onFinish={handleFinishOnboarding}
          />
        </div>
      </div>

      {/* 3. Bottom Controls */}
      <OnboardingControls
        step={step}
        age={age}
        workoutDuration={workoutDuration}
        voiceEnabled={voiceEnabled}
        palette={palette}
        name={name}
        onNext={handleNext}
        onAgeChange={setAge}
        onDurationChange={setWorkoutDuration}
      />
    </div>
  )
}
