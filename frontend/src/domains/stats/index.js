// Re-export features
export { ActivityHeatmapCard } from './features/activity/index.js'
export { WeeklyPlanVolumeCard } from './features/weekly-planning/index.js'
export { FATIGUE_LEVELS, MuscleBalanceCard, STRENGTH_LEVELS, weeksSinceTraining } from './features/muscle-balance/index.js'
export { default as MuscleRadarDetails } from './features/muscle-balance/MuscleRadarDetails.jsx'
export { StructuralBalanceCard } from './features/structural-balance/index.js'
export { ProgressPhotosCard } from './features/progress-photos/index.js'
export { BodyMeasurementsCard } from './features/body-measurements/index.js'
export { EffortCard } from './features/effort/index.js'
export { WeightTrendCard } from './features/weight-trend/index.js'
export { FatBurnStatsCard } from './features/fat-burn/index.js'
export { ExerciseProgressCard } from './features/exercise-progress/index.js'
export { GymMembershipStatsCard } from './features/gym-membership/index.js'

// cross-domain surface
export { default as BodyMeasurementMap } from './components/BodyMeasurementMap.jsx'
export { default as NutritionStatsCard } from './features/nutrition/NutritionStatsCard.jsx'
export { default as StrengthStandardsCard } from './features/performance/StrengthStandardsCard.jsx'

// Dialogs & Modals
export {
  ActivityDayModal,
  ActivityStatsDetailModal,
  ProgressPhotosInfoDialog,
  ProgressPhotosShareDialog,
  MeasurementsInfoDialog,
  ANATOMICAL_GUIDE_DATA,
  MeasurementsShareDialog,
  HistoryInfoDialog,
  HistoryShareDialog,
  StructuralBalanceInfoDialog,
  StructuralBalanceShareDialog,
} from './dialogs/index.js'

export {
  BatchCoachShareModal,
  CoachSharingStatusBanner,
  CompanionPhotoAdvisor,
  ProgressBeforeAfterCard,
  ProgressCompareAdvancedModal,
  ProgressPhotoCard,
  ProgressPhotoThumb,
  ProgressPhotoDetailModal,
  ProgressPhotoQuickAddSheet,
  BodyPoseOutlineIcon,
  ProgressPhotosFilterBar,
  ProgressPhotosHeader,
  ProgressPhotosMetricsGrid,
  ProgressPhotosMuscleTimeline,
  ProgressPhotoUploadModal,
} from './components/progress-photos/index.js'

export {
  ManageMeasurements,
  MeasurementLog,
  QuickMeasureModal,
  MeasurementsGoalCard,
} from './components/body-measurements/index.js'

export {
  update as updateMeasurements,
  toast as toastMeasurements,
} from './lib/measurements-store.js'

export {
  STRENGTH_TIERS,
  calculateDots,
  calculateWilks,
  ageAdjustmentFactor,
  classifyStrengthTier,
  estimateLiftPercentile,
  summarizePowerliftingTotal,
  computeDotsTrend,
  buildStrengthStandardsShareCard,
} from './lib/strength-standards.js'

export {
  buildActivityShareCard,
  buildHistoryShareCard,
  buildMeasurementsShareCard,
  buildBalanceShareCard,
  buildMuscleBalanceShareCard,
  buildConsistencyShareCard,
  buildFatBurnShareCard,
  buildExerciseProgressShareCard,
  buildWeightTrendShareCard,
  WEIGHT_LADDER,
  BALANCE_LADDER,
  MEASUREMENT_LADDER,
} from './lib/proud-share-cards.js'

