
// Features
export { HealthSyncCard } from './features/sync-status/index.js'
export { HealthTimelineCard } from './features/timeline/index.js'
export { StepsActivityCard } from './features/steps-activity/index.js'
export { HeartRateCard } from './features/heart-rate/index.js'
export { HrvRecoveryCard } from './features/hrv-recovery/index.js'
export { SleepTelemetryCard } from './features/sleep-telemetry/index.js'
export {
  HeartLiveMeasurementCard,
  HeartMiniMetricsRow,
  HeartBreathingAssistantCard,
  HeartRateTimelineCard,
  HrvTrendCard,
  RestingHeartRateCard,
  HeartEducationalCard,
  HeartShareModal,
  HeartInfoModal,
} from './features/heart-details/index.js'
export {
  OxygenLiveMeasurementCard,
  OxygenMiniMetricsRow,
  OxygenAssistantCard,
  OxygenTrendChartCard,
  OxygenTodayCard,
  OxygenVariationCard,
  OxygenDropsCard,
  OxygenEducationalCard,
  OxygenShareModal,
  OxygenInfoModal,
} from './features/oxygen-details/index.js'
export {
  TemperatureLiveMeasurementCard,
  TemperatureMiniMetricsRow,
  TemperatureAssistantCard,
  TemperatureTrendChartCard,
  TemperatureWeeklyChartCard,
  TemperatureEducationalCard,
  TemperatureShareModal,
  TemperatureInfoModal,
} from './features/temperature-details/index.js'
export {
  StepsGoalRingCard,
  StepsHourlyCard,
  StepsTrendCard,
  StepsStreakCard,
  StepsPaceCard,
  StepsBadgesCard,
  StepsLogSection,
  StepsEducationalCard,
  StepsShareModal,
  StepsGoalsModal,
} from './features/steps-details/index.js'
export {
  STEPS_PALETTE,
  STEPS_GOAL_KINDS,
  STEPS_HOURLY_DEMO,
  STEPS_CADENCE_DEMO,
  STEPS_DAILY_BADGES,
  STEPS_MONTHLY_BADGES,
  STEPS_DEFAULT_LOG,
  stepsDistanceFor,
  stepsCaloriesFor,
  stepsActiveMinutesFor,
  stepsFormatNumber,
  stepsFormatDecimal,
  stepsWeekdayFull,
  stepsPaceZone,
  generateSyntheticHourlySteps,
} from './lib/steps/steps-helper.js'
export {
  FatBurnHeroCard,
  FatBurnMiniMetricsRow,
  FatBurnAssistantCard,
  FatBurnZonesChartCard,
  FatBurnTimelineCard,
  FatBurnWeeklyChartCard,
  FatBurnEducationalCard,
  FatBurnShareModal,
  FatBurnInfoModal,
} from './features/fat-burn-details/index.js'
export {
  FAT_BURN_ZONES_DEF,
  FAT_BURN_EDUCATIONAL_POINTS,
  generateDailyFatBurnTimeline,
  generateWeeklyFatBurnSeries,
  getSampleFatBurnData,
  resolveFatBurnData,
} from './lib/fat-burn/fat-burn-helper.js'
export {
  TEMPERATURE_STATUSES,
  getTemperatureStatus,
  TEMPERATURE_DAY_EVENTS,
  TEMPERATURE_EDUCATIONAL_POINTS,
  generateDailyTemperatureSeries,
  generatePeriodTemperatureData,
  resolveTemperatureData,
} from './lib/temperature/temperature-helper.js'
export {
  OXYGEN_STATUSES,
  getOxygenStatus,
  OXYGEN_FACTS,
  generateDailyOxygenSeries,
  generatePeriodOxygenData,
  resolveOxygenData,
  MOCK_OXYGEN_DROPS,
  OXYGEN_DAY_EVENTS,
} from './lib/oxygen/oxygen-helper.js'
export {
  CYCLE_PALETTE,
  CYCLE_PHASES,
  CYCLE_MODES,
  FLOW_LEVELS,
  SYMPTOM_ITEMS,
  SUPPLEMENTS_BY_PHASE,
  DEFAULT_WOMENS_MODULES,
  CYCLE_RED_FLAGS,
  PREGNANCY_TAGS,
  ASK_FOR_HELP_MESSAGES,
  PRENATAL_SUPPLEMENTS,
  calculateCyclePhase,
  calculateDaysToPeriod,
  toPersianDecimal,
  getCycleTips,
  generateCycleHistory,
  generateBodySignalsTrend,
  loadWomensModulesConfig,
  saveWomensModulesConfig
} from './lib/womens/womens-model.js'
export {
  HEART_ZONES,
  getHeartZone,
  HRV_STATUSES,
  getHrvStatus,
  getDailyTimelineData,
  getWeeklyHeartRateData,
  getHrvTrendData,
  getRestingHeartRateTrend,
  DELBAND_HEART_HUB_DEMO,
  DELBAND_TIMELINE_DEMO,
  DELBAND_CHART_GEOMETRY,
  DELBAND_ZONE_LABELS,
  DELBAND_ZONE_STOPS,
  buildSmoothCubicSpline,
  delbandBpmToPlotY,
  delbandHourToPlotX,
} from './lib/heart/heart-helper.js'
export {
  SleepStagesTimelineChart,
  SleepWeeklyStagesChart,
  NightBodySignalsCard,
  SleepScheduleCards,
  SleepDurationClockCard,
  SleepMetricGrid,
  SleepMetricList,
  SleepMetricDetailSheet,
  SleepWeekCalendarStrip,
} from './features/sleep-details/index.js'
export { CaloriesBurnCard } from './features/calories-burn/index.js'
export { BloodOxygenCard } from './features/blood-oxygen/index.js'
export { BloodPressureCard } from './features/blood-pressure/index.js'
export { BodyCompositionCard } from './features/body-composition/index.js'
export { SkinTemperatureCard } from './features/skin-temperature/index.js'
export {
  MenstrualCycleCard,
  PeriodCardBackground,
  PeriodCycleWidget
} from './features/menstrual-cycle/index.js'

