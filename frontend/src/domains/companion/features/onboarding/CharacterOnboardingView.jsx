import { useState, useMemo, useEffect } from 'react'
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
import StepInjury from './StepInjury.jsx'
import StepInjuryReaction from './StepInjuryReaction.jsx'
import StepCategoryIntro from './StepCategoryIntro.jsx'
import StepPreviousJourney from './StepPreviousJourney.jsx'
import StepExperience from './StepExperience.jsx'
import StepIntensity from './StepIntensity.jsx'
import StepWorkoutDays from './StepWorkoutDays.jsx'
import StepWorkoutDuration from './StepWorkoutDuration.jsx'
import StepWorkoutDurationInsight from './StepWorkoutDurationInsight.jsx'
import StepTargetMuscles from './StepTargetMuscles.jsx'
import StepMindsetStatements from './StepMindsetStatements.jsx'
import StepDailyMeals from './StepDailyMeals.jsx'
import StepFoodAllergies from './StepFoodAllergies.jsx'
import StepDietStyle from './StepDietStyle.jsx'
import StepMetricsSplash from './StepMetricsSplash.jsx'
import StepHeight from './StepHeight.jsx'
import StepWeight from './StepWeight.jsx'
import StepWaist from './StepWaist.jsx'
import StepWrist from './StepWrist.jsx'
import StepBodyType from './StepBodyType.jsx'
import StepBodyTypeReaction from './StepBodyTypeReaction.jsx'
import StepBellyType from './StepBellyType.jsx'
import StepBodySummaryInsight from './StepBodySummaryInsight.jsx'
import StepBodyCompositionJar from './StepBodyCompositionJar.jsx'
import StepTargetPhysique from './StepTargetPhysique.jsx'
import StepTargetPhysiqueReaction from './StepTargetPhysiqueReaction.jsx'
import StepTargetWeight from './StepTargetWeight.jsx'
import StepFaceTransformationInsight from './StepFaceTransformationInsight.jsx'
import StepLastIdealBody from './StepLastIdealBody.jsx'
import StepDailyActivity from './StepDailyActivity.jsx'
import StepPaceSpeed from './StepPaceSpeed.jsx'
import StepTargetMilestoneReaction from './StepTargetMilestoneReaction.jsx'
import StepTargetReward from './StepTargetReward.jsx'
import StepAvatarCustomization from './StepAvatarCustomization.jsx'
import StepOccupation from './StepOccupation.jsx'
import StepOccupationReaction, { OCCUPATION_REACTIONS } from './StepOccupationReaction.jsx'
import StepColorTheme from './StepColorTheme.jsx'
import StepPersonality from './StepPersonality.jsx'
import StepCompletion from './StepCompletion.jsx'
import StepPlanGenerating from './StepPlanGenerating.jsx'
import StepPlanOverview from './StepPlanOverview.jsx'
import StepCommitmentEnergy from './StepCommitmentEnergy.jsx'
import StepCommitmentImpress from './StepCommitmentImpress.jsx'
import StepCommitmentHealthy from './StepCommitmentHealthy.jsx'
import StepGraduationFinal from './StepGraduationFinal.jsx'
import CompanionVisual from '../../components/CompanionVisual.jsx'
import { useCompanion } from '../../hooks/useCompanion.js'
import { useCompanionStore } from '../../store/companion-store.js'
import Icon from '../../../../components/ui/Icon.jsx'
import { beep } from '../../../../lib/app/sound.js'
import { readHealthProfile, readWorkoutHistory } from '../../../../lib/app/health-provider.js'
import { inferDeviceEnvironment } from '../../../../lib/app/device-environment.js'
import { useStore } from '../../../../store/core/useStore.js'
import { syncProfileFields } from '../../../../lib/profile/profile-sync.js'
import { profileOf } from '../../../../lib/profile/profile-model.js'
import { isLocalhost } from '../../../../lib/app/dev-auth.js'

