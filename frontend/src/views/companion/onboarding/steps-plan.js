// Steps 44–56: pace and rewards, avatar, the generated plan and the closing commitments.
import StepDailyActivity from '../StepDailyActivity.jsx'
import StepPaceSpeed from '../StepPaceSpeed.jsx'
import StepTargetMilestoneReaction from '../StepTargetMilestoneReaction.jsx'
import StepTargetReward from '../StepTargetReward.jsx'
import StepOccupation from '../StepOccupation.jsx'
import StepOccupationReaction from '../StepOccupationReaction.jsx'
import StepAvatarCustomization from '../StepAvatarCustomization.jsx'
import StepPlanGenerating from '../StepPlanGenerating.jsx'
import StepPlanOverview from '../StepPlanOverview.jsx'
import StepCommitmentEnergy from '../StepCommitmentEnergy.jsx'
import StepCommitmentImpress from '../StepCommitmentImpress.jsx'
import StepCommitmentHealthy from '../StepCommitmentHealthy.jsx'
import StepGraduationFinal from '../StepGraduationFinal.jsx'

export const PLAN_STEPS = {
  44: {
    key: 'step-daily-activity',
    Component: StepDailyActivity,
    props: ({ dailyActivityLevel, setDailyActivityLevel, onNext, palette }) => ({
      dailyActivityLevel,
      onSelectActivityLevel: setDailyActivityLevel,
      onNext,
      palette,
    }),
  },
  45: {
    key: 'step-pace-speed',
    Component: StepPaceSpeed,
    props: ({ weightLossPace, targetWeight, weight, setWeightLossPace, onNext, palette }) => ({
      weightLossPace,
      targetWeight,
      currentWeight: weight,
      onPaceChange: setWeightLossPace,
      onNext,
      palette,
    }),
  },
  46: {
    key: 'step-target-milestone',
    Component: StepTargetMilestoneReaction,
    props: ({ weightLossPace, weight, targetWeight, onNext, palette }) => ({
      weightLossPace,
      currentWeight: weight,
      targetWeight,
      onNext,
      palette,
    }),
  },
  47: {
    key: 'step-target-reward',
    Component: StepTargetReward,
    props: ({ targetReward, setTargetReward, onNext, name, palette }) => ({
      targetReward,
      onSelectReward: setTargetReward,
      onNext,
      name,
      palette,
    }),
  },
  48: {
    key: 'step-occupation',
    Component: StepOccupation,
    props: ({ occupation, onSelectOccupation, palette }) => ({ occupation, onSelectOccupation, palette }),
  },
  49: {
    key: 'step-occ-reaction',
    Component: StepOccupationReaction,
    props: ({ occupation, onNext }) => ({ occupation, onNext }),
  },
  50: {
    key: 'step-avatar-customization',
    Component: StepAvatarCustomization,
    props: ({ name, colorKey, avatarCustomization, setColorKey, setAvatarCustomization, onNext, palette }) => ({
      name,
      colorKey,
      avatarCustomization,
      onColorChange: setColorKey,
      onAvatarChange: setAvatarCustomization,
      onNext,
      palette,
    }),
  },
  51: {
    key: 'step-plan-generating',
    Component: StepPlanGenerating,
    props: ({ onNext, palette }) => ({ onNext, palette }),
  },
  52: {
    key: 'step-plan-overview',
    Component: StepPlanOverview,
    props: ({
      name,
      weight,
      targetWeight,
      weightLossPace,
      workoutDays,
      workoutDuration,
      targetReward,
      feelings,
      onNext,
      palette,
    }) => ({
      name,
      currentWeight: weight,
      targetWeight,
      weightLossPace,
      workoutDays,
      workoutDuration,
      targetReward,
      feelings,
      onNext,
      palette,
    }),
  },
  53: {
    key: 'step-commitment-energy',
    Component: StepCommitmentEnergy,
    props: ({ name, onNext, palette }) => ({ name, onNext, palette }),
  },
  54: {
    key: 'step-commitment-impress',
    Component: StepCommitmentImpress,
    props: ({ name, onNext, palette }) => ({ name, onNext, palette }),
  },
  55: {
    key: 'step-commitment-healthy',
    Component: StepCommitmentHealthy,
    props: ({ name, onNext, palette }) => ({ name, onNext, palette }),
  },
  56: {
    key: 'step-graduation-final',
    Component: StepGraduationFinal,
    props: ({ name, colorKey, avatarCustomization, onFinish, palette }) => ({
      name,
      colorKey,
      avatarCustomization,
      onComplete: () => {
        onFinish()
      },
      palette,
    }),
  },
}