// Components
export { default as HealthSyncBanner } from './components/HealthSyncBanner.jsx'
export { default as HealthMetricTile } from './components/HealthMetricTile.jsx'
export { default as ActivityRing3dSvg } from './components/ActivityRing3dSvg.jsx'
export { default as HeartPulse3dSvg } from './components/HeartPulse3dSvg.jsx'
export { default as SyncBeacon3dSvg } from './components/SyncBeacon3dSvg.jsx'
export { default as OxygenDroplet3dSvg } from './components/OxygenDroplet3dSvg.jsx'
export { default as VascularGauge3dSvg } from './components/VascularGauge3dSvg.jsx'
export { default as SmartScale3dSvg } from './components/SmartScale3dSvg.jsx'
export { default as ThermalCapsule3dSvg } from './components/ThermalCapsule3dSvg.jsx'
export { default as CyclePetal3dSvg } from './components/CyclePetal3dSvg.jsx'
export { default as HealthConnectModalSheet } from './components/HealthConnectModalSheet.jsx'
export { default as SleepTrackerView } from './components/SleepTrackerView.jsx'
export { default as HealthConnectSleepView } from './components/HealthConnectSleepView.jsx'
export { default as SleepMetricDetailView } from './components/SleepMetricDetailView.jsx'
export { default as HeartRateDetailsView } from './components/HeartRateDetailsView.jsx'
export { default as BloodOxygenDetailView } from './components/BloodOxygenDetailView.jsx'
export { default as WomensHealthDetailView } from './components/WomensHealthDetailView.jsx'
export { default as SkinTemperatureDetailsView } from './components/SkinTemperatureDetailsView.jsx'
export { default as FatBurnAnalyticsView } from './components/FatBurnAnalyticsView.jsx'
export { default as ReadinessDetailView } from './components/ReadinessDetailView.jsx'
export { default as SleepInfoDialog } from './components/SleepInfoDialog.jsx'
export { default as SleepShareDialog } from './components/SleepShareDialog.jsx'
export { default as SleepBlogCard } from './components/SleepBlogCard.jsx'
export { default as ReadinessInfoDialog } from './components/ReadinessInfoDialog.jsx'
export { default as ReadinessShareDialog } from './components/ReadinessShareDialog.jsx'
export { default as ReadinessBlogCard } from './components/ReadinessBlogCard.jsx'
export { default as ReadinessComingSoonModal } from './components/ReadinessComingSoonModal.jsx'
export { default as StepsDetailsView } from './components/StepsDetailsView.jsx'
export { default as HealthEducationalCard } from './components/HealthEducationalCard.jsx'
export { default as HealthDevModeBar } from './components/HealthDevModeBar.jsx'
export {
  HealthCardShell,
  HealthCardHeader,
  HealthStatusPill,
  HealthMetricRow,
  HealthSparkleIcon,
  HealthInsightTip,
  HealthInlineStats,
  HealthGhostChart,
  HealthPeriodSwitch,
  HealthAssistantSummaryCard,
} from './components/HealthCardPrimitives.jsx'