export default function CharacterOnboardingView() {
  const navigate = useNavigate()
  const user = useStore(s => s.user)

  // Character onboarding experimental: admin/dev access only
  useEffect(() => {
    if (!user?.admin && !isLocalhost()) {
      navigate('/today', { replace: true })
    }
  }, [user?.admin, navigate])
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
    workoutDays,
    targetMuscles,
    fitnessLevel,
    previousJourney,
    injuries,
    workoutIntensity,
    workoutDuration,
    mindsetStatements,
    dailyMeals,
    allergies,
    dietPreference,
    height,
    weight,
    waist,
    wrist,
    bodyType,
    bellyType,
    targetBodyType,
    targetWeight,
    lastIdealBodyTime,
    dailyActivityLevel,
    weightLossPace,
    targetReward,
    avatarCustomization,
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
    setWorkoutDays,
    setTargetMuscles,
    setFitnessLevel,
    setPreviousJourney,
    setInjuries,
    setWorkoutIntensity,
    setWorkoutDuration,
    setMindsetStatements,
    setDailyMeals,
    setAllergies,
    setDietPreference,
    setHeight,
    setWeight,
    setWaist,
    setWrist,
    setBodyType,
    setBellyType,
    setTargetBodyType,
    setTargetWeight,
    setLastIdealBodyTime,
    setDailyActivityLevel,
    setWeightLossPace,
    setTargetReward,
    setAvatarCustomization,
    setOccupation,
    setVoiceEnabled,
    completeOnboarding,
    palette,
  } = useCompanion()

  // Pre-seed from existing profile if available
  useEffect(() => {
    try {
      const sProfile = profileOf(useStore.getState().S, useStore.getState().user)
      if (sProfile.weightKg && !weight) setWeight(Number(sProfile.weightKg))
      if (sProfile.heightCm && !height) setHeight(Number(sProfile.heightCm))
      if (sProfile.gender && !gender) setGender(sProfile.gender)
      if (sProfile.age && !age) setAge(Number(sProfile.age))
      if (sProfile.goal && !goal) setGoal(sProfile.goal)
      if (sProfile.occupation && !occupation) setOccupation(sProfile.occupation)
    } catch {}
  }, [])

  const handleFinishOnboarding = () => {
    completeOnboarding()
    try {
      const c = useCompanionStore.getState()
      const update = useStore.getState().update
      syncProfileFields({
        mascotName: c.name,
        mascotColor: c.colorKey,
        gender: c.gender,
        age: c.age,
        heightCm: c.height,
        weightKg: c.weight,
        waistCm: c.waist,
        wristCm: c.wrist,
        targetWeightKg: c.targetWeight,
        weightLossPace: c.weightLossPace,
        goal: c.goal,
        occupation: c.occupation,
        dailyActivityLevel: c.dailyActivityLevel,
        workoutDaysPerWeek: c.workoutDays,
        sessionDurationMinutes: c.workoutDuration,
        fitnessLevel: c.fitnessLevel,
        previousJourney: c.previousJourney,
        workoutIntensity: c.workoutIntensity,
        injuries: c.injuries,
        focusMuscles: c.targetMuscles,
        dietaryStyle: c.dietPreference,
        allergies: c.allergies,
        dailyMeals: c.dailyMeals,
      }, update)
    } catch (err) {
      console.error('Failed syncing onboarding data to profile', err)
    }
    navigate('/settings')
  }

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
  // 13: Coach Intro ("من مربی هوشمند تو هستم.")
  // 14: Philosophy Choice ("اول سفره‌ات. بعد، بدنت." vs "اول بدنت. بعد، سفره‌ات.")
  // 15: Injury ("سلامت اول" - "اخیراً آسیب‌دیدگی داشتی؟")
  // 16: Injury Reaction ("باشه، حواسم بهش هست. ولی اگه دردت ادامه داشت، اول سراغ پزشک برو.")
  // 17: Category Intro ("برای بدنت / تمرین. قدرت، با ریتم تو.")
  // 18: Previous Journey ("مسیر قبلی" - "تمرین قبلیت چطور پیش رفته؟")
  // 19: Experience ("نقطهٔ شروع" - "چقدر تجربه داری؟")
  // 20: Intensity ("شدت تمرین" - "تمرینت چقدر سنگین باشه؟")
  // 21: Workout Days ("هفته‌ای چند روز می‌خوای تمرین کنی؟")
  // 22: Workout Duration ("زمان تو" - "برای هر تمرین، چقدر وقت داری؟")
  // 23: Workout Duration Insight ("وقت زیاده" - "یه ساعت کامل، جدی می‌گیریم.")
  // 24: Target Muscles ("کجای بدنت رو قوی‌تر کنیم؟")
  // 25: Mindset Statements ("بی‌تعارف" - "کدوم جمله‌ها شبیه توئه؟")
  // 26: Daily Meals ("برنامۀ غذایی" - "روزی چند وعده غذا می‌خوری؟")
  // 27: Food Allergies ("غذای مناسب تو" - "حساسیت غذایی داری؟")
  // 28: Diet Style ("سبک غذایی" - "رژیم یا سبک خاصی داری؟")
  // 29: Metrics Splash ("متناسب با تو" - "چند عدد ساده. یک شروع دقیق‌تر.")
  // 30: Height ("اندازه‌های تو" - "قدت چقدره؟")
  // 31: Weight ("نقطۀ شروع" - "وزن امروزت؟")
  // 32: Waist ("اندازههای دقیق" - "دور کمرت چقدره؟")
  // 33: Wrist ("ساختار استخوانی" - "دور مچ دستت چقدره؟")
  // 34: Body Type ("بدن امروزت" - "الان شکل بدنت چطوره؟")
  // 35: Body Type Reaction ("درشت‌اندام؛ یعنی پایۀ قوی...")
  // 36: Belly Type ("بدن امروزت" - "شکمت شبیه کدومه؟")
  // 37: Body Summary Insight ("شناخت بدنت" - "نقطۀ شروع تو." - scale mascot + BMI + healthy range)
  // 38: Body Composition Jar ("ترکیب بدنت" - "یه نگاه دقیق‌تر.")
  // 39: Target Physique ("مقصد تو" - "بدن دلخواهت کدومه؟ با انگشتت بکشش.")
  // 40: Target Physique Reaction ("این مقصده. عضلانی، قدم‌به‌قدم.")
  // 41: Target Weight ("مقصد تو" - "وزن هدفت؟ دوست داری به چه وزنی برسی؟")
  // 42: Face Transformation Insight ("لاغر شدن، فقط وزن نیست - صورتت هم عوض می‌شه.")
  // 43: Last Ideal Body ("یه نگاه به گذشته" - "آخرین بار کی به بدن ایده‌آلت نزدیک بودی؟")
  // 44: Daily Activity ("ریتم زندگی‌ات" - "روزت چقدر فعاله؟")
  // 45: Pace Speed ("با ریتم خودت" - "با چه سرعتی پیش بریم؟")
  // 46: Target Milestone Reaction ("حدوداً ۴۴ هفته. تا ۱۰ شهریور.")
  // 47: Target Reward ("بعد از رسیدن" - "به خودت چی هدیه می‌دی؟")
  // 48: Occupation ("کارت چیه؟")
  // 49: Occupation Reaction ("هم درس، هم تمرین." + tailored states)
  // 50: Avatar Customization ("شخصیت تو" - "حالا، کمی شبیه تو.")
  // 51: Plan Building Splash (Coach Gordol drawing on whiteboard)
  // 52: Plan Overview (Trajectory chart, metrics, macro donut)
  // 53: Commitment 1 ("آماده‌ای که انرژیت رو بالا ببری؟")
  // 54: Commitment 2 ("آماده‌ای که دوستات رو شگفت‌زده کنی؟")
  // 55: Commitment 3 ("آماده‌ای که زندگی روشن‌تر شروع کنی؟")
  // 56: Graduation Final ("یک شروع تازه. از همین امروز. بزن بریم!")
  const totalSteps = gender === 'female' ? 56 : 55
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

  // Seamless Apple Health profile & workout history detection
  useEffect(() => {
    readHealthProfile().then(data => {
      if (!data) return
      if (data.age && !age) setAge(data.age)
      if (data.biologicalSex && !gender && (data.biologicalSex === 'male' || data.biologicalSex === 'female')) {
        setGender(data.biologicalSex)
      }
    }).catch(() => {})

    readWorkoutHistory().then(history => {
      if (!history) return
      if (history.inferredFitnessLevel && !fitnessLevel) setFitnessLevel(history.inferredFitnessLevel)
      if (history.inferredWorkoutDaysPerWeek && !workoutDays) setWorkoutDays(history.inferredWorkoutDaysPerWeek)
    }).catch(() => {})
  }, [])

  const characterPose = useMemo(() => {
    if (step === 1) return 'holding_card'
    if (step === 3 || step === 4) return 'shy_thinking'
    if (step === 9) return 'holding_heart'
    if (step === 11) return 'shadow_monster'
    if (step === 13) return 'coach_kneeling'
    if (step === 14) return 'coach_meditation'
    if (step === 21) return 'coach_pushups'
    if (step === 48) return 'thinking_bubble'
    if (step === 49) {
      return occupation === 'student'
        ? 'wearing_glasses'
        : OCCUPATION_REACTIONS[occupation]?.pose || 'standing'
    }
    if (step === 52) return 'holding_card'
    return 'standing'
  }, [step, occupation])

  const isSplashStep =
    step === 2 ||
    step === 8 ||
    step === 10 ||
    step === 12 ||
    step === 15 ||
    step === 16 ||
    step === 17 ||
    step === 18 ||
    step === 19 ||
    step === 20 ||
    step === 22 ||
    step === 23 ||
    step === 24 ||
    step === 25 ||
    step === 26 ||
    step === 27 ||
    step === 28 ||
    step === 29 ||
    step === 30 ||
    step === 31 ||
    step === 32 ||
    step === 33 ||
    step === 34 ||
    step === 35 ||
    step === 36 ||
    step === 37 ||
    step === 38 ||
    step === 39 ||
    step === 40 ||
    step === 41 ||
    step === 42 ||
    step === 43 ||
    step === 44 ||
    step === 45 ||
    step === 46 ||
    step === 47 ||
    step >= 50

  const visualSize = useMemo(() => {
    if (step === 21) return 330
    if (step === 13) return 315
    if (step === 14) return 305
    if (step === 11) return 290
    if (step === 48 || step === 49) return 280
    if (step === 3 || step === 4) return 260
    return 275
  }, [step])

  const handleNext = () => {
    if (step === 5) {
      if (!gender) return
      if (gender === 'male') {
        setStep(7)
      } else {
        setStep(6)
      }
      return
    }
    if (step < 56) {
      setStep((s) => s + 1)
    } else {
      handleFinishOnboarding()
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

  useEffect(() => {
    document.body.classList.add('hide-tabbar', 'no-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar', 'no-tabbar')
    }
  }, [])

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
        {/* Companion Visual (Hidden on custom visual steps 2, 8, 10, 12, 15, 16, 17, 19) */}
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
                onNext={handleNext}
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
              <StepInjury
                key="step-injury"
                injuries={injuries}
                onInjuriesChange={setInjuries}
                palette={palette}
              />
            )}

            {step === 16 && (
              <StepInjuryReaction
                key="step-injury-reaction"
                injuries={injuries}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 17 && (
              <StepCategoryIntro
                key="step-cat-intro"
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 18 && (
              <StepPreviousJourney
                key="step-prev-journey"
                previousJourney={previousJourney}
                onSelectJourney={setPreviousJourney}
                onNext={handleNext}
                name={name}
                gender={gender}
                palette={palette}
              />
            )}

            {step === 19 && (
              <StepExperience
                key="step-experience"
                fitnessLevel={fitnessLevel}
                onSelectLevel={setFitnessLevel}
                name={name}
                gender={gender}
                palette={palette}
              />
            )}

            {step === 20 && (
              <StepIntensity
                key="step-intensity"
                workoutIntensity={workoutIntensity}
                onSelectIntensity={setWorkoutIntensity}
                name={name}
                gender={gender}
                palette={palette}
              />
            )}

            {step === 21 && (
              <StepWorkoutDays
                key="step-workout-days"
                workoutDays={workoutDays}
                onSelectDays={setWorkoutDays}
                palette={palette}
              />
            )}

            {step === 22 && (
              <StepWorkoutDuration
                key="step-workout-duration"
                workoutDuration={workoutDuration}
                onDurationChange={setWorkoutDuration}
                palette={palette}
              />
            )}

            {step === 23 && (
              <StepWorkoutDurationInsight
                key="step-duration-insight"
                workoutDuration={workoutDuration}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 24 && (
              <StepTargetMuscles
                key="step-target-muscles"
                targetMuscles={targetMuscles}
                onMusclesChange={setTargetMuscles}
                palette={palette}
              />
            )}

            {step === 25 && (
              <StepMindsetStatements
                key="step-mindset"
                mindsetStatements={mindsetStatements}
                onStatementsChange={setMindsetStatements}
                palette={palette}
              />
            )}

            {step === 26 && (
              <StepDailyMeals
                key="step-daily-meals"
                dailyMeals={dailyMeals}
                onSelectMeals={setDailyMeals}
                name={name}
                gender={gender}
                palette={palette}
              />
            )}

            {step === 27 && (
              <StepFoodAllergies
                key="step-food-allergies"
                allergies={allergies}
                onSelectAllergies={setAllergies}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 28 && (
              <StepDietStyle
                key="step-diet-style"
                dietPreference={dietPreference}
                onSelectDiet={setDietPreference}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 29 && (
              <StepMetricsSplash
                key="step-metrics-splash"
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 30 && (
              <StepHeight
                key="step-height"
                height={height}
                onHeightChange={setHeight}
                onNext={handleNext}
                name={name}
                gender={gender}
                palette={palette}
              />
            )}

            {step === 31 && (
              <StepWeight
                key="step-weight"
                weight={weight}
                onWeightChange={setWeight}
                onNext={handleNext}
                name={name}
                gender={gender}
                palette={palette}
              />
            )}

            {step === 32 && (
              <StepWaist
                key="step-waist"
                waist={waist}
                onWaistChange={setWaist}
                onNext={handleNext}
                name={name}
                gender={gender}
                palette={palette}
              />
            )}

            {step === 33 && (
              <StepWrist
                key="step-wrist"
                wrist={wrist}
                onWristChange={setWrist}
                onNext={handleNext}
                name={name}
                gender={gender}
                palette={palette}
              />
            )}

            {step === 34 && (
              <StepBodyType
                key="step-body-type"
                bodyType={bodyType}
                onSelectBodyType={setBodyType}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 35 && (
              <StepBodyTypeReaction
                key="step-body-type-reaction"
                bodyType={bodyType}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 36 && (
              <StepBellyType
                key="step-belly-type"
                bellyType={bellyType}
                onSelectBellyType={setBellyType}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 37 && (
              <StepBodySummaryInsight
                key="step-body-summary-insight"
                height={height}
                weight={weight}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 38 && (
              <StepBodyCompositionJar
                key="step-body-composition"
                bodyFatPct={33}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 39 && (
              <StepTargetPhysique
                key="step-target-physique"
                targetBodyType={targetBodyType}
                onSelectTargetBodyType={setTargetBodyType}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 40 && (
              <StepTargetPhysiqueReaction
                key="step-target-reaction"
                targetBodyType={targetBodyType}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 41 && (
              <StepTargetWeight
                key="step-target-weight"
                targetWeight={targetWeight}
                onTargetWeightChange={setTargetWeight}
                onNext={handleNext}
                name={name}
                gender={gender}
                palette={palette}
              />
            )}

            {step === 42 && (
              <StepFaceTransformationInsight
                key="step-face-transformation"
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 43 && (
              <StepLastIdealBody
                key="step-last-ideal-body"
                lastIdealBodyTime={lastIdealBodyTime}
                onSelectTime={setLastIdealBodyTime}
                onNext={handleNext}
                name={name}
                gender={gender}
                palette={palette}
              />
            )}

            {step === 44 && (
              <StepDailyActivity
                key="step-daily-activity"
                dailyActivityLevel={dailyActivityLevel}
                onSelectActivityLevel={setDailyActivityLevel}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 45 && (
              <StepPaceSpeed
                key="step-pace-speed"
                weightLossPace={weightLossPace}
                targetWeight={targetWeight}
                currentWeight={weight}
                onPaceChange={setWeightLossPace}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 46 && (
              <StepTargetMilestoneReaction
                key="step-target-milestone"
                weightLossPace={weightLossPace}
                currentWeight={weight}
                targetWeight={targetWeight}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 47 && (
              <StepTargetReward
                key="step-target-reward"
                targetReward={targetReward}
                onSelectReward={setTargetReward}
                onNext={handleNext}
                name={name}
                palette={palette}
              />
            )}

            {step === 48 && (
              <StepOccupation
                key="step-occupation"
                occupation={occupation}
                onSelectOccupation={handleSelectOccupation}
                palette={palette}
              />
            )}

            {step === 49 && (
              <StepOccupationReaction
                key="step-occ-reaction"
                occupation={occupation}
                onNext={handleNext}
              />
            )}

            {step === 50 && (
              <StepAvatarCustomization
                key="step-avatar-customization"
                name={name}
                colorKey={colorKey}
                avatarCustomization={avatarCustomization}
                onColorChange={setColorKey}
                onAvatarChange={setAvatarCustomization}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 51 && (
              <StepPlanGenerating
                key="step-plan-generating"
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 52 && (
              <StepPlanOverview
                key="step-plan-overview"
                name={name}
                currentWeight={weight}
                targetWeight={targetWeight}
                weightLossPace={weightLossPace}
                workoutDays={workoutDays}
                workoutDuration={workoutDuration}
                targetReward={targetReward}
                feelings={feelings}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 53 && (
              <StepCommitmentEnergy
                key="step-commitment-energy"
                name={name}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 54 && (
              <StepCommitmentImpress
                key="step-commitment-impress"
                name={name}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 55 && (
              <StepCommitmentHealthy
                key="step-commitment-healthy"
                name={name}
                onNext={handleNext}
                palette={palette}
              />
            )}

            {step === 56 && (
              <StepGraduationFinal
                key="step-graduation-final"
                name={name}
                colorKey={colorKey}
                avatarCustomization={avatarCustomization}
                onComplete={() => {
                  handleFinishOnboarding()
                }}
                palette={palette}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 3. Bottom Controls */}
      <div className="w-full max-w-md mx-auto p-4 pb-8 sm:pb-6">
        {step === 3 ? (
          /* Step 3: Age Bottom Bar: [-] [ادامه] [+] */
          <div className="flex items-center justify-between gap-3 w-full" dir="ltr">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                const newAge = Math.max(12, (age || 36) - 1)
                setAge(newAge)
                try { beep(voiceEnabled, 820, 0.04, 0) } catch {}
              }}
              className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 text-gray-800 dark:text-white transition-colors cursor-pointer shadow-sm active:scale-95"
              aria-label="کاهش سن"
              title="کاهش سن"
            >
              <Icon name="minus" size={22} />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleNext}
              className="flex-1 h-14 py-4 px-6 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
              style={{ backgroundColor: palette.primary }}
            >
              <span>ادامه</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                const newAge = Math.min(90, (age || 36) + 1)
                setAge(newAge)
                try { beep(voiceEnabled, 1040, 0.04, 0) } catch {}
              }}
              className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 text-gray-800 dark:text-white transition-colors cursor-pointer shadow-sm active:scale-95"
              aria-label="افزایش سن"
              title="افزایش سن"
            >
              <Icon name="plus" size={22} />
            </motion.button>
          </div>
        ) : step === 22 ? (
          /* Step 22: Workout Duration Bottom Bar: [-] [ادامه] [+] (Matching Image 3!) */
          <div className="flex items-center justify-between gap-3 w-full" dir="ltr">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                const newDuration = Math.max(15, (workoutDuration || 60) - 5)
                setWorkoutDuration(newDuration)
                try { beep(voiceEnabled, 780, 0.04, 0) } catch {}
              }}
              className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 text-gray-800 dark:text-white transition-colors cursor-pointer shadow-sm active:scale-95"
              aria-label="کاهش زمان"
              title="کاهش زمان"
            >
              <Icon name="minus" size={22} />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleNext}
              className="flex-1 h-14 py-4 px-6 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
              style={{ backgroundColor: palette.primary }}
            >
              <span>ادامه</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                const newDuration = Math.min(120, (workoutDuration || 60) + 5)
                setWorkoutDuration(newDuration)
                try { beep(voiceEnabled, 1020, 0.04, 0) } catch {}
              }}
              className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 text-gray-800 dark:text-white transition-colors cursor-pointer shadow-sm active:scale-95"
              aria-label="افزایش زمان"
              title="افزایش زمان"
            >
              <Icon name="plus" size={22} />
            </motion.button>
          </div>
        ) : step === 16 ||
            step === 18 ||
            step === 23 ||
            step === 27 ||
            step === 29 ||
            step === 30 ||
            step === 31 ||
            step === 32 ||
            step === 33 ||
            step === 34 ||
            step === 35 ||
            step === 36 ||
            step === 37 ||
            step === 38 ||
            step === 39 ||
            step === 40 ||
            step === 41 ||
            step === 42 ||
            step === 43 ||
            step === 44 ||
            step === 45 ||
            step === 46 ||
            step === 47 ||
            step >= 49 ? (
          /* Steps with internal auto-advance or dedicated buttons */
          null
        ) : step === 5 ||
          step === 6 ||
          step === 7 ||
          step === 15 ||
          step === 20 ||
          step === 25 ||
          step === 26 ||
          step === 28 ||
          step === 48 ? (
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
              {step === 52
                ? `شروع همراهی با ${name}`
                : step === 51
                ? 'مرحله بعد'
                : 'ادامه'}
            </span>
          </motion.button>
        )}
      </div>
    </div>
  )
}
