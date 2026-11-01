// Steps 29–43: measurements, body composition and the target physique.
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

export const BODY_STEPS = {
  29: {
    key: 'step-metrics-splash',
    Component: StepMetricsSplash,
    props: ({ onNext, palette }) => ({ onNext, palette }),
  },
  30: {
    key: 'step-height',
    Component: StepHeight,
    props: ({ height, setHeight, onNext, name, gender, palette }) => ({
      height,
      onHeightChange: setHeight,
      onNext,
      name,
      gender,
      palette,
    }),
  },
  31: {
    key: 'step-weight',
    Component: StepWeight,
    props: ({ weight, setWeight, onNext, name, gender, palette }) => ({
      weight,
      onWeightChange: setWeight,
      onNext,
      name,
      gender,
      palette,
    }),
  },
  32: {
    key: 'step-waist',
    Component: StepWaist,
    props: ({ waist, setWaist, onNext, name, gender, palette }) => ({
      waist,
      onWaistChange: setWaist,
      onNext,
      name,
      gender,
      palette,
    }),
  },
  33: {
    key: 'step-wrist',
    Component: StepWrist,
    props: ({ wrist, setWrist, onNext, name, gender, palette }) => ({
      wrist,
      onWristChange: setWrist,
      onNext,
      name,
      gender,
      palette,
    }),
  },
  34: {
    key: 'step-body-type',
    Component: StepBodyType,
    props: ({ bodyType, setBodyType, onNext, palette }) => ({
      bodyType,
      onSelectBodyType: setBodyType,
      onNext,
      palette,
    }),
  },
  35: {
    key: 'step-body-type-reaction',
    Component: StepBodyTypeReaction,
    props: ({ bodyType, onNext, palette }) => ({ bodyType, onNext, palette }),
  },
  36: {
    key: 'step-belly-type',
    Component: StepBellyType,
    props: ({ bellyType, setBellyType, onNext, palette }) => ({
      bellyType,
      onSelectBellyType: setBellyType,
      onNext,
      palette,
    }),
  },
  37: {
    key: 'step-body-summary-insight',
    Component: StepBodySummaryInsight,
    props: ({ height, weight, onNext, palette }) => ({ height, weight, onNext, palette }),
  },
  38: {
    key: 'step-body-composition',
    Component: StepBodyCompositionJar,
    props: ({ onNext, palette }) => ({ bodyFatPct: 33, onNext, palette }),
  },
  39: {
    key: 'step-target-physique',
    Component: StepTargetPhysique,
    props: ({ targetBodyType, setTargetBodyType, onNext, palette }) => ({
      targetBodyType,
      onSelectTargetBodyType: setTargetBodyType,
      onNext,
      palette,
    }),
  },
  40: {
    key: 'step-target-reaction',
    Component: StepTargetPhysiqueReaction,
    props: ({ targetBodyType, onNext, palette }) => ({ targetBodyType, onNext, palette }),
  },
  41: {
    key: 'step-target-weight',
    Component: StepTargetWeight,
    props: ({ targetWeight, setTargetWeight, onNext, name, gender, palette }) => ({
      targetWeight,
      onTargetWeightChange: setTargetWeight,
      onNext,
      name,
      gender,
      palette,
    }),
  },
  42: {
    key: 'step-face-transformation',
    Component: StepFaceTransformationInsight,
    props: ({ onNext, palette }) => ({ onNext, palette }),
  },
  43: {
    key: 'step-last-ideal-body',
    Component: StepLastIdealBody,
    props: ({ lastIdealBodyTime, setLastIdealBodyTime, onNext, name, gender, palette }) => ({
      lastIdealBodyTime,
      onSelectTime: setLastIdealBodyTime,
      onNext,
      name,
      gender,
      palette,
    }),
  },
}
