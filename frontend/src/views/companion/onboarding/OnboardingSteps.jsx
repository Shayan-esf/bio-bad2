import { AnimatePresence } from 'framer-motion'
import { STEP_REGISTRY } from './step-registry.js'

// The wizard itself: one screen per step, keyed so AnimatePresence can cross-fade. State and
// handlers stay in the page; this file only routes the step number to its screen, and the
// step → screen table (component, key, props) lives in step-registry.js.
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
  const screen = STEP_REGISTRY[step]
  const Screen = screen?.Component
  const screenProps = screen
    ? screen.props({
        ...companion,
        palette,
        onNext,
        onSelectGender,
        onSelectStatus,
        onSelectGoal,
        onSelectOccupation,
        onFinish,
      })
    : null

  return (
    <AnimatePresence mode="wait">
      {Screen && <Screen key={screen.key} {...screenProps} />}
    </AnimatePresence>
  )
}
