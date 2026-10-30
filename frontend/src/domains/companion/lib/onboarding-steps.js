// Step order for the companion onboarding: which steps hide the mascot, how big it is drawn,
// which pose it holds, and where next/back lead. Pure — the view owns the step state.
import { OCCUPATION_REACTIONS } from './occupation-reactions.js'

// The step order of the wizard (the page only sees a number):
// 1 naming · 2 greeting splash · 3 age · 4 age insight · 5 gender · 6 pregnancy (female only)
// 7 goal · 8 goal reaction · 9 feelings · 10 feelings reaction · 11 obstacles
// 12 obstacles reaction · 13 coach intro · 14 philosophy choice · 15 injury · 16 injury reaction
// 17 category intro · 18 previous journey · 19 experience · 20 intensity · 21 workout days
// 22 workout duration · 23 duration insight · 24 target muscles · 25 mindset statements
// 26 daily meals · 27 food allergies · 28 diet style · 29 metrics splash · 30 height · 31 weight
// 32 waist · 33 wrist · 34 body type · 35 body type reaction · 36 belly type · 37 body summary
// 38 body composition jar · 39 target physique · 40 target physique reaction · 41 target weight
// 42 face transformation · 43 last ideal body · 44 daily activity · 45 pace · 46 milestone
// 47 target reward · 48 occupation · 49 occupation reaction · 50 avatar customization
// 51 plan generating · 52 plan overview · 53–55 commitments · 56 graduation final
export const LAST_STEP = 56

// Steps 2, 8, 10, 12 and 15–47 render their own splash/insight visual without the mascot.
const SPLASH_STEPS = new Set([
  2, 8, 10, 12, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35,
  36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47,
])

export function totalStepsFor(gender) {
  return gender === 'female' ? 56 : 55
}

export function isSplashStep(step) {
  return SPLASH_STEPS.has(step) || step >= 50
}

export function characterPoseFor(step, occupation) {
  if (step === 1) return 'holding_card'
  if (step === 3 || step === 4) return 'shy_thinking'
  if (step === 9) return 'holding_heart'
  if (step === 11) return 'shadow_monster'
  if (step === 13) return 'coach_kneeling'
  if (step === 14) return 'coach_meditation'
  if (step === 21) return 'coach_pushups'
  if (step === 48) return 'thinking_bubble'
  if (step === 49) {
    return occupation === 'student'
      ? 'wearing_glasses'
      : OCCUPATION_REACTIONS[occupation]?.pose || 'standing'
  }
  if (step === 52) return 'holding_card'
  return 'standing'
}

export function visualSizeFor(step) {
  if (step === 21) return 330
  if (step === 13) return 315
  if (step === 14) return 305
  if (step === 11) return 290
  if (step === 48 || step === 49) return 280
  if (step === 3 || step === 4) return 260
  return 275
}

// Returns the next step, the same step for a no-op (gender not chosen yet), or null at the end.
export function nextStepAfter(step, gender) {
  if (step === 5) {
    if (!gender) return step
    return gender === 'male' ? 7 : 6
  }
  if (step < LAST_STEP) return step + 1
  return null
}

// Returns the previous step, or null when step 1 asks the caller to leave the flow.
export function prevStepBefore(step, gender) {
  if (step === 7 && gender === 'male') return 5
  if (step > 1) return step - 1
  return null
}
