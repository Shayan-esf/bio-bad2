// Steps 15–28: injuries, training history, weekly plan and nutrition preferences.
import StepInjury from '../StepInjury.jsx'
import StepInjuryReaction from '../StepInjuryReaction.jsx'
import StepCategoryIntro from '../StepCategoryIntro.jsx'
import StepWorkoutLocation from '../StepWorkoutLocation.jsx'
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

export const TRAINING_STEPS = {
  15: {
    key: 'step-injury',
    Component: StepInjury,
    props: ({ injuries, setInjuries, palette }) => ({ injuries, onInjuriesChange: setInjuries, palette }),
  },
  16: {
    key: 'step-injury-reaction',
    Component: StepInjuryReaction,
    props: ({ injuries, onNext, palette }) => ({ injuries, onNext, palette }),
  },
  17: {
    key: 'step-workout-location',
    Component: StepWorkoutLocation,
    props: ({
      workoutLocation,
      availableEquipment,
      setWorkoutLocation,
      setAvailableEquipment,
      onNext,
      palette,
    }) => ({
      workoutLocation,
      availableEquipment,
      onLocationChange: setWorkoutLocation,
      onEquipmentChange: setAvailableEquipment,
      onNext,
      palette,
    }),
  },
  18: {
    key: 'step-prev-journey',
    Component: StepPreviousJourney,
    props: ({ previousJourney, setPreviousJourney, onNext, name, gender, palette }) => ({
      previousJourney,
      onSelectJourney: setPreviousJourney,
      onNext,
      name,
      gender,
      palette,
    }),
  },
  19: {
    key: 'step-experience',
    Component: StepExperience,
    props: ({ fitnessLevel, setFitnessLevel, name, gender, palette }) => ({
      fitnessLevel,
      onSelectLevel: setFitnessLevel,
      name,
      gender,
      palette,
    }),
  },
  20: {
    key: 'step-intensity',
    Component: StepIntensity,
    props: ({ workoutIntensity, setWorkoutIntensity, name, gender, palette }) => ({
      workoutIntensity,
      onSelectIntensity: setWorkoutIntensity,
      name,
      gender,
      palette,
    }),
  },
  21: {
    key: 'step-workout-days',
    Component: StepWorkoutDays,
    props: ({ workoutDays, setWorkoutDays, palette }) => ({ workoutDays, onSelectDays: setWorkoutDays, palette }),
  },
  22: {
    key: 'step-workout-duration',
    Component: StepWorkoutDuration,
    props: ({ workoutDuration, setWorkoutDuration, palette }) => ({
      workoutDuration,
      onDurationChange: setWorkoutDuration,
      palette,
    }),
  },
  23: {
    key: 'step-duration-insight',
    Component: StepWorkoutDurationInsight,
    props: ({ workoutDuration, onNext, palette }) => ({ workoutDuration, onNext, palette }),
  },
  24: {
    key: 'step-target-muscles',
    Component: StepTargetMuscles,
    props: ({ targetMuscles, setTargetMuscles, palette }) => ({
      targetMuscles,
      onMusclesChange: setTargetMuscles,
      palette,
    }),
  },
  25: {
    key: 'step-mindset',
    Component: StepMindsetStatements,
    props: ({ mindsetStatements, setMindsetStatements, palette }) => ({
      mindsetStatements,
      onStatementsChange: setMindsetStatements,
      palette,
    }),
  },
  26: {
    key: 'step-daily-meals',
    Component: StepDailyMeals,
    props: ({ dailyMeals, setDailyMeals, name, gender, palette }) => ({
      dailyMeals,
      onSelectMeals: setDailyMeals,
      name,
      gender,
      palette,
    }),
  },
  27: {
    key: 'step-food-allergies',
    Component: StepFoodAllergies,
    props: ({ allergies, setAllergies, onNext, palette }) => ({
      allergies,
      onSelectAllergies: setAllergies,
      onNext,
      palette,
    }),
  },
  28: {
    key: 'step-diet-style',
    Component: StepDietStyle,
    props: ({ dietPreference, setDietPreference, onNext, palette }) => ({
      dietPreference,
      onSelectDiet: setDietPreference,
      onNext,
      palette,
    }),
  },
}
