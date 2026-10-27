import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import OnboardingProgressBar from './OnboardingProgressBar.jsx'
import StepNaming from './StepNaming.jsx'
import StepGreetingSplash from './StepGreetingSplash.jsx'
import StepAge from './StepAge.jsx'
import StepAgeInsight from './StepAgeInsight.jsx'
import StepGender from './StepGender.jsx'
import StepPregnancy from './StepPregnancy.jsx'
import StepGoal from './StepGoal.jsx'
import StepGoalReaction from './StepGoalReaction.jsx'
import StepFeelings from './StepFeelings.jsx'
import StepFeelingsReaction from './StepFeelingsReaction.jsx'
import StepObstacles from './StepObstacles.jsx'
import StepObstaclesReaction from './StepObstaclesReaction.jsx'
import StepCoachIntro from './StepCoachIntro.jsx'
import StepPhilosophyChoice from './StepPhilosophyChoice.jsx'
import StepCategoryIntro from './StepCategoryIntro.jsx'
import StepOccupation from './StepOccupation.jsx'
import StepOccupationReaction, { OCCUPATION_REACTIONS } from './StepOccupationReaction.jsx'
import StepColorTheme from './StepColorTheme.jsx'
import StepPersonality from './StepPersonality.jsx'
import StepCompletion from './StepCompletion.jsx'
import CompanionVisual from '../../components/CompanionVisual.jsx'
import { useCompanion } from '../../hooks/useCompanion.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function CharacterOnboardingView() {
  const navigate = useNavigate()
  const {
    name,
    colorKey,
    personality,
    age,
    gender,
    maternalStatus,
    goal,
    feelings,
    obstacles,
    philosophyPriority,
    occupation,
    voiceEnabled,
    setName,
    setColorKey,
    setPersonality,
    setAge,
    setGender,
    setMaternalStatus,
    setGoal,
    setFeelings,
    setObstacles,
    setPhilosophyPriority,
    setOccupation,
    setVoiceEnabled,
    completeOnboarding,
    palette,
  } = useCompanion()

  // 1: Naming
  // 2: Greeting Splash
  // 3: Age
  // 4: Age Insight
  // 5: Gender
  // 6: Pregnancy (conditional for female)
  // 7: Goal
  // 8: Goal Reaction
  // 9: Feelings
  // 10: Feelings Reaction
  // 11: Obstacles
  // 12: Obstacles Reaction
  // 13: Coach Gordol Intro ("من گردولم. همراه مسیرت.")
  // 14: Philosophy Choice ("اول سفره‌ات. بعد، بدنت." vs "اول بدنت. بعد، سفره‌ات.")
  // 15: Category Intro ("برای بدنت / تمرین. قدرت، با ریتم تو.")
  // 16: Occupation ("کارت چیه؟")
  // 17: Occupation Reaction ("هم درس، هم تمرین." + tailored states)
  // 18: Color Theme
  // 19: Personality
  // 20: Completion
  const [step, setStep] = useState(1)
  const totalSteps = gender === 'female' ? 20 : 19

  const headerTitle = useMemo(() => {
    return `${name || 'گردولک'} · روز اول`
  }, [name])

  const characterPose = useMemo(() => {
    if (step === 1) return 'holding_card'
    if (step === 3 || step === 4) return 'shy_thinking'
    if (step === 9) return 'holding_heart'
    if (step === 11) return 'shadow_monster'
    if (step === 13) return 'coach_kneeling'
    if (step === 14) return 'coach_meditation'
    if (step === 16) return 'thinking_bubble'
    if (step === 17) {
      return occupation === 'student'
        ? 'wearing_glasses'
        : OCCUPATION_REACTIONS[occupation]?.pose || 'standing'
    }
    if (step === 20) return 'holding_card'
    return 'standing'
  }, [step, occupation])

  const isSplashStep = step === 2 || step === 10 || step === 12 || step === 15

  const visualSize = useMemo(() => {
    if (step === 13) return 315
    if (step === 14) return 305
    if (step === 11) return 290
    if (step === 16 || step === 17) return 280
    if (step === 3 || step === 4) return 260
    return 275
  }, [step])

  const handleNext = () => {
    if (step === 5 && gender === 'male') {
      // Skip pregnancy for male
      setStep(7)
      return
    }
    if (step < 20) {
      setStep((s) => s + 1)
    } else {
      completeOnboarding()
      navigate('/settings')
    }
  }

  const handleBack = () => {
    if (step === 7 && gender === 'male') {
      setStep(5)
      return
    }
    if (step > 1) {
      setStep((s) => s - 1)
    } else {
      navigate(-1)
    }
  }

  const handleSelectGender = (val) => {
    setGender(val)
    if (val === 'female') {
      setStep(6)
    } else {
      setStep(7)
    }
  }

  const handleSelectStatus = (val) => {
    setMaternalStatus(val)
    setStep(7)
  }

  const handleSelectGoal = (val) => {
    setGoal(val)
    setStep(8)
  }

  const handleSelectOccupation = (val) => {
    setOccupation(val)
    setStep(17)
  }

  return (
    <div
      className="min-h-screen w-full flex flex-col justify-between bg-white dark:bg-[#0c0d14] text-gray-900 dark:text-gray-100 select-none overflow-x-hidden"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Top Bar & Step Progress */}
      <OnboardingProgressBar
        step={step}
        totalSteps={totalSteps}
        title={headerTitle}
        voiceEnabled={voiceEnabled}
        onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
        onBack={handleBack}
        canGoBack={true}
      />

      {/* 2. Central Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-2 max-w-md mx-auto w-full">
        {/* Companion Visual (Hidden on minimalist text splash steps 2, 10, 12, 15) */}
        {!isSplashStep && (
          <div className="relative flex items-center justify-center my-1">
            <CompanionVisual
              name={name}
              colorKey={colorKey}
              size={visualSize}
              pose={characterPose}
              interactive={true}
              prefer3D={true}
            />
          </div>
        )}

        {/* Wizard Steps */}
        <div className="w-full flex flex-col items-center justify-center min-h-[190px]">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <StepNaming
                key="step-naming"
                name={name}
                onNameChange={setName}
              />
            )}

            {step === 2 && (
              <StepGreetingSplash
                key="step-greeting"
                name={name}
                onNext={handleNext}
              />
            )}

            {step === 3 && (
              <StepAge
                key="step-age"
                age={age}
                onAgeChange={setAge}
                palette={palette}
              />
            )}

            {step === 4 && (
              <StepAgeInsight
                key="step-age-insight"
                age={age}
                name={name}
                palette={palette}
              />
            )}

            {step === 5 && (
              <StepGender
                key="step-gender"
                gender={gender}
                onSelectGender={handleSelectGender}
                palette={palette}
              />
            )}

            {step === 6 && (
              <StepPregnancy
                key="step-pregnancy"
                maternalStatus={maternalStatus}
                onSelectStatus={handleSelectStatus}
                palette={palette}
              />
            )}

            {step === 7 && (
              <StepGoal
                key="step-goal"
                goal={goal}
                onSelectGoal={handleSelectGoal}
                palette={palette}
              />
            )}

            {step === 8 && (
              <StepGoalReaction
                key="step-goal-reaction"
                goal={goal}
                onNext={handleNext}
              />
            )}

            {step === 9 && (
              <StepFeelings
                key="step-feelings"
                feelings={feelings}
                onFeelingsChange={setFeelings}
                palette={palette}
              />
            )}

            {step === 10 && (
              <StepFeelingsReaction
                key="step-feelings-reaction"
                feelings={feelings}
                onNext={handleNext}
              />
            )}

            {step === 11 && (
              <StepObstacles
                key="step-obstacles"
                obstacles={obstacles}
                onObstaclesChange={setObstacles}
                palette={palette}
              />
            )}

            {step === 12 && (
              <StepObstaclesReaction
                key="step-obstacles-reaction"
                obstacles={obstacles}
                name={name}
                onNext={handleNext}
              />
            )}

            {step === 13 && (
              <StepCoachIntro
                key="step-coach-intro"
                name={name}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 14 && (
              <StepPhilosophyChoice
                key="step-philosophy"
                priority={philosophyPriority}
                onSelectPriority={setPhilosophyPriority}
                palette={palette}
              />
            )}

            {step === 15 && (
              <StepCategoryIntro
                key="step-cat-intro"
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 16 && (
              <StepOccupation
                key="step-occupation"
                occupation={occupation}
                onSelectOccupation={handleSelectOccupation}
                palette={palette}
              />
            )}

            {step === 17 && (
              <StepOccupationReaction
                key="step-occ-reaction"
                occupation={occupation}
                onNext={handleNext}
              />
            )}

            {step === 18 && (
              <StepColorTheme
                key="step-color"
                name={name}
                colorKey={colorKey}
                onColorChange={setColorKey}
              />
            )}

            {step === 19 && (
              <StepPersonality
                key="step-personality"
                name={name}
                personality={personality}
                onPersonalityChange={setPersonality}
              />
            )}

            {step === 20 && (
              <StepCompletion
                key="step-completion"
                name={name}
                colorKey={colorKey}
                personality={personality}
                voiceEnabled={voiceEnabled}
                onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 3. Bottom Controls */}
      <div className="w-full max-w-md mx-auto p-4 pb-8 sm:pb-6">
        {step === 3 ? (
          /* Step 3: Age Bottom Bar: [-] [ادامه] [+] */
          <div className="flex items-center justify-between gap-3 w-full">
            <button
              type="button"
              onClick={() => setAge(Math.max(14, (age || 36) - 1))}
              className="w-13 h-13 rounded-full flex items-center justify-center bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 text-gray-800 dark:text-white transition-all cursor-pointer shadow-xs active:scale-95"
              aria-label="کاهش سن"
            >
              <Icon name="minus" size={20} />
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleNext}
              className="flex-1 py-4 px-6 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
              style={{ backgroundColor: palette.primary }}
            >
              <span>ادامه</span>
            </motion.button>

            <button
              type="button"
              onClick={() => setAge(Math.min(80, (age || 36) + 1))}
              className="w-13 h-13 rounded-full flex items-center justify-center bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 text-gray-800 dark:text-white transition-all cursor-pointer shadow-xs active:scale-95"
              aria-label="افزایش سن"
            >
              <Icon name="plus" size={20} />
            </button>
          </div>
        ) : step === 5 || step === 6 || step === 7 || step === 16 ? (
          /* Selection steps have direct pill buttons, but provide fallback continue button */
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleNext}
            className="w-full py-4 px-6 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
            style={{ backgroundColor: palette.primary }}
          >
            <span>ادامه</span>
          </motion.button>
        ) : step === 13 ? (
          /* Step 13: "بزن بریم" button matching Image 12 */
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleNext}
            className="w-full py-4 px-6 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
            style={{ backgroundColor: palette.primary }}
          >
            <span>بزن بریم</span>
          </motion.button>
        ) : (
          /* Default Single Continue Button */
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleNext}
            className="w-full py-4 px-6 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
            style={{ backgroundColor: palette.primary }}
          >
            <span>
              {step === 20
                ? `شروع همراهی با ${name}`
                : step === 18 || step === 19
                ? 'مرحله بعد'
                : 'ادامه'}
            </span>
          </motion.button>
        )}
      </div>
    </div>
  )
}
