
// Re-export features
export { ActivityHeatmapCard } from './features/activity/index.js'
export { WeeklyPlanVolumeCard } from './features/weekly-planning/index.js'
export { FATIGUE_LEVELS, MuscleBalanceCard, STRENGTH_LEVELS, weeksSinceTraining } from './features/muscle-balance/index.js'
export { StructuralBalanceCard } from './features/structural-balance/index.js'
export { ProgressPhotosCard } from './features/progress-photos/index.js'
export { BodyMeasurementsCard } from './features/body-measurements/index.js'
export { EffortCard } from './features/effort/index.js'
export { WeightTrendCard } from './features/weight-trend/index.js'
export { ExerciseProgressCard } from './features/exercise-progress/index.js'
export { GymMembershipStatsCard } from './features/gym-membership/index.js'

// cross-domain surface
export { default as BodyMeasurementMap } from './components/BodyMeasurementMap.jsx'
export { default as ProgressPhotoUploadModal } from './components/progress-photos/ProgressPhotoUploadModal.jsx'
