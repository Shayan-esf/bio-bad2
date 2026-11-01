// The wizard's step table: step number → the screen it shows. `key` is the AnimatePresence
// identity; `props` reads the wizard context that OnboardingSteps.jsx assembles from the page.
// Plain data, no JSX, so the dispatcher stays a single lookup.
import { FOUNDATION_STEPS } from './steps-foundation.js'
import { TRAINING_STEPS } from './steps-training.js'
import { BODY_STEPS } from './steps-body.js'
import { PLAN_STEPS } from './steps-plan.js'

export const STEP_REGISTRY = {
  ...FOUNDATION_STEPS,
  ...TRAINING_STEPS,
  ...BODY_STEPS,
  ...PLAN_STEPS,
}
