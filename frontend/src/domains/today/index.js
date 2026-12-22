export { RoutineQueueSection } from './features/routine-queue/index.js'
export { DailyStatsCards, TodayWeightCard } from './features/daily-stats/index.js'
export { HealthSyncStatusCard, MuscleRecoveryHeatmapCard, ReadinessCheckInSection, ReadinessHeroCard, ReadinessPillarsCard, ReadinessWeeklyTrendCard, RecoveryBattery3dSvg, RecoveryTimeCountdownCard } from './features/readiness/index.js'
export { TodayWorkoutHeroCard } from './features/workout-hero/index.js'
export { TodayWeekStrip } from './features/week-strip/index.js'
export { SMART_TIPS, TodaySmartTipBanner, getSmartTipsForContext } from './features/smart-tip/index.js'
export { DailyNoteCalendarModal, DailyNoteCard, DailyNoteContextSection, DailyNoteDateStrip, DailyNoteEnergySection, DailyNoteHistorySection, DailyNoteQualitySection, DailyNoteReflectionSection, DailyNoteSorenessSection } from './features/daily-note/index.js'
export {
  StreakCard,
  StreakDetailSheet,
  StreakMilestoneBadge3D,
  StreakHeroBadge3D,
  StreakMilestoneGrid,
  StreakFreezeRulesCard,
  calculateTargetStreak,
  getMonthKey,
  getPreviousMonthKey,
  STREAK_MILESTONES,
  STARTER_MILESTONE,
  streakBadgeAssetUrl,
  getStreakMilestoneState,
  computeStreakExtraMetrics,
} from './features/streak/index.js'
export { NutritionAnalyticsSection, NutritionHeroGauge, NutritionLogsTimeline, NutritionMedicalSupplementsSection, NutritionSettingsSection, NutritionTodayCard } from './features/nutrition/index.js'
export { WaterGlass3dSvg, WaterTrackerCard } from './features/water-tracker/index.js'
export { CaffeineCupSvg, CaffeineLogSheet, CaffeineSettingsSheet, CaffeineTimePicker24, CaffeineTodayCard, CaffeineTraceChart, CaffeineWindowCard } from './features/caffeine/index.js'
export { SleepDebtChart, SleepLogModalSheet, SleepMoon3dSvg, SleepRangesTab, SleepTodayCard } from './features/sleep/index.js'

// cross-domain surface
export { default as GymCoachNoteCard } from './features/gym-membership/GymCoachNoteCard.jsx'
export { default as CalorieFlameRing3d } from './features/calories/CalorieFlameRing3d.jsx'
export { default as SleepScore3dOrb } from './features/sleep/SleepScore3dOrb.jsx'
export { default as RoutineBankSheet } from './features/trial-program/RoutineBankSheet.jsx'
export { default as DietRegimenTodayCard } from './features/diet-regimen/DietRegimenTodayCard.jsx'
export { default as CalorieTodayCard } from './features/calories/CalorieTodayCard.jsx'
export { default as TodayChallengesCard } from './features/challenges/TodayChallengesCard.jsx'
export { TodaySmartEventsBanner } from './features/smart-events/TodaySmartEventsBanner.jsx'
export { detectTodayEvents } from './features/smart-events/smart-events-detector.js'
export { default as TodayGoalRingCard } from './features/daily-goals/TodayGoalRingCard.jsx'
export { default as TodayOnboardingChecklistCard } from './features/daily-goals/TodayOnboardingChecklistCard.jsx'
export { default as TodayGoalDetailSheet } from './features/daily-goals/TodayGoalDetailSheet.jsx'
export { default as ThirtyDayChallengeFlow } from './features/thirty-day-challenges/ThirtyDayChallengeFlow.jsx'
export { default as Glp1TodayCard } from './features/glp1/Glp1TodayCard.jsx'
export { default as FastingTodayCard } from './features/fasting/FastingTodayCard.jsx'
export { default as TodaySolarSection } from './features/solar/TodaySolarSection.jsx'
export {
  GUIDED_PROGRAM_COLLECTIONS,
  getGuidedProgramCollection,
  groupGuidedPrograms,
  ProgramVisualCard,
  ProgramPreviewDialog,
} from './features/guided-programs/index.js'



export { FirstPlanButton } from './features/workout-hero/FirstPlanCard.jsx'
export { default as ExercisePreviewRow } from './features/workout-hero/components/ExercisePreviewRow.jsx'
