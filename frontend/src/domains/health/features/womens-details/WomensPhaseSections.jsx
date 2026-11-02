import CyclePeriodFlowCard from './CyclePeriodFlowCard.jsx'
import CycleFertileWindowCard from './CycleFertileWindowCard.jsx'
import OvulationConfirmationCard from './OvulationConfirmationCard.jsx'
import LutealPrepCard from './LutealPrepCard.jsx'
import PmsIntensityCard from './PmsIntensityCard.jsx'
import ConceptionPlanCard from './ConceptionPlanCard.jsx'
import ProtectionStatusCard from './ProtectionStatusCard.jsx'

/**
 * WomensPhaseSections
 * Renders phase-dependent and mode-dependent health cards:
 * Period bleeding, Fertile window, Ovulation confirmation, Luteal prep, PMS intensity,
 * Conception attempt tracker, and Protection status.
 */
export default function WomensPhaseSections({
  mode = 'track',
  day = 14,
  cycleLength = 28,
  periodLength = 5,
  phase = 'ovulation',
  modulesConfig = {},
  currentFlow = 'medium',
  onSelectFlow = () => {},
  conceptionAttempts = [],
  onToggleAttempt = () => {},
  protectionMethod = 'condom',
  onSelectProtectionMethod = () => {},
  lutealPrepState = {},
  onToggleLutealPrep = () => {},
  pmsIntensity = 2,
  onSelectPmsIntensity = () => {}
}) {
  if (mode === 'pregnant') return null

  const isPeriod = phase === 'period'
  const isOvulation = phase === 'ovulation'
  const isLuteal = phase === 'luteal'
  const isPms = phase === 'pms'

  return (
    <>
      {/* 1. Conception Plan Card (Conceive Mode) */}
      {mode === 'conceive' && (
        <ConceptionPlanCard
          day={day}
          cycleLength={cycleLength}
          cyclesTrying={3}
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
          missedMornings={1}
          onSelectMethod={onSelectProtectionMethod}
        />
      )}

      {/* 3. Period Flow & Bleeding Tracker */}
      {isPeriod && modulesConfig.womens_period_flow && (
        <CyclePeriodFlowCard
          day={day}
          periodLength={periodLength}
          currentFlow={currentFlow}
          onSelectFlow={onSelectFlow}
        />
      )}

      {/* 4. Fertile Window & Ovulation Confirmation */}
      {(isOvulation || mode === 'conceive' || mode === 'prevent') &&
        modulesConfig.womens_fertility && (
          <>
            <CycleFertileWindowCard
              day={day}
              cycleLength={cycleLength}
              mode={mode}
            />
            {isOvulation && (
              <OvulationConfirmationCard
                day={day}
                confidence={92}
                isConfirmed={true}
              />
            )}
          </>
        )}

      {/* 5. Luteal Prep Card */}
      {isLuteal && modulesConfig.womens_predictions && (
        <LutealPrepCard
          day={day}
          cycleLength={cycleLength}
          prepState={lutealPrepState}
          onTogglePrep={onToggleLutealPrep}
        />
      )}

      {/* 6. PMS Intensity Card */}
      {isPms && modulesConfig.womens_predictions && (
        <PmsIntensityCard
          day={day}
          intensity={pmsIntensity}
          onSelectIntensity={onSelectPmsIntensity}
        />
      )}
    </>
  )
}
