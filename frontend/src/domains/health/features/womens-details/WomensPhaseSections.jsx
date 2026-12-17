import CyclePeriodFlowCard from './CyclePeriodFlowCard.jsx'
import CycleFertileWindowCard from './CycleFertileWindowCard.jsx'
import OvulationConfirmationCard from './OvulationConfirmationCard.jsx'
import LutealPrepCard from './LutealPrepCard.jsx'
import PmsIntensityCard from './PmsIntensityCard.jsx'
import ConceptionPlanCard from './ConceptionPlanCard.jsx'
import ProtectionStatusCard from './ProtectionStatusCard.jsx'
import {
  showsPeriodCard,
  showsFertileWindowCard,
  showsOvulationCard
} from '../../lib/womens/womens-model.js'

/**
 * WomensPhaseSections
 * Renders phase-dependent and mode-dependent cards following Delband's exact
 * visibility rules from `womens_health_screen.dart`.
 */
export default function WomensPhaseSections({
  mode = 'track',
  day = 2,
  cycleLength = 28,
  periodLength = 5,
  phase = 'period',
  modulesConfig = {},
  currentFlow = 'heavy',
  onSelectFlow = () => {},
  conceptionAttempts = [],
  onToggleAttempt = () => {},
  protectionMethod = 'condom',
  onSelectProtectionMethod = () => {},
  lutealPrepState = {},
  onToggleLutealPrep = () => {},
  pmsIntensity = null,
  onSelectPmsIntensity = () => {}
}) {
  if (mode === 'pregnant') return null

  const isPeriod = showsPeriodCard(phase)
  const isFertileWindow = showsFertileWindowCard(phase)
  const isOvulationConfirm = showsOvulationCard(phase)
  const isLuteal = phase === 'luteal'
  const isPms = phase === 'pms'

  return (
    <>
      {/* 1. Conception Plan Card (Conceive Mode) */}
      {mode === 'conceive' && (
        <ConceptionPlanCard
          day={day}
          cycleLength={cycleLength}
          cyclesTrying={4}
          attemptDays={conceptionAttempts}
          onToggleAttempt={onToggleAttempt}
        />
      )}

      {/* 2. Protection Status Card (Prevent Mode) */}
      {mode === 'prevent' && (
        <ProtectionStatusCard
          day={day}
          cycleLength={cycleLength}
          selectedMethod={protectionMethod}
          missedMornings={3}
          onSelectMethod={onSelectProtectionMethod}
        />
      )}

      {/* 3. Period Flow & Bleeding Tracker */}
      {isPeriod && modulesConfig.womens_period_flow !== false && (
        <CyclePeriodFlowCard
          day={day}
          periodLength={periodLength}
          currentFlow={currentFlow}
          onSelectFlow={onSelectFlow}
        />
      )}

      {/* 4. Fertile Window (Follicular & Ovulation) */}
      {isFertileWindow && modulesConfig.womens_fertility !== false && (
        <CycleFertileWindowCard
          day={day}
          cycleLength={cycleLength}
          mode={mode}
        />
      )}

      {/* 5. Luteal Prep Card */}
      {isLuteal && modulesConfig.womens_predictions !== false && (
        <LutealPrepCard
          day={day}
          cycleLength={cycleLength}
          prepState={lutealPrepState}
          onTogglePrep={onToggleLutealPrep}
        />
      )}

      {/* 6. PMS Intensity Card */}
      {isPms && modulesConfig.womens_predictions !== false && (
        <PmsIntensityCard
          day={day}
          intensity={pmsIntensity}
          onSelectIntensity={onSelectPmsIntensity}
        />
      )}

      {/* 7. Ovulation Temperature Confirmation (Ovulation, Luteal & PMS) */}
      {isOvulationConfirm && modulesConfig.womens_fertility !== false && (
        <OvulationConfirmationCard
          day={day}
          mode={mode}
        />
      )}
    </>
  )
}