// Telemetry & Detail Contracts
export {
  HEALTH_SAMPLE_TELEMETRY,
  HEALTH_EMPTY_TELEMETRY,
  HEALTH_DISCONNECTED_TELEMETRY,
  HEALTH_CHECKING_TELEMETRY,
  HEALTH_SAMPLE_HEART_DETAIL,
  HEALTH_SAMPLE_OXYGEN_DETAIL,
  HEALTH_SAMPLE_TEMPERATURE_DETAIL,
  HEALTH_SAMPLE_SLEEP_DETAIL,
  HEALTH_SAMPLE_STEPS_DETAIL,
  resolveDevHealthTelemetry,
} from './lib/health-dev-samples.js'
export {
  HEALTH_METRIC_DEFINITIONS,
  validateMetricDetailResponse,
  formatBloodPressureStaging
} from './model/health-interfaces.js'
export {
  fetchHealthSummary,
  fetchHealthRecords,
  fetchHealthStatus,
  fetchHealthLatest,
  fetchHealthSyncHistory,
  fetchMetricDetail,
  fetchFatBurnSummary,
  syncHealthTelemetry,
  fetchHealthTimeline,
  fetchHealthBrief
} from './platform/health-api.js'
export {
  readHealthVitals,
  readHealthAggregates,
  syncHealthVitalsToBackend,
  syncHealthDelta,
  getCachedMorningVitals,
  scheduleBackgroundSync
} from './platform/health-sync.js'
export {
  HEALTH_PROVIDERS,
  getProviderType,
  getProviderStatus,
  requestHealthPermissions,
  enableHealthProvider,
  disableHealthProvider,
  loadHealthConfig,
  openHealthSettings,
  syncHealth,
  readProviderAggregates
} from './platform/health-provider.js'
export {
  healthKitStatus,
  requestHealthKitPermissions,
  syncHealthKitVitalsToBackend
} from './platform/healthkit.js'
export {
  fetchWomensData,
  updateWomensData,
  saveWomensLog,
  deleteWomensLog,
  startPeriodTodayApi,
  updateWomensCompanions,
  sendWomensNudge,
  resetWomensData
} from './platform/womens-api.js'

export { default as RecoveryPeerNormsCard } from './features/sleep-details/RecoveryPeerNormsCard.jsx'

export {
  AGE_GROUPS,
  resolveAgeGroup,
  getSleepRecoveryNorms,
  evaluateSleepDuration,
  evaluateSleepEfficiency,
  evaluateRestingHeartRate,
  evaluateHrvRmssd,
  buildRecoveryPeerSummary,
} from './lib/recovery/sleep-recovery-norms.js'



