export { default as CalorieCounterModal } from './features/calorie/features/calorie-counter/CalorieCounterModal.jsx'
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
