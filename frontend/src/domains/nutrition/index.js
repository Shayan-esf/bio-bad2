export { default as CalorieCounterModal } from './features/calorie/features/calorie-counter/CalorieCounterModal.jsx'
export { default as DailyIntakeCardHeader } from './components/DailyIntakeCardHeader.jsx'
export {
  DEFAULT_NUTRITION_TARGETS, DEFAULT_NUTRITION_PRESETS, VITAMIN_CATALOG,
  MEDICAL_SUPPLEMENTS_CATALOG, calcDailyProteinTarget, getNutritionDayLog,
  calcNutritionStats,
} from './lib/nutrition/nutrition.js'
export { DEFAULT_CAFFEINE_SETTINGS, CAFFEINE_KINDS, DEFAULT_CAFFEINE_DRINKS } from './lib/caffeine/caffeine.js'
export { DEFAULT_DIET_PLAN, getActiveDietPlan, getTodayRegimen, syncRegimenToGoals, populateDayWithRegimen } from './lib/diet/diet-service.js'

// Dialogs
export { default as CaffeineInfoDialog } from './components/dialogs/CaffeineInfoDialog.jsx'
export { default as CaffeineShareDialog } from './components/dialogs/CaffeineShareDialog.jsx'
export { default as HydrationInfoDialog } from './components/dialogs/HydrationInfoDialog.jsx'
export { default as HydrationShareDialog } from './components/dialogs/HydrationShareDialog.jsx'
export { default as NutritionInfoDialog } from './components/dialogs/NutritionInfoDialog.jsx'
export { default as NutritionShareDialog } from './components/dialogs/NutritionShareDialog.jsx'

// Calorie Flows & Sheets
export { default as FoodScanFlow } from './features/calories/flows/FoodScanFlow.jsx'
export { default as ManualEntryFlow } from './features/calories/flows/ManualEntryFlow.jsx'
export { default as GoalsSheet } from './features/calories/flows/GoalsSheet.jsx'
export { default as PortionSheet } from './features/calories/flows/PortionSheet.jsx'
export { default as MealSuggestionSheet } from './features/calories/flows/MealSuggestionSheet.jsx'

// Calorie Components
export { default as CaloriesTableBackground } from './features/calories/components/CaloriesTableBackground.jsx'
export { default as CaloriesDateStrip } from './features/calories/components/CaloriesDateStrip.jsx'
export { default as CaloriesOverviewCard } from './features/calories/components/CaloriesOverviewCard.jsx'
export { default as CaloriesQuickActionsCard } from './features/calories/components/CaloriesQuickActionsCard.jsx'
export { default as CaloriesLogSection } from './features/calories/components/CaloriesLogSection.jsx'
export { default as CaloriesStreakCard } from './features/calories/components/CaloriesStreakCard.jsx'
export { default as CaloriesBalanceTrendCard } from './features/calories/components/CaloriesBalanceTrendCard.jsx'
export { default as CaloriesTrendCard } from './features/calories/components/CaloriesTrendCard.jsx'
export { default as CaloriesBadgesCard } from './features/calories/components/CaloriesBadgesCard.jsx'
export { default as CaloriesVideoCard } from './features/calories/components/CaloriesVideoCard.jsx'
export { default as ShareSummaryDialog } from './features/calories/components/ShareSummaryDialog.jsx'
export { default as CaloriesPreviewDialog } from './features/calories/components/CaloriesPreviewDialog.jsx'

// Eating Assessment & Well-Being
export { default as EatingPatternSlider } from './features/eating-assessment/EatingPatternSlider.jsx'
export { default as EatingSafetyCard } from './features/eating-assessment/EatingSafetyCard.jsx'
export { default as WellbeingSlider } from './features/eating-assessment/WellbeingSlider.jsx'
export { default as EatingAssessmentSheet } from './features/eating-assessment/EatingAssessmentSheet.jsx'
export { default as EatingAssessmentReportModal } from './features/eating-assessment/EatingAssessmentReportModal.jsx'
export { default as DietAssessmentCta } from './features/eating-assessment/DietAssessmentCta.jsx'
export {
  EATING_PATTERN_QUESTIONS,
  EATING_SAFETY_QUESTIONS,
  WELLBEING_QUESTIONS,
  getEatingPatternTier,
  getWellbeingTier,
  calculateEatingPatternScore,
  calculateEatingSafetyScore,
  calculateWellbeingScore,
  isAssessmentComplete,
} from './lib/eating-assessment/eating-assessment-model.js'

// Diet U-Turn (دور برگردان)
export { default as DietUTurnCard } from './components/u-turn/DietUTurnCard.jsx'
export {
  createUTurnLog,
  computeTodayUTurnStats,
  generateCompensatoryAdvice,
} from './lib/u-turn/diet-u-turn-model.js'

// Temptations Resistance Tracker (خوشمزه‌های وسوسه‌انگیز)
export { default as TemptationsDashboard } from './features/temptations/TemptationsDashboard.jsx'
export { default as TemptationsTodayStatusCard } from './features/temptations/components/TemptationsTodayStatusCard.jsx'
export { default as TemptationsSelectorCard } from './features/temptations/components/TemptationsSelectorCard.jsx'
export { default as TemptationsAllTimeStatsCard } from './features/temptations/components/TemptationsAllTimeStatsCard.jsx'
export { default as TemptationsInfoDialog } from './features/temptations/components/TemptationsInfoDialog.jsx'
export {
  TEMPTATION_ITEMS,
  DAILY_MAX_SCORE,
  POINTS_PER_RESISTANCE,
  getTodayTemptationLogs,
  calcTodayScore,
  calcTotalCounts,
  calcSavedCalories,
  createTemptationLog,
} from './lib/temptations/temptations-model.js'

// GLP-1 Metabolic Companion
export { default as Glp1DetailView } from './features/glp1/Glp1DetailView.jsx'
export { default as Glp1ProteinProgress } from './features/glp1/Glp1ProteinProgress.jsx'
export { getGlp1Overview } from './lib/glp1/glp1-overview.js'
export { default as Glp1MealQuickLogModal } from './features/glp1/Glp1MealQuickLogModal.jsx'
export { default as Glp1LogShotModal } from './features/glp1/Glp1LogShotModal.jsx'
export { default as Glp1BodySiteSvg } from './features/glp1/Glp1BodySiteSvg.jsx'
export {
  GLP1_DRUGS,
  INJECTION_SITES,
  calculateActiveDrugLevel,
  getInjectionPhase,
  calculateGlp1ProteinTarget,
  getNextShotCountdown,
} from './lib/glp1/glp1-model.js'
export {
  QUICK_FOOD_PRESETS,
  generateMealFeedback,
} from './lib/glp1/glp1-feedback.js'
export {
  initialGlp1State,
  addGlp1Injection,
  addGlp1MealLog,
  logGlp1Symptoms,
  getAggregatedProteinToday,
} from './lib/glp1/glp1-store.js'



export { scheduledOn } from './lib/medication/schedule.js'
export { localIntake, localReminders } from './lib/medication/local-routine.js'
export { default as MedicationInsightTools } from './features/medication/MedicationInsightTools.jsx'
