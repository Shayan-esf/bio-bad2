// Steps 1–14: naming, age, gender, goal and the first reflective screens.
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

export const FOUNDATION_STEPS = {
  1: {
    key: 'step-naming',
    Component: StepNaming,
    props: ({ name, setName }) => ({ name, onNameChange: setName }),
  },
  2: {
    key: 'step-greeting',
    Component: StepGreetingSplash,
    props: ({ name, onNext }) => ({ name, onNext }),
  },
  3: {
    key: 'step-age',
    Component: StepAge,
    props: ({ age, setAge, palette }) => ({ age, onAgeChange: setAge, palette }),
  },
  4: {
    key: 'step-age-insight',
    Component: StepAgeInsight,
    props: ({ age, name, palette, onNext }) => ({ age, name, palette, onNext }),
  },
  5: {
    key: 'step-gender',
    Component: StepGender,
    props: ({ gender, onSelectGender, palette }) => ({ gender, onSelectGender, palette }),
  },
  6: {
    key: 'step-pregnancy',
    Component: StepPregnancy,
    props: ({ maternalStatus, onSelectStatus, palette }) => ({ maternalStatus, onSelectStatus, palette }),
  },
  7: {
    key: 'step-goal',
    Component: StepGoal,
    props: ({ goal, onSelectGoal, palette }) => ({ goal, onSelectGoal, palette }),
  },
  8: {
    key: 'step-goal-reaction',
    Component: StepGoalReaction,
    props: ({ goal, onNext }) => ({ goal, onNext }),
  },
  9: {
    key: 'step-feelings',
    Component: StepFeelings,
    props: ({ feelings, setFeelings, palette }) => ({ feelings, onFeelingsChange: setFeelings, palette }),
  },
  10: {
    key: 'step-feelings-reaction',
    Component: StepFeelingsReaction,
    props: ({ feelings, onNext }) => ({ feelings, onNext }),
  },
  11: {
    key: 'step-obstacles',
    Component: StepObstacles,
    props: ({ obstacles, setObstacles, palette }) => ({ obstacles, onObstaclesChange: setObstacles, palette }),
  },
  12: {
    key: 'step-obstacles-reaction',
    Component: StepObstaclesReaction,
    props: ({ obstacles, name, onNext }) => ({ obstacles, name, onNext }),
  },
  13: {
    key: 'step-coach-intro',
    Component: StepCoachIntro,
    props: ({ name, onNext, palette }) => ({ name, onNext, palette }),
  },
  14: {
    key: 'step-philosophy',
    Component: StepPhilosophyChoice,
    props: ({ philosophyPriority, setPhilosophyPriority, palette }) => ({
      priority: philosophyPriority,
      onSelectPriority: setPhilosophyPriority,
      palette,
    }),
  },
}
