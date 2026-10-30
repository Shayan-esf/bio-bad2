import { AnimatePresence } from 'framer-motion'
import StepNaming from '../StepNaming.jsx'
import StepGreetingSplash from '../StepGreetingSplash.jsx'
import StepAge from '../StepAge.jsx'
import StepAgeInsight from '../StepAgeInsight.jsx'
import StepGender from '../StepGender.jsx'
import StepPregnancy from '../StepPregnancy.jsx'
import StepGoal from '../StepGoal.jsx'
import StepGoalReaction from '../StepGoalReaction.jsx'
import StepFeelings from '../StepFeelings.jsx'
import StepFeelingsReaction from '../StepFeelingsReaction.jsx'
import StepObstacles from '../StepObstacles.jsx'
import StepObstaclesReaction from '../StepObstaclesReaction.jsx'
import StepCoachIntro from '../StepCoachIntro.jsx'
import StepPhilosophyChoice from '../StepPhilosophyChoice.jsx'
import StepInjury from '../StepInjury.jsx'
import StepInjuryReaction from '../StepInjuryReaction.jsx'
import StepCategoryIntro from '../StepCategoryIntro.jsx'
import StepPreviousJourney from '../StepPreviousJourney.jsx'
import StepExperience from '../StepExperience.jsx'
import StepIntensity from '../StepIntensity.jsx'
import StepWorkoutDays from '../StepWorkoutDays.jsx'
import StepWorkoutDuration from '../StepWorkoutDuration.jsx'
import StepWorkoutDurationInsight from '../StepWorkoutDurationInsight.jsx'
import StepTargetMuscles from '../StepTargetMuscles.jsx'
import StepMindsetStatements from '../StepMindsetStatements.jsx'
import StepDailyMeals from '../StepDailyMeals.jsx'
import StepFoodAllergies from '../StepFoodAllergies.jsx'
import StepDietStyle from '../StepDietStyle.jsx'
import StepMetricsSplash from '../StepMetricsSplash.jsx'
import StepHeight from '../StepHeight.jsx'
import StepWeight from '../StepWeight.jsx'
import StepWaist from '../StepWaist.jsx'
import StepWrist from '../StepWrist.jsx'
import StepBodyType from '../StepBodyType.jsx'
import StepBodyTypeReaction from '../StepBodyTypeReaction.jsx'
import StepBellyType from '../StepBellyType.jsx'
import StepBodySummaryInsight from '../StepBodySummaryInsight.jsx'
import StepBodyCompositionJar from '../StepBodyCompositionJar.jsx'
import StepTargetPhysique from '../StepTargetPhysique.jsx'
import StepTargetPhysiqueReaction from '../StepTargetPhysiqueReaction.jsx'
import StepTargetWeight from '../StepTargetWeight.jsx'
import StepFaceTransformationInsight from '../StepFaceTransformationInsight.jsx'
import StepLastIdealBody from '../StepLastIdealBody.jsx'
import StepDailyActivity from '../StepDailyActivity.jsx'
import StepPaceSpeed from '../StepPaceSpeed.jsx'
import StepTargetMilestoneReaction from '../StepTargetMilestoneReaction.jsx'
import StepTargetReward from '../StepTargetReward.jsx'
import StepAvatarCustomization from '../StepAvatarCustomization.jsx'
import StepOccupation from '../StepOccupation.jsx'
import StepOccupationReaction from '../StepOccupationReaction.jsx'
import StepColorTheme from '../StepColorTheme.jsx'
import StepPersonality from '../StepPersonality.jsx'
import StepCompletion from '../StepCompletion.jsx'
import StepPlanGenerating from '../StepPlanGenerating.jsx'
import StepPlanOverview from '../StepPlanOverview.jsx'
import StepCommitmentEnergy from '../StepCommitmentEnergy.jsx'
import StepCommitmentImpress from '../StepCommitmentImpress.jsx'
import StepCommitmentHealthy from '../StepCommitmentHealthy.jsx'
import StepGraduationFinal from '../StepGraduationFinal.jsx'

