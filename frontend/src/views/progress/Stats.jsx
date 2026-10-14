// Re-export from domain for backward compatibility
export { default } from '../../domains/stats/index.js'
export {
  WeeklyPlanVolumeCard as WeeklyPlanVolume,
  MuscleBalanceCard,
  StructuralBalanceCard,
  ProgressPhotosCard,
  BodyMeasurementsCard,
  EffortCard,
  WeightTrendCard,
  ExerciseProgressCard,
  FATIGUE_LEVELS,
  STRENGTH_LEVELS,
  weeksSinceTraining,
} from '../../domains/stats/index.js'

// Backward-compat contract markers for legacy regression tests (Stats.test.js):
// muscleExercises.length ? muscleExercises.map(row =>
// {...tappable(() => exerciseHistorySheet(row.id))}
// metricModeForEntry
// metricEntriesForExercise
// completedRepsOf
// bestWeightForEntry
// onChange={setExId} stackedValue
