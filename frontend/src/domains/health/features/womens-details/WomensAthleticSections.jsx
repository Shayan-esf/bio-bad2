import CycleTrainingLoadCard from './CycleTrainingLoadCard.jsx'
import CycleProtocolCard from './CycleProtocolCard.jsx'
import CycleReadinessCard from './CycleReadinessCard.jsx'
import CycleAdviceCard from './CycleAdviceCard.jsx'
import CyclePredictionsCard from './CyclePredictionsCard.jsx'

/**
 * WomensAthleticSections
 * Renders athletic adaptations, phase protocols, readiness score,
 * advice, and upcoming cycle predictions.
 */
export default function WomensAthleticSections({
  mode = 'track',
  day = 14,
  cycleLength = 28,
  modulesConfig = {}
}) {
  if (mode === 'pregnant') return null

  return (
    <>
      {/* 1. Training Load Ceiling */}
      {modulesConfig.womens_training_load && (
        <CycleTrainingLoadCard day={day} cycleLength={cycleLength} />
      )}

      {/* 2. Physiological Protocol (Nutrition, Caffeine, Movement) */}
      {modulesConfig.cycle_protocol && (
        <CycleProtocolCard day={day} cycleLength={cycleLength} />
      )}

      {/* 3. Cycle Readiness Score */}
      {modulesConfig.cycle_readiness && (
        <CycleReadinessCard day={day} cycleLength={cycleLength} />
      )}

      {/* 4. Upcoming Predictions & Milestones */}
      {modulesConfig.womens_predictions && (
        <CyclePredictionsCard day={day} />
      )}

      {/* 5. Phase Advice (Dos & Don'ts) */}
      {modulesConfig.cycle_advice && (
        <CycleAdviceCard day={day} cycleLength={cycleLength} />
      )}
    </>
  )
}
