// What a running session wears: the rest timer, the exercise chip strip, the anchor that holds
// the page still while the header collapses, and the settings sheet opened from the ⋯ menu.
//
// Files inside components/ never import this barrel; only code outside components/ does:
//
//   import { RestTimer, WorkoutChips } from '../components/workout'
export { default as RestTimer, adjustRestSheet, applyRestLeft } from './RestTimer.jsx'
export { default as RestGlowOverlay } from './RestGlowOverlay.jsx'
export { default as LightSessionBanner } from './LightSessionBanner.jsx'
export { default as WorkoutChips } from './WorkoutChips.jsx'
export { default as WorkoutScrollAnchor } from './WorkoutScrollAnchor.jsx'
export { WorkoutSettings, workoutSettingsSheet } from './WorkoutSettingsSheet.jsx'
export { default as WorkoutSetSchemePicker, SUGGESTED_SET_SCHEMES } from './WorkoutSetSchemePicker.jsx'

// Active workout components
export { default as ActiveWorkoutHud } from './active/ActiveWorkoutHud.jsx'
export { WorkoutSessionClock } from './active/WorkoutSessionTime.jsx'
export { default as ActiveWorkoutControls } from './active/ActiveWorkoutControls.jsx'
export { default as WorkoutCards } from './active/WorkoutCards.jsx'
export { default as WorkoutList } from './active/WorkoutList.jsx'
export { default as FocusView } from './active/FocusView.jsx'
export { default as PauseOverlay } from './active/PauseOverlay.jsx'
export { ExerciseBlock } from './active/WorkoutBlock.jsx'
export { default as VisionCoachModal } from './vision/VisionCoachModal.jsx'
export { default as WorkoutReportView } from './WorkoutReportView.jsx'
export { default as WorkoutHeartZonesCard } from './WorkoutHeartZonesCard.jsx'
export { default as OneRepMaxCalculator, compute1RmDetails } from './OneRepMaxCalculator.jsx'