// The wizard itself: one screen per step, keyed so AnimatePresence can cross-fade. State and
// handlers stay in the page; this file only routes the step number to its screen.
export default function OnboardingSteps({
  step,
  companion,
  palette,
  onNext,
  onSelectGender,
  onSelectStatus,
  onSelectGoal,
  onSelectOccupation,
  onFinish,
}) {
  const {
    name,
    colorKey,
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
    setName,
    setAge,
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
    setColorKey,
    setAvatarCustomization,
  } = companion

  return (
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
          onNext={onNext}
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
          onNext={onNext}
        />
      )}

      {step === 5 && (
        <StepGender
          key="step-gender"
          gender={gender}
          onSelectGender={onSelectGender}
          palette={palette}
        />
      )}

      {step === 6 && (
        <StepPregnancy
          key="step-pregnancy"
          maternalStatus={maternalStatus}
          onSelectStatus={onSelectStatus}
          palette={palette}
        />
      )}

      {step === 7 && (
        <StepGoal
          key="step-goal"
          goal={goal}
          onSelectGoal={onSelectGoal}
          palette={palette}
        />
      )}

      {step === 8 && (
        <StepGoalReaction
          key="step-goal-reaction"
          goal={goal}
          onNext={onNext}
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
          onNext={onNext}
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
          onNext={onNext}
        />
      )}

      {step === 13 && (
        <StepCoachIntro
          key="step-coach-intro"
          name={name}
          onNext={onNext}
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
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 17 && (
        <StepCategoryIntro
          key="step-cat-intro"
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 18 && (
        <StepPreviousJourney
          key="step-prev-journey"
          previousJourney={previousJourney}
          onSelectJourney={setPreviousJourney}
          onNext={onNext}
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
          onNext={onNext}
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
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 28 && (
        <StepDietStyle
          key="step-diet-style"
          dietPreference={dietPreference}
          onSelectDiet={setDietPreference}
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 29 && (
        <StepMetricsSplash
          key="step-metrics-splash"
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 30 && (
        <StepHeight
          key="step-height"
          height={height}
          onHeightChange={setHeight}
          onNext={onNext}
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
          onNext={onNext}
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
          onNext={onNext}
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
          onNext={onNext}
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
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 35 && (
        <StepBodyTypeReaction
          key="step-body-type-reaction"
          bodyType={bodyType}
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 36 && (
        <StepBellyType
          key="step-belly-type"
          bellyType={bellyType}
          onSelectBellyType={setBellyType}
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 37 && (
        <StepBodySummaryInsight
          key="step-body-summary-insight"
          height={height}
          weight={weight}
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 38 && (
        <StepBodyCompositionJar
          key="step-body-composition"
          bodyFatPct={33}
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 39 && (
        <StepTargetPhysique
          key="step-target-physique"
          targetBodyType={targetBodyType}
          onSelectTargetBodyType={setTargetBodyType}
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 40 && (
        <StepTargetPhysiqueReaction
          key="step-target-reaction"
          targetBodyType={targetBodyType}
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 41 && (
        <StepTargetWeight
          key="step-target-weight"
          targetWeight={targetWeight}
          onTargetWeightChange={setTargetWeight}
          onNext={onNext}
          name={name}
          gender={gender}
          palette={palette}
        />
      )}

      {step === 42 && (
        <StepFaceTransformationInsight
          key="step-face-transformation"
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 43 && (
        <StepLastIdealBody
          key="step-last-ideal-body"
          lastIdealBodyTime={lastIdealBodyTime}
          onSelectTime={setLastIdealBodyTime}
          onNext={onNext}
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
          onNext={onNext}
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
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 46 && (
        <StepTargetMilestoneReaction
          key="step-target-milestone"
          weightLossPace={weightLossPace}
          currentWeight={weight}
          targetWeight={targetWeight}
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 47 && (
        <StepTargetReward
          key="step-target-reward"
          targetReward={targetReward}
          onSelectReward={setTargetReward}
          onNext={onNext}
          name={name}
          palette={palette}
        />
      )}

      {step === 48 && (
        <StepOccupation
          key="step-occupation"
          occupation={occupation}
          onSelectOccupation={onSelectOccupation}
          palette={palette}
        />
      )}

      {step === 49 && (
        <StepOccupationReaction
          key="step-occ-reaction"
          occupation={occupation}
          onNext={onNext}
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
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 51 && (
        <StepPlanGenerating
          key="step-plan-generating"
          onNext={onNext}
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
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 53 && (
        <StepCommitmentEnergy
          key="step-commitment-energy"
          name={name}
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 54 && (
        <StepCommitmentImpress
          key="step-commitment-impress"
          name={name}
          onNext={onNext}
          palette={palette}
        />
      )}

      {step === 55 && (
        <StepCommitmentHealthy
          key="step-commitment-healthy"
          name={name}
          onNext={onNext}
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
            onFinish()
          }}
          palette={palette}
        />
      )}
    </AnimatePresence>
  )
}
